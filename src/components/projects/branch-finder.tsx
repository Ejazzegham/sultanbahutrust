"use client";

import Image from "next/image";
import { useId, useMemo, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Clock, LayoutGrid, Map as MapIcon, MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Branch } from "@/types/content";

/**
 * Branch Finder with two ways to browse:
 *  - "All branches": a photo card for every branch, so every campus is visible at once.
 *  - "Map & details": a branch list on the left, an overview map and a large detail card on the right.
 * Picking a branch shows its building photo, address, phone, hours and directions.
 * Data comes from the project's `branches` (admin: Projects > Branches and locations).
 */

const phoneHref = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;
const placeQuery = (b: Branch) => (b.lat != null && b.lng != null ? `${b.lat},${b.lng}` : `${b.name}, ${b.address}, ${b.city}`);
const directionsUrl = (b: Branch) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(placeQuery(b))}`;
const embedUrl = (b: Branch) => `https://www.google.com/maps?q=${encodeURIComponent(placeQuery(b))}&z=16&output=embed`;

/** Neutral building illustration used until a real photo is uploaded. Varies a little per branch. */
function BuildingArt({ index, label }: { index: number; label: string }) {
  const id = useId();
  const tone = [["#0b7343", "#e0c883"], ["#054a2b", "#f4ecd3"], ["#138b50", "#c8a64b"]][index % 3] ?? ["#0b7343", "#e0c883"];
  const h = 70 + ((index * 13) % 30);
  const w = 150 + ((index * 17) % 40);
  const x = (400 - w) / 2;
  const top = 236 - h;
  const cw = (w - 32) / 5;
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${label} (photo not uploaded yet)`} className="absolute inset-0 block size-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3cf" />
          <stop offset="1" stopColor="#f4ecd3" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${id})`} />
      <circle cx="330" cy="60" r="22" fill="#e0c883" opacity=".8" />
      <rect x={x} y={top} width={w} height={h} fill={tone[0]} />
      <path d={`M${x - 8} ${top}h${w + 16}l-8 -14h-${w}z`} fill="#03281a" />
      <rect x="186" y="210" width="28" height="26" rx="14" fill="#03281a" />
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect key={`${r}-${c}`} x={x + 16 + c * cw} y={top + 14 + r * 22} width={cw - 8} height="13" rx="2" fill={tone[1]} opacity=".75" />
        )),
      )}
      <rect x={x + w + 14} y={top - 30} width="3" height={h + 30} fill="#03281a" />
      <path d={`M${x + w + 17} ${top - 30}l26 8-26 8z`} fill="#c8a64b" />
      <rect y="236" width="400" height="64" fill="#cfe3d5" />
    </svg>
  );
}

function BranchPhoto({ branch, index, sizes, priority }: { branch: Branch; index: number; sizes: string; priority?: boolean }) {
  if (!branch.imageUrl) return <BuildingArt index={index} label={`${branch.name}, ${branch.city}`} />;
  return <Image src={branch.imageUrl} alt={`${branch.name} building, ${branch.city}`} fill sizes={sizes} priority={priority} className="object-cover" />;
}

export function BranchFinder({ branches, projectTitle, defaultView = "grid" }: { branches: Branch[]; projectTitle: string; defaultView?: "grid" | "finder" }) {
  const items = useMemo(() => branches.map((b, i) => ({ b, i })), [branches]);
  const cities = useMemo(() => [...new Set(branches.map((b) => b.city))], [branches]);
  const [city, setCity] = useState<string>("all");
  const [sel, setSel] = useState(0);
  const [view, setView] = useState<"photo" | "map">("photo");
  const [mode, setMode] = useState<"grid" | "finder">(branches.length > 1 ? defaultView : "finder");

  const shown = city === "all" ? items : items.filter((o) => o.b.city === city);
  const current = shown.find((o) => o.i === sel) ?? shown[0];
  if (!current) return null;
  const pos = shown.findIndex((o) => o.i === current.i);
  const b = current.b;

  const pick = (i: number) => {
    setSel(i);
    setView("photo");
  };
  /** From a grid card: open that branch in the detail view and bring the section into view. */
  const openBranch = (i: number) => {
    pick(i);
    setMode("finder");
    requestAnimationFrame(() => document.getElementById("branches")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const step = (d: number) => pick(shown[(pos + d + shown.length) % shown.length]?.i ?? sel);

  // Overview map: pins are placed from latitude and longitude, scaled to fit the branches on show.
  const geo = shown.filter((o) => o.b.lat != null && o.b.lng != null);
  const showMap = geo.length >= 2;
  const lats = geo.map((o) => o.b.lat as number);
  const lngs = geo.map((o) => o.b.lng as number);
  const bounds = { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLng: Math.min(...lngs), maxLng: Math.max(...lngs) };
  const place = (br: Branch) => {
    const pad = 14;
    const fx = bounds.maxLng === bounds.minLng ? 0.5 : ((br.lng as number) - bounds.minLng) / (bounds.maxLng - bounds.minLng);
    const fy = bounds.maxLat === bounds.minLat ? 0.5 : (bounds.maxLat - (br.lat as number)) / (bounds.maxLat - bounds.minLat);
    return { x: pad + fx * (100 - 2 * pad), y: pad + fy * (100 - 2 * pad) };
  };
  const cur = showMap && current.b.lat != null ? place(current.b) : null;

  const chip = "rounded-full border px-4 py-2 text-sm font-semibold transition-colors";

  return (
    <section id="branches" aria-labelledby="branches-title" className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="branches-title" className="text-3xl font-semibold sm:text-4xl">Find your nearest branch</h2>
          <p className="mt-2 text-muted">
            {projectTitle} has {branches.length} {branches.length === 1 ? "branch" : "branches"}
            {cities.length > 1 ? ` across ${cities.length} cities` : ` in ${cities[0]}`}. Browse every branch with its photo, or switch to the map to see its address, hours and directions.
          </p>
        </div>
        {branches.length > 1 && (
          <div role="group" aria-label="Choose how to browse branches" className="flex gap-1 rounded-full border border-line bg-white p-1 shadow-card">
            {([["grid", "All branches", LayoutGrid], ["finder", "Map & details", MapIcon]] as const).map(([k, label, Icon]) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-colors", mode === k ? "bg-brand-800 text-white" : "text-ink hover:bg-brand-50")}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {cities.length > 1 && (
        <div role="group" aria-label="Filter branches by city" className="mt-4 flex flex-wrap gap-2">
          {["all", ...cities].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={city === c}
              onClick={() => setCity(c)}
              className={cn(chip, city === c ? "border-brand-800 bg-brand-800 text-white" : "border-line bg-white text-ink hover:border-brand-600")}
            >
              {c === "all" ? "All cities" : c}
            </button>
          ))}
        </div>
      )}

      {mode === "grid" ? (
        <ul aria-label="All branches" className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map(({ b: br, i }) => (
            <li key={`${br.name}-${i}`}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                <button
                  type="button"
                  onClick={() => openBranch(i)}
                  aria-label={`View ${br.name}, ${br.city}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-brand-50"
                >
                  <BranchPhoto branch={br} index={i} sizes="(min-width:1280px) 22vw, (min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw" />
                  <span className="absolute left-3 top-3 rounded-full bg-brand-950/85 px-3 py-1 text-xs font-semibold text-gold-400 gold-text">{br.city}</span>
                  <span aria-hidden className="absolute bottom-3 right-3 grid size-7 place-items-center rounded-full bg-gold-500 text-xs font-bold text-brand-950 shadow-card">{i + 1}</span>
                </button>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="text-lg font-semibold leading-snug">{br.name}</h3>
                  {br.details && <p className="text-xs font-medium text-gold-600 gold-text-deep">{br.details}</p>}
                  <p className="flex gap-2 text-sm text-muted"><MapPin className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden />{br.address}, {br.city}</p>
                  {br.phone && <p className="flex gap-2 text-sm"><Phone className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden /><a href={phoneHref(br.phone)} className="font-medium hover:underline">{br.phone}</a></p>}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <button type="button" onClick={() => openBranch(i)} className="text-sm font-semibold text-brand-700 hover:underline">View details</button>
                    <a href={directionsUrl(br)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"><Navigation className="size-4" aria-hidden />Directions</a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
      <div className="mt-6 grid gap-6 lg:grid-cols-[21rem_minmax(0,1fr)] lg:items-start">
        {/* Branch list */}
        <ul aria-label="Branches" className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:max-h-[46rem] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0 lg:pr-1">
          {shown.map(({ b: br, i }) => {
            const on = i === current.i;
            return (
              <li key={`${br.name}-${i}`} className="w-[17rem] shrink-0 lg:w-auto">
                <button
                  type="button"
                  aria-current={on}
                  onClick={() => pick(i)}
                  className={cn(
                    "grid w-full grid-cols-[6.75rem_1fr] items-center gap-4 rounded-2xl border bg-white p-2.5 text-left transition",
                    on ? "border-gold-500 bg-gold-100/50 shadow-card ring-2 ring-gold-500" : "border-line hover:border-brand-600/50 hover:shadow-card",
                  )}
                >
                  <span className="relative block h-20 overflow-hidden rounded-xl">
                    <BranchPhoto branch={br} index={i} sizes="108px" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug">{br.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-muted">{br.city}</span>
                    {br.details && <span className="mt-0.5 block truncate text-xs text-muted">{br.details}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="min-w-0 space-y-5">
          {/* Overview map */}
          {showMap && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-brand-50 shadow-card sm:aspect-[16/8]">
              <svg viewBox="0 0 160 80" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full">
                <rect width="160" height="80" fill="#e8f2ec" />
                <path d="M0 70C40 62 90 76 160 62V80H0z" fill="#138b50" opacity=".16" />
                <g fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="2.2">
                  <path d="M0 52C40 40 70 60 100 44S140 30 160 36" />
                  <path d="M60 0C56 30 70 50 62 80" />
                  <path d="M110 0C104 24 120 50 112 80" />
                </g>
                <g fill="none" stroke="#c8a64b" strokeOpacity=".5" strokeWidth=".6" strokeDasharray="1.2 2.4">
                  <path d="M0 52C40 40 70 60 100 44S140 30 160 36" />
                </g>
              </svg>
              {geo.map(({ b: br, i }) => {
                const p = place(br);
                const on = i === current.i;
                return (
                  <button
                    key={`${br.name}-${i}`}
                    type="button"
                    aria-label={`${br.name}, ${br.city}`}
                    aria-current={on}
                    onClick={() => pick(i)}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    className={cn(
                      "absolute grid size-8 -translate-x-1/2 -translate-y-full -rotate-45 place-items-center rounded-full rounded-bl-sm border-2 border-white text-xs font-bold shadow-lift transition",
                      on ? "z-20 scale-125 bg-gold-500 text-brand-950" : "bg-brand-800 text-white hover:scale-110 hover:bg-brand-600",
                    )}
                  >
                    <span className="rotate-45">{i + 1}</span>
                  </button>
                );
              })}
              {cur && (
                <div
                  aria-hidden
                  style={{ left: `clamp(6.5rem, ${cur.x}%, calc(100% - 6.5rem))`, top: `${cur.y}%` }}
                  className={cn(
                    "pointer-events-none absolute z-10 w-52 -translate-x-1/2 overflow-hidden rounded-2xl border-2 border-gold-500 bg-white shadow-lift",
                    cur.y < 45 ? "translate-y-3" : "-translate-y-[calc(100%+2.75rem)]",
                  )}
                >
                  <div className="relative h-24">
                    <BranchPhoto branch={b} index={current.i} sizes="208px" />
                  </div>
                  <p className="px-3 pt-2 text-[13px] font-semibold leading-tight">{b.name}</p>
                  <p className="truncate px-3 pb-2.5 text-xs text-muted">{b.address}</p>
                </div>
              )}
              <p className="absolute bottom-2 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[11px] text-muted backdrop-blur">Overview only. Use Get directions for the exact route.</p>
            </div>
          )}

          {/* Detail card */}
          <article key={`${b.name}-${current.i}`} aria-live="polite" className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-lift md:grid-cols-[1.15fr_1fr]">
            <div className="relative min-h-[18rem] bg-brand-50 md:min-h-[26rem]">
              {view === "map" ? (
                <iframe
                  title={`Map of ${b.name}, ${b.city}`}
                  src={embedUrl(b)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 size-full border-0"
                />
              ) : (
                <>
                  <BranchPhoto branch={b} index={current.i} sizes="(min-width:1024px) 40vw, 100vw" priority />
                  <span className="absolute left-4 top-4 rounded-full bg-brand-950/85 px-3 py-1 text-xs font-semibold text-gold-400 gold-text">{b.city}</span>
                </>
              )}
              <div className="absolute bottom-4 left-4 flex gap-1 rounded-full bg-white/95 p-1 shadow-card backdrop-blur" role="group" aria-label="Show photo or map">
                {([["photo", "Photo", Camera], ["map", "Map", MapIcon]] as const).map(([k, label, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={view === k}
                    onClick={() => setView(k)}
                    className={cn("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors", view === k ? "bg-brand-800 text-white" : "text-ink hover:bg-brand-50")}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-5 p-6 sm:p-8">
              <div>
                <p className="text-sm font-semibold text-gold-600 gold-text-deep">Branch {pos + 1} of {shown.length}</p>
                <h3 className="mt-1 text-2xl font-semibold leading-tight sm:text-3xl">{b.name}</h3>
                {b.details && <p className="mt-1 text-muted">{b.details}</p>}
              </div>
              <dl className="space-y-4 text-[15px]">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
                  <div><dt className="sr-only">Address</dt><dd>{b.address}, {b.city}</dd></div>
                </div>
                {b.phone && (
                  <div className="flex gap-3">
                    <Phone className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
                    <div><dt className="sr-only">Phone</dt><dd><a href={phoneHref(b.phone)} className="font-medium hover:underline">{b.phone}</a></dd></div>
                  </div>
                )}
                {b.hours && (
                  <div className="flex gap-3">
                    <Clock className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
                    <div><dt className="sr-only">Opening hours</dt><dd>{b.hours}</dd></div>
                  </div>
                )}
              </dl>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <Button asChild variant="primary" size="md">
                  <a href={directionsUrl(b)} target="_blank" rel="noopener noreferrer"><Navigation aria-hidden /> Get directions</a>
                </Button>
                {shown.length > 1 && (
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="icon" aria-label="Previous branch" onClick={() => step(-1)}><ChevronLeft aria-hidden /></Button>
                    <Button type="button" variant="outline" size="icon" aria-label="Next branch" onClick={() => step(1)}><ChevronRight aria-hidden /></Button>
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
      )}
    </section>
  );
}
