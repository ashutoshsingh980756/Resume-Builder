import assert from "node:assert/strict";
import { chromium } from "playwright";
import { checkScriptPolicy } from "./script-policy.mjs";

const origin = process.env.CSP_TEST_ORIGIN;
assert.ok(origin && origin.startsWith("https://") && new URL(origin).origin === origin,
  "Set CSP_TEST_ORIGIN to an HTTPS origin without a path, credentials or trailing slash");
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
try {
  await checkScriptPolicy(await browser.newPage(), origin);
} finally {
  await browser.close();
}
