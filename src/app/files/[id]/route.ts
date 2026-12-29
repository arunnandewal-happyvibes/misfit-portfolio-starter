import { getAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/data";
import { readFile } from "@/lib/files";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response("Not found", { status: 404 });
  let file = await readFile(id, false);
  if (!file && (await getAdmin())) file = await readFile(id, true);
  if (!file) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const inline = file.mime.startsWith("image/") || file.mime === "application/pdf";
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      // Public files are cached for 10 minutes, so an unpublished file is gone soon after.
      "Cache-Control": file.visible ? "public, max-age=600, s-maxage=600" : "private, no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
