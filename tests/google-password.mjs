import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";

const { auth, prisma, createFixture } = setupAuth({ mail: false });
const { addGooglePassword } = loadTypeScript("../src/server/auth/add-google-password.ts");

test("Google-first sign-in without mail allows only initial password setup", async (t) => {
  const fixture = createFixture();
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
