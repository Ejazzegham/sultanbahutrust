"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HandHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormBanner } from "@/components/forms/form-banner";
import { submitJson } from "@/lib/client-api";
import { volunteerAvailability, volunteerInterests, volunteerSchema, type VolunteerInput } from "@/lib/validation";

export function VolunteerForm({ connected }: { connected: boolean }) {
  const [status, setStatus] = useState<{ kind: "idle" | "ok" | "error"; message?: string }>({ kind: "idle" });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VolunteerInput>({ resolver: zodResolver(volunteerSchema), defaultValues: { interests: [], experience: "", message: "" } });

  async function onSubmit(values: VolunteerInput) {
    setStatus({ kind: "idle" });
    const r = await submitJson("/api/volunteer", values);
    if (r.ok) {
      reset();
      setStatus({ kind: "ok" });
    } else setStatus({ kind: "error", message: r.message });
  }

  const d = (id: string) => `${id}-msg`;

  if (status.kind === "ok") {
    return (
      <FormBanner kind="success">
        <p className="font-semibold">Thank you for applying to volunteer.</p>
        <p className="mt-1">Your application is pending review. The team will contact you by email.</p>
      </FormBanner>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2">
      {!connected && (
        <FormBanner kind="info">Volunteer registration is still being connected, so an application may not be recorded yet. Please check back soon.</FormBanner>
      )}
      <h3 className="border-b border-line pb-2 text-lg font-semibold text-brand-900">About you</h3>
      <div className="grid gap-x-4 pt-2 sm:grid-cols-2">
        <Field id="v-name" label="Full name" required error={errors.fullName?.message}>
          <Input id="v-name" autoComplete="name" aria-invalid={!!errors.fullName} aria-describedby={d("v-name")} {...register("fullName")} />
        </Field>
        <Field id="v-email" label="Email" required error={errors.email?.message}>
          <Input id="v-email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={d("v-email")} {...register("email")} />
        </Field>
        <Field id="v-phone" label="Phone" required error={errors.phone?.message}>
          <Input id="v-phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} aria-describedby={d("v-phone")} {...register("phone")} />
        </Field>
        <Field id="v-city" label="City" required error={errors.city?.message}>
          <Input id="v-city" autoComplete="address-level2" aria-invalid={!!errors.city} aria-describedby={d("v-city")} {...register("city")} />
        </Field>
      </div>
      <h3 className="border-b border-line pb-2 text-lg font-semibold text-brand-900">How you can help</h3>
      <div className="grid gap-x-4 pt-2 sm:grid-cols-2">
        <Field id="v-skills" label="Skills" required hint="For example: teaching, first aid, driving, accounting" error={errors.skills?.message}>
          <Input id="v-skills" aria-invalid={!!errors.skills} aria-describedby={d("v-skills")} {...register("skills")} />
        </Field>
        <Field id="v-availability" label="Availability" required error={errors.availability?.message}>
          <Select id="v-availability" defaultValue="" aria-invalid={!!errors.availability} aria-describedby={d("v-availability")} {...register("availability")}>
            <option value="" disabled>Select…</option>
            {volunteerAvailability.map((a) => (
              <option key={a.key} value={a.key}>{a.label}</option>
            ))}
          </Select>
        </Field>
      </div>

      <fieldset className="pb-2">
        <legend className="text-sm font-semibold">Areas of interest <span aria-hidden className="text-red-700">*</span></legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {volunteerInterests.map((i) => (
            <label key={i.key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 text-sm font-medium transition hover:border-gold-500 has-[:checked]:border-brand-600 has-[:checked]:shadow-card has-[:checked]:bg-brand-50">
              <input type="checkbox" value={i.key} className="size-4 accent-brand-600" {...register("interests")} />
              {i.label}
            </label>
          ))}
        </div>
        <p role={errors.interests ? "alert" : undefined} className="mt-1.5 min-h-4 text-xs text-red-700">{errors.interests?.message}</p>
      </fieldset>

      <h3 className="border-b border-line pb-2 text-lg font-semibold text-brand-900">A little more</h3>
      <Field className="pt-2" id="v-exp" label="Experience" hint="Optional" error={errors.experience?.message}>
        <Textarea id="v-exp" rows={3} aria-describedby={d("v-exp")} {...register("experience")} />
      </Field>
      <Field id="v-msg" label="Message" hint="Optional" error={errors.message?.message}>
        <Textarea id="v-msg" rows={3} aria-describedby={d("v-msg")} {...register("message")} />
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-brand-600" aria-invalid={!!errors.consent} aria-describedby="v-consent-msg" {...register("consent")} />
          <span>I agree that the Trust may store my details to process this application, as described in the privacy policy.</span>
        </label>
        <p id="v-consent-msg" role={errors.consent ? "alert" : undefined} className="mt-1.5 min-h-4 text-xs text-red-700">{errors.consent?.message}</p>
      </div>

      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("website")} />
      {status.kind === "error" && <FormBanner kind="error">{status.message}</FormBanner>}
      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        <HandHeart /> {isSubmitting ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  );
}
