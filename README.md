# Resume Builder

A resume-building app with live template previews and an AI writing assistant, built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Prisma, and the Vercel AI SDK (Google Gemini).

## Features

- **Template gallery** — pick from Classic, Modern, Creative, Executive, Developer, Graduate, Minimal and Compact, each shown as a live-rendered preview (not a static screenshot)
- **Resume editor** — form-based editing of personal details, summary, skills, experience, and education, with a live preview panel side by side
- **AI writing assistant** — "Write with AI" / "Improve with AI" buttons on the summary and each experience description, with suggestions from Gemini
- **Resume templates** render as plain React components, so what you see while editing is what you get
- **Private drafts** — save from the editor, reopen from the dashboard, change templates, preview, print or delete. Edits autosave after a 1.5 second pause. Manual Save remains available.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Forms & validation | Controlled React inputs and Zod |
| Database ORM | Prisma (PostgreSQL) |
| AI | Vercel AI SDK (`ai`) + `@ai-sdk/google` (Gemini) |
| Testing | Jest + React Testing Library |

## Getting Started

### 1. Install dependencies

```bash
npm ci
```

### 2. Set up environment variables

Use Node.js 22.19 or later in the 22.x series. Copy missing keys from `.env.example` without overwriting existing secrets. For writing assistance, set `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local` and restart Next.js. The server also accepts `GEMINI_API_KEY` as a fallback. Google sign-in credentials only handle authentication. Without a Gemini key the editor disables AI writing and manual editing stays available. If Google rejects the key, replace it with a valid key from [Google AI Studio](https://aistudio.google.com/apikey). Check for an overriding environment variable before restarting.

### 3. Local registration and login

With PostgreSQL tools (`initdb`, `pg_ctl`, `psql`, `createdb`) on your PATH, run these commands from the project root.

```sh
npx prisma generate
npm run db:local
npm run dev
```

Open [Register](http://localhost:3000/register). Local password signup signs you in immediately. Use [Login](http://localhost:3000/login) after signing out. No mail provider or Google credentials are required. Email addresses remain unverified. Password recovery needs a configured mail provider.

The database runs through a private Unix socket under the ignored `.local-db/` directory. Run `npm run db:stop` to stop it and `npm run db:local` to start it again after a restart. Data persists across restarts. The setup script migrates only this database and creates `.env.development.local` if absent. Existing files are preserved. Restart Next.js after changing the environment. With both services running, `node --test tests/local-auth.mjs` checks the local flow with a disposable user.

To test on your private network, set `LOCAL_AUTH_ORIGIN` in `.env.development.local` to the exact network URL printed by Next.js, including the port. Keep `BETTER_AUTH_URL` on localhost. Update the network URL if your IP changes and restart the development server. Use disposable accounts for LAN tests over HTTP.

The local exception requires development mode, `LOCAL_PASSWORD_AUTH=true`, a localhost application URL and the project-specific database URL. Production still requires verified email.

### Optional Google sign-in and verified email environments

1. Set `DATABASE_URL` to the intended PostgreSQL database. Prisma CLI reads `.env` and Next.js prioritizes `.env.local`. Keep one definition in `.env` or export the same URL to both processes. Check the target before migrating.
2. Set `BETTER_AUTH_URL=http://localhost:3000` and generate a private `BETTER_AUTH_SECRET` with `openssl rand -base64 32`. Keep it stable across deployments.
3. For Google sign-in, configure the consent screen and create a **Web application** OAuth client in [Google Cloud](https://console.cloud.google.com/auth/clients). Add your test users if the app is in testing mode. Register the exact redirect URI `http://localhost:3000/api/auth/callback/google`. For production use a separate client with your HTTPS origin and the same callback path.
4. Save `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` or the deployment secret store. Never prefix these settings with NEXT_PUBLIC_.
5. Google users can set a password in Settings (`/settings`) within 15 minutes of signing in, then use email and password on later visits. For standalone email registration and password recovery, set `RESEND_API_KEY` and `EMAIL_FROM` using a verified sender in Resend. Verification and password reset links expire after 30 minutes. Passwords must contain 5 to 124 characters. Sign in again to resend verification for an unverified account. Google and password authentication are independently enabled and accounts are not automatically linked.
6. Generate the client and apply the migration to a new database or an existing database with compatible Prisma migration history.

```bash
npx prisma generate
npx prisma migrate deploy
```

Restart the app after configuration changes. Visit `/register` or `/login`, continue with Google, check the dashboard, sign out and confirm that revisiting `/dashboard` redirects to login. Repeat with the same identity to check returning sign-in. Missing provider credentials disable the corresponding option.

## Project structure

| Directory | Responsibility |
| --- | --- |
| `src/app/(public)` | Homepage, template gallery, About and Contact |
| `src/app/(guest)` | Sign-in, registration and password recovery |
| `src/app/(protected)` | Dashboard, account settings, résumé pages and résumé import |
| `src/app/api` | HTTP endpoints for Better Auth, résumés and AI |
| `src/features/auth` | Auth forms, browser client, callback allowlist and password policy |
| `src/features/resume` | Editor, draft state, validation, template catalog, renderers and gallery sample |
| `src/features/ai` | Writing assistant UI and request schema |
| `src/components/layout` | Header, navigation and footer. Navbar reads the session on the server. Navigation handles menu state and keyboard focus in the browser. |
| `src/components/ui` | Feature-independent controls. Use ActionLink for destinations and Button for actions. Buttons default to type="button". |
| `src/styles` | Shared Tailwind theme in tokens.css, form and action styles in controls.css, base styles and page layout in globals.css |
| `src/server` | Session checks, HTTP guards, Prisma, owner-scoped queries and AI provider access |
| `src/config/env.server.ts` | Server configuration validation and trusted origins |
| `prisma` | PostgreSQL schema and versioned migrations |
| `tests` | Integration tests. Unit tests live beside the modules they exercise. |

Use `@/` for source imports and `@public/` for static assets. Keep client components independent of server modules. Use type-only imports for shared types. Pages compose feature components and call server queries directly. Browser mutations go through route handlers. Route groups organize URLs. Each private page must call `requireUser` or an authenticated loader, and API handlers must check the session independently.

Keep feature-specific controls and validation under `src/features/<feature>`. The app uses locally served Geist. ResumeViewer sets `font-document` so templates can control their own typography in the gallery, editor and PDF. Run `npm run test:print` after changes to shared styles.

To add a template, define its ID and metadata in `features/resume/catalog.ts`, register its layout in `templates.ts`. The gallery, workspace and callback allowlist share the catalog. Classic is the fallback. Keep persisted content compatible when extending `schema.ts` or migrate existing JSON before requiring new fields.

## Data and API contracts

- `GET /api/resumes` lists the current user's draft IDs, titles, template IDs, versions and edit times, newest first. The dashboard in `src/features/resume/library` renders template thumbnails from this metadata. Rename and duplicate load only the selected draft and check its version. `POST /api/resumes` creates a draft with `title`, `templateId` and `content`. The server returns its ID and version.
- `GET`, `PUT` and `DELETE /api/resumes/[resumeId]` require ownership. Missing and unowned IDs both return 404. PUT requires the entire draft and its latest version. A stale update returns 409 and leaves the newer record intact. A conflicting edit stays local until you copy or discard it.
- Résumé bodies are limited to 128 KiB. Zod validates the nested content before persistence. The database stores ownership and version separately from the JSON. The gallery sample never populates a new draft.
- `POST /api/ai/description` sends the selected text and relevant skills or job details to Gemini 3.1 Flash Lite with minimal thinking when the user activates writing assistance. The response is applied once generation succeeds. The server permits 20 generation attempts per account per UTC clock hour across all instances. A provider failure consumes an attempt. Limits are 16 KiB per request, 4,000 characters of existing text, 60 skills and 512 output tokens. Server timeout is 18 seconds.
- Write JSON using `Content-Type: application/json`. Anonymous calls return 401, disallowed origins 403, malformed fields 400, oversized requests 413, unsupported content types 415 and exhausted quotas 429. Missing configuration or provider overload returns 503. Provider failures return 502 and timeouts return 504.
- Import accepts text PDFs or plain text and creates a new résumé only after review. Print uses the browser's print dialog, including Save as PDF where available.
- **Export → Check PDF** requests the saved revision once. PDF.js reads a copy in the browser. Download rechecks ownership and version before using the original bytes, even if inspection failed. Closing the dialog or editing the draft clears the review. A final page after page one with fewer than 150 non-whitespace characters triggers an optional spacing suggestion. The editor's Undo restores the previous design.
- **Job review** uses local wording checks. Select a highlighted passage to review it in the editor. The checks compare exact terms and repeated phrases. They cannot establish qualifications or predict how a hiring system will parse the PDF.

## Operations and checks

Keep secrets in the deployment secret store or ignored local environment files with owner-only permissions (0600). Keep the local database directory private (0700). Preserve its path because the development sign-in exception checks it. Stop PostgreSQL with `npm run db:stop` before moving a workspace. Never manually remove a live socket or lock file. Only public assets belong in `public/`.

Production requires HTTPS, a PostgreSQL URL, a stable secret of at least 32 characters and a valid application origin. Missing or invalid core configuration disables authentication. Set the exact browser origin including port. Security headers in `next.config.ts` restrict framing, object embedding, base URLs and browser capabilities. The enforced policy allows same-origin print frames. Script restrictions run in report-only mode. Review deployment-level headers before enabling a stricter script policy.

Run the following checks with Node 22 and a disposable PostgreSQL database. Export `TEST_DATABASE_URL` to that database first. The integration command starts a loopback production server on port 32191 and uses synthetic accounts. It requires a fresh build.

```sh
npm run lint
npm run typecheck
npm test -- --runInBand
DATABASE_URL="${TEST_DATABASE_URL:?Set a disposable test URL}" npx prisma validate
DATABASE_URL="${TEST_DATABASE_URL:?Set a disposable test URL}" npx prisma migrate deploy
npm run build
npm run test:integration
```

CI provisions PostgreSQL and runs these checks on main and pull requests. By default tests use synthetic credentials. To make one live Gemini request using synthetic skills, run `TEST_LIVE_GEMINI=true npm run test:integration` with the same disposable database and a configured Gemini key. This may use paid quota. For release verification, check real provider sign-in, email delivery, generated text and browser print output in a configured environment.

### Browser regression tests

After building and migrating a disposable TEST_DATABASE_URL as above, run
`npx playwright install chromium` and `npm run test:browser`. To use an installed
Google Chrome, set `BROWSER_CHANNEL=chrome`. Run separately from integration tests
because both start a production server on port 32191. The test creates two synthetic
users, signs in with passwords, intercepts AI requests and deletes the accounts
afterwards. CI runs in headless Chromium with no saved cookies, traces or videos.

For print regression checks run `npm run test:print` under the same conditions.
It checks one-page and multipage exports across all eight templates at 320 px and
compares downloaded bytes with the response used for inspection.
It captures the print frame at the browser print call, then renders its HTML and CSS
as A4 in Chromium. Inspect the synthetic PDFs under print-samples/ for clipping,
page breaks and margins. This does not exercise native printer drivers.
[Chrome 159 preview samples](docs/print-samples.png) show Classic, Creative and
Modern in order, each with one short page followed by a three-page example.

### KAN-16 release checks

Keep script restrictions in report-only mode until the deployed HTML passes
the [release checks](docs/release-review.md). Next.js should nonce bootstrap
scripts and load chunks via strict-dynamic. Existing base, object and frame
restrictions stay enforced. Development retains hot reload.

Run `npm audit --omit=dev --audit-level=high` after a clean install.
The Prisma 6.16.2 configuration package pulled in vulnerable versions of
[deepmerge-ts](https://github.com/advisories/GHSA-ggr8-5vv4-36mx) and
effect. Scoped overrides address the four production audit findings without
changing Prisma or the database schema. Revisit both pins on Prisma upgrades
and rerun generation, migrations and the integration suite.

### Draft recovery

Apply the creation_key migration before deploying. Retried creates reuse a UUID
scoped to the owner. Network failures trigger backoff and reconnect retries.
The editor keeps unsaved text in sessionStorage for this tab, account and draft
(or new template). Recovery requires available browser storage. Explicit sign-out
clears this tab’s copies. Close the tab on a shared computer. A different server
version stops automatic writes. Copy local text before discarding it.

### Version history

Apply the revisions migration before rolling out the editor. Each successful update
archives the previous saved title, template and content in the same transaction.
The latest **20 previous versions** are retained per résumé, in addition to the
current save. History starts on the first update after migration. From a saved
editor, open Version history, preview a timestamped save and confirm Restore
version. Restoration uses the regular version-checked PUT and creates a new
save. A concurrent change stops the restore. Deleting the résumé or its owner
also deletes all associated revisions.

### Import a résumé

Open Import from the dashboard. Choose a UTF-8 .txt or text-based .pdf file
up to 2 MB (2,000,000 bytes), 60,000 characters and 20 PDF pages. Files are
read locally in the browser. PDF.js runs from the application origin. No
original document or temporary file is sent to the server. The importer
recognizes common English headings and suggests contact details and skills.
Review the extracted text, especially for multi-column documents. Separate
job and education entries manually. Image-only scans need OCR first.
Selecting another file replaces the unsaved review. Save new draft sends only
the edited fields through the normal authenticated API. Existing drafts remain
unchanged.

Run `npx playwright install firefox webkit` and `npm run test:compatibility`
to check guest pages, signed-in routes, responsive layouts, template fallback,
autosave and recovery from an AI timeout. Use the same disposable database and
production build as the other browser tests. Run each command separately since
the test servers share a port.

### Registering résumé layouts

In `src/features/resume`, add an ID and public metadata to `catalog.ts` and
a matching typed layout in `templates.ts`. Use complete Tailwind classes.
The registry is exhaustive. Keep saved IDs stable. Add reusable document
sections under `components/templates` and compose them in `ResumeViewer`.
Gallery samples, the editor and saved previews all render the same draft.
Keep page dimensions and the print hook in `print.ts`. No new persistence
or editing code is needed for a layout. Run the viewer tests and compare
short and long examples in preview and print with `npm run test:print`.
