import "server-only";
import { types } from "@/lib/admin/schema";
import { db } from "@/lib/firebase/admin";
import { scanUsage, type ScanItem } from "./usage-scan";

const collectionLabel = (collection: string) =>
  collection === "siteSettings" ? "Site settings" : (Object.values(types).find((t) => t.collection === collection)?.label ?? collection);

/**
 * Which uploaded files are in use right now: key → where. A file is in use when any item that is still on the
 * website (not removed) points to it, published or not. Items removed in the admin no longer count, so their
 * pictures show as unused and can be deleted.
 */
export async function mediaUsage(): Promise<Map<string, string[]>> {
  const collections = [...new Set(Object.values(types).map((t) => t.collection))];
  const items: ScanItem[] = [];
  await Promise.all(
    collections.map(async (collection) => {
      const snap = await db().collection(collection).get();
      for (const d of snap.docs) {
        const data = d.data();
        if (data.deleted === true) continue;
        const name = String(data.title || data.name || data.projectSlug || d.id);
        items.push({ label: collection === "siteSettings" ? "Site settings" : `${collectionLabel(collection)}: ${name}`, data });
      }
    }),
  );
  return scanUsage(items);
}
