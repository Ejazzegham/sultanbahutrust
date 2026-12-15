import "server-only";
import { db } from "@/lib/firebase/admin";
import { types, type FieldDef } from "@/lib/admin/schema";
import { adIssue, libraryAdIssue, type AdIssue, type LibraryAdIssue } from "@/lib/ads";
import { millis } from "@/services/firestore";

/** Fields for a type, with the project choices filled in for ads. */
export async function fieldsFor(type: string): Promise<FieldDef[]> {
  const fields = types[type]!.fields;
  if (type !== "ads") return fields;
  const projects = await listDocs("projects");
  return fields.map((x) => (x.name === "projectSlug" ? { ...x, options: projects.map((p) => p.id) } : x));
}

export async function listDocs(collection: string) {
  const snap = await db().collection(collection).get();
  return snap.docs.map((d) => ({ ...(d.data() as Record<string, any>), id: d.id })).filter((d: Record<string, any>) => d.deleted !== true);
}

/** Images in the media library, newest first. Used by pickers such as the branch photo chooser. */
export async function mediaLibrary(limit = 300): Promise<{ url: string; alt: string }[]> {
  try {
    const snap = await db().collection("media").orderBy("createdAt", "desc").limit(limit).get();
    return snap.docs
      .map((d) => d.data() as Record<string, any>)
      .filter((m) => m.type !== "application/pdf" && typeof m.url === "string")
      .map((m) => ({ url: String(m.url), alt: String(m.alt ?? "") }));
  } catch (e) {
    console.error("mediaLibrary", e);
    return [];
  }
}

/** For the admin Sidebar ads list: is the sidebar on, and for each ad, why it is hidden (null = showing). */
export async function adReport(ads: Record<string, any>[]): Promise<{ sidebarEnabled: boolean; issues: Map<string, AdIssue | null> }> {
  const [projects, settings] = await Promise.all([listDocs("projects") as Promise<Record<string, any>[]>, db().collection("siteSettings").doc("public").get()]);
  const sidebarEnabled = settings.data()?.sidebarEnabled !== false;
  const now = Date.now();
  const issues = new Map(
    ads.map((d) => {
      const p = projects.find((x) => x.id === d.projectSlug);
      return [d.id as string, adIssue({
        published: d.published === true,
        startAt: millis(d.startAt),
        endAt: millis(d.endAt),
        project: !p ? "missing" : p.published === true ? "published" : "unpublished",
        sidebarEnabled,
        now,
      })] as const;
    }),
  );
  return { sidebarEnabled, issues };
}

/** For the admin Library ads list: for each ad, why it is hidden (null = showing). */
export function libraryAdReport(ads: Record<string, any>[]): Map<string, LibraryAdIssue | null> {
  const now = Date.now();
  return new Map(ads.map((d) => [d.id as string, libraryAdIssue({ published: d.published === true, hasImage: !!d.imageUrl, hasLink: !!d.linkUrl, startAt: millis(d.startAt), endAt: millis(d.endAt), now })] as const));
}
