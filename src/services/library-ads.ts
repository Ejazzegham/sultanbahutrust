import "server-only";
import { librarySections } from "@/config/library";
import { adminReady } from "@/lib/firebase/admin";
import { libraryAdIssue } from "@/lib/ads";
import { millis, published } from "@/services/firestore";
import type { LibraryAd } from "@/types/content";

const NEW_FOR_DAYS = 14;
const MAX_ADS = 20;

const text = (v: unknown) => String(v ?? "").trim();
const link = (v: unknown) => (/^https:\/\/\S+$/.test(text(v)) ? text(v) : undefined);

/**
 * Library promo ads that are live right now: Published, with a banner image and a link, and inside their
 * Show from / Show until dates. They are managed in Admin > Library ads and are separate from donation ads.
 * A problem reading them never breaks the page they appear on.
 */
export async function listLibraryAds(): Promise<LibraryAd[]> {
  if (!adminReady) return [];
  try {
    const now = Date.now();
    return (await published("libraryAds"))
      .flatMap((d) => {
        const href = link(d.linkUrl);
        const issue = libraryAdIssue({ published: true, hasImage: !!d.imageUrl, hasLink: !!href, startAt: millis(d.startAt), endAt: millis(d.endAt), now });
        const section = librarySections.find((s) => s.key === d.category);
        if (issue || !href) return [];
        const since = Math.max(millis(d.createdAt) || 0, millis(d.startAt) || 0);
        return [{
          order: Number(d.order) || 0,
          since,
          ad: {
            id: d.id,
            title: text(d.title),
            description: text(d.description),
            imageUrl: d.imageUrl,
            imageAlt: text(d.imageAlt) || undefined,
            href,
            sectionLabel: section?.label ?? "Library",
            actionLabel: text(d.buttonText).slice(0, 24) || section?.action || "Open",
            plain: d.plainBanner === true,
            isNew: since > 0 && now - since < NEW_FOR_DAYS * 86_400_000,
          } satisfies LibraryAd,
        }];
      })
      .sort((a, b) => a.order - b.order || b.since - a.since)
      .slice(0, MAX_ADS)
      .map((x) => x.ad);
  } catch (e) {
    console.error("listLibraryAds", e);
    return [];
  }
}
