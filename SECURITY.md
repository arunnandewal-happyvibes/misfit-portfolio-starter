# Security

## What is built in

| Risk | Protection | Where |
|---|---|---|
| A stranger claims your new site | On a live site, creating the login needs `SETUP_KEY`. The database allows only one admin. | `src/lib/auth.ts`, `0001_init.sql` |
| Password guessing | 6 tries per 15 minutes per visitor, and 100 per hour in total. Unknown emails take as long as wrong passwords. | `src/lib/auth.ts` |
| Stolen database | Passwords are stored as salted scrypt hashes, and sessions as SHA-256 hashes. | `src/lib/auth.ts` |
| Stolen login cookie | The cookie is `HttpOnly`, `Secure`, `SameSite=Lax` and tied to your site. It lasts 7 days. Changing your password logs out every device. | `src/lib/auth.ts` |
| Someone skips the login page | Every admin page, action and upload checks the login itself. Nothing depends on a hidden link or on `proxy.ts`. | `requireAdmin()`, `guardUpload()` |
| Another site sends requests as you | Next.js checks where server actions come from. Upload routes check the `Origin` header. | `src/lib/request.ts` |
| Harmful code in posts | Raw HTML in Markdown never runs, links must be `http` or `https`, and a Content-Security-Policy with a nonce blocks injected scripts. | `src/components/markdown.tsx`, `src/lib/validate.ts`, `src/proxy.ts` |
| Harmful uploads | The type comes from the file's contents. SVG and HTML are refused. Limit: 4 MB. | `src/lib/sniff.ts`, `src/lib/files.ts` |
| Drafts or resume leak | A file opens for visitors only while something public uses it. The resume is private until you share it, and phone numbers are never copied from it. | `src/lib/files.ts` |
| Database injection | Queries use parameters, never joined text. | Drizzle, throughout |
| The server is tricked into calling other addresses | The GitHub import accepts only `github.com/owner/repo` and calls only `api.github.com`. | `src/lib/github.ts` |

## What is up to you

- Keep `SETUP_KEY` private and out of your code. Anyone who has it can reset your password.
- Use a password you do not use anywhere else, and turn on two-factor login for GitHub and Vercel. Whoever controls those controls your site.
- Read your documents before you upload them. The app cannot tell what is confidential.
- Update packages now and then: `npm outdated`, then `npm audit`.

## Known limits

- There is no two-factor login and no email reset. The setup key is the way back in.
- Files are not scanned for viruses. Only you can upload them.
- A tailored link is hard to guess, but anyone you send it to can forward it.
- After you unpublish something, its files can stay in a cache for up to 10 minutes.
- Vercel and Neon can technically read what you store, as with any hosting.

## Report a problem

Please do not open a public issue for a security problem. On this repo's **Security** tab, choose **Report a vulnerability**.
