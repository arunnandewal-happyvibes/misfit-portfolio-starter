import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { admin, sessions } from "@/db/schema";

const production = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers refuse this cookie unless it is Secure and tied to this exact site.
const COOKIE = production ? "__Host-session" : "session";
const WEEK = 7 * 24 * 60 * 60;
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, COST, (error, key) => (error ? reject(error) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | undefined) {
  // With no account, still do the slow work, so response time does not reveal whether an email exists.
  const [salt, key] = (stored ?? `${"0".repeat(32)}:${"0".repeat(64)}`).split(":");
  const match = timingSafeEqual(await derive(password, Buffer.from(salt, "hex")), Buffer.from(key, "hex"));
  return match && Boolean(stored);
}

/** Compares secrets without leaking, through timing, how much of the guess was right. */
export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha256(a)), Buffer.from(sha256(b)));

/** On a live site, creating the admin or resetting the password needs SETUP_KEY. */
export function checkSetupKey(given: string): string | null {
  if (!production) return null;
  const expected = process.env.SETUP_KEY ?? "";
  if (expected.length < 12) return "Add a SETUP_KEY of at least 12 characters in Vercel, under Settings, Environment Variables. Then redeploy.";
  return sameSecret(given, expected) ? null : "That setup key does not match the one saved in Vercel.";
}
export const setupKeyNeeded = production;

export async function createSession() {
  const token = randomBytes(32).toString("base64url");
  const db = await getDb();
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
  // Only a hash is stored, so a leaked database does not contain usable sessions.
  await db.insert(sessions).values({ tokenHash: sha256(token), expiresAt: new Date(Date.now() + WEEK * 1000) });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: production, sameSite: "lax", path: "/", maxAge: WEEK });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await (await getDb()).delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  jar.set(COOKIE, "", { httpOnly: true, secure: production, sameSite: "lax", path: "/", maxAge: 0 });
}

export const getAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [session] = await db.select().from(sessions).where(eq(sessions.tokenHash, sha256(token)));
  if (!session || session.expiresAt < new Date()) return null;
  const [user] = await db.select({ email: admin.email }).from(admin);
  return user ?? null;
});

/** Every admin page and every action that changes data calls this first. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/login");
}

export async function adminExists() {
  const [row] = await (await getDb()).select({ id: admin.id }).from(admin);
  return Boolean(row);
}

/** Returns false when the caller has gone over the limit. */
export async function withinLimit(action: string, max: number, minutes: number, perVisitor = true) {
  const h = await headers();
  const ip = h.get("x-vercel-forwarded-for") ?? h.get("x-real-ip") ?? "local";
  const key = sha256(`${action}:${perVisitor ? ip : "everyone"}`);
  const result = await (await getDb()).execute<{ count: number }>(sql`
    insert into rate_limits (key, count, reset_at) values (${key}, 1, now() + ${minutes} * interval '1 minute')
    on conflict (key) do update set
      count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
      reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end
    returning count`);
  return Number(result.rows[0].count) <= max;
}
