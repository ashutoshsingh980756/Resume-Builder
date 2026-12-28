import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { startServer } from "./server.mjs";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";

const { origin, createFixture, prisma } = setupAuth({ origin: "http://127.0.0.1:32191" });
const { hourlyLimit, reserveGeneration } = loadTypeScript("../src/server/ai/quota.ts");

const liveAI = process.env.TEST_LIVE_GEMINI === "true";

test("production routes isolate private drafts and enforce quotas", { timeout: 45000 }, async t => {
  await startServer(t, origin, liveAI);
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
  await t.test("invalid requests stop before persistence or AI generation", async () => {
    const ai = "/api/ai/description";
    for (const [path, status, headers, body] of [
      [base, 415, { "content-type": "text/plain" }, "{}"],
      [base, 403, { origin: "https://example.invalid" }, "{}"],
      [base, 403, { "X-Editor-Account": other.id }, "{}"],
      [base, 400, {}, "{"],
      [base, 413, {}, JSON.stringify({ title: "x".repeat(140000) })],
      [ai, 400, {}, JSON.stringify({ type: "unknown" })],
      [ai, 413, {}, JSON.stringify({ type: "summary", existingText: "x".repeat(17000) })],
    ]) {
      const result = await fetch(origin + path, {
        method: "POST", body,
        headers: { cookie: owner.cookie, origin, "content-type": "application/json", ...headers },
      });
      assert.equal(result.status, status, path);
    }
    assert.deepEqual(await (await request(base, owner)).json(), []);
    assert.equal(await prisma.aiQuota.count({ where: { userId: owner.id } }), 0);
  });
  const draft = {
    title: randomUUID(), templateId: "classic",
    content: { name: "Taylor", email: "", phone: "", address: "", summary: randomUUID(),
      experience: [], education: [], skills: ["Design"], projects: "Sample project",
      order: ["projects", "skills", "summary", "education", "experience", "languages", "certifications", "achievements"] },
  };
  assert.equal((await request(base, owner, "POST", { ...draft, userId: other.id })).status, 400);
  const key = randomUUID();
  const retry = user => fetch(origin + base, {
    method: "POST", body: JSON.stringify(draft),
    headers: { origin, cookie: user.cookie, "content-type": "application/json", "Idempotency-Key": key },
  }).then(response => response.json());
  const first = await retry(owner);
  const repeated = await retry(owner);
  const separate = await retry(other);
  assert.equal(repeated.id, first.id);
  assert.equal(repeated.replay, true);
  assert.notEqual(separate.id, first.id);
  await request(base + "/" + first.id, owner, "DELETE");
  await request(base + "/" + separate.id, other, "DELETE");
  const created = await request(base, owner, "POST", draft);
  assert.equal(created.status, 201);
  const { id, version } = await created.json();
  const path = base + "/" + id;
  const exportRequest = { id, version, format: "pdf" };
  assert.equal((await request("/api/export", null, "POST", exportRequest)).status, 401);
  assert.equal((await request("/api/export", other, "POST", exportRequest)).status, 404);
  assert.equal((await request("/api/export", owner, "POST", { ...exportRequest, version: 9 })).status, 409);
  const tracker = "/api/applications";
  const job = { role: "Developer", company: "Test", status: "Applied", description: "TypeScript" };
  const submission = { id, version };
  assert.equal((await request(tracker)).status, 401);
  assert.equal((await request(tracker, other, "POST", { ...job, submission })).status, 409);
  const savedJob = { ...job, status: "Saved" };
  assert.equal((await request(tracker, owner, "POST", { ...savedJob, submission })).status, 400);
  const saved = await request(tracker, owner, "POST", savedJob);
  assert.equal(saved.status, 201);
  const savedId = (await saved.json()).id;
  const applying = { ...job, id: savedId, version: 1, submission };
  assert.equal((await request(tracker, other, "PUT", applying)).status, 409);
  assert.equal((await request(tracker, owner, "PUT", { ...applying, submission: { id, version: 999 } })).status, 409);
  assert.equal((await request(tracker, owner, "PUT", applying)).status, 204);
  assert.equal((await request(tracker, owner, "PUT", { ...applying, version: 2 })).status, 409);
  assert.equal((await request(tracker, owner, "PUT", { ...savedJob, id: savedId, version: 2 })).status, 409);
  assert.equal((await request(tracker, owner, "DELETE", { id: savedId, version: 2 })).status, 204);
  const added = await request(tracker, owner, "POST", { ...job, submission });
  assert.equal(added.status, 201);
  const app = { id: (await added.json()).id, version: 1 };
  const letterPath = tracker + "/letter";
  assert.equal((await request(letterPath, other, "POST", app)).status, 404);
  const suggestion = await (await request(letterPath, owner, "POST", app)).json();
  assert.ok(suggestion.letter.includes(draft.content.summary));
  const next = { ...job, ...app, status: "Offered", notes: "Private", letter: suggestion.letter,
    reminder: "2026-12-25T00:00:00.000Z" };
  assert.deepEqual(await (await request(tracker, other)).json(), []);
  assert.equal((await request(tracker, other, "PUT", next)).status, 409);
  assert.equal((await request(tracker, other, "DELETE", app)).status, 409);
  assert.equal((await request(tracker, owner, "PUT", next)).status, 204);
  assert.equal((await request(tracker, owner, "PUT", next)).status, 409);
  const publication = "/api/publications";
  const sharing = { resumeId: id, version, kind: "private", selected: ["name"], confirmed: true };
  const readLink = token => request("/api/shared", null, "POST", { token });
  assert.equal((await request(publication, null, "POST", sharing)).status, 401);
  assert.equal((await request(publication, other, "POST", sharing)).status, 404);
  assert.equal((await request(publication, owner, "POST", { ...sharing, confirmed: false })).status, 400);
  const link = await (await request(publication, owner, "POST", sharing)).json();
  const shared = await readLink(link.token);
  assert.equal(shared.status, 200);
  assert.match(shared.headers.get("cache-control"), /no-store/);
  assert.match(shared.headers.get("x-robots-tag"), /noindex/);
  const exposed = await shared.json();
  assert.equal(exposed.content.name, "Taylor");
  assert.equal(exposed.content.summary, "");
  assert.equal(exposed.content.projects, undefined);
  assert.equal(exposed.title, undefined);
  assert.equal((await request(publication, other, "DELETE", { id: link.id })).status, 404);
  assert.deepEqual(await (await request(publication + "?resumeId=" + id, other)).json(), []);
  const portfolio = { ...sharing, kind: "portfolio" };
  const published = await (await request(publication, owner, "POST", portfolio)).json();
  const publicPath = "/portfolio/" + published.id;
  const publicPage = await request(publicPath);
  assert.equal(publicPage.status, 200);
  assert.match(publicPage.headers.get("cache-control"), /no-store/);
  const html = await publicPage.text();
  assert.ok(html.includes("Taylor") && !html.includes(draft.content.summary));
  assert.equal((await request("/portfolio/" + link.id)).status, 404);
  assert.equal((await request(publication, owner, "DELETE", { id: link.id })).status, 204);
  assert.equal((await readLink(link.token)).status, 404);
  assert.equal((await request(publicPath)).status, 200);
  assert.equal((await request(publication, owner, "DELETE", { id: published.id })).status, 204);
  assert.equal((await request(publicPath)).status, 404);
  const finalLink = await (await request(publication, owner, "POST", sharing)).json();
  const gallery = await request("/templates");
  assert.equal(gallery.status, 200);
  assert.ok(!(await gallery.text()).includes(draft.title));
  const edit = "/resumes/" + id + "/edit";
  const preview = "/resumes/" + id + "/preview";
  for (const route of [edit, preview, "/resumes", "/dashboard", "/settings", "/upload", "/resumes/new"]) {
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
  const library = await (await request("/resumes", owner)).text();
  assert.ok(library.includes(draft.title));
  assert.ok(!library.includes(draft.content.summary));
  assert.ok(!(await (await request("/resumes", other)).text()).includes(draft.title));
  const dashboard = await (await request("/dashboard", owner)).text();
  assert.ok(dashboard.includes(draft.title));
  assert.ok(!dashboard.includes(draft.content.summary));
  const [summary] = await (await request(base, owner)).json();
  assert.equal(summary.templateId, draft.templateId);
  assert.equal(summary.version, version);
  assert.ok(!("content" in summary));
  assert.ok(!(await (await request("/dashboard", other)).text()).includes(draft.title));
  const update = { ...draft, title: "Updated", version };
  for (const method of ["GET", "PUT", "DELETE"]) {
    assert.equal((await request(path, other, method, method === "PUT" ? update : undefined)).status, 404);
  }
  assert.equal((await request(path, owner, "PUT", update)).status, 200);
  assert.equal((await request(path, owner, "PUT", update)).status, 409);
  assert.equal((await (await request(path, owner)).json()).title, "Updated");
  const history = path + "/history";
  assert.equal((await request(history)).status, 401);
  assert.equal((await request(history, other)).status, 404);
  const [old] = await (await request(history, owner)).json();
  assert.equal(old.title, draft.title);
  const restored = { title: old.title, content: old.content, templateId: old.templateId, version: 2 };
  const competing = await Promise.all([request(path, owner, "PUT", restored), request(path, owner, "PUT", restored)]);
  assert.deepEqual(competing.map(r => r.status).sort(), [200, 409]);
  assert.deepEqual(await (await request(path, owner)).json(), { ...draft, id, version: 3 });
  for (let v = 3; v <= 22; v++) {
    assert.equal((await request(path, owner, "PUT", { ...update, version: v })).status, 200);
  }
  const versions = await (await request(history, owner)).json();
  assert.deepEqual(versions.map(r => r.version), Array.from({ length: 20 }, (_, i) => 22 - i));
  const [entry] = await (await request(tracker, owner)).json();
  assert.equal(entry.status, "Offered");
  assert.equal(entry.letter, suggestion.letter);
  assert.equal(entry.reminder, next.reminder);
  const latest = { ...app, version: 2 };
  assert.equal((await request(letterPath, owner, "POST", latest)).status, 404);
  assert.equal((await request(tracker, owner, "PUT", { ...next, ...latest, reminder: null })).status, 204);
  assert.equal((await (await request(tracker, owner)).json())[0].reminder, null);
  assert.equal(entry.submitted, 1);
  assert.ok(entry.resume.version - entry.submitted > 20);
  assert.equal((await request(path, owner, "DELETE")).status, 204);
  assert.equal((await (await request(tracker, owner)).json())[0].resumeId, null);
  assert.equal((await request(letterPath, owner, "POST", { ...app, version: 3 })).status, 404);
  assert.equal((await request(tracker, owner, "DELETE", { ...app, version: 3 })).status, 204);
  assert.equal((await readLink(finalLink.token)).status, 404);
  assert.equal(await prisma.revision.count({ where: { resumeId: id } }), 0);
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
