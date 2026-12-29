import { MAX_BYTES, storeFile } from "@/lib/files";
import { readProfileFile } from "@/lib/import";
import { fileFrom, guardUpload, NO_FILE } from "@/lib/request";

// Reads a resume or LinkedIn file and returns a draft. Nothing is published:
// the student checks the draft first. LinkedIn files are read and then forgotten.
export async function POST(request: Request) {
  const blocked = await guardUpload(request);
  if (blocked) return blocked;
  const upload = await fileFrom(request);
  if (!upload || upload.file.size > MAX_BYTES) return Response.json(NO_FILE, { status: 400 });
  const { file, kind } = upload;
  const result = await readProfileFile(new Uint8Array(await file.arrayBuffer()), file.name);
  if (!result.ok) return Response.json(result, { status: 400 });
  if (kind !== "resume") return Response.json(result);
  const saved = await storeFile(file, "document");
  return Response.json({ ...result, resumeId: saved.ok ? saved.id : null });
}
