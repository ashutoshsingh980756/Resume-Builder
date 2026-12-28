import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { firefox, webkit } from "playwright";
import { setupAuth } from "./auth-fixture.mjs";
import { startServer } from "./server.mjs";

const { origin, createFixture } = setupAuth({ origin: "http://127.0.0.1:32191", mail: false });

async function checkWidths(page, route) {
  for (const width of [320, 375, 768, 1023, 1024, 1440]) {
    await page.setViewportSize({ width, height: 812 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, route + " overflows at " + width + "px");
  }
  await page.setViewportSize({ width: 375, height: 812 });
}

test("responsive pages and autosave", { timeout: 180000 }, async t => {
  await startServer(t, origin);
  const helpers = (await createFixture().$context).test;
  for (const engine of [firefox, webkit]) {
    await t.test(engine.name(), async t => {
      const browser = await engine.launch();
      t.after(() => browser.close());
      t.diagnostic(browser.version());
      const user = await helpers.saveUser(helpers.createUser({
        name: "Example Applicant", email: randomUUID() + "@example.com", emailVerified: true,
      }));
      t.after(() => helpers.deleteUser(user.id));
      const context = await browser.newContext({ baseURL: origin });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      let errors = 0;
      page.on("pageerror", () => errors++);
      await page.route("**/api/ai/description", route => route.fulfill({ status: 504, body: "{}" }));

      for (const path of ["/", "/templates", "/about", "/contact", "/login", "/register", "/forgot-password", "/reset-password"]) {
        assert.equal((await page.goto(path)).status(), 200, path);
        await checkWidths(page, path);
      }
      const { cookies } = await helpers.login({ userId: user.id });
      await context.addCookies(cookies.map(({ name, value }) => ({ name, value, url: origin })));
      for (const path of ["/dashboard", "/resumes", "/applications", "/settings", "/templates", "/upload", "/resumes/new?template=unknown"]) {
        assert.equal((await page.goto(path)).status(), 200, path);
        assert.equal(new URL(page.url()).pathname, path.split("?")[0]);
        await checkWidths(page, path);
      }
      await page.getByLabel("Full Name").waitFor();
      await page.getByRole("button", { name: "Design", exact: true }).click();
      const template = page.getByRole("combobox", { name: "Template", exact: true });
      assert.equal(await template.inputValue(), "classic");
      await template.selectOption("modern");
      await page.waitForURL("**/resumes/*/edit");
      await page.getByLabel("Full Name").waitFor();
      await page.getByText("Add Skill", { exact: true }).click();
      const skill = page.getByPlaceholder("Skill", { exact: true });
      await skill.fill("Design");
      await page.getByRole("button", { name: "Add", exact: true }).first().click();
      const job = page.getByLabel("Job description");
      await job.fill("Original job description");
      await page.getByText("Improve with AI", { exact: true }).click();
      await page.getByText(/AI took too long/).waitFor();
      assert.equal(await job.inputValue(), "Original job description");
      await page.getByText("Saved", { exact: true }).waitFor();
      await page.reload();
      await page.getByRole("button", { name: "Design", exact: true }).click();
      assert.equal(await template.inputValue(), "modern");
      await page.getByRole("button", { name: "Content", exact: true }).click();
      assert.equal(await skill.inputValue(), "Design");
      assert.equal(await job.inputValue(), "Original job description");
      await page.getByText("Preview saved version").click();
      await page.waitForURL("**/preview");
      await checkWidths(page, "preview");
      assert.equal(errors, 0, "Uncaught browser errors");
    });
  }
});
