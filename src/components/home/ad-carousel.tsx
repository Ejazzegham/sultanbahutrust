"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HandHeart, ImageIcon, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SidebarAd } from "@/types/content";

const INTERVAL = 6000; // ms between automatic slides
const IDLE = 9000; // ms of calm after the visitor touches the carousel

const detailsHref = (ad: SidebarAd) => ad.href ?? `/projects/${ad.projectSlug}`;
const donateHref = (ad: SidebarAd) => (ad.href ? `/donate?appeal=${ad.href.split("/").pop()}` : `/donate?project=${ad.projectSlug}`);

/**
 * Phone / tablet version of the live ads: a swipeable row of cards (the next card peeks in from the right),
 * with dots underneath and a slow auto-advance that stops as soon as the visitor touches it.
 * The desktop rail (AdPanel) is unchanged.
 */
export function AdCarousel({ ads }: { ads: SidebarAd[] }) {
  const scroller = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const lastTouch = useRef(0);
  const visible = useRef(false);
  const frame = useRef(0);
  const many = ads.length > 1;

  const pad = () => (scroller.current ? parseFloat(getComputedStyle(scroller.current).paddingLeft) || 0 : 0);

  const goTo = useCallback((i: number, smooth = true) => {
    const el = scroller.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card) return;
    el.scrollTo({ left: card.offsetLeft - pad(), behavior: smooth ? "smooth" : "auto" });
  }, []);

  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = scroller.current;
      if (!el) return;
      const left = el.scrollLeft + pad();
      let best = 0;
      let bestDist = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const d = Math.abs((c as HTMLElement).offsetLeft - left);
        if (d < bestDist) { best = i; bestDist = d; }
      });
      setActive(best);
    });
  };

  useEffect(() => {
    const el = scroller.current;
    if (!el || !many) return;
    const io = new IntersectionObserver(([e]) => { visible.current = !!e?.isIntersecting; }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [many]);

  useEffect(() => {
    if (!many || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!visible.current || Date.now() - lastTouch.current < IDLE) return;
      goTo((active + 1) % ads.length);
    }, INTERVAL);
    return () => window.clearInterval(id);
  }, [many, active, ads.length, goTo]);

  const touched = () => { lastTouch.current = Date.now(); };

  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-gold-500/40 bg-brand-950 p-4 text-white shadow-[0_18px_40px_-20px_rgb(8_40_25/0.6)] sm:p-5">
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-25" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-[radial-gradient(16rem_6rem_at_50%_0%,rgb(200_166_75/0.25),transparent_70%)]" />

      <div className="flex items-center gap-2 pb-3">
        <Megaphone className="size-4 text-gold-400 gold-text" aria-hidden />
        <h2 className="font-serif text-base font-semibold uppercase tracking-wide">Current Projects</h2>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-wider text-gold-400 gold-text">
          <span aria-hidden className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-gold-400" />
          </span>
          Live
        </span>
      </div>
      <div aria-hidden className="h-px bg-gradient-to-r from-gold-500/60 via-gold-500/25 to-transparent" />

      <ul
        ref={scroller}
        onScroll={onScroll}
        onPointerDown={touched}
        onTouchStart={touched}
        onFocus={touched}
        className="relative -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-pl-4 px-4 pb-1 [scrollbar-width:none] sm:-mx-5 sm:scroll-pl-5 sm:px-5 [&::-webkit-scrollbar]:hidden"
        aria-label="Current projects"
      >
        {ads.map((ad, i) => (
          <li key={ad.id} className="w-[84%] shrink-0 snap-start sm:w-[46%] md:w-[38%]">
            <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-brand-900 ring-1 ring-white/10">
              <Link href={detailsHref(ad)} aria-label={`${ad.title}: view details`} className="relative block aspect-[3/4] overflow-hidden bg-brand-900">
                {ad.imageUrl ? (
                  <>
                    <Image src={ad.imageUrl} alt="" aria-hidden fill sizes="10rem" className="scale-125 object-cover opacity-50 blur-2xl" />
                    <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes="(min-width:768px) 38vw, (min-width:640px) 46vw, 84vw" priority={i === 0} className="object-contain" />
                  </>
                ) : (
                  <span className="flex size-full items-center justify-center bg-gradient-to-br from-brand-800 to-brand-950 text-gold-400/50">
                    <ImageIcon className="size-10" aria-hidden />
                  </span>
                )}
              </Link>
              <div className="flex flex-1 flex-col border-t-2 border-gold-500/60 bg-brand-950 p-3.5 text-center">
                <h3 dir="auto" className="line-clamp-2 min-h-[2.6rem] font-serif text-[0.95rem] font-semibold leading-snug">{ad.title}</h3>
                <Button asChild variant="gold" size="sm" className="mt-3 w-full">
                  <Link href={donateHref(ad)}><HandHeart aria-hidden /> Donate</Link>
                </Button>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {many && (
        <div className="mt-3 flex items-center justify-center gap-1.5" role="group" aria-label="Choose project">
          {ads.map((ad, i) => (
            <button
              key={ad.id}
              type="button"
              onClick={() => { touched(); goTo(i); }}
              aria-label={`Show ${ad.title}`}
              aria-current={i === active}
              className="grid h-6 place-items-center px-0.5"
            >
              <span className={cn("block h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-gold-400" : "w-1.5 bg-white/30")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
