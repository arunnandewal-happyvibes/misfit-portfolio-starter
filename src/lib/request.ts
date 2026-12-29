import "server-only";
import { getAdmin } from "./auth";

/** For file upload routes: must be logged in, and the request must come from our own pages. */
export async function guardUpload(request: Request): Promise<Response | null> {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let sameSite = false;
  try { sameSite = Boolean(origin) && new URL(origin!).host === host; } catch { /* stays false */ }
  if (!sameSite) return Response.json({ ok: false, error: "This request came from another site." }, { status: 403 });
  if (!(await getAdmin())) return Response.json({ ok: false, error: "Your login has ended. Log in again." }, { status: 401 });
  return null;
}

export async function fileFrom(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 4.4 * 1024 * 1024) return null;
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  return file instanceof File ? { file, kind: String(form!.get("kind") ?? "") } : null;
}
export const NO_FILE = { ok: false, error: "No file arrived. Files can be up to 4 MB." };
