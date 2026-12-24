import assert from "node:assert/strict";

// Use a dedicated, signed-out page. Only return counts, never nonce values or URLs.
export async function checkScriptPolicy(page, origin) {
  await page.addInitScript(() => {
    window.scriptViolations = 0;
    document.addEventListener("securitypolicyviolation", event => {
      if (event.effectiveDirective.startsWith("script-src")) window.scriptViolations++;
    });
  });
  // An inbound policy must never determine the nonce used by the renderer.
  const supplied = "script-src 'nonce-dGVzdA=='";
  await page.setExtraHTTPHeaders({ "Content-Security-Policy": supplied });
  const seen = new Set(["dGVzdA=="]);
  const failures = [];
  for (const path of ["/login", "/templates", "/", "/"]) {
    const url = new URL(path, origin);
    const response = await page.goto(url.href);
    assert.equal(response.status(), 200, "Unexpected response on " + path);
    assert.ok(page.url() === url.href, "Unexpected redirect on " + path);
    const headers = response.headers();
    assert.match(headers["cache-control"], /no-store/);
    assert.match(headers["content-security-policy"], /object-src 'none'/);
    if (url.protocol === "https:") assert.match(headers["strict-transport-security"], /max-age=[1-9]/);
    const policy = headers["content-security-policy-report-only"];
    assert.match(policy, /'strict-dynamic'/);
    const nonce = policy.match(/'nonce-([^']+)'/)?.[1];
    assert.ok(nonce && !seen.has(nonce), "Expected a fresh nonce on " + path);
    seen.add(nonce);
    const counts = await page.evaluate(expected => ({
      total: document.scripts.length,
      unmatched: Array.from(document.scripts).filter(script => script.nonce !== expected).length,
      violations: window.scriptViolations,
    }), nonce);
    if (!counts.total || counts.unmatched || counts.violations) failures.push({ path, ...counts });
  }
  await page.setExtraHTTPHeaders({});
  assert.deepEqual(failures, [], "Script policy mismatches: " + JSON.stringify(failures));
}
