export const MEDIA_TYPES = {
  "image/jpeg": { ext: "jpg", max: 5 },
  "image/png": { ext: "png", max: 5 },
  "image/webp": { ext: "webp", max: 5 },
  "application/pdf": { ext: "pdf", max: 20 },
} as const; // max is in MB. SVG is deliberately excluded because it can carry scripts.
export type MediaType = keyof typeof MEDIA_TYPES;

/** Server-side check: only local files or files in our own bucket may be shown as images. */
export function allowedImage(v: unknown): v is string {
  const base = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  return typeof v === "string" && ((v.startsWith("/") && !v.startsWith("//")) || (!!base && v.startsWith(`${base}/`)));
}

/** The declared type is not trusted: the first bytes must match it. */
export function matchesType(type: MediaType, b: Uint8Array) {
  const at = (offset: number, text: string) => [...text].every((c, i) => b[offset + i] === c.charCodeAt(0));
  if (type === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (type === "image/png") return b[0] === 0x89 && at(1, "PNG");
  if (type === "image/webp") return at(0, "RIFF") && at(8, "WEBP");
  return at(0, "%PDF-");
}
