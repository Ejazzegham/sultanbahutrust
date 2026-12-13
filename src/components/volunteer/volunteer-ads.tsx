"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { VolunteerAd, VolunteerAdTheme } from "@/config/volunteer-ads";

const INTERVAL = 15000; // ms between ads (15 seconds)

const theme: Record<VolunteerAdTheme, { card: string; shape: string; eyebrow: string; arabic: string; text: string; heading: string; body: string; foot: string; cta: string }> = {
  emerald: {
    card: "bg-gradient-to-b from-brand-800 to-brand-950",
    shape: "border-gold-400/30",
    eyebrow: "text-gold-400",
    arabic: "text-[#f1dc9c]",
    text: "text-white/80",
    heading: "text-white",
    body: "text-white/85",
    foot: "text-white/65",
    cta: buttonVariants({ variant: "gold", size: "lg" }),
  },
  cream: {
    card: "bg-gradient-to-b from-[#faf5e4] to-[#f1e6c2]",
    shape: "border-gold-600/35",
    eyebrow: "text-[#7a5f12]",
    arabic: "text-brand-900",
    text: "text-[#3d4d44]",
    heading: "text-brand-900",
    body: "text-[#3d4d44]",
    foot: "text-[#6a5a2a]",
    cta: buttonVariants({ variant: "primary", size: "lg" }),
  },
  night: {
    card: "bg-[radial-gradient(circle_at_50%_24%,rgb(224_200_131/0.24),transparent_55%),linear-gradient(180deg,#0b3b2a,#02140d)]",
    shape: "border-gold-400/30",
    eyebrow: "text-gold-400",
    arabic: "text-[#f1dc9c]",
    text: "text-white/80",
    heading: "text-white",
    body: "text-white/85",
    foot: "text-white/65",
    cta: buttonVariants({ variant: "gold", size: "lg" }),
  },
};

type Lang = "ur" | "en";

/* Urdu is set much larger than English because Nastaleeq draws small at the same font size. */
const size: Record<Lang, { eyebrow: string; saying: string; heading: string; body: string; cta: string; foot: string }> = {
  ur: { eyebrow: "text-2xl", saying: "text-[1.45rem]", heading: "text-[2.25rem]", body: "text-[1.5rem]", cta: "text-[1.4rem]", foot: "text-base" },
  en: { eyebrow: "text-base font-semibold", saying: "text-lg italic", heading: "text-3xl font-semibold", body: "text-lg leading-8", cta: "text-base", foot: "text-xs" },
};

function AdCard({ ad, lang }: { ad: VolunteerAd; lang: Lang }) {
  const t = theme[ad.theme];
  const z = size[lang];
  const text = ad[lang];
  return (
    <article lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className={cn("relative flex h-full min-h-[40rem] flex-col items-center overflow-hidden rounded-3xl px-7 pb-7 pt-9 text-center sm:px-9", t.card)}>
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-48 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-48 rotate-45 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-2.5 rounded-2xl border", t.shape)} />

      <p className={cn("relative", z.eyebrow, t.eyebrow)}>{text.eyebrow}</p>
      {ad.arabic && <p lang="ar" dir="rtl" className={cn("relative mt-3 text-[2.4rem]", t.arabic)}>{ad.arabic}</p>}
      {ad.emblem && <p lang="ur" dir="rtl" className={cn("relative mt-1 text-7xl", t.arabic)}>{ad.emblem}</p>}
      <p className={cn("relative mt-2", z.saying, t.text)}>{text.saying}</p>
      <h3 className={cn("relative mt-4", z.heading, t.heading)}>{text.heading}</h3>
      <p className={cn("relative mt-3 max-w-md", z.body, t.body)}>{text.body}</p>

      <div className="relative mt-auto pt-6">
        <Link href={ad.href} className={cn(t.cta, "h-auto min-h-12 whitespace-normal py-2 font-normal", z.cta)}>{text.cta}</Link>
      </div>
      <p className={cn("relative mt-4", z.foot, t.foot)}>
        {lang === "ur" ? "سلطان باہو ٹرسٹ، رجسٹرڈ چیریٹی نمبر " : "Sultan Bahu Trust, registered charity "}
        <bdi>{siteConfig.charityNumber}</bdi>
      </p>
    </article>
  );
}

/** Points of an eight-point star (two overlapping squares), in pixels. */
function star(cx: number, cy: number, radius: number, turn: number): [number, number][] {
  return Array.from({ length: 16 }, (_, i) => {
    const r = i % 2 ? radius * 0.7654 : radius;
    const a = (i * Math.PI) / 8 + turn;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/**
 * One language column. When the ad changes, the new card opens out of an eight-point star that turns as it
 * grows, edged in gold, over the card that was there before.
 */
function StarSlot({ ad, previous, lang, delay, spin }: { ad: VolunteerAd; previous: VolunteerAd | null; lang: Lang; delay: number; spin: 1 | -1 }) {
  const reduce = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);
  const edge = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const el = card.current;
    const svg = edge.current;
    if (!el || !svg || !previous || reduce) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const full = (Math.hypot(w, h) / 2 / 0.7654) * 1.03; // inner corners of the star reach past the card corners
    const [inner, outer] = Array.from(svg.querySelectorAll("polygon"));
    const draw = (p: number) => {
      const turn = spin * (1 - p) * (Math.PI / 2);
      const radius = full * p;
      el.style.clipPath = `polygon(${star(w / 2, h / 2, radius, turn).map(([x, y]) => `${x}px ${y}px`).join(",")})`;
      inner?.setAttribute("points", star(w / 2, h / 2, radius, turn).join(" "));
      outer?.setAttribute("points", star(w / 2, h / 2, radius * 1.14 + 14, -turn).join(" "));
      svg.style.opacity = p > 0 ? String(1 - p ** 4) : "0";
    };
    draw(0);
    const run = animate(0, 1, {
      duration: 1.4,
      delay,
      ease: [0.7, 0, 0.25, 1],
      onUpdate: draw,
      onComplete: () => {
        el.style.clipPath = "";
        svg.style.opacity = "0";
      },
    });
    return () => {
      run.stop();
      el.style.clipPath = "";
      svg.style.opacity = "0";
    };
  }, [ad.id, previous, reduce, delay, spin]);

  return (
    <div className="relative grid overflow-hidden rounded-3xl shadow-lift">
      {previous && !reduce && (
        <div key={previous.id} aria-hidden inert className="[grid-area:1/1]">
          <AdCard ad={previous} lang={lang} />
        </div>
      )}
      <div key={ad.id} ref={card} className="relative [grid-area:1/1]">
        <AdCard ad={ad} lang={lang} />
      </div>
      <svg ref={edge} aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-0">
        <polygon fill="none" stroke="#e0c883" strokeWidth="3" />
        <polygon fill="none" stroke="#c8a64b" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

/**
 * The same ad in Urdu and English side by side, changing by itself every 15 seconds. Pauses while the visitor
 * hovers over it or has focus inside it, and has a Pause button plus dots to jump to a particular ad.
 */
export function VolunteerAds({ ads }: { ads: VolunteerAd[] }) {
  const reduce = useReducedMotion();
  const [{ index, last: before }, setShown] = useState<{ index: number; last: number | null }>({ index: 0, last: null });
  const [playing, setPlaying] = useState(true);
  const hover = useRef(false);
  const elapsed = useRef(0);
  const total = ads.length;

  useEffect(() => {
    if (total < 2 || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100); // a hidden tab must not skip ahead
      last = now;
      if (!hover.current) elapsed.current += dt;
      if (elapsed.current >= INTERVAL) {
        elapsed.current = 0;
        setShown((s) => ({ index: (s.index + 1) % total, last: s.index }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  if (total === 0) return null;
  const ad = ads[index % total]!;
  const previous = before === null ? null : (ads[before % total] ?? null);
  const go = (i: number) => {
    elapsed.current = 0;
    setShown((s) => (i === s.index ? s : { index: i, last: s.index }));
  };

  return (
    <section
      aria-label="Featured"
      aria-roledescription="carousel"
      className="space-y-4"
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
      onFocus={() => (hover.current = true)}
      onBlur={() => (hover.current = false)}
    >
      <div className="grid gap-5 md:grid-cols-2">
        {/* Urdu sits on the right on wide screens, matching its reading direction, and first on phones */}
        <div className="grid md:order-2"><StarSlot ad={ad} previous={previous} lang="ur" delay={0} spin={1} /></div>
        <div className="grid md:order-1"><StarSlot ad={ad} previous={previous} lang="en" delay={0.25} spin={-1} /></div>
      </div>

      {total > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause automatic ad rotation" : "Resume automatic ad rotation"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-brand-800 transition-colors hover:bg-brand-50"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Choose an ad">
            {ads.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ad ${i + 1} of ${total}`}
                aria-current={i === index % total}
                className="group inline-flex size-6 items-center justify-center"
              >
                <span className={cn("block h-2 rounded-full transition-all duration-300", i === index % total ? "w-6 bg-gold-500" : "w-2 bg-brand-800/25 group-hover:bg-brand-800/50")} />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
