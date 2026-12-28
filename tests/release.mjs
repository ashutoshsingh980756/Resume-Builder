import assert from "node:assert/strict";
import { checkScriptPolicy } from "./script-policy.mjs";

export async function checkRelease(browser, baseURL, accounts) {
  const pages = [];
  let reports = 0;
  console.log("Checking public headers");
  await checkScriptPolicy(await browser.newPage(), baseURL);
  for (const { email, password } of accounts) {
    console.log("Checking sign in");
    const page = await browser.newPage({ baseURL });
    pages.push(page);
    page.setDefaultTimeout(20000);
    await page.exposeFunction("recordPolicyReport", () => { reports++; });
    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", event => {
        if (event.effectiveDirective.startsWith("script-src")) {
          window.recordPolicyReport();
        }
      });
      window.print = () => {
        if (window !== top && document.body.textContent.includes("Synthetic release check")) {
          window.top.printReady = true;
        }
      };
    });
    await page.goto("/login");
    await page.locator("input[name=email]").fill(email);
    await page.locator("input[name=password]").fill(password);
    await page.locator("button[type=submit]").click();
    await page.getByText("New résumé").waitFor();
    const list = await page.request.get("/api/resumes");
    assert.equal(list.status(), 200);
    assert.equal((await list.json()).length, 0);
  }
  const [owner, other] = pages;
  console.log("Checking create and save");
  await owner.goto("/resumes/new?template=modern");
  const summary = owner.getByLabel("Summary", { exact: true });
  await summary.fill("Synthetic release check");
  await owner.locator("#resume-summary").filter({ hasText: "Synthetic release check" }).waitFor();
  await owner.getByRole("button", { name: "Save", exact: true }).click();
  await owner.waitForURL("**/resumes/*/edit");
  console.log("Checking reload and check ownership");
  await owner.reload();
  assert.equal(await summary.inputValue(), "Synthetic release check");
  const id = new URL(owner.url()).pathname.split("/")[2];
  assert.match(id, /^[a-z0-9]+$/i);
  const path = "/api/resumes/" + id;
  const saved = await (await owner.request.get(path)).json();
  assert.equal(saved.id, id);
  assert.equal(saved.content.summary, "Synthetic release check");
  assert.equal((await other.request.get(path)).status(), 404);
  const data = { title: "Isolation check", content: saved.content, version: saved.version, templateId: saved.templateId };
  assert.equal((await other.request.put(path, { data, headers: { origin: baseURL } })).status(), 404);
  assert.equal((await (await owner.request.get(path)).json()).version, saved.version);
  console.log("Checking date picker and print frame");
  const education = owner.locator("section").filter({ has: owner.getByRole("heading", { name: "Education", exact: true }) }).filter({ hasText: "Add" }).last();
  await education.getByRole("button", { name: "Add", exact: true }).click();
  await education.getByRole("button", { name: /choose date/i }).first().click();
  await owner.getByRole("dialog").waitFor();
  await owner.keyboard.press("Escape");
  await education.getByText("Remove").click();
  await owner.getByRole("button", { name: "Export", exact: true }).click();
  await owner.getByRole("button", { name: "Print", exact: true }).click();
  for (let i = 0; i < 100 && !await owner.evaluate(() => window.printReady); i++) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(await owner.evaluate(() => window.printReady), true);
  console.log("Checking cleanup and sign out");
  await owner.getByText("Saved", { exact: true }).waitFor();
  await owner.goto("/dashboard");
  assert.equal((await owner.request.delete(path, { headers: { origin: baseURL } })).status(), 204);
  assert.equal((await owner.request.get(path)).status(), 404);
  for (const page of pages) {
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await page.waitForURL("**/login");
    assert.equal((await page.request.get("/api/resumes")).status(), 401);
  }
  console.log("Passed sign-in, save, reload, isolation, date picker, print frame, deletion and logout.");
  console.log("Checking script policy");
  console.log("Script reports", reports);
  assert.equal(reports, 0);
}
