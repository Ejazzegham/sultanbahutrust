"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Faq } from "@/types/content";

/** Accordion with a smooth height animation. One question open at a time. */
export function ContactFaq({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const base = useId();

  return (
    <div className="space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        const panelId = `${base}-p${i}`;
        return (
          <div key={f.question} className={cn("overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] duration-300", isOpen ? "border-gold-500/60 shadow-lift" : "border-line hover:border-brand-600/30")}>
            <h3 className="font-sans text-base tracking-normal">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left font-semibold hover:bg-brand-50/70"
              >
                {f.question}
                <span aria-hidden className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300", isOpen ? "bg-gold-500 text-brand-950" : "bg-brand-100 text-brand-800")}>
                  <Plus className={cn("size-4 transition-transform duration-300", isOpen && "rotate-45")} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  key="panel"
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted">{f.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
