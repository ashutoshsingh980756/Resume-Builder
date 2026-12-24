# Resume Builder release review · KAN-16 and KAN-17

**Hold for approval.** A merge to main can publish to production through Vercel.
Review the exact PR commit and its checks before merging. Recheck after any change.

## Candidate and baseline

- Target for confirmation is https://resume-builder-gilt-iota.vercel.app.
  Baseline main is `f4d0f6516bf745148ae536c6098ce2c026d756b1`.
- No new migration, secret or schema change. Prisma stays on 6.16.2.
  The deepmerge-ts override crosses a major version. Verify a clean install,
  Prisma generation and deploy against disposable PostgreSQL as well as CRUD.
- On the baseline, Chrome reported script violations on home (26), login
  (20) and templates (29). The report-only nonce rotated, but the response
  scripts lacked it. Enforcing that policy could break hydration.
- Keep script restrictions report-only. Allow nonced Next.js startup scripts
  and their dynamically loaded chunks. No additional script origins or inline
  exceptions approved. Preserve same-origin framing for print, base-uri self,
  object-src none, HSTS, nosniff and private uncached HTML.

## Hosted check

Run `CSP_TEST_ORIGIN=https://your-approved-host.example npm run test:headers`
with Playwright Chromium installed. Use a public, signed-out origin. This command
does not sign into protected previews. It checks the public pages and fails if
scripts lack matching nonces, even while the app remains usable.

Forwarding a second request policy on preview 9f3b56b did not restore nonces.
That experiment was removed. Track [Next.js discussion 95259](https://github.com/vercel/next.js/discussions/95259)
and retest the hosting integration before enforcing script restrictions.
The baseline deployment dpl_C2L8d5jXHZjpkLUbpYrmkE6AkEWy was listed as a
rollback candidate. Reconfirm eligibility immediately before release.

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
