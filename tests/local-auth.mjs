// Run with npm run dev and the project's private PostgreSQL cluster running.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { PrismaClient } from "@prisma/client";

const origin = "http://localhost:3000";
const db = new PrismaClient({
  datasourceUrl: `postgresql://resume_admin@localhost:55439/resume_builder?host=${process.cwd()}/.local-db`,
});

test("local registration, dashboard access, logout and password login", async (t) => {
  const email = randomUUID() + "@example.com";
  const password = randomUUID();
  const name = "Test " + randomUUID();
  const page = await (await fetch(origin + "/register")).text();
  assert.ok(page.includes("Create account") && !page.includes("Email registration is unavailable"));
  await db.user.count();
  t.after(async () => {
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  });
  const post = (path, body, cookie = "") => fetch(origin + "/api/auth/" + path, {
    method: "POST",
    headers: { origin, "content-type": "application/json", cookie },
    body: JSON.stringify(body),
  });
  const dashboard = (cookie) => fetch(origin + "/dashboard", {
    headers: { cookie }, redirect: "manual",
  });
  const sessionCookie = (response) => {
    assert.equal(response.status, 200);
    const cookie = response.headers.getSetCookie().find(value => value.includes("session_token="));
    assert.ok(cookie);
    return cookie.split(";")[0];
  };
  const signup = await post("sign-up/email", { name, email, password, callbackURL: "/dashboard" });
  const cookie = sessionCookie(signup);
  assert.ok((await signup.json()).token);
  const user = await db.user.findUniqueOrThrow({ where: { email }, include: { accounts: true } });
  assert.equal(user.emailVerified, false);
  assert.ok(user.accounts[0].password && user.accounts[0].password !== password);
  assert.ok((await (await dashboard(cookie)).text()).includes(name));
  const duplicate = await post("sign-up/email", { name, email, password });
  assert.equal((await duplicate.json()).code, "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL");
  assert.ok((await post("sign-out", {}, cookie)).ok);
  assert.equal((await dashboard(cookie)).status, 307);
  assert.equal((await post("sign-in/email", { email, password: randomUUID() })).status, 401);
  const login = sessionCookie(await post("sign-in/email", { email, password, rememberMe: false }));
  assert.ok((await (await dashboard(login)).text()).includes(name));
});
