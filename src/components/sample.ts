import type { Item, Site } from "@/lib/types";

// Made-up content for theme previews. It is never saved or published.
export const SAMPLE_SITE: Partial<Site> = {
  name: "Your Name",
  headline: "AI product manager who turns messy support data into calmer customers",
  bio: "I work on tools that help small teams answer people faster. Before product, I spent two years on a support desk.",
  targetRole: "AI Product Manager",
  availability: "From March",
  location: "Bengaluru, India",
  linkedin: "https://www.linkedin.com/in/example",
  github: "https://github.com/example",
  proof: [
    { value: "31%", label: "fewer repeat tickets", source: "Sample data" },
    { value: "88%", label: "eval pass rate", source: "Sample data" },
  ],
  skills: ["Discovery", "SQL", "Evals", "Prototyping"],
  experience: [{ title: "Associate Product Manager", org: "Sample Company", period: "2024 – Present", summary: "Own the support assistant used by 40 agents." }],
};

const item = (id: string, section: string, title: string, summary: string, meta: Item["meta"], featured = false): Item => ({
  id, section, slug: id, title, summary, meta, featured, body: "", link: "", coverId: null, gallery: [], attachments: [],
  published: true, position: 0, createdAt: new Date(0), updatedAt: new Date(0),
});

export const SAMPLE_ITEMS: Item[] = [
  item("a", "work", "Cutting refund tickets with an AI triage assistant", "Agents stopped reading every email to find the urgent ones.", { kind: "Case study", metrics: [{ value: "31%", label: "fewer repeat tickets", source: "" }] }, true),
  item("b", "evals", "Does the assistant pick the right queue?", "120 real tickets, scored by two people.", { method: "Human review", metrics: [{ value: "88%", label: "correct, up from 71%", source: "" }] }, true),
  item("c", "work", "Teardown: why people abandon grocery lists", "Three fixes for the moment between planning and paying.", { kind: "Product teardown" }),
  item("d", "work", "PRD: shared lists for families", "A first release small enough to test in two weeks.", { kind: "PRD" }),
  item("e", "prompts", "Turn interview notes into ranked problems", "For the hour after a round of user calls.", { model: "Tested on 30 interviews", prompt: "You are helping a product manager. Read the notes below and list each problem once, with the quotes that support it…" }),
  item("f", "blog", "What a book club taught me about retention", "People came back for the people, not the books.", { topic: "Reading" }),
];

export const withSample = (site: Site): Site => {
  const filled = { ...site };
  for (const [key, value] of Object.entries(SAMPLE_SITE)) {
    const own = site[key as keyof Site];
    if (!own || (Array.isArray(own) && !own.length)) Object.assign(filled, { [key]: value });
  }
  return filled;
};
