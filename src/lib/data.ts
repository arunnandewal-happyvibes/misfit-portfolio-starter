import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { cache } from "react";
import { getSection } from "@/config/sections";
import { getDb } from "@/db";
import { items, pitches, site } from "@/db/schema";
import type { Item, Site } from "./types";

export const getSite = cache(async (): Promise<Site> => (await (await getDb()).select().from(site))[0]);

const order = [asc(items.position), desc(items.createdAt)];
const isVisible = (s: Site) => (item: Item) => Boolean(getSection(item.section)) && !s.hiddenSections.includes(item.section);

/** Published items in sections that are switched on. */
export const getPublicItems = cache(async () => {
  const s = await getSite();
  return (await (await getDb()).select().from(items).where(eq(items.published, true)).orderBy(...order)).filter(isVisible(s));
});

export const getAllItems = async (section?: string) =>
  (await getDb()).select().from(items).where(section ? eq(items.section, section) : undefined).orderBy(...order);

export async function getItemBySlug(section: string, slug: string) {
  return (await (await getDb()).select().from(items).where(and(eq(items.section, section), eq(items.slug, slug))))[0];
}

export async function getItemById(id: string) {
  if (!isUuid(id)) return undefined;
  return (await (await getDb()).select().from(items).where(eq(items.id, id)))[0];
}

export const getPitches = async () => (await getDb()).select().from(pitches).orderBy(desc(pitches.createdAt));

export async function getPublicPitch(slug: string) {
  const db = await getDb();
  const [pitch] = await db.select().from(pitches).where(and(eq(pitches.slug, slug), eq(pitches.active, true)));
  if (!pitch) return null;
  const chosen = pitch.itemIds.length ? await db.select().from(items).where(and(inArray(items.id, pitch.itemIds), eq(items.published, true))) : [];
  const s = await getSite();
  const sorted = chosen.filter(isVisible(s)).sort((a, b) => pitch.itemIds.indexOf(a.id) - pitch.itemIds.indexOf(b.id));
  return { pitch, items: sorted };
}

export const nextPosition = async (section: string) => {
  const [row] = await (await getDb()).select({ low: sql<number>`coalesce(min(${items.position}), 0) - 1` }).from(items).where(eq(items.section, section));
  return Number(row.low); // new items go first
};

export const isUuid = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);
