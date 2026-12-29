"use server";
// Everything that changes data. Each action checks the login itself, then checks the input.
import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSection } from "@/config/sections";
import { getDb } from "@/db";
import { admin, items, pitches, sessions, site } from "@/db/schema";
import { checkSetupKey, createSession, endSession, hashPassword, requireAdmin, verifyPassword, withinLimit } from "@/lib/auth";
import { getItemById, isUuid, nextPosition } from "@/lib/data";
import { pruneFiles } from "@/lib/files";
import { fetchRepo } from "@/lib/github";
import type { Result } from "@/lib/types";
import { email, firstProblem, itemSchema, password, siteSchema, slugify } from "@/lib/validate";

const fail = (error: string) => ({ ok: false as const, error });
const TOO_MANY = "Too many tries. Wait 15 minutes, then try again.";
const str = (v: unknown) => (typeof v === "string" ? v : "");

// ---------- Login ----------

export async function createAdmin(input: { setupKey: string; email: string; password: string; tool: string }): Promise<Result> {
  if (!(await withinLimit("setup", 8, 15))) return fail(TOO_MANY);
  const keyProblem = checkSetupKey(str(input?.setupKey));
  if (keyProblem) return fail(keyProblem);
  const parsed = z.object({ email, password }).safeParse(input);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const db = await getDb();
  // The admin table can hold only one row, so a second person can never sign themselves up.
  const made = await db.insert(admin).values({ id: 1, email: parsed.data.email, passwordHash: await hashPassword(parsed.data.password) }).onConflictDoNothing().returning({ id: admin.id });
  if (!made.length) return fail("This portfolio already has an owner. Log in instead.");
  const tool = siteSchema.shape.tool.safeParse(input.tool);
  await db.update(site).set({ email: parsed.data.email, tool: tool.data ?? "copilot" });
  await createSession();
  return { ok: true };
}

export async function login(input: { email: string; password: string }): Promise<Result> {
  if (!(await withinLimit("login", 6, 15)) || !(await withinLimit("login", 100, 60, false))) return fail(TOO_MANY);
  const [user] = await (await getDb()).select().from(admin);
  const emailMatches = user && user.email === str(input?.email).trim().toLowerCase();
  const valid = await verifyPassword(str(input?.password).slice(0, 200), emailMatches ? user.passwordHash : undefined);
  if (!valid) return fail("That email and password do not match.");
  await createSession();
  return { ok: true };
}

export async function logout() {
  await endSession();
  redirect("/login");
}

async function setPassword(value: string) {
  const db = await getDb();
  await db.update(admin).set({ passwordHash: await hashPassword(value) });
  await db.delete(sessions); // log out everywhere, in case someone else got in
  await createSession();
}

export async function resetPassword(input: { setupKey: string; password: string }): Promise<Result> {
  if (!(await withinLimit("setup", 8, 15))) return fail(TOO_MANY);
  const keyProblem = checkSetupKey(str(input?.setupKey));
  if (keyProblem) return fail(keyProblem);
  const parsed = password.safeParse(input?.password);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const [user] = await (await getDb()).select({ id: admin.id }).from(admin);
  if (!user) return fail("There is no account yet. Run setup first.");
  await setPassword(parsed.data);
  return { ok: true };
}

export async function changePassword(input: { current: string; password: string }): Promise<Result> {
  await requireAdmin();
  if (!(await withinLimit("login", 6, 15))) return fail(TOO_MANY);
  const [user] = await (await getDb()).select().from(admin);
  if (!(await verifyPassword(str(input?.current).slice(0, 200), user.passwordHash))) return fail("Your current password is not right.");
  const parsed = password.safeParse(input?.password);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  await setPassword(parsed.data);
  return { ok: true };
}

// ---------- Profile, look and settings ----------

export async function saveSite(input: unknown, finishSetup = false): Promise<Result> {
  await requireAdmin();
  const parsed = siteSchema.safeParse(input);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  if (finishSetup && !parsed.data.name) return fail("Add your name before you finish.");
  const values = { ...parsed.data, ...(finishSetup ? { setupDone: true } : {}) };
  if (Object.keys(values).length) await (await getDb()).update(site).set(values);
  await pruneFiles();
  return { ok: true };
}

// ---------- Items ----------

export async function saveItem(sectionId: string, id: string | null, input: unknown, published: boolean): Promise<Result<{ id: string }>> {
  await requireAdmin();
  const section = getSection(str(sectionId));
  if (!section) return fail("That section does not exist.");
  const parsed = itemSchema(section).safeParse(input);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const db = await getDb();
  if (id) {
    if (!isUuid(id)) return fail("That item does not exist.");
    // The web address stays the same when the title changes, so shared links keep working.
    const [row] = await db.update(items).set({ ...parsed.data, published: Boolean(published), updatedAt: new Date() })
      .where(and(eq(items.id, id), eq(items.section, section.id))).returning({ id: items.id });
    if (!row) return fail("That item was deleted.");
    await pruneFiles();
    return { ok: true, id };
  }
  const base = slugify(parsed.data.title) || section.singular;
  const taken = await db.select({ slug: items.slug }).from(items).where(eq(items.section, section.id));
  const slug = taken.some((t) => t.slug === base) ? `${base}-${randomBytes(3).toString("hex")}` : base;
  const [row] = await db.insert(items).values({ ...parsed.data, section: section.id, slug, published: Boolean(published), position: await nextPosition(section.id) }).returning({ id: items.id });
  return { ok: true, id: row.id };
}

export async function updateItem(id: string, change: "publish" | "unpublish" | "star" | "unstar" | "up" | "down" | "delete"): Promise<Result> {
  await requireAdmin();
  const item = await getItemById(str(id));
  if (!item) return fail("That item was already deleted.");
  const db = await getDb();
  const here = eq(items.id, item.id);
  if (change === "delete") {
    await db.delete(items).where(here);
    await pruneFiles();
  } else if (change === "publish" || change === "unpublish") {
    await db.update(items).set({ published: change === "publish" }).where(here);
  } else if (change === "star" || change === "unstar") {
    if (change === "star" && (await db.select({ id: items.id }).from(items).where(eq(items.featured, true))).length >= 3) {
      return fail("You already have three starred pieces. Remove one star first.");
    }
    await db.update(items).set({ featured: change === "star" }).where(here);
  } else if (change === "up" || change === "down") {
    const list = await db.select({ id: items.id }).from(items).where(eq(items.section, item.section)).orderBy(asc(items.position), desc(items.createdAt));
    const from = list.findIndex((i) => i.id === item.id);
    const to = from + (change === "up" ? -1 : 1);
    if (to >= 0 && to < list.length) [list[from], list[to]] = [list[to], list[from]];
    await db.transaction(async (tx) => {
      for (const [position, row] of list.entries()) await tx.update(items).set({ position }).where(eq(items.id, row.id));
    });
  }
  return { ok: true };
}

export async function importRepo(url: string) {
  await requireAdmin();
  return fetchRepo(str(url));
}

// ---------- Tailored links ----------

const pitchSchema = z.object({
  company: z.string().trim().min(1, "Add the company name.").max(80),
  role: z.string().trim().max(100),
  note: z.string().trim().max(1500),
  itemIds: z.array(z.uuid()).min(1, "Pick at least one piece of work.").max(5, "Pick five pieces at most. Fewer is stronger."),
});

export async function savePitch(id: string | null, input: unknown): Promise<Result<{ slug: string }>> {
  await requireAdmin();
  const parsed = pitchSchema.safeParse(input);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const db = await getDb();
  const found = await db.select({ id: items.id }).from(items).where(and(inArray(items.id, parsed.data.itemIds), eq(items.published, true)));
  if (found.length !== parsed.data.itemIds.length) return fail("Only published work can be added. Publish it first.");
  if (id) {
    if (!isUuid(id)) return fail("That link does not exist.");
    const [row] = await db.update(pitches).set(parsed.data).where(eq(pitches.id, id)).returning({ slug: pitches.slug });
    return row ? { ok: true, slug: row.slug } : fail("That link was deleted.");
  }
  // A random ending means one company cannot guess the link you sent to another.
  const slug = `${slugify(parsed.data.company) || "you"}-${randomBytes(5).toString("hex")}`;
  await db.insert(pitches).values({ ...parsed.data, slug });
  return { ok: true, slug };
}

export async function updatePitch(id: string, change: "on" | "off" | "delete"): Promise<Result> {
  await requireAdmin();
  if (!isUuid(str(id))) return fail("That link does not exist.");
  const db = await getDb();
  if (change === "delete") await db.delete(pitches).where(eq(pitches.id, id));
  else await db.update(pitches).set({ active: change === "on" }).where(eq(pitches.id, id));
  return { ok: true };
}
