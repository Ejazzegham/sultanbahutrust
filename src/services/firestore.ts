import "server-only";
import { cache } from "react";
import { allowedImage } from "@/lib/media/rules";
import { db } from "@/lib/firebase/admin";

export type Doc = Record<string, any> & { id: string };

/** Firestore Timestamp or ISO string → "YYYY-MM-DD". */
export const isoDate = (v: any): string => (v?.toDate ? v.toDate().toISOString() : String(v ?? "")).slice(0, 10);
export const millis = (v: any): number => (v?.toMillis ? v.toMillis() : v ? Date.parse(v) : NaN);

const image = (v: unknown) => (allowedImage(v) ? v : undefined);
const list = (v: unknown) => (Array.isArray(v) ? v : []);

/** Published, non-deleted documents, with safe defaults so one incomplete record cannot break a page. */
export const published = cache(async (name: string): Promise<Doc[]> => {
  const snap = await db().collection(name).where("published", "==", true).get();
  return snap.docs
    .map((d): Doc => {
      const x = d.data();
      return {
        ...x,
        id: d.id,
        slug: x.slug ?? d.id,
        title: x.title ?? "",
        summary: x.summary ?? "",
        description: x.description ?? "",
        location: x.location ?? "",
        excerpt: x.excerpt ?? "",
        raised: Number(x.raised) || 0,
        target: Number(x.target) || 0,
        goal: Number(x.goal) || 0,
        imageUrl: image(x.imageUrl),
        coverUrl: image(x.coverUrl),
        objectives: list(x.objectives),
        longDescription: list(x.longDescription),
        milestones: list(x.milestones),
        updates: list(x.updates),
        branches: list(x.branches).map((b) => ({ ...b, imageUrl: image(b?.imageUrl) })),
        body: list(x.body),
        gallery: list(x.gallery).filter((g) => image(g?.url)),
        pageHero: x.pageHero && typeof x.pageHero === "object"
          ? {
              eyebrow: String(x.pageHero.eyebrow ?? "").trim().slice(0, 120),
              title: String(x.pageHero.title ?? "").trim().slice(0, 200),
              description: String(x.pageHero.description ?? "").trim().slice(0, 600),
              imageUrl: image(x.pageHero.imageUrl),
            }
          : undefined,
      };
    })
    .filter((d) => d.deleted !== true);
});
