import { z } from "zod";
import { COLUMN_FIELDS, type Section } from "@/config/sections";
import { FONTS, PALETTES, THEMES } from "@/config/themes";
import { TOOLS } from "@/config/tools";

const text = (max: number) => z.string().trim().max(max, `Keep this under ${max.toLocaleString("en")} characters.`);
// Only http and https. This blocks links such as javascript:alert(1).
export const url = z.union([
  z.literal(""),
  z.string().trim().max(500).transform((v) => (/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`))
    .refine((v) => { try { return ["http:", "https:"].includes(new URL(v).protocol) && new URL(v).hostname.includes("."); } catch { return false; } }, "Use a full web link, such as https://example.com."),
]);
const fileId = z.uuid().nullable();
const oneOf = (options: readonly { id: string }[]) => z.string().refine((v) => options.some((o) => o.id === v), "Pick one of the options.");
export const metrics = z.array(z.object({ value: text(24), label: text(80), source: text(160) })).max(6)
  .transform((list) => list.filter((m) => m.value || m.label));

export const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Enter a valid email address."));
export const password = z.string().min(12, "Use at least 12 characters. Three or four random words work well.").max(200);

export const siteSchema = z.object({
  tool: oneOf(TOOLS),
  theme: oneOf(THEMES),
  palette: oneOf(PALETTES),
  font: oneOf(FONTS),
  accent: z.string().regex(/^(#[0-9a-f]{6})?$/i, "Use a color such as #0b5c99."),
  name: text(80),
  headline: text(160),
  bio: text(1200),
  targetRole: text(80),
  availability: text(80),
  location: text(80),
  email: z.union([z.literal(""), email]),
  showEmail: z.boolean(),
  linkedin: url.refine((v) => !v || /^https?:\/\/([a-z]+\.)?linkedin\.com\/in\/[^/]+/i.test(v), "Use your profile link, such as https://www.linkedin.com/in/your-name."),
  github: url,
  website: url,
  avatarId: fileId,
  logoId: fileId,
  resumeId: fileId,
  resumePublic: z.boolean(),
  proof: metrics,
  skills: z.array(text(40)).max(40).transform((l) => l.filter(Boolean)),
  experience: z.array(z.object({ title: text(120), org: text(120), period: text(60), summary: text(2000) })).max(20).transform((l) => l.filter((e) => e.title || e.org)),
  education: z.array(z.object({ school: text(160), degree: text(160), period: text(60) })).max(10).transform((l) => l.filter((e) => e.school || e.degree)),
  hiddenSections: z.array(text(40)).max(40),
}).partial();

export type ItemInput = Record<string, unknown>;

/** Builds the checks for one section from src/config/sections.ts. */
export function itemSchema(section: Section) {
  const shape: Record<string, z.ZodType> = {};
  for (const f of section.fields) {
    const missing = `Add: ${f.label.toLowerCase()}.`;
    if (f.type === "image") shape[f.name] = fileId.optional().transform((v) => v ?? null);
    else if (f.type === "images") shape[f.name] = z.array(z.uuid()).max(12).default([]);
    else if (f.type === "files") shape[f.name] = z.array(z.object({ id: z.uuid(), name: text(120) })).max(8).default([]);
    else if (f.type === "metrics") shape[f.name] = metrics.default([]);
    else if (f.type === "url") shape[f.name] = f.required ? url.refine(Boolean, missing) : url.default("");
    else {
      const base = f.type === "select" ? text(80).refine((v) => !v || f.options!.includes(v), "Pick one of the options.")
        : text(f.type === "markdown" ? 40_000 : f.type === "textarea" ? 8_000 : 160);
      shape[f.name] = f.required ? base.refine(Boolean, missing) : base.default("");
    }
  }
  return z.object(shape).transform((data) => {
    const meta = Object.fromEntries(Object.entries(data).filter(([k]) => !COLUMN_FIELDS.includes(k)));
    return {
      title: data.title as string,
      summary: (data.summary as string) ?? "",
      body: (data.body as string) ?? "",
      link: (data.link as string) ?? "",
      coverId: (data.cover as string | null) ?? null,
      gallery: (data.gallery as string[]) ?? [],
      attachments: (data.attachments as { id: string; name: string }[]) ?? [],
      meta: meta as Record<string, string>,
    };
  });
}

export const firstProblem = (error: z.ZodError) => error.issues[0]?.message ?? "Check the form and try again.";
export const slugify = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
