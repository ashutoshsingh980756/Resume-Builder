import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { chromium } from "playwright";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";
import { startServer } from "./server.mjs";

const { origin, createFixture, prisma } = setupAuth({ origin: "http://127.0.0.1:32191", mail: false });

test("print each template from edit and preview", { timeout: 240000 }, async t => {
  await startServer(t, origin);
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  t.diagnostic(browser.version());
  const helpers = (await createFixture().$context).test;
  const user = await helpers.saveUser(helpers.createUser({
    email: randomUUID() + "@example.com", emailVerified: true,
  }));
  t.after(async () => {
    try { await helpers.deleteUser(user.id); }
    finally { await prisma.$disconnect(); }
  });
  const context = await browser.newContext({ baseURL: origin });
  const { cookies } = await helpers.login({ userId: user.id });
  await context.addCookies(cookies.map(({ name, value }) => ({ name, value, url: origin })));
  const page = await context.newPage();
  const output = await context.newPage();
  await output.emulateMedia({ media: "print" });
  await page.addInitScript(() => {
    window.print = () => {
      const css = Array.from(document.styleSheets, sheet =>
        Array.from(sheet.cssRules, rule => rule.cssText).join("\n")).join("\n");
      window.top.printSample = "<style>" + css + "</style>" + document.body.outerHTML;
    };
  });
  for (const templateId of loadTypeScript("../src/features/resume/catalog.ts").templateIds) {
    for (const count of [1, 15]) {
      const content = {
        projects: "Sample project", name: "Taylor Sample", email: "taylor@example.com", phone: "", address: "Pune",
        summary: "Product engineer building accessible software.", skills: ["Design", "Testing"],
        experience: Array.from({ length: count }, (_, i) => ({
          jobTitle: "Position " + (i + 1), company: "Example", role: "",
          startDate: "2024", endDate: "2025",
          description: "Improved search results and reduced load times. ".repeat(4),
        })),
        education: [{ school: "Sample University", degree: "BSc", institution: "", startDate: "", endDate: "" }],
      };
      const { id } = await prisma.resume.create({ data: { userId: user.id, title: "Sample", templateId, content } });
      for (const mode of ["edit", "preview"]) {
        console.log("Printing", templateId, count, mode);
        await page.goto("/resumes/" + id + "/" + mode);
        if (mode === "edit") await page.getByLabel("Full Name").waitFor();
        else await page.waitForFunction(() => Object.keys(document.querySelector("button") || {}).some(key => key.startsWith("__reactProps")));
        if (mode === "preview") {
          await page.getByText(count === 1 ? /About 1 page · A4/ : /About [2-9]\d* pages · A4/).waitFor();
          await page.getByRole("button", { name: "Zoom in" }).click();
          await page.getByRole("button", { name: "Fit" }).click();
        }
        await page.getByRole("button", { name: "Print", exact: true }).click();
        await page.waitForFunction(() => Boolean(window.printSample), null, { timeout: 5000 });
        await output.setContent(await page.evaluate(() => window.printSample));
        assert.equal(await output.locator("button,input,textarea,select").count(), 0);
        assert.equal(await output.getByText("Sample project").count(), 1);
        assert.equal(await output.locator("h3").count(), count + 1);
        const name = [templateId, count, mode].join("-");
        const pdf = await output.pdf({ path: "print-samples/" + name + ".pdf", preferCSSPageSize: true, printBackground: true });
        const pages = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length;
        assert.ok(count === 1 ? pages === 1 : pages > 1, name);
      }
    }
  }
});
