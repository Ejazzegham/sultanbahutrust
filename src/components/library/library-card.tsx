import { BookOpen, Download, ExternalLink, Link2, Monitor, Play, Smartphone } from "lucide-react";
import { RichText } from "@/components/common/rich-text";
import type { LibraryItem } from "@/services/library";
import { textDirection } from "@/lib/script";
import { cn } from "@/lib/utils";

const icons: Partial<Record<string, typeof Monitor>> = { "mobile-apps": Smartphone, "desktop-software": Monitor, "other-links": Link2 };

function Action({ href, label, icon: Icon, primary }: { href: string; label: string; icon: typeof BookOpen; primary?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn("inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors",
      primary ? "bg-brand-800 text-white hover:bg-brand-900" : "border border-gold-500 text-brand-900 hover:bg-gold-100")}>
      <Icon className="size-4" aria-hidden /> {label}
    </a>
  );
}

export function LibraryCard({ item, action }: { item: LibraryItem; action: string }) {
  const Icon = icons[item.section];
  const meta = [item.author, item.language].filter(Boolean).join(" · ");
  const links = [
    item.pdfUrl && { href: item.pdfUrl, label: "PDF", icon: Download },
    item.linkUrl && { href: item.linkUrl, label: action, icon: Icon ? ExternalLink : BookOpen },
    item.playUrl && { href: item.playUrl, label: "Google Play", icon: Play },
    item.appStoreUrl && { href: item.appStoreUrl, label: "App Store", icon: Smartphone },
  ].filter((x) => !!x);

  const body = (
    <>
      <h3 {...textDirection(item.title)} className="text-lg font-semibold leading-snug text-brand-950"><RichText text={item.title} /></h3>
      {meta && <p className="mt-1 text-sm font-medium text-gold-600">{meta}</p>}
      {item.description && <p {...textDirection(item.description)} className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted"><RichText text={item.description} /></p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">{links.map((l, i) => <Action key={l.label} {...l} primary={i === 0} />)}</div>
    </>
  );
  const frame = "group flex h-full flex-col rounded-3xl border border-line bg-white p-5 shadow-card transition-shadow hover:shadow-lift";

  // Apps, software and links: icon tile beside the name.
  if (Icon) {
    return (
      <article className={frame}>
        <div className="mb-4 grid size-16 place-items-center overflow-hidden rounded-2xl bg-brand-950 text-gold-400 ring-1 ring-gold-500/50">
          {item.coverUrl ? <img src={item.coverUrl} alt="" loading="lazy" className="size-full object-cover" /> : <Icon className="size-7" aria-hidden />}
        </div>
        {body}
      </article>
    );
  }

  // Books, Quran, translations and tafseer: a standing book with a spine.
  return (
    <article className={frame}>
      <div className="mb-5 flex justify-center rounded-2xl bg-gradient-to-b from-brand-50 to-gold-100 px-6 pt-6">
        <div className="relative aspect-[3/4] w-40 overflow-hidden rounded-l-sm rounded-r-lg bg-brand-900 shadow-[10px_8px_20px_-8px_rgb(3_40_26/0.55)] transition-transform duration-300 group-hover:-translate-y-2 motion-reduce:transition-none">
          {item.coverUrl ? (
            <img src={item.coverUrl} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <span aria-hidden className="absolute inset-3 grid place-items-center rounded border-2 border-double border-gold-500 p-2 text-center text-sm font-semibold leading-relaxed text-gold-400">{item.title}</span>
          )}
          <span aria-hidden className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-white/25 to-transparent" />
        </div>
      </div>
      {body}
    </article>
  );
}
