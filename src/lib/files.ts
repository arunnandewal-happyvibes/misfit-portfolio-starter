import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { files } from "@/db/schema";
import { sniff } from "./sniff";
import type { Result } from "./types";

export const MAX_BYTES = 4 * 1024 * 1024; // Vercel rejects request bodies over 4.5 MB
const MAX_TOTAL = 400 * 1024 * 1024; // stay inside the free database size

export async function storeFile(file: File, allow: "image" | "document"): Promise<Result<{ id: string; name: string; bytes: Uint8Array; mime: string }>> {
  if (file.size === 0) return { ok: false, error: "That file is empty." };
  if (file.size > MAX_BYTES) return { ok: false, error: "That file is over 4 MB. Compress it, or share it as a link instead." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes, file.name);
  if (!type || type.kind !== allow) {
    return { ok: false, error: allow === "image" ? "Use a PNG, JPG, WebP or GIF image." : "Use a PDF, Word, PowerPoint or Excel file." };
  }
  const db = await getDb();
  const [{ total }] = await db.select({ total: sql<number>`coalesce(sum(${files.size}), 0)` }).from(files);
  if (Number(total) + file.size > MAX_TOTAL) return { ok: false, error: "Your file storage is full. Delete some items first." };
  const name = file.name.replace(/[^\p{L}\p{N} ._()-]/gu, "").slice(-120) || "file";
  const [row] = await db.insert(files).values({ name, mime: type.mime, size: bytes.length, data: Buffer.from(bytes) }).returning({ id: files.id });
  return { ok: true, id: row.id, name, bytes, mime: type.mime };
}

const usedByItem = sql`(i.cover_id = files.id or i.gallery @> to_jsonb(files.id::text)
  or i.attachments @> jsonb_build_array(jsonb_build_object('id', files.id::text)) or strpos(i.body, files.id::text) > 0)`;

/** A file is public only while something public uses it. Drafts and private resumes stay private. */
const isPublic = sql`(
  exists (select 1 from items i, site s where i.published and not s.hidden_sections @> to_jsonb(i.section) and ${usedByItem})
  or exists (select 1 from site s where s.setup_done and (s.avatar_id = files.id or s.logo_id = files.id or (s.resume_public and s.resume_id = files.id))))`;

export async function readFile(id: string, isAdmin: boolean) {
  const [row] = await (await getDb())
    .select({ name: files.name, mime: files.mime, data: files.data, visible: sql<boolean>`${isPublic}` })
    .from(files)
    .where(isAdmin ? eq(files.id, id) : and(eq(files.id, id), isPublic));
  return row;
}

/** Removes uploads that nothing has used for a day. */
export async function pruneFiles() {
  await (await getDb()).execute(sql`delete from files where created_at < now() - interval '1 day'
    and not exists (select 1 from items i where ${usedByItem})
    and not exists (select 1 from site s where s.avatar_id = files.id or s.logo_id = files.id or s.resume_id = files.id)`);
}
