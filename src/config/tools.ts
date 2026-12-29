// Setup asks which AI coding tool the student uses. The setup wizard and the
// "Build with AI" page in the admin panel then show instructions for that tool.

export type Tool = { id: string; name: string; note: string; open: string[]; ask: string; check: string; reads: string };

export const TOOLS: Tool[] = [
  {
    id: "copilot",
    name: "GitHub Copilot",
    note: "In VS Code. Pick this if you are not sure.",
    open: [
      "Open VS Code. Choose File, then Open Folder, and pick your portfolio folder.",
      "Sign in to GitHub from the account icon if VS Code asks.",
      "Open the Chat view from the Copilot icon in the title bar.",
      "In the menu at the bottom of the chat, choose Agent, so Copilot can edit files.",
    ],
    ask: "Paste a prompt from below into the chat box and press Enter.",
    check: "Copilot lists the files it changed. Read them, then choose Keep or Undo.",
    reads: "AGENTS.md and .github/copilot-instructions.md",
  },
  {
    id: "claude",
    name: "Claude Code",
    note: "In the terminal, desktop app or VS Code.",
    open: ["Open a terminal in your portfolio folder.", "Type claude and press Enter.", "Sign in if it asks."],
    ask: "Paste a prompt from below and press Enter. For a bigger change, press Shift+Tab until plan mode shows, so you see the plan first.",
    check: "Claude Code asks before it edits files unless you change that setting. Run /diff to see every change.",
    reads: "CLAUDE.md, which points to AGENTS.md",
  },
  {
    id: "codex",
    name: "Codex",
    note: "In the terminal, the app or an editor.",
    open: ["Open a terminal in your portfolio folder.", "Type codex and press Enter.", "Sign in if it asks."],
    ask: "Paste a prompt from below and press Enter.",
    check: "Type /diff to see every change before you commit it.",
    reads: "AGENTS.md",
  },
  {
    id: "other",
    name: "Something else",
    note: "Cursor, Windsurf, Gemini CLI, or no AI at all.",
    open: ["Open your portfolio folder in your editor.", "Open its AI chat, if it has one, in the mode that can edit files."],
    ask: "Start with “Read AGENTS.md first”, then paste a prompt from below. Without AI, follow docs/CUSTOMIZE.md by hand.",
    check: "Look at every changed file before you commit it.",
    reads: "AGENTS.md, in most tools. If yours does not, ask it to read that file",
  },
];

export const getTool = (id: string) => TOOLS.find((t) => t.id === id) ?? TOOLS[0];

export const PROMPTS: { title: string; text: string }[] = [
  { title: "Get to know the project", text: "Read AGENTS.md and docs/ARCHITECTURE.md. Then explain in simple words how a case study gets from the admin form to my public page. Do not change anything yet." },
  { title: "Add a new section", text: "Add a section called “Talks and workshops” to src/config/sections.ts. Each talk needs a title, one-line summary, event name, date, slides link, banner image and write-up. Follow the pattern of the other sections. Then run npm run typecheck and npm test, and tell me what to check in the browser." },
  { title: "Create my own color palette", text: "Add a palette to src/config/themes.ts based on this color: [your hex code]. Keep the text readable, run npm test, and fix any contrast problem it reports." },
  { title: "Change a theme", text: "In src/app/portfolio.css, change only the “gallery” theme so that cards show three in a row on wide screens. Do not affect the other themes. Check that it still works at phone width." },
  { title: "Check my change before I publish", text: "Review my uncommitted changes. Look for broken pages, anything that weakens the rules under “Security rules” in AGENTS.md, and any secret or personal detail that should not be public. Then run npm run typecheck and npm test." },
];
