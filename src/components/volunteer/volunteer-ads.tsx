"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { VolunteerAd, VolunteerAdTheme } from "@/config/volunteer-ads";

const INTERVAL = 10000; // ms between ads (10 seconds)

const theme: Record<VolunteerAdTheme, { card: string; shape: string; eyebrow: string; arabic: string; text: string; heading: string; body: string; foot: string; cta: string }> = {
  emerald: {
    card: "bg-gradient-to-b from-brand-800 to-brand-950",
    shape: "border-gold-400/30",
    eyebrow: "text-gold-400 gold-text",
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
    eyebrow: "text-gold-400 gold-text",
    arabic: "text-[#f1dc9c]",
    text: "text-white/80",
    heading: "text-white",
    body: "text-white/85",
    foot: "text-white/65",
    cta: buttonVariants({ variant: "gold", size: "lg" }),
  },
};

type Lang = "ur" | "en";

/* Urdu is set larger than English because Nastaleeq draws small at the same font size. Sized for a narrow column. */
const size: Record<Lang, { eyebrow: string; saying: string; heading: string; body: string; cta: string; foot: string }> = {
  ur: { eyebrow: "text-xl", saying: "text-lg", heading: "text-[1.85rem] leading-[1.7]", body: "text-xl leading-[2]", cta: "text-lg", foot: "text-sm" },
  en: { eyebrow: "text-sm font-semibold uppercase tracking-wide", saying: "text-base italic", heading: "text-2xl font-semibold", body: "text-base leading-7", cta: "text-base", foot: "text-xs" },
};

function AdCard({ ad, lang, basePath }: { ad: VolunteerAd; lang: Lang; basePath: string }) {
  const t = theme[ad.theme];
  const z = size[lang];
  const text = ad[lang];
  const href = ad.href.startsWith("#") ? `${basePath}${ad.href}` : ad.href;
  return (
    <article lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className={cn("relative flex h-full flex-col items-center justify-center overflow-hidden rounded-3xl px-5 py-8 text-center", t.card)}>
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-40 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-40 rotate-45 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-2 rounded-2xl border", t.shape)} />

      <p className={cn("relative", z.eyebrow, t.eyebrow)}>{text.eyebrow}</p>
      {ad.arabic && <p lang="ar" dir="rtl" className={cn("relative mt-2 text-[1.9rem] leading-[1.9]", t.arabic)}>{ad.arabic}</p>}
      {ad.emblem && <p lang="ur" dir="rtl" className={cn("relative mt-1 text-6xl", t.arabic)}>{ad.emblem}</p>}
      <p className={cn("relative mt-2", z.saying, t.text)}>{text.saying}</p>
      <h3 className={cn("relative mt-3", z.heading, t.heading)}>{text.heading}</h3>
      <p className={cn("relative mt-2 max-w-md", z.body, t.body)}>{text.body}</p>

      <div className="relative pt-6">
        <Link href={href} className={cn(t.cta, "h-auto min-h-11 whitespace-normal px-5 py-2 font-normal", z.cta)}>{text.cta}</Link>
      </div>
      <p className={cn("relative mt-3", z.foot, t.foot)}>
        {lang === "ur" ? "سلطان باہو ٹرسٹ، رجسٹرڈ چیریٹی نمبر " : "Sultan Bahu Trust, registered charity "}
        <bdi>{siteConfig.charityNumber}</bdi>
      </p>
    </article>
  );
}

/**
 * One language slot. Every ad is laid out invisibly in the same cell so the slot is always as tall as the tallest
 * ad (nothing shifts when the ad changes). When the ad changes, the new card jumps up from the bottom edge, bounces
 * twice and settles, over the card that was there before.
 */
function JumpSlot({ ads, ad, previous, lang, delay, basePath }: { ads: VolunteerAd[]; ad: VolunteerAd; previous: VolunteerAd | null; lang: Lang; delay: number; basePath: string }) {
  const reduce = useReducedMotion();
  const animateIn = previous !== null;
  return (
    <div className="relative grid overflow-hidden rounded-3xl shadow-lift">
      {ads.map((a) => (
        <div key={a.id} aria-hidden inert className="invisible [grid-area:1/1]">
          <AdCard ad={a} lang={lang} basePath={basePath} />
        </div>
      ))}
      {previous && !reduce && (
        <div key={previous.id} aria-hidden inert className="absolute inset-0">
          <AdCard ad={previous} lang={lang} basePath={basePath} />
        </div>
      )}
      <motion.div
        key={ad.id}
        className="absolute inset-0"
        initial={animateIn ? (reduce ? { opacity: 0 } : { y: "104%" }) : false}
        animate={reduce ? { opacity: 1 } : { y: ["104%", "-7%", "0%", "-2.5%", "0%", "-0.8%", "0%"] }}
        transition={
          reduce
            ? { duration: 0.4 }
            : { duration: 1.3, delay, times: [0, 0.38, 0.55, 0.68, 0.8, 0.9, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] }
        }
      >
        <AdCard ad={ad} lang={lang} basePath={basePath} />
      </motion.div>
    </div>
  );
}

/**
 * The same ad in Urdu and English, changing by itself every 10 seconds with a jump-up from the bottom. Pauses while
 * the visitor hovers over it or has focus inside it, and has a Pause button plus dots to jump to a particular ad.
 *
 * layout "sidebar": the pair stacks in a narrow column (side by side on tablets), as on the Volunteer page.
 * layout "column":  the pair always stacks, as under the animated card on the home page.
 * basePath is put in front of in-page links such as "#apply" when the ads are shown on another page.
 */
export function VolunteerAds({
  ads,
  layout = "sidebar",
  basePath = "",
  showUrdu = true,
  showEnglish = true,
}: {
  ads: VolunteerAd[];
  layout?: "sidebar" | "column";
  basePath?: string;
  showUrdu?: boolean;
  showEnglish?: boolean;
}) {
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
      className="space-y-3"
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
      onFocus={() => (hover.current = true)}
      onBlur={() => (hover.current = false)}
    >
      {/* auto-rows-fr keeps the Urdu and English cards exactly the same size */}
      <div className={cn("grid auto-rows-fr gap-5", layout === "sidebar" && "sm:grid-cols-2 lg:grid-cols-1")}>
        {/* Urdu comes first on phones and sits on the right on tablets, matching its reading direction */}
        {showUrdu && (
          <div className={cn("grid", layout === "sidebar" && "sm:order-2 lg:order-none")}>
            <JumpSlot ads={ads} ad={ad} previous={previous} lang="ur" delay={0} basePath={basePath} />
          </div>
        )}
        {showEnglish && (
          <div className={cn("grid", layout === "sidebar" && "sm:order-1 lg:order-none")}>
            <JumpSlot ads={ads} ad={ad} previous={previous} lang="en" delay={showUrdu ? 0.25 : 0} basePath={basePath} />
          </div>
        )}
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
