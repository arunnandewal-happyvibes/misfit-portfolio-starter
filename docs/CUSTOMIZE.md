# Make it yours

Content, theme, colors, fonts and hidden sections are changed in the admin panel, with no code. For anything else, start here.

| I want to | Change | Difficulty |
|---|---|---|
| Rename a section or reword its intro | `src/config/sections.ts` | Easy |
| Reorder the sections | Order of the list in `src/config/sections.ts` | Easy |
| Add a field to a form | `src/config/sections.ts` | Easy |
| Add a section | `src/config/sections.ts` | Easy |
| Add a color palette | `src/config/themes.ts` | Easy |
| Adjust or add a theme | `src/app/portfolio.css` and `src/config/themes.ts` | Medium |
| Add a font pair | `src/app/layout.tsx`, `src/config/themes.ts`, top of `src/app/portfolio.css` | Medium |
| Change the hiring checklist | `src/lib/readiness.ts` | Medium |
| Add a database column | New file in `src/db/migrations`, then `src/db/schema.ts` | Harder |
| Change login or uploads | `src/lib/auth.ts`, `src/lib/files.ts` | Harder. Read [SECURITY.md](../SECURITY.md) first |

One thing has to stay: the "Built with Misfit Portfolio Starter" credit in the footer. You can restyle `.pf-credit` in `src/app/portfolio.css`, but the [license](../LICENSE) requires the credit to stay visible, readable and linked.

## Add a section

Add this to the list in `src/config/sections.ts`. The admin form, checks and public pages follow by themselves.

```ts
{
  id: "talks",                       // web address: /talks
  label: "Talks",
  singular: "talk",
  blurb: "Workshops and meetups I have spoken at.",
  adminHelp: "A short talk at a student club counts.",
  kicker: "event",                   // the small label on cards
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "summary", label: "One-line summary", type: "textarea", required: true },
    { name: "event", label: "Event", type: "text" },
    { name: "takeaway", label: "Main point", type: "textarea", heading: "The main point" },
    { name: "link", label: "Slides", type: "url" },
    { name: "cover", label: "Banner image", type: "image" },
  ],
},
```

- Do not use `admin`, `api`, `files`, `for`, `login` or `setup` as an `id`. The app already uses those addresses.
- A field with a `heading` becomes a titled part of the page. A `text` or `select` field without one appears in the facts at the top.
- Do not change the `id` of a section that already has work in it, or that work will stop showing.

## Check your change

```bash
npm run typecheck
```
```bash
npm test
```

Then look at it at <http://localhost:3000>, on a wide window and a narrow one. When you push to GitHub, Vercel updates your live site.
