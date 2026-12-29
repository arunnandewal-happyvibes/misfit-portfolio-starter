import { storeFile } from "@/lib/files";
import { fileFrom, guardUpload, NO_FILE } from "@/lib/request";

export async function POST(request: Request) {
  const blocked = await guardUpload(request);
  if (blocked) return blocked;
  const upload = await fileFrom(request);
  if (!upload) return Response.json(NO_FILE, { status: 400 });
  const saved = await storeFile(upload.file, upload.kind === "document" ? "document" : "image");
  return saved.ok ? Response.json({ ok: true, id: saved.id, name: saved.name }) : Response.json(saved, { status: 400 });
}
