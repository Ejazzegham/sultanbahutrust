"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LibraryAd } from "@/types/content";

/**
 * One library promo banner. The whole card is a link that opens in a new tab.
 * The picture is always shown whole (a soft blurred copy fills any spare room), with the section label, title,
 * short line and button on top. A "plain" banner shows the picture only, because it already carries its own text.
 */
export function LibraryAdCard({ ad, priority = false, sizes = "(min-width:1024px) 400px, 80vw", shimmer = 0, className }: {
  ad: LibraryAd; priority?: boolean; sizes?: string;
  /** Seconds between light sweeps across the banner. 0 switches the sweep off. */
  shimmer?: number; className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <a
      href={ad.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${ad.title}: ${ad.actionLabel} (opens in a new tab)`}
      className={cn("group/ad relative block size-full overflow-hidden rounded-2xl bg-brand-950 ring-1 ring-gold-500/40 transition-shadow duration-300 hover:ring-2 hover:ring-gold-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300", className)}
    >
      {ad.imageUrl ? (
        <>
          <Image src={ad.imageUrl} alt="" aria-hidden fill sizes="12rem" className="scale-125 object-cover opacity-60 blur-2xl" />
          <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes={sizes} priority={priority} className="object-contain transition-transform duration-700 ease-out group-hover/ad:scale-[1.03]" />
        </>
      ) : (
        <span className="flex size-full items-center justify-center bg-gradient-to-br from-brand-800 to-brand-950 text-gold-400/50"><ImageIcon className="size-12" aria-hidden /></span>
      )}

      {shimmer > 0 && !reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          initial={{ x: "-150%" }}
          animate={{ x: "520%" }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: shimmer }}
        />
      )}

      {!ad.plain && (
        <>
          <span className="absolute left-3 top-3 z-20 flex items-center gap-1.5">
            <span className="rounded-full bg-brand-950/85 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-gold-300 backdrop-blur">{ad.sectionLabel}</span>
            {ad.isNew && <span className="gold-foil rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-brand-950">New</span>}
          </span>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/5 bg-gradient-to-t from-brand-950 via-brand-950/80 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 z-20 block space-y-2 p-5 text-center text-white">
            <span dir="auto" className="line-clamp-2 block font-serif text-xl font-semibold leading-snug">{ad.title}</span>
            {ad.description && <span dir="auto" className="line-clamp-2 block text-sm leading-relaxed text-white/75">{ad.description}</span>}
            <span className="gold-foil mt-1 inline-flex h-10 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-brand-950 shadow-[0_8px_24px_-8px_rgb(200_166_75/0.7)] transition-[filter] group-hover/ad:brightness-110">
              {ad.actionLabel} <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </span>
        </>
      )}
      {ad.plain && ad.isNew && (
        <span className="gold-foil absolute left-3 top-3 z-20 rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-brand-950">New</span>
      )}
    </a>
  );
}
