import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { register } from "ts-node";

export const loadTypeScript = createRequire(import.meta.url);

// Each integration file runs in its own Node test process.
export function setupAuth({ origin = "http://localhost:3000", mail = true } = {}) {
  assert.ok(process.env.TEST_DATABASE_URL, "Set TEST_DATABASE_URL to a disposable database");
  Object.assign(process.env, {
    DATABASE_URL: process.env.TEST_DATABASE_URL,
    BETTER_AUTH_URL: origin,
    BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
    GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com",
    GOOGLE_CLIENT_SECRET: "test-only",
    RESEND_API_KEY: mail ? "test-only" : "",
    EMAIL_FROM: mail ? "auth@example.com" : "",
    LOCAL_PASSWORD_AUTH: "false",
  });
  register({
    transpileOnly: true,
    compilerOptions: { module: "CommonJS", moduleResolution: "node" },
  });
  const { auth } = loadTypeScript("../src/server/auth/auth.ts");
  const { prisma } = loadTypeScript("../src/server/db/prisma.ts");
  const createFixture = () => betterAuth({ ...auth.options, plugins: [testUtils()] });
  return { auth, origin, prisma, createFixture };
}
