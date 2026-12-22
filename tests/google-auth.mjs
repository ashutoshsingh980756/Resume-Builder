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
  RESEND_API_KEY: "test-only",
  EMAIL_FROM: "auth@example.com",
});
register({
  transpileOnly: true,
  compilerOptions: { module: "CommonJS", moduleResolution: "node" },
});
const { auth } = loadTypeScript("../lib/auth.ts");

test("Google sign-in starts with state, PKCE and the local callback", async () => {
  const response = await auth.handler(new Request(origin + "/api/auth/sign-in/social", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ provider: "google", callbackURL: "/dashboard" }),
  }));
  assert.equal(response.status, 200);
  const url = new URL((await response.json()).url);
  assert.equal(url.origin, "https://accounts.google.com");
  assert.equal(url.searchParams.get("redirect_uri"), origin + "/api/auth/callback/google");
  assert.ok(url.searchParams.get("state"));
  assert.ok(url.searchParams.get("code_challenge"));
  assert.match(response.headers.get("set-cookie"), /HttpOnly/i);
});

test("a signed-out session cannot be reused", async () => {
  const fixture = betterAuth({ ...auth.options, plugins: [testUtils()] });
  const helpers = (await fixture.$context).test;
  const user = await helpers.saveUser(helpers.createUser({
    email: randomUUID() + "@example.com",
    emailVerified: true,
  }));
  try {
    const { headers } = await helpers.login({ userId: user.id });
    assert.equal((await auth.api.getSession({ headers })).user.id, user.id);
    await auth.api.signOut({ headers });
    assert.equal(await auth.api.getSession({ headers }), null);
  } finally {
    await helpers.deleteUser(user.id);
  }
});

test("manual signup requires verification and password reset revokes sessions", async (t) => {
  const { prisma } = loadTypeScript("../lib/prisma.ts");
  const email = randomUUID() + "@example.com";
  const password = randomBytes(24).toString("hex");
  const messages = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    messages.push(new URL(JSON.parse(options.body).text.split("\n")[2]));
    return Response.json({ id: randomUUID() });
  });
  t.after(() => prisma.user.deleteMany({ where: { email } }));
  const credentials = { email, password };
  const signup = await auth.api.signUpEmail({ body: { ...credentials, name: "Test User" } });
  assert.equal(signup.token, null);
  assert.equal(signup.user.emailVerified, false);
  await assert.rejects(auth.api.signInEmail({ body: credentials }), {
    body: { code: "EMAIL_NOT_VERIFIED", message: "Email not verified" },
  });
  await auth.api.verifyEmail({ query: { token: messages.at(-1).searchParams.get("token") } });
  const session = await auth.api.signInEmail({ body: credentials });
  assert.equal(session.user.emailVerified, true);
  await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } });
  const token = messages.at(-1).pathname.split("/").at(-1);
  const newPassword = randomBytes(24).toString("hex");
  await auth.api.resetPassword({ body: { token, newPassword } });
  assert.equal(await prisma.session.count({ where: { userId: session.user.id } }), 0);
  await assert.rejects(auth.api.signInEmail({ body: credentials }));
  await auth.api.signInEmail({ body: { email, password: newPassword } });
});

test("Google requires explicit linking and keeps the original user ID", async (t) => {
  const fixture = betterAuth({ ...auth.options, plugins: [testUtils()] });
  const ctx = await fixture.$context;
  const email = randomUUID() + "@example.com";
  const user = await ctx.test.saveUser(ctx.test.createUser({ email, emailVerified: true }));
  t.after(() => ctx.test.deleteUser(user.id));
  const { headers } = await ctx.test.login({ userId: user.id });
  const google = ctx.socialProviders.find(provider => provider.id === "google");
  const profile = { id: randomUUID(), name: "Test", email, emailVerified: true };
  t.mock.method(google, "validateAuthorizationCode", async () => ({ accessToken: "test" }));
  t.mock.method(google, "getUserInfo", async () => ({ user: profile, data: { sub: profile.id, email: profile.email, email_verified: true } }));

  async function callback(link) {
    const session = link ? headers.get("cookie") : "";
    const start = await fixture.handler(new Request(origin + "/api/auth/" + (link ? "link-social" : "sign-in/social"), {
      method: "POST",
      headers: { origin, cookie: session, "content-type": "application/json" },
      body: JSON.stringify({ provider: "google", callbackURL: "/dashboard", errorCallbackURL: "/login?failed=1" }),
    }));
    assert.equal(start.status, 200);
    const state = new URL((await start.json()).url).searchParams.get("state");
    const cookies = start.headers.getSetCookie().map(c => c.split(";")[0]);
    if (session) cookies.push(session);
    const url = new URL("/api/auth/callback/google", origin);
    url.searchParams.set("state", state);
    url.searchParams.set("code", "synthetic");
    const result = await fixture.handler(new Request(url, { headers: { cookie: cookies.join("; ") } }));
    return new URL(result.headers.get("location"), origin);
  }

  assert.equal((await callback(false)).searchParams.get("error"), "account_not_linked");
  profile.email = "different@example.com";
  assert.equal((await callback(true)).searchParams.get("error"), "email_does_not_match");
  profile.email = email;
  assert.equal((await callback(true)).pathname, "/dashboard");
  const { prisma } = loadTypeScript("../lib/prisma.ts");
  const account = await prisma.account.findFirstOrThrow({ where: { providerId: "google", accountId: profile.id } });
  assert.equal(account.userId, user.id);
  assert.equal((await callback(false)).pathname, "/dashboard");
});
