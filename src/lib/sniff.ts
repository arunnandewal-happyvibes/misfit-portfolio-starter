// Decides what a file is from its contents. The browser's claim and the file name are not trusted.
const OFFICE: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function sniff(bytes: Uint8Array, name: string): { kind: "image" | "document" | "zip"; mime: string } | null {
  const head = String.fromCharCode(...bytes.slice(0, 12));
  if (head.startsWith("\x89PNG\r\n\x1a\n")) return { kind: "image", mime: "image/png" };
  if (head.startsWith("\xff\xd8\xff")) return { kind: "image", mime: "image/jpeg" };
  if (head.startsWith("RIFF") && head.slice(8) === "WEBP") return { kind: "image", mime: "image/webp" };
  if (/^GIF8[79]a/.test(head)) return { kind: "image", mime: "image/gif" };
  if (head.startsWith("%PDF-")) return { kind: "document", mime: "application/pdf" };
  if (head.startsWith("PK\x03\x04")) {
    const mime = OFFICE[name.split(".").pop()?.toLowerCase() ?? ""];
    return mime ? { kind: "document", mime } : { kind: "zip", mime: "application/zip" };
  }
  return null; // SVG and HTML end up here on purpose: both can carry scripts
}
