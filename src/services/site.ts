import "server-only";
import { cache } from "react";
import { siteConfig } from "@/config/site";
import type { LegalSection } from "@/config/legal";
import { adminReady, db } from "@/lib/firebase/admin";

const settingsDoc = cache(async (id: string) => (adminReady ? (await db().collection("siteSettings").doc(id).get()).data() : undefined));

/** Admin settings override the environment values; blank settings fall back to them. */
export async function getSite() {
  const s = await settingsDoc("public");
  const merge = <T extends Record<string, string>>(base: T, saved: Record<string, string> = {}) =>
    Object.fromEntries(Object.entries(base).map(([k, v]) => [k, saved[k] || v])) as Record<keyof T, string>;
  const social = merge(siteConfig.social, s?.social);
  for (const k of Object.keys(social) as (keyof typeof social)[]) {
    // A saved http:// link is upgraded rather than hidden; anything that is not a web link is dropped.
    const link = social[k].trim().replace(/^http:\/\//i, "https://");
    social[k] = link.startsWith("https://") ? link : "";
  }
  return { contact: merge(siteConfig.contact, s?.contact), social };
}

export async function getLegal(id: "privacy" | "terms", fallback: LegalSection[]): Promise<LegalSection[]> {
  const blocks: { type: string; text: string }[] = (await settingsDoc(id))?.body ?? [];
  const sections: LegalSection[] = [];
  for (const b of blocks) {
    if (b.type === "heading" || !sections.length) sections.push({ id: `s${sections.length + 1}`, title: b.type === "heading" ? b.text : "Introduction", body: [] });
    if (b.type !== "heading") sections.at(-1)!.body.push(b.text);
  }
  return sections.length ? sections : fallback;
}
