# Privacy and terms review plan

Internal working notes for KAN-34. These notes describe the code paths for review. Keep the public footer unchanged until the owner approves the final text and supplies a working contact address.

## Data flow inventory

| Action | Where the data goes | Retention and follow-up |
| --- | --- | --- |
| Sign in | Better Auth uses PostgreSQL for accounts, sessions and verification records. Session fields include optional IP address and user agent. Google sign-in and email delivery via Resend depend on configuration. | Sessions are configured for 12 hours. Verification and reset links expire after 30 minutes. Confirm cleanup of expired records, email events and logs separately. |
| Start or edit | The editor sends title, template and structured content to the authenticated résumé API on Save or after an editing pause. PostgreSQL stores ownership, content, version and timestamps. | Up to 20 previous saves remain per résumé. Restoring a version makes another save. Confirm backup retention, access and deletion schedules. |
| Recover a tab | The editor can keep a copy of unsaved input in sessionStorage keyed by user and document, or by user and template before first save. | Successful save and explicit discard clear the associated entry. Sign-out attempts to remove recovery keys in the current tab. Review other tabs, blocked storage and browser session restoration. |
| Import | Browser code reads the selected text file or text-based PDF, extracts text and builds editable fields. Saving sends the reviewed fields to the résumé API. | The importer keeps the source text in page memory. Confirm production logging and monitoring exclude file content and field values. |
| Request writing help | The server forwards summary and skills or job title, employer, role and description, plus the requested style, to Google Gemini. The account quota stores a time window and count. | A user can dismiss the suggestion. Dismissal cannot undo the provider request. Confirm provider terms, retention, geographic processing and account settings before making public commitments. |
| Compare roles | The editor compares the pasted posting locally. Only accepted edits appear in a saved role copy. | The copy is an independent résumé. |
| Track jobs | Company, role, posting, status, notes, reminders and editable letters are private application records. | Deleting a résumé detaches the link. Separately saved letters remain until removed. Account deletion cascades to applications. |
| Export | The server generates a PDF or DOCX from an owned saved version. The PDF browser blocks networking. | Downloaded files remain under the recipient’s control. |
| Share | After preview and confirmation, store only selected sections and display settings. Private links use a random bearer token delivered in a URL fragment and exchanged in a POST. Only a digest is stored. Public portfolios may be indexed. | One frozen snapshot per sharing mode. Revoke, unpublish or delete the résumé to remove access. Previously copied files, open views and search results may persist. Never log tokens or request bodies. Review free text for embedded personal details. |
| Print | The browser opens its print flow. The user chooses a print destination or PDF. | Explain that downloaded copies and printer queues remain outside the app’s deletion flow. |
| Delete a résumé | The server checks ownership and deletes the selected record. Its saved revisions cascade with it. | Other copies remain independent. Confirm backup expiration, tab recovery and account-level deletion procedures with operations. |

## Review before publishing

1. The owner identifies the operator, supported regions, intended audience, contact channel, vendors and actual hosting configuration. Replace the placeholder contact before linking a notice.
2. Operations verifies the deployed database, logs, telemetry, cookies, data export and deletion process against this inventory. Record retention windows and who can respond to requests.
3. The owner and legal reviewer agree on privacy language and terms for user content, acceptable use, account closure, service availability, optional writing assistance and accuracy review. Record unresolved decisions and approval dates.
4. After approval, add public privacy and terms routes with effective dates, footer links and keyboard navigation. Test both guest and signed-in views. Recheck the inventory when vendors, storage or account behavior change.

## Source paths

- [Account configuration](../src/server/auth/auth.ts) and [schema](../prisma/schema.prisma)
- [Draft recovery](../src/features/resume/useResumeDraft.ts), [sign-out](../src/features/auth/components/LogoutButton.tsx) and [repository](../src/server/resume/repository.ts)
- [Import](../src/features/resume/ImportResume.tsx), [writing assistance](../src/features/ai/AIAssistButton.tsx) and [provider call](../src/server/ai/description.ts)
- [Print and preview](../src/features/resume/Workspace.tsx)
