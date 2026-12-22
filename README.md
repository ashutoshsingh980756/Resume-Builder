# Resume Builder

A resume-building app with live template previews and an AI writing assistant, built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Prisma, and the Vercel AI SDK (Google Gemini).

## Features

- **Template gallery** — pick from Classic, Modern, and Creative templates, each shown as a live-rendered preview (not a static screenshot)
- **Resume editor** — form-based editing of personal details, summary, skills, experience, and education, with a live preview panel side by side
- **AI writing assistant** — "Write with AI" / "Improve with AI" buttons on the summary and each experience description, streaming suggestions in real time via Gemini
- **Resume templates** render as plain React components, so what you see while editing is what you get

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript |
| Forms & validation | React Hook Form + Zod |
| Database ORM | Prisma (PostgreSQL) |
| AI | Vercel AI SDK (`ai`) + `@ai-sdk/google` (Gemini) |
| Testing | Jest + React Testing Library |

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Use Node.js 22.19 or later in the 22.x series. Copy missing keys from `.env.example` without overwriting existing secrets. The Gemini writing assistant uses `GOOGLE_GENERATIVE_AI_API_KEY`, separate from the Google OAuth credentials.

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
5. Google users can set a password on the dashboard within 15 minutes of signing in, then use email and password on later visits. For standalone email registration and password recovery, set `RESEND_API_KEY` and `EMAIL_FROM` using a verified sender in Resend. Verification and password reset links expire after 30 minutes. Passwords must contain 5 to 124 characters. Sign in again to resend verification for an unverified account. Google and password authentication are independently enabled and accounts are not automatically linked.
6. Generate the client and apply the migration to a new database or an existing database with compatible Prisma migration history.

```bash
npx prisma generate
npx prisma migrate deploy
```

Restart the app after configuration changes. Visit `/register` or `/login`, continue with Google, check the dashboard, sign out and confirm that revisiting `/dashboard` redirects to login. Repeat with the same identity to check returning sign-in. Missing provider credentials disable the corresponding option.

For integration tests, migrate an isolated PostgreSQL database and set `TEST_DATABASE_URL` to its URL before running `node --test tests/google-auth.mjs`. These tests use synthetic credentials and do not complete a live Google consent flow.

### 4. Run the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### 5. Run tests

```bash
npm test
```

## Project Structure

```
app/
  (public)/            Homepage and session-protected template gallery
  (auth)/               App shell with Google authentication
    login/, register/   Email/password and Google sign-in and registration
    dashboard/           Session-protected welcome page
    upload/               Placeholder — intended for AI resume parsing (see Known Limitations)
    resumes/
      new/                 Resume editor + live preview (the main flow)
      [resumeId]/           Placeholder edit/preview routes
  api/
    ai/description/       Streaming AI endpoint used by the writing assistant
    users/                  Example in-memory CRUD route (demo only, not real persistence)
  data/                  Mock resume data + template metadata

components/
  resume/
    ResumeEditor.tsx      Main edit form
    ResumeViewer.tsx       Renders the selected template with live data
    AIAssistButton.tsx    Reusable streaming "write/improve with AI" button
    edit/                  Sub-forms: Skills, Experiences, Educations
    templates/             Classic / Modern / Creative resume layouts

lib/        Prisma client, Better Auth and session helpers, resume parser (scaffolded)
types/      Resume, Experience, Education types
utils/      Template registry, string helpers, validation (scaffolded)
prisma/     Authentication schema and migrations
```

## Known Limitations / In Progress

This is an active learning project — some pieces are intentionally scaffolded but not yet functional:

- **Auth** — Email/password with verification outside local development and optional Google SSO. The dashboard, template gallery, new resume editor and upload page require a session. After authentication, Create new CV opens the gallery and Improve my CV opens the upload placeholder. Direct editor links retain the selected template. The demo users API and AI endpoint remain public.
- **Resume upload/parsing** — `app/(auth)/upload` route and `lib/resume-parser.ts` exist as placeholders for an AI-powered resume-to-JSON parser (not implemented yet)
- **Persistence** — `prisma/schema.prisma` has no resume model yet; resume data currently lives only in client-side React state (`useState`), nothing is saved
- **`resumes/[resumeId]/edit` and `/preview`** — placeholder pages, not implemented

## AI Feature Notes

The AI assistant streams text from `/api/ai/description` using `streamText` from the Vercel AI SDK, piped directly into the relevant textarea as it arrives. If a field already has text, the AI rewrites it for impact; if it's empty, it generates fresh content from context (job title, company, role, or skills). Requests time out after 20 seconds with a visible error if the network or API is unreachable.
