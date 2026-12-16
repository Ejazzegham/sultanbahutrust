import Link from "next/link";
import { BookOpen, Download, ExternalLink, Link2, Monitor, Play, Smartphone } from "lucide-react";
import { AuthorName } from "@/components/common/author-name";
import { RichText } from "@/components/common/rich-text";
import type { LibraryItem } from "@/services/library";
import { textDirection } from "@/lib/script";
import { cn } from "@/lib/utils";

const icons: Partial<Record<string, typeof Monitor>> = { "mobile-apps": Smartphone, "desktop-software": Monitor, "other-links": Link2 };

function Action({ href, label, icon: Icon, primary, internal }: { href: string; label: string; icon: typeof BookOpen; primary?: boolean; internal?: boolean }) {
  const Tag = internal ? Link : "a";
  return (
    <Tag href={href} {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={cn("inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors",
      primary ? "bg-(--tone) text-white hover:bg-(--deep)" : "border border-(--tone)/40 text-(--deep) hover:bg-(--tint)")}>
      <Icon className="size-4" aria-hidden /> {label}
    </Tag>
  );
}

export function LibraryCard({ item, action }: { item: LibraryItem; action: string }) {
  const Icon = icons[item.section];
  const links = [
    item.pdfUrl && { href: item.pdfUrl, label: "PDF", icon: Download },
    item.linkUrl && { href: item.linkUrl, label: action, icon: Icon ? ExternalLink : BookOpen, internal: item.internal },
    item.playUrl && { href: item.playUrl, label: "Google Play", icon: Play },
    item.appStoreUrl && { href: item.appStoreUrl, label: "App Store", icon: Smartphone },
  ].filter((x) => !!x);

  const body = (
    <>
      <h3 {...textDirection(item.title)} className="text-lg font-semibold leading-snug text-(--deep)"><RichText text={item.title} /></h3>
      {(item.author || item.language) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {item.language && <span className="rounded-full bg-(--tint) px-2.5 py-0.5 text-xs font-semibold text-(--tone)">{item.language}</span>}
          {item.author && <span className="text-sm text-muted"><AuthorName name={item.author} url={item.authorUrl} className="font-semibold text-(--tone)" /></span>}
        </div>
      )}
      {item.description && <p {...textDirection(item.description)} className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted"><RichText text={item.description} /></p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-4">{links.map((l, i) => <Action key={l.label} {...l} primary={i === 0} />)}</div>
    </>
  );
  const frame = "group flex h-full flex-col rounded-2xl bg-white p-4 shadow-card transition-shadow hover:shadow-lift";

  // Apps, software and links: icon tile beside the name.
  if (Icon) {
    return (
      <article className={frame}>
        <div className="mb-4 grid size-16 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-(--tone) to-(--deep) text-gold-400">
          {item.coverUrl ? <img src={item.coverUrl} alt="" loading="lazy" className="size-full object-cover" /> : <Icon className="size-7" aria-hidden />}
        </div>
        {body}
      </article>
    );
  }

  // Books, Quran, translations and tafseer: a standing book with a spine.
  return (
    <article className={frame}>
      <div className="mb-5 flex justify-center rounded-xl border-b-4 border-gold-500 bg-gradient-to-b from-(--tint) to-(--tone)/20 px-6 pt-6">
        <div className="relative aspect-[3/4] w-40 overflow-hidden rounded-l-sm rounded-r-lg bg-gradient-to-br from-(--tone) to-(--deep) shadow-[10px_8px_20px_-8px_rgb(3_40_26/0.55)] transition-transform duration-300 group-hover:-translate-y-2 motion-reduce:transition-none">
          {item.coverUrl ? (
            <img src={item.coverUrl} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <span aria-hidden className="absolute inset-3 grid place-items-center rounded border-2 border-double border-gold-500 p-2 text-center text-sm font-semibold leading-relaxed text-gold-400 gold-text">{item.title}</span>
          )}
          <span aria-hidden className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 via-white/25 to-transparent" />
        </div>
      </div>
      {body}
    </article>
  );
}
