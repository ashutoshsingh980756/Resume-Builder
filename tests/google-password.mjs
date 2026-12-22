// Run against a disposable, migrated PostgreSQL database only.
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";
import { createRequire } from "node:module";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { register } from "ts-node";

const loadTypeScript = createRequire(import.meta.url);
assert.ok(process.env.TEST_DATABASE_URL, "Set TEST_DATABASE_URL to a disposable database");
const origin = "http://localhost:3000";
Object.assign(process.env, {
  DATABASE_URL: process.env.TEST_DATABASE_URL,
  BETTER_AUTH_URL: origin,
  BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
  GOOGLE_CLIENT_ID: "test.apps.googleusercontent.com",
  GOOGLE_CLIENT_SECRET: "test-only",
});
register({
  transpileOnly: true,
  compilerOptions: { module: "CommonJS", moduleResolution: "node" },
});
delete process.env.RESEND_API_KEY;
delete process.env.EMAIL_FROM;
delete process.env.LOCAL_PASSWORD_AUTH;
const { auth } = loadTypeScript("../lib/auth.ts");
const { addGooglePassword } = loadTypeScript("../lib/add-google-password.ts");
const { prisma } = loadTypeScript("../lib/prisma.ts");

test("Google-first sign-in without mail allows only initial password setup", async (t) => {
  const fixture = betterAuth({ ...auth.options, plugins: [testUtils()] });
  const helpers = (await fixture.$context).test;
  const email = randomUUID() + "@example.com";
  const password = randomUUID();
  await assert.rejects(auth.api.signUpEmail({ body: { name: "Test", email, password } }));
  const user = await helpers.saveUser(helpers.createUser({ email, emailVerified: true }));
  t.after(() => helpers.deleteUser(user.id));
  const { headers } = await helpers.login({ userId: user.id });
  assert.ok(await addGooglePassword(new Headers(), password));
  assert.ok(await addGooglePassword(headers, password));
  await prisma.account.create({ data: {
    id: randomUUID(), userId: user.id, accountId: randomUUID(), providerId: "google",
  } });
  assert.equal(await addGooglePassword(headers, password), "");
  assert.ok(await addGooglePassword(headers, randomUUID()));
  await auth.api.signOut({ headers });
  await assert.rejects(auth.api.signInEmail({ body: { email, password: randomUUID() } }));
  const login = await auth.api.signInEmail({ body: { email, password } });
  assert.equal(login.user.id, user.id);
  assert.equal(login.user.emailVerified, true);
});
