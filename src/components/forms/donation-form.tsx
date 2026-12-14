"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, HandHeart, ShieldCheck } from "lucide-react";
import { CopyButton } from "@/components/common/copy-button";
import { Rosette } from "@/components/common/rosette";
import { FormBanner } from "@/components/forms/form-banner";
import { FloatInput } from "@/components/ui/float-input";
import { siteConfig } from "@/config/site";
import { cn, currency, formatMoney } from "@/lib/utils";

type Result = { reference: string; bank: string; emailed: boolean };
const presets = [1000, 2500, 5000, 10000];

function Step({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-800 text-sm font-bold text-gold-400 gold-text">{n}</span>
      <div>
        <h2 className="font-serif text-xl font-semibold leading-tight">{title}</h2>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
    </div>
  );
}

export function DonationForm({ targets, selected, ready, note, initialAmount }: { targets: { value: string; label: string }[]; selected: string; ready: boolean; note?: string; initialAmount?: number }) {
  const [amount, setAmount] = useState(initialAmount ? String(initialAmount) : "");
  const [target, setTarget] = useState(selected);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>();
  const reduce = useReducedMotion();

  const value = Number(amount);
  const valid = Number.isFinite(value) && value > 0;
  const targetLabel = targets.find((t) => t.value === target)?.label ?? "Where it is needed most";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, anonymous: values.anonymous === "on" }),
      });
      const body = await res.json();
      if (res.ok) {
        setResult(body);
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      } else setError(body.error);
    } catch {
      setError("Network error. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (result) {
    return (
      <motion.div role="status" initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift">
        <div className="relative isolate flex flex-col items-center overflow-hidden bg-brand-950 px-6 py-10 text-center text-white">
          <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-70" />
          <span className="relative inline-flex size-16 items-center justify-center rounded-full bg-gold-500 text-brand-950">
            <span aria-hidden className="animate-ping-soft absolute inset-0 rounded-full bg-gold-500/50" />
            <svg viewBox="0 0 24 24" className="relative size-8" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path className="check-path" d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 className="mt-5 font-serif text-3xl font-semibold">Pledge recorded</h2>
          <p className="mt-2 text-sm text-white/75">Your payment is not yet received. Please complete the bank transfer below.</p>
        </div>
        <div className="space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-gold-500/50 bg-gold-100/60 p-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b5516]">Your reference</p>
              <p className="mt-1 select-all break-all font-mono text-lg font-bold text-brand-950">{result.reference}</p>
            </div>
            <CopyButton value={result.reference} label="reference" className="size-10" />
          </div>
          <p className="text-sm text-muted">Transfer your donation and quote this reference so we can match it to your pledge.</p>
          <div className="rounded-2xl border border-line bg-brand-50/50 p-5">
            <p className="whitespace-pre-line text-sm leading-relaxed">{result.bank}</p>
          </div>
          <p className="text-sm text-muted">{result.emailed ? "We also emailed you these details." : "Please save these details now."}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-brand-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-900">Back to home</Link>
            <button type="button" onClick={() => { setResult(undefined); setAmount(""); }} className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-brand-800/25 px-6 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50">Make another pledge</button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
      <form onSubmit={submit} className="space-y-8 rounded-[2rem] border border-line bg-white p-6 shadow-card sm:p-9">
        {!ready && <FormBanner kind="info">Donations cannot be recorded here yet. Please contact the Trust to give.</FormBanner>}

        <section aria-labelledby="step-amount">
          <Step n={1} title="Choose your gift" hint={`One-time donation in ${currency}`} />
          <h3 id="step-amount" className="sr-only">Amount</h3>
          <div role="group" aria-label="Quick amounts" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {presets.map((n) => {
              const on = amount === String(n);
              return (
                <button key={n} type="button" aria-pressed={on} onClick={() => setAmount(String(n))} className={cn("relative rounded-2xl border px-3 py-4 text-center transition duration-200 hover:-translate-y-0.5", on ? "border-brand-800 bg-brand-800 text-white shadow-[0_12px_26px_-14px_rgb(7_91_53/0.9)]" : "border-line bg-brand-50/50 text-ink hover:border-brand-600/40 hover:bg-white")}>
                  {on && <Check aria-hidden className="absolute right-2 top-2 size-4 text-gold-400 gold-text" />}
                  <span className="block font-serif text-lg font-semibold">{formatMoney(n)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3">
            <label htmlFor="amount" className="mb-1.5 block text-sm font-semibold">Or enter another amount</label>
            <div className="group relative">
              <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-brand-800">{currency}</span>
              <input id="amount" name="amount" type="number" inputMode="numeric" min={1} step={1} required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="h-14 w-full rounded-2xl border border-line bg-brand-50/50 pl-16 pr-4 text-lg font-semibold tabular-nums transition-[border-color,box-shadow,background-color] hover:border-brand-600/40 focus-visible:border-brand-600 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/10" />
            </div>
            <p className="mt-1.5 text-xs text-muted">If you are sending another currency, enter its approximate {currency} value.</p>
          </div>
        </section>

        <section>
          <Step n={2} title="Where should it go?" />
          <label htmlFor="target" className="sr-only">Where should it go?</label>
          <div className="relative">
            <select id="target" name="target" value={target} onChange={(e) => setTarget(e.target.value)} className="h-14 w-full appearance-none rounded-2xl border border-line bg-brand-50/50 pl-4 pr-11 text-sm font-medium transition-[border-color,box-shadow] hover:border-brand-600/40 focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/10">
              {targets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          </div>
        </section>

        <section>
          <Step n={3} title="Your details" hint="We use these to send your transfer reference." />
          <div className="grid gap-4 sm:grid-cols-2">
            <FloatInput id="name" label="Full name" required autoComplete="name" />
            <FloatInput id="email" label="Email" required type="email" autoComplete="email" />
            <FloatInput id="phone" label="Phone (optional)" type="tel" autoComplete="tel" wrapperClassName="sm:col-span-2" />
            <FloatInput id="message" label="Message (optional)" multiline maxLength={500} defaultValue={note} wrapperClassName="sm:col-span-2" />
          </div>
          <label className="mt-4 flex cursor-pointer select-none items-center gap-3 text-sm">
            <input type="checkbox" name="anonymous" className="peer sr-only" />
            <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-line transition-colors peer-checked:bg-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-600/20 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
            Keep my name private in public lists
          </label>
        </section>

        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

        <AnimatePresence initial={false}>
          {error && (
            <motion.div initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <FormBanner kind="error">{error}</FormBanner>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <motion.button type="submit" disabled={busy || !ready} whileHover={reduce ? undefined : { y: -2 }} whileTap={reduce ? undefined : { scale: 0.98 }} className="btn-shimmer inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-gold-500 px-8 text-base font-bold text-brand-950 shadow-[0_16px_32px_-14px_rgb(200_166_75/0.9)] transition-colors hover:bg-gold-400 disabled:pointer-events-none disabled:opacity-60">
            <HandHeart className="size-5" aria-hidden />
            {busy ? "Please wait…" : valid ? `Get transfer details · ${formatMoney(value)}` : "Get transfer details"}
            {!busy && <ArrowRight className="size-4" aria-hidden />}
          </motion.button>
          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted"><ShieldCheck className="size-4 text-brand-700" aria-hidden /> No payment is taken on this site. You complete the transfer with your own bank.</p>
        </div>
      </form>

      <aside aria-label="Donation summary" className="relative isolate flex flex-col overflow-hidden rounded-[2rem] bg-brand-950 p-7 text-white shadow-lift">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(22rem_16rem_at_0%_0%,rgb(19_139_80/0.4),transparent_65%)]" />
        <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-60" />
        <Rosette className="pointer-events-none absolute -bottom-20 -right-20 -z-10 size-64 text-gold-500/25" />
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-400 gold-text">Your gift</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p key={valid ? value : 0} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-1 font-serif text-5xl font-semibold tabular-nums">
            {formatMoney(valid ? value : 0)}
          </motion.p>
        </AnimatePresence>
        <p className="mt-2 text-sm text-white/70">For: <span className="font-semibold text-white">{targetLabel}</span></p>

        <div className="my-6 h-px bg-white/10" />
        <h2 className="font-serif text-lg font-semibold text-gold-400 gold-text">How it works</h2>
        <ol className="mt-4 space-y-4">
          {[
            ["Pledge", "Fill in the form to get your unique reference."],
            ["Transfer", "Send your gift by bank transfer and quote the reference."],
            ["Receipt", "Once received, your receipt appears in your donor account."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span aria-hidden className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-brand-950">{i + 1}</span>
              <div>
                <p className="text-sm font-semibold">{t}</p>
                <p className="text-sm text-white/70">{d}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-white/70">
          {siteConfig.name} · Registered Charity Number {siteConfig.charityNumber}
        </div>

        {/* Animated donation box: sits at the bottom, so both cards end level */}
        <div aria-hidden className="mt-auto flex justify-center pt-6">
          <Image src="/images/donate-box.webp" alt="" width={750} height={1173} unoptimized className="h-auto w-64 max-w-full drop-shadow-[0_16px_28px_rgba(0,0,0,0.4)] sm:w-72" />
        </div>
      </aside>
    </div>
  );
}
