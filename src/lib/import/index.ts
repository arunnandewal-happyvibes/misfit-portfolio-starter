import "server-only";
import type { Result } from "@/lib/types";
import { sniff } from "@/lib/sniff";
import { pagesToLines } from "./lines";
import { parseLinkedInExport, parseLinkedInPdf, parseResume, type Draft } from "./parse";

const LINKEDIN_FILES = ["Profile.csv", "Positions.csv", "Education.csv", "Skills.csv"];

export async function readProfileFile(bytes: Uint8Array, name: string): Promise<Result<{ draft: Draft }>> {
  const type = sniff(bytes, name);
  try {
    if (type?.mime === "application/pdf") return await fromPdf(bytes);
    if (name.toLowerCase().endsWith(".docx") && type?.kind === "document") {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      const lines = value.split("\n").map((text) => ({ text: text.replace(/\t+/g, "   ").trim(), size: 1 })).filter((l) => l.text);
      return lines.length ? { ok: true, draft: parseResume(lines) } : { ok: false, error: "No text was found in that document." };
    }
    if (type?.kind === "zip") return await fromZip(bytes);
  } catch (error) {
    console.error("Import failed:", error instanceof Error ? error.message : "unknown error");
    return { ok: false, error: "That file could not be read. It may be damaged or password protected." };
  }
  return { ok: false, error: "Use a PDF or Word resume, or the ZIP from LinkedIn." };
}

async function fromPdf(bytes: Uint8Array): Promise<Result<{ draft: Draft }>> {
  const { extractTextItems } = await import("unpdf");
  const { items } = await extractTextItems(new Uint8Array(bytes)); // a copy, because the reader empties its input
  const pages = items.slice(0, 10);
  const text = pages.flat().map((i) => i.str).join(" ");
  if (text.replace(/\s/g, "").length < 40) {
    return { ok: false, error: "This PDF is a picture of text. Export it again from Word, Google Docs or Canva as a normal PDF." };
  }
  const isLinkedIn = /Page \d+ of \d+/.test(text) && /\(LinkedIn\)/.test(text) && /\bContact\b/.test(text);
  if (isLinkedIn) {
    const { side, main } = pagesToLines(pages, 210);
    return { ok: true, draft: parseLinkedInPdf(side, main) };
  }
  return { ok: true, draft: parseResume(pagesToLines(pages).main) };
}

async function fromZip(bytes: Uint8Array): Promise<Result<{ draft: Draft }>> {
  const { unzipSync, strFromU8 } = await import("fflate");
  // Only four small, known files are unpacked, so a booby-trapped ZIP cannot fill the memory.
  const entries = unzipSync(bytes, { filter: (f) => LINKEDIN_FILES.includes(f.name.split("/").pop()!) && f.originalSize < 1_000_000 });
  const csv = Object.fromEntries(Object.entries(entries).map(([path, data]) => [path.split("/").pop()!, strFromU8(data)]));
  if (!csv["Profile.csv"] && !csv["Positions.csv"]) return { ok: false, error: "This ZIP has no LinkedIn profile in it. Request your data again and include Profile and Positions." };
  return { ok: true, draft: parseLinkedInExport(csv) };
}
