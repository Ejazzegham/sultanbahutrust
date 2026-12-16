import "server-only";
import { SHAJRA_DEFAULT_PDF, shajraDefaults } from "@/config/shajra";
import { adminReady, db } from "@/lib/firebase/admin";
import { allowedImage } from "@/lib/media/rules";

export interface Shajra {
  title: string;
  couplets: [string, string][];
  /** Link used by the Download PDF button, or undefined when no ready-made PDF matches the text on screen. */
  pdfUrl?: string;
  coverUrl?: string;
  published: boolean;
}

const text = (v: unknown) => String(v ?? "").trim();
const https = (v: unknown) => (/^https:\/\/\S+$/.test(text(v)) ? text(v) : undefined);
const same = (a: [string, string][], b: [string, string][]) => a.length === b.length && a.every((c, i) => c[0] === b[i]![0] && c[1] === b[i]![1]);

/**
 * The Shajra Mubarakah as the admin saved it (siteSettings/shajra), falling back to the built-in text.
 * Download PDF: the PDF the admin uploaded wins. With none uploaded, the built-in PDF is offered only while the
 * words are still the built-in words, so a visitor can never download an old PDF of a text that has been edited.
 */
export async function getShajra(): Promise<Shajra> {
  const saved = adminReady ? (await db().collection("siteSettings").doc("shajra").get()).data() : undefined;
  const couplets = Array.isArray(saved?.couplets)
    ? (saved.couplets as { a?: unknown; b?: unknown }[]).map((c): [string, string] => [text(c?.a), text(c?.b)]).filter(([a, b]) => a || b)
    : [];
  const title = text(saved?.title) || shajraDefaults.title;
  const lines = couplets.length ? couplets : shajraDefaults.couplets;
  const builtIn = title === shajraDefaults.title && same(lines, shajraDefaults.couplets);
  return {
    title,
    couplets: lines,
    pdfUrl: https(saved?.pdfUrl) ?? (builtIn ? SHAJRA_DEFAULT_PDF : undefined),
    coverUrl: allowedImage(saved?.coverUrl) ? saved.coverUrl : undefined,
    published: saved?.published !== false,
  };
}
