"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Faq } from "@/types/content";

/** Premium accordion: one question open at a time, gold edge on the open item, smooth height animation. */
export function ContactFaq({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const base = useId();

  return (
    <div className="space-y-3.5">
      {items.map((f, i) => {
        const isOpen = open === i;
        const panelId = `${base}-p${i}`;
        const buttonId = `${base}-b${i}`;
        return (
          <div
            key={f.question}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] duration-300",
              isOpen ? "border-gold-500/50 shadow-lift" : "border-line hover:border-brand-600/30 hover:shadow-sm",
            )}
          >
            <span
              aria-hidden
              className={cn("absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-gold-400 to-gold-600 transition-opacity duration-300", isOpen ? "opacity-100" : "opacity-0")}
            />
            <h3 className="font-sans text-base tracking-normal">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-16 w-full items-center justify-between gap-5 px-5 py-4 text-left text-[1.02rem] font-semibold text-ink sm:px-7"
              >
                <span className={cn("transition-colors duration-300", isOpen && "text-brand-800")}>{f.question}</span>
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                    isOpen ? "border-gold-500 bg-gold-500 text-brand-950" : "border-line bg-brand-50 text-brand-800",
                  )}
                >
                  <Plus className={cn("size-4 transition-transform duration-300", isOpen && "rotate-45")} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  key="panel"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mx-5 border-t border-line/80 pb-6 pt-4 sm:mx-7">
                    <p className="max-w-prose text-[0.95rem] leading-relaxed text-muted">{f.answer}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
