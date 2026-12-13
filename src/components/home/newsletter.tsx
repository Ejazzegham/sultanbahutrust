"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsletterSchema, type NewsletterInput } from "@/lib/validation";

export function Newsletter() {
  const [state, setState] = useState<{ kind: "idle" | "ok" | "error"; message?: string }>({ kind: "idle" });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: zodResolver(newsletterSchema) });

  async function onSubmit(values: NewsletterInput) {
    setState({ kind: "idle" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState({ kind: "error", message: data.error ?? "Something went wrong. Please try again." });
        return;
      }
      reset();
      setState({ kind: "ok", message: "You are subscribed. Thank you." });
    } catch {
      setState({ kind: "error", message: "Network error. Check your connection and try again." });
    }
  }

  return (
    <section aria-labelledby="newsletter-title" className="pb-16 pt-6 sm:pb-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-gold-500/30 bg-brand-950 px-6 py-10 text-white shadow-lift sm:px-12 sm:py-14">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(34rem_16rem_at_0%_0%,rgb(200_166_75/0.22),transparent_65%),radial-gradient(30rem_16rem_at_100%_100%,rgb(19_139_80/0.4),transparent_65%)]" />
          <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-60" />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-center">
            <div className="flex items-start gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-gold-500 text-brand-950"><Mail className="size-6" aria-hidden /></span>
              <div>
                <h2 id="newsletter-title" className="font-serif text-2xl font-semibold">
                  Stay updated
                </h2>
                <p className="mt-1 text-sm text-white/80">Get the latest news, project updates and ways to help.</p>
              </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="nl-email" className="sr-only">Email address</label>
                <Input
                  id="nl-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Your email address"
                  aria-invalid={!!errors.email}
                  aria-describedby="nl-status"
                  className="border-transparent sm:flex-1"
                  {...register("email")}
                />
                <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("website")} />
                <Button type="submit" variant="gold" disabled={isSubmitting}>
                  {isSubmitting ? "Subscribing…" : "Subscribe"}
                </Button>
              </div>
              <p id="nl-status" role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">
                {errors.email?.message ? (
                  <span className="text-red-200">{errors.email.message}</span>
                ) : state.kind !== "idle" ? (
                  <span className={state.kind === "error" ? "text-red-200" : "text-brand-100"}>{state.message}</span>
                ) : null}
              </p>
            </form>
          </div>
        </div>
      </Container>
    </section>
  );
}
