import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";

const { origin, createFixture } = setupAuth({ origin: "http://127.0.0.1:32191" });
const { hourlyLimit, reserveGeneration } = loadTypeScript("../src/server/ai/quota.ts");

const liveAI = process.env.TEST_LIVE_GEMINI === "true";

async function startServer(t) {
  const env = { ...process.env, NODE_ENV: "production" };
  if (!liveAI) env.GOOGLE_GENERATIVE_AI_API_KEY = "test-only";
  const server = spawn(process.execPath, [
    loadTypeScript.resolve("next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", "32191",
  ], { stdio: "inherit", env });
  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      const exit = once(server, "exit");
      server.kill();
      await exit;
    }
  });
  for (let i = 0; i < 100; i++) {
    assert.equal(server.exitCode, null);
    try {
      await fetch(origin + "/");
      return;
    } catch { await delay(100); }
  }
  throw new Error("Test server did not start.");
}

test("production routes isolate private drafts and enforce quotas", { timeout: 45000 }, async t => {
  await startServer(t);
  const fixture = createFixture();
  const helpers = (await fixture.$context).test;
  async function account() {
    const user = await helpers.saveUser(helpers.createUser({
      email: randomUUID() + "@example.com", emailVerified: true,
    }));
    t.after(() => helpers.deleteUser(user.id));
    const { headers } = await helpers.login({ userId: user.id });
    return { id: user.id, cookie: headers.get("cookie") };
  }
  const owner = await account();
  const other = await account();
  const request = (path, user, method = "GET", data) => fetch(origin + path, {
    redirect: "manual", method, body: JSON.stringify(data),
    headers: { origin, cookie: user?.cookie ?? "", "content-type": "application/json" },
  });
  const base = "/api/resumes";
  assert.equal((await request(base)).status, 401);
  assert.equal((await request("/api/ai/description", null, "POST", {})).status, 401);
  assert.equal((await request("/api/users")).status, 404);
  const draft = {
    title: randomUUID(), templateId: "classic",
    content: { name: "Taylor", email: "", phone: "", address: "", summary: randomUUID(),
      experience: [], education: [], skills: ["Design"] },
  };
  assert.equal((await request(base, owner, "POST", { ...draft, userId: other.id })).status, 400);
  const created = await request(base, owner, "POST", draft);
  assert.equal(created.status, 201);
  const { id, version } = await created.json();
  const path = base + "/" + id;
  const edit = "/resumes/" + id + "/edit";
  const preview = "/resumes/" + id + "/preview";
  for (const route of [edit, preview, "/dashboard", "/templates", "/upload", "/resumes/new"]) {
    const anonymous = await request(route);
    assert.equal(anonymous.status, 307, route);
    assert.match(anonymous.headers.get("location"), /\/login/);
  }
  assert.deepEqual(await (await request(path, owner)).json(), { ...draft, id, version });
  assert.deepEqual(await (await request(base, other)).json(), []);
  for (const route of [edit, preview]) {
    const page = await request(route, owner);
    assert.equal(page.status, 200);
    assert.ok(page.headers.has("content-security-policy"));
    assert.ok((await page.text()).includes(draft.content.summary));
    assert.equal((await request(route, other)).status, 404);
  }
  const dashboard = await (await request("/dashboard", owner)).text();
  assert.ok(dashboard.includes(draft.title));
  assert.ok(!(await (await request("/dashboard", other)).text()).includes(draft.title));
  const update = { ...draft, title: "Updated", version };
  for (const method of ["GET", "PUT", "DELETE"]) {
    assert.equal((await request(path, other, method, method === "PUT" ? update : undefined)).status, 404);
  }
  assert.equal((await request(path, owner, "PUT", update)).status, 200);
  assert.equal((await request(path, owner, "PUT", update)).status, 409);
  assert.equal((await (await request(path, owner)).json()).title, "Updated");
  assert.equal((await request(path, owner, "DELETE")).status, 204);
  assert.equal((await request(path, owner)).status, 404);

  if (liveAI) {
    await t.test("Gemini writes a summary using synthetic skills", async () => {
      const response = await request("/api/ai/description", other, "POST", {
        type: "summary", skills: ["Illustration", "Typography"],
      });
      assert.equal(response.status, 200);
      assert.ok((await response.text()).trim().length > 0);
    });
  }

  const attempts = await Promise.all(Array.from({ length: hourlyLimit + 3 }, () => reserveGeneration(owner.id)));
  assert.equal(attempts.filter(Boolean).length, hourlyLimit);
  assert.equal(await reserveGeneration(other.id), true);
  assert.equal((await request("/api/ai/description", owner, "POST", { type: "summary" })).status, 429);
});
