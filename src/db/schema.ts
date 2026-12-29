// TypeScript view of the tables in src/db/migrations. Keep the two in step.
import { boolean, customType, doublePrecision, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Attachment, Education, Experience, Meta, Metric } from "@/lib/types";

const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" });
const at = (name: string) => timestamp(name, { withTimezone: true });

export const admin = pgTable("admin", {
  id: integer("id").primaryKey(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  expiresAt: at("expires_at").notNull(),
});

export const files = pgTable("files", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  data: bytea("data").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
});

export const site = pgTable("site", {
  id: integer("id").primaryKey(),
  setupDone: boolean("setup_done").notNull(),
  tool: text("tool").notNull(),
  theme: text("theme").notNull(),
  palette: text("palette").notNull(),
  font: text("font").notNull(),
  accent: text("accent").notNull(),
  name: text("name").notNull(),
  headline: text("headline").notNull(),
  bio: text("bio").notNull(),
  targetRole: text("target_role").notNull(),
  availability: text("availability").notNull(),
  location: text("location").notNull(),
  email: text("email").notNull(),
  showEmail: boolean("show_email").notNull(),
  linkedin: text("linkedin").notNull(),
  github: text("github").notNull(),
  website: text("website").notNull(),
  avatarId: uuid("avatar_id"),
  logoId: uuid("logo_id"),
  resumeId: uuid("resume_id"),
  resumePublic: boolean("resume_public").notNull(),
  proof: jsonb("proof").$type<Metric[]>().notNull(),
  skills: jsonb("skills").$type<string[]>().notNull(),
  experience: jsonb("experience").$type<Experience[]>().notNull(),
  education: jsonb("education").$type<Education[]>().notNull(),
  hiddenSections: jsonb("hidden_sections").$type<string[]>().notNull(),
});

export const items = pgTable("items", {
  id: uuid("id").primaryKey().defaultRandom(),
  section: text("section").notNull(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull().default(""),
  body: text("body").notNull().default(""),
  link: text("link").notNull().default(""),
  coverId: uuid("cover_id"),
  gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
  attachments: jsonb("attachments").$type<Attachment[]>().notNull().default([]),
  meta: jsonb("meta").$type<Meta>().notNull().default({}),
  published: boolean("published").notNull().default(false),
  featured: boolean("featured").notNull().default(false),
  position: doublePrecision("position").notNull().default(0),
  createdAt: at("created_at").notNull().defaultNow(),
  updatedAt: at("updated_at").notNull().defaultNow(),
});

export const pitches = pgTable("pitches", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull(),
  company: text("company").notNull(),
  role: text("role").notNull().default(""),
  note: text("note").notNull().default(""),
  itemIds: jsonb("item_ids").$type<string[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
  createdAt: at("created_at").notNull().defaultNow(),
});
