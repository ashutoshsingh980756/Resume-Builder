# Resume Builder release review · KAN-16 and KAN-17

**Hold for approval.** A merge to main can publish to production through Vercel.
Review the exact PR commit and its checks before merging. Recheck after any change.

## Candidate and baseline

- Production is https://resume-builder-gilt-iota.vercel.app. Baseline main
  `faff35e` reported 35 script violations on home, 17 on login and 40 on templates.
  Reconfirm the current Vercel deployment ID before merging.
- No migration, secret or dependency change. Compare the applied Prisma checksums
  with the repository. The existing Prisma tooling overrides remain covered by
  the clean production dependency audit in CI.
- Keep scripts report-only. Keep same-origin print framing, base and object
  restrictions, HSTS, nosniff and uncached documents enforced. No additional
  script origins, inline or eval exceptions are required.
- Next 15 reads the CSP from the renderer request. Forwarding it from middleware
  failed on the hosted deployment. See [Next.js discussion 95259](https://github.com/vercel/next.js/discussions/95259).
  The production Webpack loader now sets the internal request policy and report-only
  response header together at the App Router page handler. It overwrites incoming
  policy values. The root layout forces dynamic rendering. Recheck this integration
  on each Next upgrade, especially before switching build tools or runtimes.
- The editor loads on the client to avoid preload links without nonces. Browser
  validation uses Zod's interpreter to avoid dynamic code generation.

## Hosted check

Run `CSP_TEST_ORIGIN=https://your-approved-host.example npm run test:headers`
with Playwright Chromium installed. Use a public, signed-out origin. This command
does not sign into protected previews. It checks the public pages and fails if
scripts lack matching nonces, even while the app remains usable.

Use `npm run test:browser` for the two-account rehearsal with disposable local
data. After approval, run `node tests/hosted-release.mjs` with the same production
origin in `CSP_TEST_ORIGIN` and `SMOKE_ACCOUNTS` pointing to a private temporary
JSON file outside the repo. Supply two empty test accounts with email and password
fields and addresses of the form `kan17-<uuid>@example.com`. The check intercepts
the print frame before the OS print dialog and counts script reports across the
authenticated flow. Remove only the provisioned test users and their credential
file even on failure. Verify that no user, session, credential or résumé remains.

## Before approval

1. Check KAN-7 and CI on the requested revision. On the hosted preview, load
   home twice, login and templates in a clean browser. Verify HTTPS, headers,
   distinct nonces and matching document.scripts nonce properties. Inspect
   browser policy violations, including during navigation and printing.
2. On the designated test system only, run KAN-12 through KAN-14 with controlled
   accounts and synthetic content. Check Google cancellation, linking and logout,
   mail delivery, link reuse and session revocation, and Gemini success and
   graceful failure. Simulate timeouts and quota errors without exhausting quota.
3. Confirm the target, auth origin and callback, stable auth secret, database,
   Google credentials, sender and Gemini key in the deployment settings.
   Record presence only. Confirm the backup owner, fresh recovery point,
   restore procedure and previous usable deployment in Vercel. Check migration
   status against the intended database. Stop on drift or pending migrations.
4. Record the approved commit, approver and rollback deployment in KAN-17.
   Obtain approval for the production smoke accounts before writing any data.

## After approval

Merge only the reviewed tree. Confirm Vercel reports the resulting main SHA and
target as ready. Repeat the HTTPS and header checks. With approved disposable
accounts, sign in, create, save, reload and print a synthetic résumé, verify a
second user cannot read or change it, then delete the fixture and sign out.
Review errors without copying personal data, tokens or request bodies.

If sign-in, ownership, persistence or loading fails, halt rollout and use Vercel
Rollback to restore the confirmed previous deployment. Repeat smoke checks.
This change needs no database reversal. Escalate suspected data loss to the
backup owner before restoring anything. Record the deployment URL, SHA, check
results, error summary and rollback outcome in KAN-17.
