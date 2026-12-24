import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { chromium } from "playwright";
import { setupAuth } from "./auth-fixture.mjs";
import { checkScriptPolicy } from "./script-policy.mjs";
import { startServer } from "./server.mjs";

const { origin, auth, prisma, createFixture } = setupAuth({ origin: "http://127.0.0.1:32191", mail: false });

test("private résumé lifecycle in Chromium", { timeout: 120000 }, async t => {
  await startServer(t, origin);
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const helpers = (await createFixture().$context).test;

  async function login(checkNavigation = false) {
    const user = await helpers.saveUser(helpers.createUser({
      email: randomUUID() + "@example.com", name: "Example", emailVerified: true,
    }));
    t.after(() => helpers.deleteUser(user.id));
    const { headers } = await helpers.login({ userId: user.id });
    const password = randomUUID();
    await auth.api.setPassword({ headers, body: { newPassword: password } });
    const context = await browser.newContext({ baseURL: origin });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.route("**/api/ai/description", route => route.fulfill({ body: "Synthetic summary" }));
    if (checkNavigation) {
      await page.setViewportSize({ width: 320, height: 812 });
      await checkScriptPolicy(page, origin);
      const menu = page.getByRole("button", { name: "Open navigation" });
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "Skip to content");
      await menu.click();
      await page.keyboard.press("Escape");
      await menu.waitFor();
      assert.ok(await menu.evaluate(node => node === document.activeElement));
      await menu.click();
      await page.getByRole("link", { name: "About", exact: true }).click();
      await page.getByRole("heading", { name: "Make your experience easy to see." }).waitFor();
      await menu.click();
      await page.getByRole("link", { name: "Contact", exact: true }).click();
      await page.getByText("How do I download a PDF?").click();
      await page.getByText(/Choose Print in the editor/).waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.goto("/missing-public-page");
      await page.getByRole("heading", { name: "We couldn’t find that page" }).waitFor();
      await page.getByRole("link", { name: "Go home" }).click();
      await page.getByRole("heading", { name: "Create a résumé for your next role." }).waitFor();
      await page.goto("/templates");
      await page.getByRole("button", { name: "Preview Modern" }).click();
      await page.getByRole("dialog", { name: "Modern example" }).waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("link", { name: "Use Modern" }).click();
      await page.waitForURL(url => url.pathname === "/login");
      assert.equal(new URL(page.url()).searchParams.get("next"), "/resumes/new?template=modern");
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    const response = await page.goto("/dashboard");
    const policy = response.headers()["content-security-policy-report-only"];
    assert.match(policy, /'strict-dynamic'/);
    const nonce = policy.match(/'nonce-([^']+)'/)[1];
    assert.ok(await page.locator("script").evaluateAll(
      (scripts, expected) => scripts.length > 0 && scripts.every(script => script.nonce === expected), nonce));
    await page.waitForURL("**/login");
    await page.locator('input[name=email]').fill(user.email);
    await page.locator('input[name=password]').fill(password);
    await page.locator("button[type=submit]").click();
    await page.getByText("New résumé").waitFor();
    return page;
  }

  const page = await login(true);
  assert.equal(await page.getByText("Connect Google").count(), 0);
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("button", { name: "Connect Google" }).waitFor();
  await page.goto("/settings?linkFailed=1");
  await page.getByText(/Google wasn’t connected/).waitFor();
  await page.getByRole("link", { name: "Dashboard" }).click();
  await page.getByText("New résumé").click();
  await page.locator('a[href="/resumes/new?template=modern"]').click();
  const title = page.getByLabel("Résumé title");
  const summary = page.getByLabel("Summary", { exact: true });
  const save = page.getByRole("button", { name: "Save", exact: true });
  await title.fill("Browser draft");
  const education = page.locator("section").filter({ has: page.getByRole("heading", { name: "Education", exact: true }) }).filter({ hasText: "Add" }).last();
  await education.getByRole("button", { name: "Add", exact: true }).click();
  await education.getByRole("button", { name: /choose date/i }).first().click();
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  await education.getByText("Remove").click();
  await page.getByText("Write with AI", { exact: true }).first().click();
  await page.getByText("Use suggestion", { exact: true }).waitFor();
  assert.equal(await summary.inputValue(), "");
  await page.getByText("Use suggestion", { exact: true }).click();
  await page.locator("#resume-summary").filter({ hasText: "Synthetic summary" }).waitFor();
  await page.getByText("Compare with a job description").click();
  await page.getByLabel("Job posting").fill("Synthetic SQL sql");
  await page.getByText("SQL (2)", { exact: true }).waitFor();
  assert.equal(await summary.inputValue(), "Synthetic summary");
  await page.getByText("Compare with a job description").click();
  // Simulate a successful insert whose response never reached the editor.
  await page.route("**/api/resumes", async route => {
    await route.fetch();
    await route.abort();
  }, { times: 1 });
  await save.click();
  await page.getByText(/Could not confirm save/).waitFor();
  await page.reload();
  await page.waitForURL("**/resumes/*/edit");
  assert.equal((await (await page.request.get("/api/resumes")).json()).length, 1);
  await page.reload();
  assert.equal(await title.inputValue(), "Browser draft");
  assert.equal(await summary.inputValue(), "Synthetic summary");
  assert.equal(await page.locator("select").first().inputValue(), "modern");
  const other = await login();
  assert.equal(await other.getByText("Browser draft").count(), 0);
  assert.equal((await other.goto(page.url())).status(), 404);

  await page.context().setOffline(true);
  const layout = page.getByRole("combobox", { name: "Template", exact: true });
  await title.fill("Offline draft");
  await page.getByText("Extra sections and display order").click();
  await page.getByRole("button", { name: "Add Projects" }).click();
  await page.getByLabel("Projects", { exact: true }).fill("Open Ledger");
  await page.getByRole("button", { name: "Move Projects up" }).press("Enter");
  await page.getByText("Design and page layout", { exact: true }).click();
  await page.getByLabel("Heading color").selectOption("Forest");
  await page.getByLabel("A4 margins").selectOption("Wide");
  for (const id of ["developer", "graduate", "compact", "minimal", "executive", "modern", "developer"]) {
    await layout.selectOption(id);
    assert.equal(await title.inputValue(), "Offline draft");
    assert.equal(await summary.inputValue(), "Synthetic summary");
  }
  await page.getByText(/Could not confirm save/).waitFor();
  await page.context().setOffline(false);
  await page.getByText("Saved", { exact: true }).waitFor();
  await page.reload();
  assert.equal(await title.inputValue(), "Offline draft");
  assert.equal(await layout.inputValue(), "developer");
  await page.locator(".resume-sheet").getByText("Open Ledger").waitFor();
  await page.getByText("Extra sections and display order").click();
  assert.equal(await page.getByLabel("Projects", { exact: true }).inputValue(), "Open Ledger");
  await page.getByText("Extra sections and display order").click();
  assert.equal(await page.locator(".resume-sheet").first().getAttribute("data-accent"), "Forest");
  await page.getByText("Design and page layout", { exact: true }).click();
  assert.equal(await page.getByLabel("A4 margins").inputValue(), "Wide");
  await page.getByRole("button", { name: "Reset design" }).click();
  await page.getByText("Saved", { exact: true }).waitFor();
  await page.setViewportSize({ width: 375, height: 812 });
  await title.fill("Browser draft");
  await page.getByRole("button", { name: "Undo" }).click();
  assert.equal(await title.inputValue(), "Offline draft");
  await page.getByRole("button", { name: "Redo" }).click();
  await page.getByRole("button", { name: "Preview", exact: true }).click();
  await page.getByText("Synthetic summary", { exact: true }).last().waitFor();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  assert.equal(await title.inputValue(), "Browser draft");
  await page.keyboard.press("Control+s");
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByText("Saved", { exact: true }).waitFor();

  const stale = await page.context().newPage();
  await stale.goto(page.url());
  await stale.getByLabel("Full Name").waitFor();
  await summary.fill("Updated summary");
  await save.click();
  await page.getByText("Saved", { exact: true }).waitFor();
  await stale.getByLabel("Résumé title").fill("Unpublished title");
  await stale.getByRole("button", { name: "Save", exact: true }).click();
  await stale.getByText(/newer version exists/).waitFor();
  assert.equal(await stale.getByLabel("Résumé title").inputValue(), "Unpublished title");
  await stale.close();
  await page.getByText("Preview saved version").click();
  await page.waitForURL("**/preview");
  await page.getByText("Updated summary", { exact: true }).waitFor();
  await page.getByText("Edit", { exact: true }).click();
  await page.getByRole("button", { name: "Version history" }).click();
  await page.getByRole("dialog").getByText("Synthetic summary", { exact: true }).waitFor();
  page.once("dialog", dialog => dialog.accept());
  await Promise.all([
    page.waitForEvent("load"),
    page.getByText("Restore version").click(),
  ]);
  assert.equal(await summary.inputValue(), "Synthetic summary");
  await page.getByText("My résumés").click();
  await page.getByRole("link", { name: "Import", exact: true }).click();
  const file = page.getByLabel("Résumé file");
  const upload = (name, mimeType, buffer) => file.setInputFiles({ name, mimeType, buffer });
  await upload("bad.pdf", "application/pdf", Buffer.from("Invalid PDF"));
  await page.getByText(/Choose a text-based PDF or a UTF-8/).waitFor();
  await upload("broken.pdf", "application/pdf", Buffer.from("%PDF-1.7\ntruncated"));
  await page.getByText(/Could not read this PDF/).waitFor();
  await upload("large.txt", "text/plain", Buffer.alloc(2000001));
  await page.getByText(/Select a non-empty file/).waitFor();
  await upload("valid.txt", "text/plain", Buffer.from("Casey Test\ncasey@example.com\nSkills: Java, SQL\nExperience\nDeveloper"));
  assert.equal(await page.getByLabel("Full Name").inputValue(), "Casey Test");
  assert.equal(await page.getByLabel("Job description").inputValue(), "Developer");
  assert.equal(await page.getByPlaceholder("Skill", { exact: true }).count(), 2);
  const sample = await page.context().newPage();
  await sample.setContent("<p>Taylor Example</p><p>taylor@example.com</p><p>Summary</p><p>Product designer</p>");
  assert.equal(await page.getByText("Write with AI").count(), 0);
  await upload("broken-replacement.pdf", "application/pdf", Buffer.from("Invalid PDF"));
  await page.getByText(/Choose a text-based PDF or a UTF-8/).waitFor();
  assert.equal(await page.getByLabel("Full Name").inputValue(), "Casey Test");
  page.once("dialog", dialog => dialog.accept());
  await upload("example.pdf", "application/pdf", await sample.pdf());
  await page.getByText("example.pdf", { exact: true }).waitFor();
  await sample.close();
  await page.getByText("Review imported details").waitFor();
  assert.equal(await page.getByLabel("Full Name").inputValue(), "Taylor Example");
  assert.equal(await summary.inputValue(), "Product designer");
  const before = await (await page.request.get("/api/resumes")).json();
  assert.equal(before.length, 1);
  assert.equal(before[0].title, "Browser draft");
  await title.fill("Imported test");
  await page.getByText("Save new draft").click();
  await page.waitForURL("**/resumes/*/edit");
  await page.getByText("My résumés").click();
  await page.getByText("Browser draft", { exact: true }).waitFor();
  const actions = name => page.getByRole("button", { name: "Actions for " + name, exact: true });
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByRole("button", { name: "List view", pressed: true }).waitFor();
  await actions("Browser draft").click();
  await page.getByRole("button", { name: "Version history", exact: true }).click();
  await page.getByLabel("Previous version").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByText("Duplicate", { exact: true }).click();
  await actions("Copy of Browser draft").click();
  await page.getByText("Rename", { exact: true }).click();
  await page.getByLabel("New title").fill("Edited copy");
  await page.getByText("Save title").click();
  await actions("Edited copy").waitFor();
  await page.getByRole("button", { name: "Grid view" }).click();
  await page.getByRole("button", { name: "Grid view", pressed: true }).waitFor();
  await actions("Edited copy").click();
  page.once("dialog", dialog => dialog.dismiss());
  await page.getByText("Delete", { exact: true }).click();
  await page.keyboard.press("Escape");
  for (const name of ["Edited copy", "Imported test", "Browser draft"]) {
    await actions(name).click();
    page.once("dialog", dialog => dialog.accept());
    await page.getByText("Delete", { exact: true }).click();
    await actions(name).waitFor({ state: "detached" });
  }
  await page.getByText(/Your saved résumés/).waitFor();
  await page.getByText("Sign out", { exact: true }).click();
  await page.waitForURL("**/login");
  await page.goto("/dashboard");
  await page.waitForURL("**/login");
});

test("a returning Google user can set a password once from mobile Settings", async t => {
  await startServer(t, origin);
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const helpers = (await createFixture().$context).test;
  const user = await helpers.saveUser(helpers.createUser({
    email: randomUUID() + "@example.com", emailVerified: true, name: "Example",
  }));
  t.after(() => helpers.deleteUser(user.id));
  await prisma.account.create({ data: {
    id: randomUUID(), userId: user.id, accountId: randomUUID(), providerId: "google",
  } });
  const context = await browser.newContext({ baseURL: origin, viewport: { width: 320, height: 812 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.goto("/settings");
  const login = new URL(page.url());
  assert.equal(login.pathname, "/login");
  assert.equal(login.searchParams.get("next"), "/settings");

  const { cookies } = await helpers.login({ userId: user.id });
  await context.addCookies(cookies.map(({ name, value }) => ({ name, value, url: origin })));
  await page.goto("/dashboard");
  assert.equal(await page.locator("input[type=password]").count(), 0);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByText(user.email).waitFor();
  await page.getByText("Google is connected.").waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const password = randomUUID();
  await page.locator("input[name=password]").fill(password);
  await page.locator("input[name=confirm]").fill(password);
  await page.getByRole("button", { name: "Set password" }).click();
  await page.getByText("You can sign in with your email and password.").waitFor();
  assert.equal(await page.locator("input[type=password]").count(), 0);
});
