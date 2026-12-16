import "server-only";
import { librarySections, type LibrarySection } from "@/config/library";
import { SHAJRA_PATH } from "@/config/shajra";
import { adminReady } from "@/lib/firebase/admin";
import { published } from "@/services/firestore";
import { getShajra } from "@/services/shajra";

export interface LibraryItem {
  id: string; title: string; section: LibrarySection; author: string; language: string; description: string;
  /** Opens a page of this website instead of another site. */ internal?: boolean;
  authorUrl?: string; coverUrl?: string; pdfUrl?: string; linkUrl?: string; playUrl?: string; appStoreUrl?: string; order: number;
}

const text = (v: unknown) => String(v ?? "").trim();
const link = (v: unknown) => (/^https:\/\/\S+$/.test(text(v)) ? text(v) : undefined);

/** Published library entries, by display order then title. Entries come from the admin dashboard. */
export async function listLibrary(q?: string): Promise<LibraryItem[]> {
  const term = q?.trim().toLowerCase();
  const stored = (adminReady ? await published("library") : [])
    .map((d): LibraryItem => ({
      id: d.id, title: d.title, section: d.category, author: text(d.author), language: text(d.language), description: text(d.description),
      authorUrl: link(d.authorUrl), coverUrl: d.coverUrl, pdfUrl: link(d.pdfUrl), linkUrl: link(d.linkUrl), playUrl: link(d.playUrl), appStoreUrl: link(d.appStoreUrl), order: Number(d.order) || 0,
    }))
    .filter((i) => librarySections.some((s) => s.key === i.section));

  // The Shajra Mubarakah is a reading page of this website, managed under Admin > Shajra Mubarakah. It heads the Books shelf.
  const shajra = await getShajra();
  const own: LibraryItem[] = shajra.published
    ? [{
        id: "shajra-mubarakah", title: shajra.title, section: "books", author: "", language: "اردو",
        description: "Shajra Mubarakah of the Sarwari Qadri order. Read it online or download the PDF.",
        coverUrl: shajra.coverUrl, pdfUrl: shajra.pdfUrl, linkUrl: SHAJRA_PATH, internal: true, order: -1,
      }]
    : [];

  return [...own, ...stored]
    .filter((i) => !term || `${i.title} ${i.author} ${i.language} ${i.description}`.toLowerCase().includes(term))
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
