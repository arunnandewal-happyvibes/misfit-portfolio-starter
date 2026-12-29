Read `AGENTS.md` in the root of this repo and follow it. It covers setup, commands, where things are, and the security rules.

The most important points:

- The person you are helping may be new to code. Explain each step in simple words.
- To add or change a section, start with `src/config/sections.ts`.
- Run `npm run typecheck` and `npm test` before you say a change is finished.
- Keep `requireAdmin()` at the start of every admin page and action.
- Keep the "Built with Misfit Portfolio Starter" credit in the footer. LICENSE requires it.
- Never commit secrets, `.env` files or the `.data` folder.
