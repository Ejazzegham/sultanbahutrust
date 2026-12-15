"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/home/section-heading";
import { Container } from "@/components/common/container";
import { LibraryAdCard } from "@/components/library/library-ad-card";
import { cn } from "@/lib/utils";
import type { LibraryAd } from "@/types/content";

const INTERVAL = 6000; // ms each promo stays in the centre
const RATIO = 660 / 400; // banner height / width
const SPARKS = 14;

/** Shortest signed distance from the centre card `a` to card `i` in a loop of `n` cards. */
const circ = (i: number, a: number, n: number) => {
  let d = (((i - a) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
};

/** A ring of small gold sparks that burst out from behind the card each time a new promo arrives. */
function Sparks() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-30">
      {Array.from({ length: SPARKS }, (_, i) => {
        const angle = (i / SPARKS) * Math.PI * 2 + (i % 2) * 0.2;
        const reach = 150 + (i % 3) * 45;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-gold-300 shadow-[0_0_10px_2px_rgb(244_226_168/0.9)]"
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, opacity: 0, scale: 0.2 }}
            transition={{ duration: 1.1 + (i % 4) * 0.12, delay: 0.25, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

/**
 * Home page library promo slider: a 3D "coverflow" of the library ad banners.
 * The promo in the centre is shown whole; the ones either side lean in behind it. Every time a new promo takes the
 * centre it swings in on a spring, a gold ripple ring spreads from it, a band of light sweeps across it, sparks burst
 * out and a warm glow blooms behind it. The first time the section scrolls into view the cards fan out from one stack.
 * It advances every 6 seconds, pauses on hover/focus or when off screen, and also works by swipe, arrows, dots and keyboard.
 */
export function LibraryPromoSlider({ ads }: { ads: LibraryAd[] }) {
  const reduce = useReducedMotion();
  const n = ads.length;
  const many = n > 1;
  const stage = useRef<HTMLDivElement>(null);
  const revealed = useInView(stage, { once: true, amount: 0.25 });
  const visible = useRef(false);
  const paused = useRef(false);
  const elapsed = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);
  const [width, setWidth] = useState(280);
  const [{ active, prev }, setPos] = useState({ active: 0, prev: 0 });

  const cardW = Math.round(Math.min(400, Math.max(210, width * 0.62)));
  const cardH = Math.round(cardW * RATIO);
  const step = cardW * 0.62;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth || 280);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible.current = !!e?.isIntersecting; }, { threshold: 0.3 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  const goTo = (to: number) => {
    elapsed.current = 0;
    setPos((p) => ({ active: ((to % n) + n) % n, prev: p.active }));
  };
  const goBy = (by: number) => {
    elapsed.current = 0;
    setPos((p) => ({ active: (((p.active + by) % n) + n) % n, prev: p.active }));
  };

  useEffect(() => {
    if (!many || reduce) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100); // a hidden tab must not skip ahead
      last = now;
      if (!paused.current && visible.current) elapsed.current += dt;
      if (elapsed.current >= INTERVAL) {
        elapsed.current = 0;
        setPos((p) => ({ active: (p.active + 1) % n, prev: p.active }));
      }
      if (bar.current) bar.current.style.width = `${(elapsed.current / INTERVAL) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [many, reduce, n]);

  if (n === 0) return null;

  const onPointerDown = (e: React.PointerEvent) => { swipe.current = { x: e.clientX, moved: false }; };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 50 && many) {
      s.moved = true;
      goBy(dx < 0 ? 1 : -1);
      window.setTimeout(() => { swipe.current = null; }, 0);
    } else swipe.current = null;
  };

  return (
    <section aria-labelledby="library-promos" className="relative isolate overflow-hidden bg-brand-950 py-16 text-white sm:py-24">
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(40rem_14rem_at_50%_0%,rgb(200_166_75/0.22),transparent_70%)]" />
      <Container>
        <SectionHeading
          id="library-promos"
          light
          eyebrow="Our Library"
          title="Discover from the Library"
          subtitle="Books, mobile apps, desktop software and useful links, chosen for our community."
          action={{ label: "Open the Library", href: "/library" }}
        />

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Library promotions"
          tabIndex={0}
          onKeyDown={(e) => {
            if (!many) return;
            if (e.key === "ArrowRight") { e.preventDefault(); goBy(1); }
            if (e.key === "ArrowLeft") { e.preventDefault(); goBy(-1); }
          }}
          onMouseEnter={() => (paused.current = true)}
          onMouseLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
          className="rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-gold-400/60"
        >
          <div
            ref={stage}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
            onClickCapture={(e) => { if (swipe.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}
            className="relative mx-auto w-full touch-pan-y select-none [&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]"
            style={{ height: cardH + 56, perspective: 1500 }}
          >
            {/* warm glow that blooms behind the centre card every time a new promo arrives */}
            <motion.span
              key={`glow-${active}`}
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 -z-0 size-[34rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.5),rgb(200_166_75/0.16)_55%,transparent)]"
              initial={reduce ? { opacity: 0.35 } : { opacity: 0, scale: 0.5 }}
              animate={reduce ? { opacity: 0.35 } : { opacity: [0, 0.75, 0.4], scale: [0.5, 1.15, 1] }}
              transition={{ duration: 1.4, ease: "easeOut" }}
            />

            <div className="relative size-full [transform-style:preserve-3d]">
              {ads.map((ad, i) => {
                const d = circ(i, active, n);
                const was = circ(i, prev, n);
                const near = Math.abs(d) <= 2;
                const snap = Math.abs(d - was) > 2; // a card going round the back of the loop must not fly across the stage
                const centre = d === 0;
                const target = revealed || reduce
                  ? { x: d * step, z: -Math.abs(d) * 140, rotateY: -d * 38, scale: 1 - Math.abs(d) * 0.14, opacity: near ? (centre ? 1 : Math.abs(d) === 1 ? 0.78 : 0.4) : 0 }
                  : { x: 0, z: 0, rotateY: 0, scale: 0.55, opacity: 0 }; // before the section is seen, every card waits in one stack
                return (
                  <motion.div
                    key={ad.id}
                    className="absolute top-7"
                    style={{ width: cardW, height: cardH, left: "50%", marginLeft: -cardW / 2, zIndex: 10 - Math.abs(d), pointerEvents: near ? "auto" : "none" }}
                    initial={false}
                    animate={target}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : snap
                          ? { x: { duration: 0 }, z: { duration: 0 }, rotateY: { duration: 0 }, scale: { duration: 0 }, opacity: { duration: 0.5 } }
                          : { type: "spring", stiffness: 110, damping: 17, mass: 0.9, delay: revealed && prev === active ? Math.abs(d) * 0.09 : 0 }
                    }
                    aria-hidden={!near}
                    inert={!near}
                    onClickCapture={(e) => {
                      if (!centre && near && many) { e.preventDefault(); goTo(i); }
                    }}
                  >
                    <div className={cn("relative size-full", centre && "shadow-[0_30px_80px_-20px_rgb(200_166_75/0.45)]")} aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}>
                      <LibraryAdCard ad={ad} priority={i === 0} sizes={`${cardW}px`} />
                      {centre && revealed && !reduce && (
                        <>
                          {/* the arrival effect: ripple ring, one band of light, a burst of sparks */}
                          <motion.span
                            key={`ring-${active}`}
                            aria-hidden
                            className="pointer-events-none absolute -inset-1 z-20 rounded-[1.4rem] border-2 border-gold-300"
                            initial={{ opacity: 0.95, scale: 1 }}
                            animate={{ opacity: 0, scale: 1.22 }}
                            transition={{ duration: 1.3, delay: 0.2, ease: "easeOut" }}
                          />
                          <span aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl">
                            <motion.span
                              key={`sweep-${active}`}
                              className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                              initial={{ x: "-160%" }}
                              animate={{ x: "420%" }}
                              transition={{ duration: 1.2, delay: 0.45, ease: "easeInOut" }}
                            />
                          </span>
                          <Sparks key={`sparks-${active}`} />
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {many && (
            <div className="mx-auto mt-4 flex max-w-md items-center gap-3">
              <button type="button" onClick={() => goBy(-1)} aria-label="Previous promo" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <div className="flex-1">
                <span aria-hidden className="block h-1 overflow-hidden rounded-full bg-white/15">
                  <span ref={bar} className="block h-full w-0 rounded-full bg-gold-400" />
                </span>
                <div className="mt-3 flex items-center justify-center gap-1.5" role="group" aria-label="Choose promo">
                  {ads.map((ad, i) => (
                    <button key={ad.id} type="button" onClick={() => goTo(i)} aria-label={`Show ${ad.title}`} aria-current={i === active} className="grid h-6 place-items-center px-0.5">
                      <span className={cn("block h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-gold-400" : "w-1.5 bg-white/30")} />
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={() => goBy(1)} aria-label="Next promo" className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
          )}
          <p className="sr-only" aria-live="polite">{`Showing ${ads[active]!.title}, ${active + 1} of ${n}`}</p>
        </div>
      </Container>
    </section>
  );
}
