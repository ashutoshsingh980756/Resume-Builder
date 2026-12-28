# Resume Builder redesign review

[Tracking epic KAN-72](https://resume-builder.atlassian.net/browse/KAN-72) · [Design plan](resume-builder-improvements.md)

## Review order

Each pull request compares against the preceding branch. Review in order. After a merge, restack the next change onto main and rerun CI on the resulting commit. Merging into main can deploy to production. Obtain release approval first.

| Issue | Pull request | Review focus |
| --- | --- | --- |
| KAN-73 | [47](https://github.com/ashutoshsingh980756/Resume-Builder/pull/47) | Folded R, public and signed-in navigation |
| KAN-74 | [48](https://github.com/ashutoshsingh980756/Resume-Builder/pull/48) | Interactive home preview and sign-in handoff |
| KAN-75 | [49](https://github.com/ashutoshsingh980756/Resume-Builder/pull/49) | Gallery filters and favorites |
| KAN-76 | [50](https://github.com/ashutoshsingh980756/Resume-Builder/pull/50) | Dashboard and full résumé library |
| KAN-77 | [51](https://github.com/ashutoshsingh980756/Resume-Builder/pull/51) | Editor, mobile panels and export |
| KAN-78 | [52](https://github.com/ashutoshsingh980756/Resume-Builder/pull/52) | Application board, list and submission history |
| KAN-79 | Final verification | Responsive, browser and print coverage |

## Application data safety

Deploy the compatible reader from commit `f24362d` separately before enabling Saved writes. Verify older Applied and Interviewing records still load. Confirm every serving instance accepts Saved before deploying the rest of phase 6. Keep the reader build available for rollback. A single squash deployment of phase 6 skips this checkpoint. Once a Saved row exists, rolling back to an older reader can break the application list. Preserve the rows and use the compatible build if writes need to stop.

## Local verification

Use a disposable migrated database and the [UI test setup](ui-checks.md). Run typecheck, lint, unit tests and a production build. Run test:ui, test:integration, test:browser, test:compatibility and test:print sequentially because they share a port.

- Inspect the generated phone and desktop captures. Chrome checks overflow around the navigation breakpoint, keyboard panel switching, focus, selected contrast pairs and requests during public demos.
- Firefox and WebKit cover reflow and autosave. Chrome exercises the application flow with fictional data. Check the submitted version after moving an application to Interviewing.
- Print checks use short and long examples from the editor and preview for eight templates. Inspect the generated PDFs for clipped text. The print frame should contain only résumé content.

## Remaining release gates

- [ ] On an approved staging build, verify old draft links, settings, password reset, live Google sign-in and AI, private sharing, public portfolios and PDF and Word downloads. Follow the [hosted checks](release-review.md).
- [ ] Check native 200% browser zoom, phone keyboard clearance and screen reader announcements for icon buttons and panel changes. The 640 CSS pixel test models the available width at 200% on a 1280 pixel screen.
- [ ] With consenting participants, compare the current release and candidate using the same fictional résumé. Record first-draft completion, seconds to reopen a specified draft and successful exports. Keep résumé content out of observations.
- [ ] Confirm CI on each final head, review any sign-in, accessibility, export or data-loss failures and record approval before production rollout.
