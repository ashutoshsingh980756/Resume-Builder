import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { chromium } from "playwright";
import { setupAuth, loadTypeScript } from "./auth-fixture.mjs";
import { startServer } from "./server.mjs";

const { origin, prisma, createFixture } = setupAuth({ origin: "http://127.0.0.1:32191", mail: false });
const { resumeMockData } = loadTypeScript("../src/features/resume/sample.ts");

test("keyboard flow, reflow and synthetic screen samples", { timeout: 120000 }, async t => {
  await startServer(t, origin);
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  t.after(() => browser.close());
  const context = await browser.newContext({ baseURL: origin, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  async function check(name, path, ready) {
    const response = await page.goto(path);
    assert.equal(response.status(), 200, name);
    await page.getByText(ready, { exact: true }).first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 640, 768, 1023, 1024, 1025, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, name + " overflows at " + width + " by " + overflow);
      if (name === "home") {
        await page.waitForFunction(() => {
          const sample = document.querySelector(".resume-sheet");
          return sample && sample.getBoundingClientRect().right <= innerWidth - 12;
        });
      }
      if (width === 320 || width === 1440) {
        await page.screenshot({ path: "ui-samples/" + name + "-" + width + ".png", animations: "disabled" });
      }
    }
  }

  const privateRequests = [];
  const onRequest = request => {
    const path = new URL(request.url()).pathname;
    if (/^\/api\/(ai|resumes|applications|publications|export)(\/|$)/.test(path)) privateRequests.push(path);
  };
  page.on("request", onRequest);
  await check("home", "/", "Live preview");
  const sheet = page.locator(".resume-sheet").first();
  for (const [layout, selector, property] of [
    ["Modern", "aside", "backgroundColor"],
    ["Classic", "header h1", "color"],
    ["Creative", "header", "backgroundColor"],
  ]) {
    await page.getByRole("button", { name: layout, exact: true }).click();
    for (const name of ["Blue", "Navy", "Plum", "Rust", "Forest", "Teal"]) {
      const swatch = page.getByRole("button", { name, exact: true });
      await swatch.click();
      const expected = await swatch.locator("span").evaluate(el => getComputedStyle(el).backgroundColor);
      const actual = await sheet.locator(selector).evaluate((el, key) => getComputedStyle(el)[key], property);
      assert.equal(actual, expected, layout + " " + name);
      assert.equal(await sheet.locator("section h2").first().evaluate(el => getComputedStyle(el).color), expected);
    }
  }
  await page.getByRole("button", { name: /Job matching/ }).click();
  await page.getByText("Sample · Job matching").waitFor();
  await page.getByRole("button", { name: /AI writing/ }).click();
  await page.getByText("Sample · AI writing").waitFor();
  page.off("request", onRequest);
  assert.deepEqual(privateRequests, []);
  // Start keyboard navigation on a fresh document.
  await page.reload();
  await page.getByRole("link", { name: "Skip to content" }).waitFor({ state: "attached" });
  const ratios = await page.evaluate(() => {
    const theme = getComputedStyle(document.documentElement);
    function luminance(token) {
      const hex = theme.getPropertyValue("--color-" + token).trim().slice(1);
      const rgb = hex.length === 3 ? [...hex].map(c => c + c) : hex.match(/../g);
      return rgb.reduce((sum, channel, index) => {
        const value = parseInt(channel, 16) / 255;
        const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        return sum + linear * [0.2126, 0.7152, 0.0722][index];
      }, 0);
    }
    const pairs = [["surface", "brand"], ["surface", "muted"], ["surface", "ink"], ["surface", "danger"], ["mint", "teal"], ["surface", "teal"]];
    return pairs.map(([bg, fg]) => [fg, (luminance(bg) + 0.05) / (luminance(fg) + 0.05)]);
  });
  for (const [color, ratio] of ratios) assert.ok(ratio >= 4.5, color + " contrast " + ratio);
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  assert.ok(await skip.evaluate(node => document.activeElement === node && getComputedStyle(node).outlineStyle !== "none"));
  await page.keyboard.press("Enter");
  await page.locator("main:focus").waitFor();
  await check("gallery", "/templates", "Compare résumé templates");
  const opener = page.getByRole("button", { name: "Preview Modern" });
  await opener.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").waitFor();
  await page.keyboard.press("Escape");
  assert.ok(await opener.evaluate(node => document.activeElement === node));
  await page.getByRole("button", { name: "Favorite Modern", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "Favorite Modern", pressed: true }).waitFor();
  await page.getByRole("button", { name: "Favorites", exact: true }).click();
  assert.equal(await page.getByRole("article").count(), 1);
  await opener.click();
  const use = page.getByRole("dialog").getByRole("link", { name: "Use Modern" });
  assert.equal(await use.getAttribute("href"), "/login?next=%2Fresumes%2Fnew%3Ftemplate%3Dmodern");
  await page.keyboard.press("Escape");
  await check("login", "/login", "Welcome back");
  await check("register", "/register", "Create your account");
  await check("forgot", "/forgot-password", "Forgot your password?");
  await check("reset", "/reset-password", "Request a fresh reset link");
  const recovery = page.getByRole("link", { name: "Request a new link" });
  assert.equal(await recovery.getAttribute("href"), "/forgot-password");
  await check("help", "/contact", "Help and contact");
  await check("about", "/about", "Make your experience easy to see.");

  const helpers = (await createFixture().$context).test;
  const user = await helpers.saveUser(helpers.createUser({
    email: randomUUID() + "@example.com", name: "Sample Applicant", emailVerified: true,
  }));
  t.after(() => helpers.deleteUser(user.id));
  const { cookies } = await helpers.login({ userId: user.id });
  await context.addCookies(cookies.map(({ name, value }) => ({ name, value, url: origin })));
  await check("empty", "/dashboard", "Your saved résumés will appear here.");
  const rows = Array.from({ length: 20 }, (_, index) => ({
    userId: user.id, title: index === 2 ? "A".repeat(120) : "Design application " + (index + 1),
    templateId: ["modern", "classic", "creative"][index % 3], content: resumeMockData,
    updatedAt: new Date(Date.UTC(2026, 0, 25 - index)),
  }));
  await prisma.resume.createMany({ data: rows });
  await check("overview", "/dashboard", "Recent résumés");
  assert.equal(await page.getByRole("list", { name: "Saved résumés" }).getByRole("listitem").count(), 3);
  const latest = await page.getByText("Continue editing →").locator("..").getAttribute("href");
  await page.getByRole("link", { name: /View library/ }).click();
  await page.waitForURL("**/resumes");
  await check("library", "/resumes", "Design application 1");
  const workspace = page.getByRole("navigation", { name: "Workspace" });
  assert.equal(await workspace.getByRole("link").count(), 4);
  assert.equal(await workspace.locator('[aria-current="page"]').innerText(), "My résumés");
  assert.equal(await page.locator("main").count(), 1);
  assert.equal(await page.locator('link[rel="icon"]').first().getAttribute("href"), "/folded-r.svg");
  const search = page.getByRole("searchbox", { name: "Search résumés" });
  const items = page.getByRole("list", { name: "Saved résumés" }).getByRole("listitem");
  await search.fill("  DESIGN APPLICATION 1 ");
  assert.equal(await items.count(), 11);
  await page.getByRole("button", { name: "List view" }).click();
  await page.getByLabel("Sort résumés").selectOption("oldest");
  assert.ok((await items.first().innerText()).includes("Design application 19"));
  await search.fill("nothing matches");
  await page.getByText("Reset filters").click();
  assert.equal(await items.count(), 20);
  const recent = await items.first().getByRole("link").first().getAttribute("href");
  assert.equal(latest, recent);
  await page.setViewportSize({ width: 320, height: 800 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.goto("/applications");
  const button = name => page.getByRole("button", { name, exact: true });
  await page.getByRole("button", { name: "List", pressed: true }).waitFor();
  await button("Save a job").click();
  await page.locator('input[name="company"]:focus').waitFor();
  await page.getByLabel("Company").fill("Orchard Studio");
  await page.keyboard.press("Tab");
  await page.keyboard.type("Product designer");
  assert.equal(await page.getByLabel("Role", { exact: true }).inputValue(), "Product designer");
  assert.equal(await page.getByLabel("Submitted résumé").count(), 0);
  await button("Save job").click();
  await page.getByText("Orchard Studio · Saved").waitFor();
  await button("Edit").click();
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("Applied");
  await page.getByLabel("Submitted résumé").selectOption({ index: 1 });
  await button("Save application").click();
  await page.getByText(/Submitted version 1/).waitFor();
  await page.setViewportSize({ width: 1440, height: 900 });
  await check("applications", "/applications", "Orchard Studio · Applied");
  await page.getByRole("button", { name: "Board", pressed: true }).waitFor();
  await button("Edit").press("Enter");
  assert.equal(await page.getByLabel("Submitted résumé").count(), 0);
  assert.equal(await page.getByRole("option", { name: "Saved", exact: true }).count(), 0);
  await page.getByRole("combobox", { name: "Status", exact: true }).selectOption("Interviewing");
  await button("Save application").click();
  await page.getByText("Orchard Studio · Interviewing").waitFor();
  await page.getByText(/Submitted version 1/).waitFor();
  await check("settings", "/settings", "Account settings");
  await check("import", "/upload", "Import a résumé");
  const { id } = await prisma.resume.findFirstOrThrow({ where: { userId: user.id, title: rows[2].title } });
  await check("editor", "/resumes/" + id + "/edit", "Full Name");
  assert.equal(await workspace.count(), 0);
  await page.setViewportSize({ width: 375, height: 700 });
  const views = page.getByRole("navigation", { name: "Editor views" });
  for (const name of ["Preview", "Design", "Job review", "Content"]) {
    const control = views.getByRole("button", { name, exact: true });
    await control.press("Enter");
    await views.getByRole("button", { name, pressed: true, exact: true }).waitFor();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Version history" }).click();
  await page.getByText("No previous versions yet.").waitFor();
  await page.keyboard.press("Escape");
  await check("preview", "/resumes/" + id + "/preview", rows[2].title);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.getByRole("button", { name: "Zoom in" }).click();
  const region = page.getByRole("region", { name: "Scrollable A4 preview" });
  assert.ok(await region.evaluate(node => node.scrollWidth > node.clientWidth));
  await page.getByRole("button", { name: "Fit" }).click();
  assert.ok(await region.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
  assert.deepEqual(errors, []);
});
