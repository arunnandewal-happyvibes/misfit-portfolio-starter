# How it works

One Next.js app does everything: the public site, the setup wizard, the admin panel and the file storage. One Postgres database remembers everything.

```mermaid
flowchart LR
  V["Visitor or recruiter"] -->|"reads"| P["Public pages"]
  Y["You"] -->|"email and password"| A["Setup and admin panel"]
  subgraph APP["Next.js app on Vercel"]
    P
    A --> S["Server actions and upload routes<br/>1. check login<br/>2. check input"]
    F["File route<br/>only public files"]
  end
  P --> F
  P -->|"published only"| D[("Postgres on Neon<br/>text, images, documents")]
  F --> D
  S --> D
  S -.->|"repo name only"| G["GitHub API"]
```

On your own computer, the same code uses PGlite: a real Postgres that runs inside the app and saves to `.data`.

## What happens when you publish a case study

1. The form is drawn from the field list in `src/config/sections.ts`.
2. Your browser shrinks the banner image, which also removes hidden data such as its location.
3. The upload route checks your login, looks inside the file to confirm its type, and saves it.
4. `saveItem` in `src/app/actions.ts` checks your login again, checks every field, and saves the text.
5. The public page asks the database for published items only, and draws them in your theme.

## The choices, and what else would work

| Choice | Why | Change it if |
|---|---|---|
| **One database for text and files** | One thing to set up. A file and the page that uses it follow the same privacy rule. | You need many large files. Then use Vercel Blob or S3 in `src/lib/files.ts`. |
| **Neon Postgres** | Free plan, and Vercel connects it for you. | You prefer another host. Any Postgres works: set `DATABASE_URL`. |
| **PGlite locally** | Nothing to install. The same SQL runs in both places. | You want the same database everywhere. Set `DATABASE_URL` in `.env.local`. |
| **Own login, one account** | You are the only person who logs in, so no outside service is needed. | You want Google login or several editors. Use Auth.js or Better Auth in `src/lib/auth.ts`. |
| **Resume read with rules, not AI** | Free, private, needs no key. You check the result. | You want better results on unusual layouts. Add an AI call in `src/lib/import/index.ts`, and tell people where their resume goes. |
| **Plain CSS themes** | Each theme is one readable block. No build knowledge needed. | You know Tailwind and prefer it. |
| **Pages drawn on each visit** | Edits appear at once, and each page gets a fresh security nonce. | You expect heavy traffic. The first visit after a quiet spell can take about a second, while the free database wakes. |

## Map of the code

```
src/
  config/        Change these first: sections, themes, AI tools and prompts
  app/
    page.tsx               Home page
    [section]/             Section and item pages
    for/[slug]/            Tailored links
    setup/  login/  admin/ Private screens
    api/  files/           Uploads and downloads
    actions.ts             Every change to your data
    portfolio.css          Public themes
    admin.css              Admin look
  components/
    portfolio.tsx          Public building blocks, also used for previews
    admin/                 Admin forms
  db/
    migrations/            Database changes, run in order
    schema.ts              The same tables, for TypeScript
  lib/
    auth.ts                Login, sessions, rate limits
    validate.ts            Input rules
    files.ts  sniff.ts     File privacy and type checks
    import/                Resume and LinkedIn reading
  proxy.ts                 Content-Security-Policy
tests/                     Run with npm test
```

## Tables

| Table | Holds |
|---|---|
| `admin` | One row: your email and a scrypt hash of your password |
| `sessions` | Hashes of active logins |
| `site` | One row: profile, theme and settings |
| `items` | Every piece of work. Fields without their own column go in `meta` |
| `files` | Images, documents and your resume |
| `pitches` | Tailored links |
| `rate_limits` | Counters that slow down password guessing |
