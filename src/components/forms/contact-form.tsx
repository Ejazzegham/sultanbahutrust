"use client";

import { useState } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Send } from "lucide-react";
import { FormBanner } from "@/components/forms/form-banner";
import { submitJson } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { contactSchema, type ContactInput } from "@/lib/validation";

const control =
  "peer w-full rounded-2xl border border-line bg-brand-50/50 px-4 pb-2 pt-6 text-sm text-ink placeholder-transparent transition-[border-color,box-shadow,background-color] duration-200 hover:border-brand-600/40 focus-visible:border-brand-600 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/10 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-red-600/10";
const floatLabel =
  "pointer-events-none absolute left-4 top-4 text-sm text-muted transition-all duration-200 peer-focus:top-2 peer-focus:text-[0.7rem] peer-focus:font-semibold peer-focus:text-brand-700 peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[0.7rem] peer-not-placeholder-shown:font-semibold";

interface FloatProps {
  id: string;
  label: string;
  reg: UseFormRegisterReturn;
  error?: string;
  required?: boolean;
  multiline?: boolean;
  type?: string;
  autoComplete?: string;
  className?: string;
  counter?: string;
}

function FloatField({ id, label, reg, error, required, multiline, type = "text", autoComplete, className, counter }: FloatProps) {
  const shared = { id, "aria-invalid": !!error, "aria-describedby": `${id}-msg`, placeholder: " ", ...reg };
  return (
    <div className={className}>
      <div className="relative">
        {multiline ? (
          <textarea rows={6} className={cn(control, "min-h-40 resize-y pt-7")} {...shared} />
        ) : (
          <input type={type} autoComplete={autoComplete} className={cn(control, "h-14")} {...shared} />
        )}
        <label htmlFor={id} className={floatLabel}>
          {label}
          {required && <span aria-hidden className="ml-0.5 text-red-700">*</span>}
        </label>
      </div>
      <div className="flex min-h-5 items-start justify-between gap-3 px-1 pt-1 text-xs">
        <p id={`${id}-msg`} role={error ? "alert" : undefined} className="text-red-700">
          <AnimatePresence mode="wait" initial={false}>
            {error && (
              <motion.span key={error} className="inline-block" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                {error}
              </motion.span>
            )}
          </AnimatePresence>
        </p>
        {counter && <span className="shrink-0 tabular-nums text-muted">{counter}</span>}
      </div>
    </div>
  );
}

export function ContactForm({ connected }: { connected: boolean }) {
  const [status, setStatus] = useState<{ kind: "idle" | "ok" | "error"; message?: string }>({ kind: "idle" });
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { phone: "" } });

  const length = (watch("message") ?? "").length;

  async function onSubmit(values: ContactInput) {
    setStatus({ kind: "idle" });
    const r = await submitJson("/api/contact", values);
    if (r.ok) {
      reset();
      setStatus({ kind: "ok" });
    } else setStatus({ kind: "error", message: r.message });
  }

  if (status.kind === "ok") {
    return (
      <motion.div role="status" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col items-center rounded-3xl border border-brand-600/20 bg-brand-50 px-6 py-12 text-center">
        <span className="relative inline-flex size-16 items-center justify-center rounded-full bg-brand-700 text-white">
          <span aria-hidden className="animate-ping-soft absolute inset-0 rounded-full bg-brand-600/40" />
          <svg viewBox="0 0 24 24" className="relative size-8" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className="check-path" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="mt-6 font-serif text-2xl font-semibold text-brand-900">Thank you. Your message has been received.</p>
        <p className="mt-2 max-w-sm text-sm text-muted">The Trust will reply to the email address you provided.</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-6 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1">
      {!connected && (
        <div className="pb-3">
          <FormBanner kind="info">Online messaging is still being connected, so a submission may not be delivered yet. Please use the email or phone details if you need a reply urgently.</FormBanner>
        </div>
      )}
      <div className="grid gap-x-4 sm:grid-cols-2">
        <FloatField id="c-name" label="Full name" required autoComplete="name" error={errors.name?.message} reg={register("name")} />
        <FloatField id="c-email" label="Email" required type="email" autoComplete="email" error={errors.email?.message} reg={register("email")} />
        <FloatField id="c-phone" label="Phone (optional)" type="tel" autoComplete="tel" error={errors.phone?.message} reg={register("phone")} />
        <FloatField id="c-subject" label="Subject" required error={errors.subject?.message} reg={register("subject")} />
      </div>
      <FloatField id="c-message" label="Your message" required multiline error={errors.message?.message} reg={register("message")} counter={`${length} / 2000`} />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("website")} />
      {status.kind === "error" && <FormBanner kind="error">{status.message}</FormBanner>}
      <div className="pt-2">
        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="btn-shimmer group inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-brand-800 px-9 text-base font-semibold text-white shadow-[0_14px_30px_-12px_rgb(7_91_53/0.7)] transition-colors hover:bg-brand-900 disabled:pointer-events-none disabled:opacity-60 sm:w-auto"
        >
          <Send className={cn("size-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5", isSubmitting && "animate-pulse")} aria-hidden />
          {isSubmitting ? "Sending…" : "Send message"}
        </motion.button>
      </div>
    </form>
  );
}
