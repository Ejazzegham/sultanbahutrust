/**
 * Finds which uploaded files a set of stored documents point to. Pure code (no database), so it is easy to test.
 * A file is identified by its storage key, `uploads/2026/<uuid>.jpg`, not by its full link, so it is still found
 * if the public address of the bucket changes.
 */
export const MEDIA_KEY = /uploads\/\d{4}\/[0-9a-f-]{36}\.(?:jpg|png|webp|pdf)/g;

export interface ScanItem { label: string; data: unknown }

/** key → the places (once each) that use it */
export function scanUsage(items: ScanItem[]): Map<string, string[]> {
  const used = new Map<string, string[]>();
  for (const { label, data } of items) {
    let text = "";
    try {
      text = JSON.stringify(data) ?? "";
    } catch {
      continue;
    }
    for (const [key] of text.matchAll(MEDIA_KEY)) {
      const places = used.get(key) ?? [];
      if (!places.includes(label)) places.push(label);
      used.set(key, places);
    }
  }
  return used;
}
