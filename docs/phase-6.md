# Phase 6 · Inspect exported files and improve résumé feedback

**Goal** — Let applicants inspect what they are sending and make informed edits without losing the saved version. Preserve the Phase 5 direct download and print actions.

| Order | Deliverable | Estimated effort |
| --- | --- | --- |
| 1 | [KAN-59](https://resume-builder.atlassian.net/browse/KAN-59) · PDF inspection and page checks | 5–8 developer days |
| 2 | [KAN-60](https://resume-builder.atlassian.net/browse/KAN-60) · Extracted text and parsing guidance | 3–5 developer days |
| 3 | [KAN-61](https://resume-builder.atlassian.net/browse/KAN-61) · Field-level writing feedback | 3–5 developer days |

These are planning estimates for one developer including automated tests. KAN-60 depends on the PDF inspection work. KAN-61 can proceed independently. No new schema or AI provider is expected.

## KAN-59 · Preview the exact download

- Add an optional **Check PDF** action to the Export dialog. Keep the fast A4 estimate in the live editor. Request one PDF through the existing authenticated export endpoint with owner, document ID and confirmed revision.
- Keep the returned Blob in memory. Send a separate byte buffer to the PDF.js worker and use the original Blob for the download. Share worker setup with `extractText.ts`. Leave its upload limits in place for untrusted imports. Render thumbnails on demand and dispose of canvases, workers and object URLs when the dialog closes or the account or revision changes.
- Distinguish a failed export from a failed inspection. If inspection fails, allow downloading the original file. If the server reports a stale version, discard the result and ask for a reload. Ignore late responses after edits or navigation.
- Flag blank pages and sparse final pages with dismissible suggestions. Compare against fixtures before selecting a threshold. Never shorten text automatically. Let users try tighter spacing, undo it, or intentionally keep a second page. A design change must save before checking again.
- Verify identical preview and download bytes, one render per check, stale-version recovery and readable thumbnails at 320 px. Cover all eight templates with one-page and multipage examples and a deliberate blank final page.

## KAN-60 · Make reading order visible

- Show page-by-page extracted text next to the PDF. Preserve extraction order and line boundaries. Mark possible missing contact details only when the saved version includes them. Give a keyboard-accessible jump to the matching editor section.
- Include a side-by-side example for sidebar ordering and a fallback for image-only files. Explain that parsers vary. Keep checks advisory and dismissible. Never promise an ATS result or send extracted text to analytics.
- Test diacritics, mixed scripts, wrapped links, sidebar skills, missing contact text and empty extraction. Verify the viewer still downloads the original PDF on worker failure.

## KAN-61 · Make feedback actionable

- Extend `compare.ts` to associate tips with a field and entry, including repeated job titles. Recompute targets after section moves, deletions and undo. Use the Phase 5 Job review navigation to reveal the exact input and select the affected passage.
- Separate missing evidence from possible wording differences. Give one actionable prompt per issue, support dismissal and require explicit acceptance before changing text. Never invent achievements, figures or credentials.
- Test duplicate phrases, multiple experience entries, hidden optional sections and keyboard focus. Verify switching views preserves the posting and manual edits.

## Release checks

Use synthetic data and the existing isolated PostgreSQL and browser suites. Test keyboard operation, zoom, report-only CSP, print, download errors and account isolation. Confirm shared links and logged-out pages never expose draft diagnostics. Verify preview deployments before merging each ticket.

For a usability check, ask five applicants to find a draft among 20, inspect an intentional reading-order issue and export the latest revision. Target four of five finding the draft within 20 seconds and locating the issue unaided. Any stale download blocks release. Collect task times and outcomes only with consent. These targets have yet to be measured with real users.
