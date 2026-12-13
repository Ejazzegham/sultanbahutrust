"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface Item { year: string; title: string; text: string }

/**
 * Vertical history timeline. On large screens the cards alternate left and right of a centre line;
 * on phones the line runs down the left edge. A gold line fills in as the visitor scrolls, and each card fades in.
 */
export function Timeline({ items }: { items: Item[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 72%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });

  return (
    <ol ref={ref} className="relative mx-auto max-w-5xl">
      <span aria-hidden className="absolute bottom-3 left-[0.6875rem] top-3 w-px bg-gold-500/30 lg:left-1/2 lg:-translate-x-1/2" />
      <motion.span
        aria-hidden
        style={{ scaleY: reduce ? 1 : fill }}
        className="absolute bottom-3 left-[0.6875rem] top-3 w-0.5 origin-top -translate-x-px bg-gradient-to-b from-gold-400 via-gold-500 to-gold-600 lg:left-1/2"
      />
      {items.map((m, i) => {
        const last = i === items.length - 1;
        const left = i % 2 === 0;
        return (
          <li key={m.title} className="relative grid pb-12 pl-12 last:pb-0 lg:grid-cols-2 lg:gap-x-24 lg:pb-16 lg:pl-0">
            <span aria-hidden className="absolute left-0 top-6 z-10 inline-flex size-6 -translate-y-1/2 rotate-45 items-center justify-center border-2 border-gold-500 bg-brand-50 lg:left-1/2 lg:-ml-3">
              {last && <span className="animate-ping-soft absolute -inset-px border border-gold-500" />}
              <span className="size-2 bg-gold-500" />
            </span>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={cn(left ? "lg:col-start-1" : "lg:col-start-2")}
            >
              <div
                className={cn(
                  "relative rounded-3xl border p-6 shadow-card sm:p-7",
                  last ? "border-transparent bg-gradient-to-br from-brand-900 to-brand-950 text-white shadow-lift" : "border-line bg-white",
                )}
              >
                <span className={cn("inline-flex rounded-full px-3.5 py-1 text-sm font-semibold", last ? "bg-gold-500 text-brand-950" : "bg-gold-100 text-gold-600")}>{m.year}</span>
                <h3 className={cn("mt-3 text-xl font-semibold sm:text-2xl", last ? "text-white" : "text-brand-900")}>{m.title}</h3>
                <p className={cn("mt-2 text-base leading-relaxed sm:text-lg", last ? "text-white/75" : "text-ink/75")}>{m.text}</p>
              </div>
            </motion.div>
          </li>
        );
      })}
    </ol>
  );
}
