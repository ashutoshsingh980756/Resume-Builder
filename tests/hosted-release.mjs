import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { checkRelease } from "./release.mjs";

// Only use approved, empty, short-lived accounts. Never print credentials or page contents.
const baseURL = process.env.CSP_TEST_ORIGIN;
assert.equal(baseURL, "https://resume-builder-gilt-iota.vercel.app");
const accounts = JSON.parse(await readFile(process.env.SMOKE_ACCOUNTS, "utf8"));
assert.equal(accounts.length, 2);
assert.notEqual(accounts[0].email, accounts[1].email);
for (const account of accounts) assert.match(account.email, /^kan17-[a-f0-9-]+@example\.com$/);

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
try {
  await checkRelease(browser, baseURL, accounts);
} catch (error) {
  // Playwright call logs can contain the arguments of fill().
  console.error("Hosted release check failed", error.name);
  process.exitCode = 1;
} finally {
  await browser.close();
}
