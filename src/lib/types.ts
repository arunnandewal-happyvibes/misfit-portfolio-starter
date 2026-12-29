export type Metric = { value: string; label: string; source: string };
export type Attachment = { id: string; name: string };
export type Experience = { title: string; org: string; period: string; summary: string };
export type Education = { school: string; degree: string; period: string };
export type Meta = Record<string, string | Metric[]>;

export type Site = typeof import("@/db/schema").site.$inferSelect;
export type Item = typeof import("@/db/schema").items.$inferSelect;
export type Pitch = typeof import("@/db/schema").pitches.$inferSelect;

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
