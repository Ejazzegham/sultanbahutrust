"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";
import { BranchesField, type LibraryImage } from "@/components/admin/branches-field";
import { GalleryField, MediaField } from "@/components/admin/upload";
import { adminArea, adminField } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { FormBanner } from "@/components/forms/form-banner";
import type { FieldDef } from "@/lib/admin/schema";
import type { FormState } from "@/app/admin/content/actions";
import { cn } from "@/lib/utils";

const groupNames: Record<string, string> = {
  stats: "Impact numbers", hero: "Homepage hero", pageHero: "Project page banner (hero)", founder: "Founder", mission: "Mission", video: "Home page video", contact: "Contact details", social: "Social links",
};
const sentence = (s: string) => groupNames[s] ?? s.charAt(0).toUpperCase() + s.slice(1);

function Switch({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <span className="relative mt-0.5 inline-flex h-6 w-11 shrink-0">
        <input type="checkbox" name={name} defaultChecked={checked} className="peer sr-only" />
        <span className="absolute inset-0 rounded-full bg-slate-300 transition-colors peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600/40 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
      <span className="font-medium text-ink">{label}</span>
    </label>
  );
}


/** A select with an extra "Other" choice. Choosing it shows a box to type a new value; the final value is sent as one field. */
function SelectWithOther({ x, value }: { x: FieldDef; value?: string }) {
  const options = x.options ?? [];
  const isCustom = !!value && !options.includes(value);
  const [choice, setChoice] = useState(isCustom ? "__other" : value || options[0] || "");
  const [custom, setCustom] = useState(isCustom ? value! : "");
  const other = choice === "__other";
  return (
    <>
      <input type="hidden" name={x.name} value={other ? custom : choice} />
      <select aria-label={x.label} value={choice} onChange={(e) => setChoice(e.target.value)} className={adminField}>
        {options.map((o) => <option key={o} value={o}>{x.optionLabels?.[o] ?? o}</option>)}
        <option value="__other">Other (write a new one)</option>
      </select>
      {other && (
        <input
          type="text" required maxLength={40} value={custom} onChange={(e) => setCustom(e.target.value)}
          placeholder="Write the new cause, e.g. Orphan Care" aria-label={`New ${x.label.toLowerCase()}`} className={cn(adminField, "mt-2")}
        />
      )}
    </>
  );
}

export function Editor({ fields, initial, isNew, action, library = [] }: {
  fields: FieldDef[]; initial: Record<string, string>; isNew: boolean; library?: LibraryImage[];
  action: (state: FormState, form: FormData) => Promise<FormState>;
}) {
  const [state, submit, busy] = useActionState(action, { attempt: 0 });
  const values = state.values ?? initial;
  const checks = fields.filter((x) => x.kind === "check");
  const rest = fields.filter((x) => x.kind !== "check");

  // Keep the original field order; neighbouring dotted names (hero.heading, social.x) share one heading.
  const groups: { key: string; items: FieldDef[] }[] = [];
  for (const x of rest) {
    const key = x.name.includes(".") ? x.name.split(".")[0]! : "";
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(x); else groups.push({ key, items: [x] });
  }

  const render = (x: FieldDef) => {
    const common = { name: x.name, required: x.required, defaultValue: values[x.name] };
    if (x.kind === "image" || x.kind === "pdf") return <MediaField key={x.name} name={x.name} label={x.label} initial={values[x.name]} pdf={x.kind === "pdf"} hint={x.hint} size={x.size} />;
    if (x.kind === "gallery") return <GalleryField key={x.name} name={x.name} label={x.label} initial={values[x.name]} size={x.size} />;
    if (x.kind === "branches") return <BranchesField key={x.name} name={x.name} label={x.label} initial={values[x.name]} library={library} />;
    const long = ["textarea", "lines", "milestones", "updates", "blocks", "couplets"].includes(x.kind);
    return (
      <label key={x.name} className="block text-sm font-semibold text-brand-950">
        <span>{x.label.charAt(0).toUpperCase() + x.label.slice(1)}{x.required && <span className="text-rose-600" aria-hidden> *</span>}</span>
        <span className="mt-1.5 block">
          {x.kind === "select" && x.allowOther ? (
            <SelectWithOther x={x} value={values[x.name]} />
          ) : x.kind === "select" ? (
            <select {...common} className={adminField}>{x.options?.map((o) => <option key={o} value={o}>{x.optionLabels?.[o] ?? o}</option>)}</select>
          ) : long ? (
            <textarea {...common} rows={x.kind === "textarea" ? 4 : x.kind === "couplets" ? 16 : 6} dir={x.kind === "couplets" ? "auto" : undefined} className={adminArea} />
          ) : (
            <input {...common} type={x.kind === "number" ? "number" : x.kind === "date" ? "date" : "text"} min={x.kind === "number" ? 0 : undefined} className={adminField} />
          )}
        </span>
        {x.hint && <span className="mt-1 block text-xs font-normal text-muted">{x.hint}</span>}
      </label>
    );
  };

  return (
    <form key={state.attempt} action={submit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="space-y-6">
        {isNew && (
          <section className="rounded-3xl border border-line bg-white p-5 shadow-card">
            <label className="block text-sm font-semibold text-brand-950">Web address
              <span className="mt-1.5 block">
                <input name="slug" required pattern="[a-z0-9\-]{2,80}" defaultValue={values.slug} placeholder="clean-water-wells" className={adminField} />
              </span>
              <span className="mt-1 block text-xs font-normal text-muted">Lowercase letters, numbers and hyphens. It cannot be changed later.</span>
            </label>
          </section>
        )}
        {groups.map((g, gi) => (
          <section key={`${g.key || "main"}-${gi}`} className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
            {g.key && <h2 className="mb-4 font-serif text-lg font-semibold text-brand-950">{sentence(g.key)}</h2>}
            <div className="grid gap-5 sm:grid-cols-2">
              {g.items.map((x) => (
                <div key={x.name} className={cn(!["select", "date", "number"].includes(x.kind) && "sm:col-span-2")}>{render(x)}</div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24">
        {checks.length > 0 && (
          <section className="rounded-3xl border border-line bg-white p-5 shadow-card">
            <h2 className="mb-4 font-serif text-lg font-semibold text-brand-950">{checks.some((c) => c.name === "published") ? "Publishing" : "Options"}</h2>
            <div className="space-y-4">{checks.map((x) => <Switch key={x.name} name={x.name} label={x.label} checked={values[x.name] === "on"} />)}</div>
          </section>
        )}
        {state.error && <FormBanner kind="error">{state.error}</FormBanner>}
        <Button type="submit" size="lg" disabled={busy} className="w-full rounded-2xl bg-gradient-to-r from-brand-700 to-brand-600 shadow-[0_12px_28px_-12px_rgb(7_91_53/0.7)] hover:from-brand-800 hover:to-brand-700">
          <Save aria-hidden /> {busy ? "Saving…" : "Save changes"}
        </Button>
      </aside>
    </form>
  );
}
