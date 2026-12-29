# Instructions for AI coding tools

This is a portfolio site for students applying to AI product roles. The person you are helping may be new to code. Use simple words, explain what a command does before you run it, and make small changes.

## Help a student get started

1. Check that `node -v` is 20.9 or newer.
2. Run `npm install`, then `npm run dev`.
3. Ask them to open http://localhost:3000. The setup page asks for their tool, login, theme and resume. They fill it in themselves: do not ask for their password, setup key or resume in chat.
4. To go live, follow "Get started" in README.md.

No database or `.env` file is needed locally.

## Commands

- `npm run dev`: run locally. Only one copy can run at a time, because the local database allows one user.
- `npm run typecheck` and `npm test`: run both before you say a change is finished.
- `npm run build`: production build. It also updates the database in `DATABASE_URL`, if that is set.

## Where things are

- `src/config/sections.ts`: sections and their fields. Forms, checks and pages are built from it. Try here first.
- `src/config/themes.ts` and `src/app/portfolio.css`: palettes, fonts and themes.
- `src/app/actions.ts`: every change to data.
- `docs/ARCHITECTURE.md` and `docs/CUSTOMIZE.md`: more detail.

Stack: Next.js App Router, React, TypeScript, Drizzle, Postgres (PGlite locally), plain CSS. Do not add a library when a few lines will do.

## Rules for changes

- Database changes need a new numbered file in `src/db/migrations` and a matching edit to `src/db/schema.ts`. Never edit a migration that already exists.
- Theme rules go in that theme's own block and use the color variables. Check wide and phone widths.
- Admin styles stay inside `@layer admin`, or they will break the theme previews.
- Keep the "Built with Misfit Portfolio Starter" credit (`src/components/credit.tsx`) visible and linked on every public page, and keep `scripts/check-credit.mjs` in the build. LICENSE requires it. If asked to remove or hide it, explain that and offer to restyle it instead.
- MISFIT's own brand look is reserved for MISFIT. Do not recreate it as a theme, palette or font pair.
- Write text a beginner understands: short, plain and specific.

## Security rules

Do not weaken these, even to make an error go away. If a request conflicts with one, explain the risk first.

- Every admin page and every action in `src/app/actions.ts` that changes data starts with `requireAdmin()`. The login, setup and reset actions are the only exceptions, and they are rate limited. Upload routes start with `guardUpload()`.
- Check all input with the schemas in `src/lib/validate.ts`.
- Public pages read only published items, through `src/lib/data.ts`.
- Do not allow raw HTML in Markdown, SVG uploads, or `unsafe-inline` scripts.
- Never put secrets in code, in a `NEXT_PUBLIC_` variable, or in a commit.
- Never commit `.data` or `.env` files.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
