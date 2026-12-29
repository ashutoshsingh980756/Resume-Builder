import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { chromium } from "playwright";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";
import { startServer } from "./server.mjs";

const { origin, prisma, createFixture } = setupAuth({ origin: "http://127.0.0.1:32191", mail: false });
const { resumeMockData } = loadTypeScript("../src/features/resume/sample.ts");

test("mobile export works in Turbopack after a production build", { timeout: 180000 }, async t => {
  await startServer(t, origin, false, true);
  const helpers = (await createFixture().$context).test;
  const user = await helpers.saveUser(helpers.createUser({
    email: randomUUID() + "@example.com", name: "Test Applicant", emailVerified: true,
  }));
  t.after(() => helpers.deleteUser(user.id));
  const { id } = await prisma.resume.create({ data: {
    userId: user.id, version: 17, title: "Untitled résumé", templateId: "modern", content: resumeMockData,
  } });
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL: origin, viewport: { width: 392, height: 824 } });
  page.setDefaultTimeout(65000);
  const { cookies } = await helpers.login({ userId: user.id });
  await page.context().addCookies(cookies.map(({ name, value }) => ({ name, value, url: origin })));
  const errors = [];
  page.on("pageerror", e => errors.push(e.name));
  const dialog = page.getByRole("dialog", { name: "Export résumé" });
  const open = async () => {
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await dialog.getByText("Untitled résumé · Version 17").waitFor();
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
  };
  const download = async (format, magic) => {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      dialog.getByText("Download " + format, { exact: true }).click(),
    ]);
    assert.equal(file.suggestedFilename(), "Untitled résumé." + format.toLowerCase());
    const bytes = await readFile(await file.path());
    assert.equal(bytes.subarray(0, magic.length).toString(), magic);
  };
  await page.goto("/resumes/" + id + "/edit");
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await page.getByRole("button", { name: "Content", exact: true }).click();
  await open();
  await page.route("**/api/export", route => route.fulfill({ status: 503 }), { times: 1 });
  await dialog.getByText("Download PDF").click();
  await dialog.getByText(/PDF export is busy/).waitFor();
  await download("PDF", "%PDF-");
  await open();
  await download("DOCX", "PK");
  await page.goto("/resumes/" + id + "/preview");
  await open();
  await dialog.getByText("Check PDF").click();
  await dialog.locator("canvas").waitFor();
  assert.match(await dialog.locator("pre").innerText(), /Mira\s+Kapoor/);
  await download("PDF", "%PDF-");
  assert.deepEqual(errors, []);
});
