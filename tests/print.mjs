import { readFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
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
  async function inspectDownload(id, count) {
    await page.goto("/resumes/" + id + "/edit");
    await page.getByLabel("Full Name").waitFor();
    await page.setViewportSize({ width: 320, height: 812 });
    const dialog = page.getByRole("dialog", { name: "Export résumé" });
    let requests = 0;
    let bytes;
    await page.route("**/api/export", async route => {
      requests++;
      const response = await route.fetch({ timeout: 60000 });
      bytes = await response.body();
      await route.fulfill({ response });
    });
    await page.getByRole("button", { name: "Export", exact: true }).click();
    await dialog.getByText("Check PDF").click();
    await dialog.locator("canvas").waitFor({ timeout: 65000 });
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth));
    assert.match(await dialog.locator("pre").innerText(), /García/);
    if (count > 1) {
      await dialog.getByText("Next", { exact: true }).click();
      await dialog.getByText(/Page 2 of/).waitFor();
    }
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByText("Download PDF").click()]);
    assert.equal(requests, 1);
    assert.deepEqual(await readFile(await download.path()), bytes);
    await page.unroute("**/api/export");
    await page.setViewportSize({ width: 1280, height: 800 });
    return bytes;
  }
  const { defaults } = loadTypeScript("../src/features/resume/design.ts");
  for (const templateId of loadTypeScript("../src/features/resume/catalog.ts").templateIds) {
    for (const count of [1, 15]) {
      const content = {
        ...(count === 1 ? { design: { ...defaults, accent: "Plum" } } : {}),
        projects: "Sample project", name: "Taylor García & Co", email: "taylor@example.com", phone: "", address: "Pune",
        summary: "Product engineer building accessible software.", skills: ["Design", "Testing"],
        experience: Array.from({ length: count }, (_, i) => ({
          jobTitle: "Position " + (i + 1), company: "Example", role: "",
          startDate: "2024", endDate: "2025",
          description: "Improved search results and reduced load times. ".repeat(4),
        })),
        education: [{ school: "Sample University", degree: "BSc", institution: "", startDate: "", endDate: "" }],
      };
      const { id } = await prisma.resume.create({ data: { userId: user.id, title: "Sample", templateId, content } });
      for (const format of ["docx", "pdf"]) {
        if (format === "docx") {
          const res = await context.request.post("/api/export", { data: { id, version: 1, format }, timeout: 60000 });
          assert.equal(res.status(), 200, templateId + " " + format);
          const bytes = await res.body();
          const parts = unzipSync(bytes);
          const xml = strFromU8(parts["word/document.xml"]);
          assert.equal(/<w:color w:val="682C5B"/i.test(xml), count === 1, templateId + " Word accent");
          assert.ok(xml.includes("Taylor García &amp; Co") && xml.includes("Position " + count));
          assert.ok(strFromU8(parts["word/_rels/document.xml.rels"]).includes("mailto:taylor@example.com"));
        } else {
          const bytes = await inspectDownload(id, count);
          const raw = bytes.toString("latin1");
          assert.ok(raw.startsWith("%PDF-") && raw.includes("mailto:taylor@example.com"));
          const pages = raw.match(/\/Type\s*\/Page\b/g)?.length;
          assert.ok(count === 1 ? pages === 1 : pages > 1);
        }
      }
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
        await page.getByRole("button", { name: "Export", exact: true }).click();
        await page.getByRole("button", { name: "Print", exact: true }).click();
        await page.waitForFunction(() => Boolean(window.printSample), null, { timeout: 5000 });
        await output.setContent(await page.evaluate(() => window.printSample));
        assert.equal(await output.locator("button,input,textarea,select,nav,img[src*=folded-r]").count(), 0);
        assert.equal(await output.getByText("Resume Builder", { exact: true }).count(), 0);
        assert.equal(await output.getByText("Sample project").count(), 1);
        assert.equal(await output.locator("h3").count(), count + 1);
        const headingColor = await output.locator("section h2").first().evaluate(el => getComputedStyle(el).color);
        assert.equal(headingColor === "rgb(104, 44, 91)", count === 1, templateId + " print accent");
        const name = [templateId, count, mode].join("-");
        const pdf = await output.pdf({ path: "print-samples/" + name + ".pdf", preferCSSPageSize: true, printBackground: true });
        const pages = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length;
        assert.ok(count === 1 ? pages === 1 : pages > 1, name);
      }
    }
  }
});
