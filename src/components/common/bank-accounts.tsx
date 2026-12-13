"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Globe2, Landmark } from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { bankAccounts } from "@/config/bank-accounts";
import { cn } from "@/lib/utils";

/** Bank transfer details with one-tap copy. Tabs switch between the Pakistan and international accounts. */
export function BankAccounts() {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const id = useId();
  const account = bankAccounts[active]!;

  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") setActive((active + 1) % bankAccounts.length);
    else if (e.key === "ArrowLeft") setActive((active + bankAccounts.length - 1) % bankAccounts.length);
  }

  return (
    <section aria-labelledby="bank-title" className="mt-14">
      <div className="flex items-end gap-4">
        <h2 id="bank-title" className="font-serif text-3xl font-semibold">Bank details</h2>
        <span aria-hidden className="mb-2 h-px flex-1 bg-gradient-to-r from-gold-500/60 to-transparent" />
      </div>
      <p className="mt-2 max-w-2xl text-sm text-muted">After you pledge, transfer your gift to the account below and quote the reference you receive so we can match it.</p>

      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div role="tablist" aria-label="Bank accounts" onKeyDown={onKey} className="grid grid-cols-2 border-b border-line bg-brand-50/60">
          {bankAccounts.map((a, i) => (
            <button
              key={a.title}
              role="tab"
              type="button"
              id={`${id}-tab-${i}`}
              aria-selected={active === i}
              aria-controls={`${id}-panel`}
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn("relative flex items-center justify-center gap-2 px-4 py-4 text-sm font-semibold transition-colors", active === i ? "text-brand-900" : "text-muted hover:text-brand-800")}
            >
              {i === 0 ? <Landmark className="size-4" aria-hidden /> : <Globe2 className="size-4" aria-hidden />}
              <span className="truncate">{a.title}</span>
              {active === i && <motion.span layoutId={`${id}-underline`} className="absolute inset-x-0 bottom-0 h-0.5 bg-gold-500" transition={{ duration: reduce ? 0 : 0.3 }} />}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} className="p-5 sm:p-7">
          <AnimatePresence mode="wait" initial={false}>
            <motion.dl key={active} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid gap-3 sm:grid-cols-2">
              {account.rows.map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-brand-50/40 p-4">
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</dt>
                    <dd className="mt-1 break-all font-semibold text-ink">{value}</dd>
                  </div>
                  <CopyButton value={value} label={label} />
                </div>
              ))}
            </motion.dl>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
