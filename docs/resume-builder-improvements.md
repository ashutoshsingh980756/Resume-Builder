# Resume Builder redesign plan

The selected direction is the [hybrid interface](prototypes/resume-builder-final.html) with the [Folded R mark](../public/folded-r.svg). The [logo preview](prototypes/resume-builder-logos.html) shows the combination. Keep the name **Resume Builder** and treat the icon as replaceable. The approved direction covers the design. The routes, storage choices, and estimates below are proposals.

**First milestone** — A visitor picks a layout and color, signs in, edits a real draft, checks the PDF and downloads it. A returning user can find the draft and continue without losing work. Use this journey to decide what ships first.

[Jira epic KAN-72](https://resume-builder.atlassian.net/browse/KAN-72) tracks the seven changes below.

## Delivery sequence

Estimates assume one developer familiar with the repository. Each row includes implementation and targeted tests. The final row covers cross-feature testing. Estimates exclude review wait time.

| Order | Work | Developer days | Depends on |
| --- | --- | ---: | --- |
| [KAN-73](https://resume-builder.atlassian.net/browse/KAN-73) | Shared styling, Folded R and navigation | 2–3 | — |
| [KAN-74](https://resume-builder.atlassian.net/browse/KAN-74) | Homepage, live preview and sign-in handoff | 4–6 | [KAN-73](https://resume-builder.atlassian.net/browse/KAN-73) |
| [KAN-75](https://resume-builder.atlassian.net/browse/KAN-75) | Template gallery and favorites | 2–4 | [KAN-74](https://resume-builder.atlassian.net/browse/KAN-74) |
| [KAN-76](https://resume-builder.atlassian.net/browse/KAN-76) | Overview and résumé library | 3–4 | [KAN-73](https://resume-builder.atlassian.net/browse/KAN-73) |
| [KAN-77](https://resume-builder.atlassian.net/browse/KAN-77) | Editor, review and mobile controls | 4–6 | 1–2 |
| [KAN-78](https://resume-builder.atlassian.net/browse/KAN-78) | Applications board and details | 3–5 | [KAN-73](https://resume-builder.atlassian.net/browse/KAN-73) |
| [KAN-79](https://resume-builder.atlassian.net/browse/KAN-79) | Regression testing and rollout | 2–3 | 1–6 |

**Total** — 20–31 developer days. Review the first milestone after steps 1–2 using the existing editor and export flow. Complete the remaining screens in separate changes that can be reviewed and reverted independently.

## 1 · Identity and navigation

- [ ] Use one shared Folded R component and favicon. Pair the icon with the Resume Builder wordmark in the public header, footer, guest screens and workspace. Preserve the icon’s original teal and blue paths. Keep branding off the applicant’s document.
- [ ] Update `src/styles/tokens.css` and `controls.css`. Keep Geist, navy text #102844, ocean blue actions #0866C6, teal accents #006E65, mint selection #E2F6EF and white surfaces. Scope app styling separately from résumé typography and export CSS.
- [ ] Refactor the global header and footer in `src/app/layout.tsx` into public, workspace and focused editor layouts. Retain the skip link, one main region, account settings, sign-out, help and public sharing routes. Keep the gallery accessible to guests.
- [ ] Use a desktop sidebar and mobile bottom navigation for Overview, My résumés, Templates and Applications. Keep account actions accessible on phones. Avoid showing workspace navigation over the editor or print preview.

**Accept when** the wordmark fits at 320 px, the favicon reads at 16 and 32 px, keyboard focus is visible and each route shows one appropriate navigation layout.

## 2 · Homepage and creation flow

- [ ] Follow the approved order. Hero with live preview → How it works → interactive feature examples → four featured templates → Why Resume Builder → FAQs → final action and footer. Keep the gallery separated from the hero. Use sign-in for guests and Open workspace for authenticated users.
- [ ] Use the actual `ResumeViewer`, catalog and fictional sample data. Offer Modern, Classic and Creative with six color choices. Render the selected preview on demand. The real Modern layout has a sidebar. Show that layout on the homepage so the editor matches.
- [ ] Extend `design.ts`, design controls and document styles for Teal, Blue and Rust. Reuse Navy, Forest and Plum. Preserve Default and Charcoal for existing drafts. Check the actual heading colors in preview, PDF and print. Document any Word formatting differences.
- [ ] Update `src/features/auth/auth-paths.ts` and the new résumé page together. Allow only recognized template and accent values, preserve them through password and Google sign-in, and initialize the new draft with both. Keep old template-only links working. Reject external destinations and unexpected parameters.
- [ ] Keep import connected to `/upload`. Use fictional examples for AI writing, keyword comparison, application tracking and PDF review. Never copy sample achievements into new drafts. Replace demo FAQs with actual product behavior. Offer manual editing when writing assistance is unavailable.

**Accept when** a guest selects Creative and Plum, signs in and sees both choices on a fresh draft. After saving, reloading and exporting, the selection remains. Repeat while signed in and verify that import still works independently.

## 3 · Template selection

- [ ] Add category metadata to the existing eight entries in `src/features/resume/catalog.ts`. Use the same source for filters, full previews, homepage cards and the editor. Provide a direct route from each preview to starting a draft.
- [ ] Add keyboard-accessible favorites and an empty state. Proposed first release stores only template IDs on this device, scoped by account with a separate guest set. Label the scope and handle unavailable storage. Defer cross-device sync.
- [ ] Avoid rendering every full document on initial page load. Keep the enlarged preview accurate and restore focus to the triggering card when closed.

**Accept when** all eight layouts remain reachable, favorites survive a refresh within the same account and signing out does not expose another user’s selections.

## 4 · Overview and library

- [ ] Keep `/dashboard` as the sign-in destination. Show the latest edited draft, upcoming reminders, recent résumés and New résumé / Import actions. Use actual counts and correct singular forms. Use “Recently edited” because current library data records updates, not opens.
- [ ] Move the full library to a proposed `/resumes` route. Reuse `ResumeLibrary`, including search, sorting, grid/list views and draft actions. Update internal links and the sign-in destination list. Keep old dashboard links valid.
- [ ] Improve `TemplateThumbnail` using layout-specific illustrations first. The list API returns metadata only. Avoid fetching full private documents for every card. Show useful first-run, empty, loading and retry states.

**Accept when** a user with zero drafts can start or import, and a user with 20 drafts can find, copy and reopen the correct version using only the keyboard.

## 5 · Editor and export

- [ ] Simplify `Workspace.tsx` around a visible save state, undo/redo, preview and export. Keep manual save, version history, sharing and portfolio publishing reachable. Preserve autosave, unsaved-change warnings and conflict handling.
- [ ] Group fields into collapsible sections. Retain Content, Design and Job review. Open and focus the relevant field on validation errors or review links. Preserve section order, AI assistance and role-specific copies.
- [ ] Keep live preview beside editing on wide screens. Use Content, Design, Review and Preview on phones without duplicating the workspace dock. Check virtual keyboard clearance, long titles and zoom.
- [ ] Reuse the existing PDF inspection, extracted text, PDF, DOCX and print paths. Distinguish estimated editor layout from the exact PDF. Keep direct download available.

**Accept when** switching panels, restoring revisions and changing styles preserve draft content. Test one-page and multipage examples across all eight templates. No app navigation, logo or demo content appears in exports.

## 6 · Applications

- [ ] Extend `src/features/applications/model.ts` with Saved before Applied. Preserve Applied, Interviewing, Offered and Rejected. The database stores a string and the server validates reads. Deploy compatible readers before enabling Saved writes. Do not roll back to readers that reject Saved rows.
- [ ] Add Board and List views to `Tracker.tsx`. Default to List on phones. Let users change stage through a labeled control, including by keyboard. Keep rejected roles discoverable.
- [ ] Add a detail panel for company, role, description, notes, reminders, cover letter and résumé version. Allow saving before applying without recording a submission. Support attaching a confirmed version on application, extending the update path where needed. Never silently replace the submitted version with a later edit.

**Accept when** a user can save a role, apply with a chosen version, edit the draft, then return to the recorded submission. Handle expired history with a clear message. Verify the new stage, reminders and counts after refresh.

## 7 · Release checklist

- [ ] Capture a baseline before changing shared styles. Update `tests/ui.mjs` for new copy and routes while preserving its keyboard, focus and overflow assertions. Add coverage for gallery filters, sign-in handoff, editor panel switching and Saved applications.
- [ ] Run type checking, unit tests and production build. Follow [UI checks](ui-checks.md) for isolated database setup and run browser, UI, compatibility and print suites separately. Include integration tests for account separation and submission history.
- [ ] Inspect 320, 375, 768, 1024 and 1440 px layouts, plus widths on both sides of the navigation breakpoint. Test keyboard-only navigation, reduced motion, 200% zoom and screen reader names for icon controls.
- [ ] Review staging with fictional data. Confirm existing draft links, settings, password reset, private sharing, public portfolios and downloads still work. Check that the homepage does not fetch private drafts or call an AI provider.
- [ ] Compare first-draft completion, time to reopen a draft and successful export against the baseline in observed sessions. Record task outcomes without résumé text. Resolve data loss, sign-in loops, inaccessible controls and export regressions before rollout.

## Later options

Consider a standalone cover letter library, a sharing center and role-specific examples after the core flow is stable. Existing cover letters and sharing remain available during the redesign. Revisit the mark after testing recognition at small sizes.
