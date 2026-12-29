# Misfit Portfolio Starter

A portfolio for people applying to AI product roles. Clone it, choose a look, upload your resume, and put it online for free.

![Five themes: Editorial, Terminal, Gallery, Notebook and Poster](docs/images/themes.jpg)

**What you get**

- A guided setup with live previews of 5 themes, 8 color palettes and 5 font pairs
- Your profile filled in from a resume (PDF or Word) and a LinkedIn file
- Your photo and, if you have one, your own logo
- A private admin panel with an email and password
- Sections for case studies, AI evals, live apps, prompts, GitHub repos, and interests
- A checklist of what hiring managers look for
- Tailored links: a page for one company, with a note and only the work that fits
- Instructions that match your tool: GitHub Copilot, Claude Code, Codex or another

## Get started

Pick one path. You can do the other one later.

| | Path A: put it online first | Path B: try it on your computer first |
|---|---|---|
| Good if | You want a live link today | You want to look around first |
| You need | GitHub and Vercel accounts (both free) | Node.js 20.9 or newer, and Git |
| Time | About 15 minutes | About 10 minutes |

<details>
<summary><b>Path A: put it online first</b></summary>

### 1. Deploy

- [ ] Make up a private phrase of 12 or more characters. This is your [setup key](#your-setup-key). Save it in your password manager.
- [ ] Select the button and sign in with GitHub.

  [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Farunnandewal-happyvibes%2Fmisfit-portfolio-starter&project-name=my-portfolio&repository-name=my-portfolio&env=SETUP_KEY&envDescription=Make%20up%20a%20private%20phrase%20of%2012%20or%20more%20characters%20and%20save%20it%20somewhere%20safe.%20You%20need%20it%20to%20create%20your%20login.&envLink=https%3A%2F%2Fgithub.com%2Farunnandewal-happyvibes%2Fmisfit-portfolio-starter%23your-setup-key&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22neon%22%2C%22productSlug%22%3A%22neon%22%2C%22protocol%22%3A%22storage%22%7D%5D)

- [ ] When Vercel offers a **Neon** database, accept it and choose the **free** plan.
- [ ] Paste your phrase into **SETUP_KEY**.
- [ ] Select **Deploy** and wait two or three minutes.

Vercel copies this project into your own GitHub account, creates the database and builds the site.

### 2. Set up your portfolio

- [ ] Open your new site. Setup starts by itself.
- [ ] Choose your AI coding tool.
- [ ] Enter your setup key, then your email and a new password.
- [ ] Choose a theme, colors and fonts.
- [ ] Upload your resume, your [LinkedIn file](#good-to-know), or both.
- [ ] Check your details and finish.

### 3. Add your work

- [ ] Follow the checklist on your admin home page. You can always open it at `your-site.vercel.app/admin`.

</details>

<details>
<summary><b>Path B: try it on your computer first</b></summary>

### 1. Install

- [ ] Install [Node.js](https://nodejs.org) (the LTS version) and [Git](https://git-scm.com).
- [ ] Select **Use this template** at the top of this page, then **Create a new repository**.
- [ ] Copy your new repo's link and run these, one at a time:

```bash
git clone https://github.com/YOUR-NAME/YOUR-REPO.git
```
```bash
cd YOUR-REPO
```
```bash
npm install
```
```bash
npm run dev
```

- [ ] Open <http://localhost:3000>. Setup starts by itself.

You do not need a database or any keys. Your work is saved in a folder called `.data`, which is never sent to GitHub.

### 2. Put it online

Work saved on your computer does **not** move to the live site, so add your real projects after this step.

- [ ] In [Vercel](https://vercel.com/new), import your GitHub repo.
- [ ] Before you deploy, add an environment variable called `SETUP_KEY`, with a private phrase of 12 or more characters.
- [ ] Deploy. The site will ask you to connect a database.
- [ ] In the project, open **Storage**, create a **Neon** database on the free plan, and connect it.
- [ ] Open **Deployments** and redeploy the latest one.
- [ ] Open your site and complete setup there.

</details>

## Build with your AI tool

Setup asks which tool you use, and the **Build with AI** page in your admin panel then shows its steps and ready-made prompts. The short version:

<details open>
<summary><b>GitHub Copilot</b></summary>

1. Open the project folder in VS Code.
2. Open the Chat view and choose **Agent**.
3. Paste: `Read AGENTS.md, then help me run this project and open the setup page. Explain each step in simple words.`

Copilot reads `AGENTS.md` and `.github/copilot-instructions.md`.
</details>

<details>
<summary><b>Claude Code</b></summary>

1. Open a terminal in the project folder and run `claude`.
2. Paste the same prompt.

Claude Code reads `CLAUDE.md`, which points to `AGENTS.md`.
</details>

<details>
<summary><b>Codex</b></summary>

1. Open a terminal in the project folder and run `codex`.
2. Paste the same prompt.

Codex reads `AGENTS.md`.
</details>

<details>
<summary><b>Cursor, Windsurf, Gemini CLI, or no AI</b></summary>

Paste the same prompt. If your tool does not read `AGENTS.md` by itself, the prompt tells it to. Without AI, follow [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md).
</details>

## Good to know

<details>
<summary><b>Bring in LinkedIn</b></summary>

LinkedIn does not let other sites read your profile from its link. Use one of its own exports:

- **Quick:** on a computer, open your profile, choose **More** or **Resources**, then **Save to PDF**.
- **Most accurate:** open **Settings & Privacy**, **Data privacy**, **Download your data**. Pick only profile, positions, education and skills.

Upload the PDF or ZIP in setup. The file is read once and not kept.
</details>

<details>
<summary><b>What does it cost?</b></summary>

Nothing on the free plans of GitHub, Vercel (Hobby) and Neon. Vercel's Hobby plan is for personal, non-commercial use, which a job-hunting portfolio normally is. Plans can change, so check their pricing pages.

Each upload can be up to 4 MB, and 400 MB in total. Share bigger files as links.
</details>

<details>
<summary><b>Before you publish</b></summary>

- Remove anything confidential to an employer or client.
- Check your resume for your phone number and home address before you make it public.
- Use only numbers you can explain in an interview.
</details>

<details>
<summary><b>Something is not working</b></summary>

| What you see | What to do |
|---|---|
| "Connect a database" | Finish the Storage step, then **redeploy**. |
| "That setup key does not match" | Copy `SETUP_KEY` from Vercel, under **Settings, Environment Variables**. If you change it, redeploy. |
| Forgot your password | Choose **Forgot password?** on the login page and use your setup key. |
| "Too many tries" | Wait 15 minutes. |
| "This PDF is a picture of text" | Export the resume again from Word, Google Docs or Canva as a normal PDF. |
| Resume details in the wrong place | Two-column designs are harder to read. Correct them in the last setup step. |
| `npm run dev` fails | Run `node -v`. You need 20.9 or newer. |
| You want to start again on your computer | Stop the app, then run `npm run reset:local`. |
</details>

### Your setup key

`SETUP_KEY` proves the site is yours. Without it, a stranger could open your new site first and claim it. You use it twice at most: to create your login, and to reset a forgotten password. Never put it in your code or share it.

## Learn how it works

- [Architecture](docs/ARCHITECTURE.md): the diagram, and why each choice was made
- [Customize](docs/CUSTOMIZE.md): what to change, and where
- [Security](SECURITY.md): what protects your site, and what is up to you

## Keep the credit

Every portfolio made with this template shows "Built with Misfit Portfolio Starter" at the bottom of each public page. You can restyle it, but the [license](LICENSE) does not allow you to remove or hide it, and the site will not build without it. Everything else is yours to use and change for free.

Made for students by [MISFIT](https://misfitech.com).
