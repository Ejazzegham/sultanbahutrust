"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ImageOff, Plus, Sparkles, Trash2, X } from "lucide-react";
import { adminField } from "@/components/admin/kit";
import { SizeBadge, Upload } from "@/components/admin/upload";
import { cn } from "@/lib/utils";

/**
 * Admin editor for a project's branches: one card per branch with its own photo.
 * It still saves the same one-line-per-branch text as before (in a hidden input), so the
 * schema and the save action did not need to change:
 *   Name | Address | City | Phone | Hours | Photo link | Latitude, Longitude | Details
 */

export interface LibraryImage { url: string; alt: string }

interface Row {
  id: number;
  name: string; address: string; city: string; phone: string; hours: string;
  img: string; lat: string; lng: string; details: string;
}

let seq = 0;
/** Row ids are only React keys, so a simple module counter is enough. */
const nextId = () => ++seq;

const blank = (id: number): Row => ({ id, name: "", address: "", city: "", phone: "", hours: "", img: "", lat: "", lng: "", details: "" });

function parse(text: string, next: () => number): Row[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [name = "", address = "", city = "", phone = "", hours = "", img = "", coords = "", ...details] = line.split("|").map((x) => x.trim());
      const [lat = "", lng = ""] = coords.split(",").map((x) => x.trim());
      return { id: next(), name, address, city, phone, hours, img, lat, lng, details: details.join(" | ") };
    });
}

const clean = (s: string) => s.replace(/[|\r\n]+/g, " ").trim();

function serialize(rows: Row[]): string {
  return rows
    .filter((r) => [r.name, r.address, r.city, r.phone, r.hours, r.img, r.lat, r.lng, r.details].some((v) => v.trim()))
    .map((r) => {
      const coords = r.lat.trim() || r.lng.trim() ? `${r.lat.trim()}, ${r.lng.trim()}` : "";
      const parts = [r.name, r.address, r.city, r.phone, r.hours, r.img.trim(), coords, r.details].map(clean);
      while (parts.length > 3 && !parts[parts.length - 1]) parts.pop();
      return parts.join(" | ");
    })
    .join("\n");
}

const missing = (r: Row) => !r.name.trim() || !r.address.trim() || !r.city.trim();

/* Matching photos to branches by file name. Uploads keep the file name as their description. */
const STOP = new Set(["branch", "campus", "school", "system", "united", "uss", "the", "of", "and", "img", "image", "photo", "jpg", "jpeg", "png", "webp"]);
const tokens = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1 && !STOP.has(t));

function matchByName(rows: Row[], library: LibraryImage[]): Map<number, string> {
  const pairs: { row: number; img: number; score: number }[] = [];
  rows.forEach((r, ri) => {
    if (r.img) return;
    const name = tokens(r.name);
    const address = tokens(r.address);
    library.forEach((m, mi) => {
      const alt = new Set(tokens(m.alt || m.url.split("/").pop() || ""));
      const score = name.filter((t) => alt.has(t)).length * 2 + address.filter((t) => alt.has(t)).length;
      if (score > 0) pairs.push({ row: ri, img: mi, score });
    });
  });
  pairs.sort((a, b) => b.score - a.score);
  const usedRows = new Set<number>();
  const usedImgs = new Set<number>();
  const out = new Map<number, string>();
  for (const p of pairs) {
    if (usedRows.has(p.row) || usedImgs.has(p.img)) continue;
    usedRows.add(p.row);
    usedImgs.add(p.img);
    out.set(rows[p.row]!.id, library[p.img]!.url);
  }
  return out;
}

const small = "mb-1 block text-xs font-semibold text-brand-950";
const fieldSm = `${adminField} h-10`;

export function BranchesField({ name, label, initial = "", library = [] }: { name: string; label: string; initial?: string; library?: LibraryImage[] }) {
  const [rows, setRows] = useState<Row[]>(() => parse(initial, nextId));
  const [open, setOpen] = useState<number | null>(null);
  const [extra, setExtra] = useState<LibraryImage[]>([]);
  const [note, setNote] = useState("");

  const photos = [...extra, ...library.filter((m) => !extra.some((e) => e.url === m.url))];
  const usedBy = new Map<string, number>();
  rows.forEach((r) => r.img && usedBy.set(r.img, (usedBy.get(r.img) ?? 0) + 1));

  const patch = (id: number, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const move = (i: number, d: number) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j]!, copy[i]!];
      return copy;
    });
  const drop = (id: number) => setRows((rs) => rs.filter((r) => r.id !== id));

  const withPhoto = rows.filter((r) => r.img).length;

  const autoMatch = () => {
    const found = matchByName(rows, photos);
    if (found.size) setRows((rs) => rs.map((r) => (found.has(r.id) ? { ...r, img: found.get(r.id)! } : r)));
    const waiting = rows.filter((r) => !r.img).length;
    setNote(found.size ? `Matched ${found.size} of ${waiting} branches by file name. Check each photo, then save.` : "No file names matched the branch names. Choose photos by hand, or try “Fill in upload order”.");
  };

  const fillInOrder = () => {
    // `library` is newest first; branches are usually uploaded oldest first.
    const free = [...photos].reverse().filter((m) => !usedBy.has(m.url));
    let n = 0;
    setRows((rs) => rs.map((r) => (r.img || !free[n] ? r : { ...r, img: free[n++]!.url })));
    setNote(free.length ? "Filled empty branches with unused photos in upload order. This is a guess, so check each one, then save." : "Every library photo is already used.");
  };

  return (
    <div className="space-y-4 rounded-2xl bg-brand-50/70 p-4 text-sm ring-1 ring-line" onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault(); }}>
      <input type="hidden" name={name} value={serialize(rows)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-brand-950">{label}</p>
          <p className="mt-0.5 text-xs text-muted">
            {rows.length} {rows.length === 1 ? "branch" : "branches"} · {withPhoto} with a photo{rows.length - withPhoto > 0 ? ` · ${rows.length - withPhoto} without` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={autoMatch} disabled={!rows.some((r) => !r.img) || photos.length === 0} className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-800/25 bg-white px-3.5 font-semibold text-brand-800 hover:bg-brand-50 disabled:opacity-50">
            <Sparkles className="size-4" aria-hidden /> Match photos by file name
          </button>
          <button type="button" onClick={fillInOrder} disabled={!rows.some((r) => !r.img) || photos.length === 0} className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-800/25 bg-white px-3.5 font-semibold text-brand-800 hover:bg-brand-50 disabled:opacity-50">
            Fill in upload order
          </button>
        </div>
      </div>
      {note && <p role="status" className="rounded-xl bg-white px-3 py-2 text-xs text-brand-900 ring-1 ring-line">{note}</p>}

      <ol className="space-y-4">
        {rows.map((r, i) => (
          <li key={r.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
            <div className="flex flex-wrap gap-4">
              {/* Photo */}
              <div className="w-full shrink-0 sm:w-44">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-brand-50">
                  {r.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.img} alt={r.name ? `${r.name} photo` : "Branch photo"} className="size-full object-cover" />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-brand-700/50"><ImageOff className="size-7" aria-hidden /><span className="sr-only">No photo yet</span></span>
                  )}
                  <span className="absolute left-2 top-2 grid size-6 place-items-center rounded-full bg-brand-950/85 text-xs font-bold text-gold-400 gold-text">{i + 1}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="h-9 rounded-lg bg-brand-800 px-3 text-xs font-semibold text-white hover:bg-brand-700">
                    {r.img ? "Change photo" : "Choose photo"}
                  </button>
                  {r.img && (
                    <button type="button" onClick={() => patch(r.id, { img: "" })} className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-3 text-xs font-semibold text-ink hover:bg-brand-50">
                      <X className="size-3.5" aria-hidden /> Remove
                    </button>
                  )}
                </div>
              </div>

              {/* Details */}
              <div className="min-w-0 flex-1 space-y-3">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block"><span className={small}>Branch name *</span><input value={r.name} onChange={(e) => patch(r.id, { name: e.target.value })} className={fieldSm} placeholder="Main Campus" /></label>
                  <label className="block"><span className={small}>Address *</span><input value={r.address} onChange={(e) => patch(r.id, { address: e.target.value })} className={fieldSm} placeholder="Jhang Road" /></label>
                  <label className="block"><span className={small}>City *</span><input value={r.city} onChange={(e) => patch(r.id, { city: e.target.value })} className={fieldSm} placeholder="Faisalabad" /></label>
                </div>
                {missing(r) && <p className="text-xs font-medium text-rose-700">Name, address and city are required before you can save.</p>}
                <details className="group rounded-xl border border-line bg-brand-50/50 px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-brand-800">Phone, hours, map position and details (optional)</summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block"><span className={small}>Phone</span><input value={r.phone} onChange={(e) => patch(r.id, { phone: e.target.value })} className={fieldSm} placeholder="041 0000000" /></label>
                    <label className="block"><span className={small}>Opening hours</span><input value={r.hours} onChange={(e) => patch(r.id, { hours: e.target.value })} className={fieldSm} placeholder="Mon to Sat, 7:30 am to 2:30 pm" /></label>
                    <label className="block"><span className={small}>Latitude</span><input inputMode="decimal" value={r.lat} onChange={(e) => patch(r.id, { lat: e.target.value })} className={fieldSm} placeholder="31.4504" /></label>
                    <label className="block"><span className={small}>Longitude</span><input inputMode="decimal" value={r.lng} onChange={(e) => patch(r.id, { lng: e.target.value })} className={fieldSm} placeholder="73.1350" /></label>
                    <label className="block sm:col-span-2"><span className={small}>One-line details</span><input value={r.details} onChange={(e) => patch(r.id, { details: e.target.value })} className={fieldSm} placeholder="Montessori to Matric" /></label>
                  </div>
                </details>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${r.name || "branch"} up`} className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:bg-brand-50 disabled:opacity-40"><ArrowUp className="size-4" aria-hidden /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Move ${r.name || "branch"} down`} className="inline-flex size-9 items-center justify-center rounded-lg border border-line hover:bg-brand-50 disabled:opacity-40"><ArrowDown className="size-4" aria-hidden /></button>
                  <button type="button" onClick={() => drop(r.id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="size-3.5" aria-hidden /> Remove branch</button>
                </div>
              </div>
            </div>

            {/* Photo picker */}
            {open === r.id && (
              <div className="mt-4 space-y-3 rounded-2xl border border-line bg-brand-50/70 p-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-brand-950">Pick from your media library, or upload a new photo</p>
                  <SizeBadge size="1200 × 900 px" />
                  <Upload size="1200 × 900 px" onDone={(url) => { setExtra((x) => [{ url, alt: "Uploaded photo" }, ...x]); patch(r.id, { img: url }); setOpen(null); }} />
                </div>
                {photos.length === 0 ? (
                  <p className="text-xs text-muted">No photos in the media library yet. Upload one above.</p>
                ) : (
                  <ul className="grid max-h-72 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4 lg:grid-cols-6" aria-label="Media library photos">
                    {photos.map((m) => {
                      const others = (usedBy.get(m.url) ?? 0) - (r.img === m.url ? 1 : 0);
                      return (
                        <li key={m.url}>
                          <button
                            type="button"
                            aria-pressed={r.img === m.url}
                            title={m.alt || m.url}
                            onClick={() => { patch(r.id, { img: m.url }); setOpen(null); }}
                            className={cn("relative block aspect-[4/3] w-full overflow-hidden rounded-lg border-2 bg-white", r.img === m.url ? "border-gold-500 ring-2 ring-gold-500" : "border-transparent hover:border-brand-600")}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={m.url} alt={m.alt || "Library photo"} loading="lazy" className="size-full object-cover" />
                            {others > 0 && <span className="absolute inset-x-0 bottom-0 bg-brand-950/75 py-0.5 text-[10px] font-semibold text-white">used</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      <button type="button" onClick={() => { const row = blank(nextId()); setRows((rs) => [...rs, row]); }} className="inline-flex h-11 items-center gap-2 rounded-xl border border-dashed border-brand-600/50 bg-white px-4 font-semibold text-brand-800 hover:bg-brand-100">
        <Plus className="size-4" aria-hidden /> Add a branch
      </button>
    </div>
  );
}
