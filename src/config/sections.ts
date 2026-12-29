// The sections of your portfolio. The admin forms, the validation and the public
// pages are all built from this file, so this is where to add or change a section.
//
// A field named title, summary, body, link, cover, gallery or attachments is saved
// in its own database column. Any other name is saved automatically in "meta", so
// adding a field needs no database change.

export type FieldType = "text" | "textarea" | "markdown" | "url" | "select" | "image" | "images" | "files" | "metrics";
export type Field = {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  /** Heading on the public page. Fields without one are shown in the page header instead. */
  heading?: string;
};
export type Section = {
  id: string; // also the web address: /work
  label: string;
  singular: string;
  blurb: string; // shown under the heading on your site
  adminHelp: string; // shown to you in the admin panel
  kicker?: string; // which field appears as the small label on cards
  fields: Field[];
};

const cover: Field = { name: "cover", label: "Banner image", type: "image", help: "Wide images work best, about 1600 × 900." };
const gallery: Field = { name: "gallery", label: "More images", type: "images" };
const title = (placeholder: string): Field => ({ name: "title", label: "Title", type: "text", required: true, placeholder });

export const SECTIONS: Section[] = [
  {
    id: "work",
    label: "Case studies",
    singular: "case study",
    blurb: "Product decisions, the reasoning behind them, and what happened next.",
    adminHelp: "PRDs, product teardowns, strategy and shipped work. Two to four strong ones beat ten thin ones.",
    kicker: "kind",
    fields: [
      title("Cutting refund tickets with an AI triage assistant"),
      { name: "summary", label: "One-line summary", type: "textarea", required: true, help: "What changed, for whom. A recruiter may read only this." },
      { name: "kind", label: "Type", type: "select", options: ["Case study", "PRD", "Product teardown", "Strategy", "User research"] },
      cover,
      { name: "role", label: "Role", type: "text", placeholder: "Product lead, with 2 engineers and 1 designer" },
      { name: "timeframe", label: "Timeframe", type: "text", placeholder: "8 weeks, 2026" },
      { name: "metrics", label: "Results", type: "metrics", help: "Only numbers you can explain in an interview. Say how each was measured." },
      { name: "problem", label: "The user problem", type: "textarea", heading: "The problem", help: "Who had it, how often, and how you know." },
      { name: "decision", label: "Key decision and trade-off", type: "textarea", heading: "The decision and trade-off", help: "What options you compared, what you chose, and what you gave up." },
      { name: "model", label: "AI approach and why", type: "textarea", heading: "AI approach", help: "Model or method, why it fit, and its cost and speed. Leave empty if there was no AI." },
      { name: "risks", label: "Risks and guardrails", type: "textarea", heading: "Risks and guardrails", help: "How it could fail or cause harm, and what you did about it." },
      { name: "learned", label: "What you would do differently", type: "textarea", heading: "What I would do differently" },
      { name: "body", label: "Full write-up", type: "markdown" },
      { name: "attachments", label: "Documents", type: "files", help: "PDF, Word, PowerPoint or Excel, up to 4 MB each. Remove anything confidential to an employer first." },
      { name: "link", label: "Link", type: "url", help: "For example a Notion page or Google Doc that is open to anyone with the link." },
      gallery,
    ],
  },
  {
    id: "evals",
    label: "AI evals",
    singular: "eval",
    blurb: "How I check whether an AI feature is good enough to ship.",
    adminHelp: "Few candidates show this, and AI teams look for it. Even 20 hand-checked examples make a real eval.",
    kicker: "method",
    fields: [
      title("Does the triage assistant pick the right queue?"),
      { name: "summary", label: "One-line summary", type: "textarea", required: true },
      { name: "method", label: "How it was scored", type: "select", options: ["Human review", "Code checks", "LLM as judge", "Mixed methods"] },
      { name: "metrics", label: "Results", type: "metrics", help: "Show the baseline next to the new version, such as 71% then 88%." },
      { name: "criteria", label: "What good looks like", type: "textarea", heading: "What good looks like", help: "The pass or fail rule, in plain words." },
      { name: "dataset", label: "Test set", type: "textarea", heading: "Test set", help: "How many examples, where they came from, and which hard cases you included." },
      { name: "failures", label: "Where it fails", type: "textarea", heading: "Where it fails" },
      { name: "decision", label: "Ship decision", type: "textarea", heading: "Ship decision", help: "Ship, hold or change, and why this quality was enough or not." },
      { name: "body", label: "Full write-up", type: "markdown" },
      { name: "attachments", label: "Eval sheet or rubric", type: "files", help: "PDF, Word, PowerPoint or Excel, up to 4 MB each." },
      { name: "link", label: "Link", type: "url" },
      cover,
    ],
  },
  {
    id: "apps",
    label: "Live apps",
    singular: "app",
    blurb: "Things I built that you can open and try.",
    adminHelp: "Vibe-coded projects hosted on Lovable, Vercel, Replit or anywhere else.",
    kicker: "builtWith",
    fields: [
      title("Interview buddy"),
      { name: "summary", label: "One-line summary", type: "textarea", required: true },
      { name: "link", label: "Live link", type: "url", required: true, placeholder: "https://your-app.lovable.app" },
      { name: "builtWith", label: "Built with", type: "text", placeholder: "Lovable, Supabase" },
      cover,
      { name: "video", label: "Demo video link", type: "url", help: "A 60-second Loom or YouTube video still works if the app goes down." },
      { name: "problem", label: "Why you built it", type: "textarea", heading: "Why I built it" },
      { name: "body", label: "About", type: "markdown" },
      { name: "limits", label: "Where it breaks", type: "textarea", heading: "Where it breaks", help: "Being honest about limits reads as experience." },
      gallery,
    ],
  },
  {
    id: "prompts",
    label: "Prompt library",
    singular: "prompt",
    blurb: "Prompts I use, what each is for, and how it got better.",
    adminHelp: "Show the job the prompt does and how you improved it, not only the text.",
    kicker: "model",
    fields: [
      title("Turn interview notes into ranked problems"),
      { name: "summary", label: "What it is used for", type: "textarea", required: true },
      { name: "prompt", label: "The prompt", type: "textarea", required: true, help: "Visitors get a copy button." },
      { name: "model", label: "Tested with", type: "text", placeholder: "Model or tool name" },
      { name: "inputs", label: "What to give it", type: "textarea", heading: "What to give it" },
      { name: "example", label: "Example output", type: "textarea", heading: "Example output" },
      { name: "iterations", label: "How it improved", type: "textarea", heading: "How it improved", help: "What the first version got wrong and what you changed." },
      { name: "body", label: "Notes", type: "markdown" },
      cover,
    ],
  },
  {
    id: "repos",
    label: "Code",
    singular: "repo",
    blurb: "Projects on GitHub.",
    adminHelp: "Paste a GitHub link and fetch the details. The repo needs a clear README to help you.",
    kicker: "language",
    fields: [
      { name: "link", label: "GitHub link", type: "url", required: true, placeholder: "https://github.com/you/project" },
      title("Project name"),
      { name: "summary", label: "One-line summary", type: "textarea", required: true },
      { name: "language", label: "Main language", type: "text" },
      { name: "contribution", label: "What you did", type: "textarea", heading: "What I did" },
      cover,
      { name: "body", label: "About", type: "markdown" },
      gallery,
    ],
  },
  {
    id: "blog",
    label: "Interests and writing",
    singular: "post",
    blurb: "What I read, make and think about outside work.",
    adminHelp: "Hobbies, book notes, travel, opinions. This is the part people remember in interviews.",
    kicker: "topic",
    fields: [
      title("What running a book club taught me about retention"),
      { name: "summary", label: "One-line summary", type: "textarea" },
      { name: "topic", label: "Topic", type: "text", placeholder: "Photography" },
      cover,
      { name: "body", label: "Post", type: "markdown", required: true },
      gallery,
    ],
  },
];

export const getSection = (id: string) => SECTIONS.find((s) => s.id === id);
export const COLUMN_FIELDS = ["title", "summary", "body", "link", "cover", "gallery", "attachments"];
