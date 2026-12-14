"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import { siteConfig } from "@/config/site";
import { textDirection } from "@/lib/script";

export interface HomeVideo { id?: string; title: string }

/** Compact player. YouTube loads only after the visitor presses play, so the home page stays fast. */
export function VideoCard({ video }: { video: HomeVideo }) {
  const [playing, setPlaying] = useState(false);
  const { id, title } = video;
  const watch = id ? `https://www.youtube.com/watch?v=${id}` : siteConfig.social.youtube;

  return (
    <aside aria-label="Video" className="overflow-hidden rounded-2xl border border-gold-500/60 bg-gradient-to-br from-brand-800 to-brand-950 p-2 text-white shadow-lift">
      {id && (
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
          {playing ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="size-full border-0" />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`} className="group absolute inset-0 cursor-pointer">
              <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
              <span className="absolute inset-0 bg-brand-950/20 transition-colors group-hover:bg-brand-950/40" />
              <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-500 text-brand-950 shadow-lift transition-transform group-hover:scale-110"><Play className="ml-0.5 size-6 fill-current" aria-hidden /></span>
            </button>
          )}
        </div>
      )}
      <div className="flex items-center justify-between gap-3 px-2 py-2">
        <h3 {...textDirection(title)} className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h3>
        <a href={watch} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-gold-500 px-3 text-xs font-semibold text-gold-400 gold-text hover:bg-white/10">
          Watch on YouTube <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </div>
    </aside>
  );
}
