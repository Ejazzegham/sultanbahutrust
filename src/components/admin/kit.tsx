import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Admin accents. Full class names are listed so Tailwind can see them. */
export type Tone = "emerald" | "gold" | "sky" | "violet" | "rose" | "teal" | "amber" | "slate" | "indigo";

export const tones: Record<Tone, { tile: string; soft: string; text: string; ring: string; dot: string; bar: string }> = {
  emerald: { tile: "from-emerald-500 to-emerald-700", soft: "bg-emerald-50", text: "text-emerald-800", ring: "ring-emerald-600/25", dot: "bg-emerald-500", bar: "border-l-emerald-500" },
  gold: { tile: "from-gold-400 to-gold-600", soft: "bg-gold-100", text: "text-[#6b5516]", ring: "ring-gold-500/35", dot: "bg-gold-500", bar: "border-l-gold-500" },
  sky: { tile: "from-sky-400 to-sky-600", soft: "bg-sky-50", text: "text-sky-800", ring: "ring-sky-600/25", dot: "bg-sky-500", bar: "border-l-sky-500" },
  violet: { tile: "from-violet-400 to-violet-600", soft: "bg-violet-50", text: "text-violet-800", ring: "ring-violet-600/25", dot: "bg-violet-500", bar: "border-l-violet-500" },
  rose: { tile: "from-rose-400 to-rose-600", soft: "bg-rose-50", text: "text-rose-800", ring: "ring-rose-600/25", dot: "bg-rose-500", bar: "border-l-rose-500" },
  teal: { tile: "from-teal-400 to-teal-600", soft: "bg-teal-50", text: "text-teal-800", ring: "ring-teal-600/25", dot: "bg-teal-500", bar: "border-l-teal-500" },
  amber: { tile: "from-amber-400 to-orange-500", soft: "bg-amber-50", text: "text-amber-800", ring: "ring-amber-600/25", dot: "bg-amber-500", bar: "border-l-amber-500" },
  indigo: { tile: "from-indigo-400 to-indigo-600", soft: "bg-indigo-50", text: "text-indigo-800", ring: "ring-indigo-600/25", dot: "bg-indigo-500", bar: "border-l-indigo-500" },
  slate: { tile: "from-slate-400 to-slate-600", soft: "bg-slate-100", text: "text-slate-700", ring: "ring-slate-500/25", dot: "bg-slate-400", bar: "border-l-slate-400" },
};

const statusTone: Record<string, Tone> = {
  successful: "emerald", approved: "emerald", active: "emerald", published: "emerald", completed: "emerald", read: "emerald", replied: "emerald",
  "in-progress": "teal", admin: "emerald", superadmin: "gold",
  pending: "amber", upcoming: "sky", new: "sky", donor: "sky", volunteer: "violet",
  failed: "rose", rejected: "rose", suspended: "rose",
  refunded: "violet", archived: "slate", hidden: "slate", "on-hold": "slate",
};

export const toneOf = (status: string): Tone => statusTone[status] ?? "slate";

export function StatusBadge({ status, label, tone }: { status: string; label?: string; tone?: Tone }) {
  const t = tones[tone ?? statusTone[status] ?? "slate"];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset", t.soft, t.text, t.ring)}>
      <span className={cn("size-1.5 rounded-full", t.dot)} aria-hidden />
      {label ?? status.replace(/-/g, " ")}
    </span>
  );
}

export function IconTile({ icon: Icon, tone = "emerald", className }: { icon: LucideIcon; tone?: Tone; className?: string }) {
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-[0_8px_18px_-8px_rgb(7_91_53/0.55)]", tones[tone].tile, className)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

export function Avatar({ name, tone = "emerald", className }: { name: string; tone?: Tone; className?: string }) {
  const initials = name.trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br font-semibold text-white ring-2 ring-white", tones[tone].tile, className)}>
      {initials}
    </span>
  );
}

export function PageHeader({ title, description, back, actions, icon, tone = "emerald" }: {
  title: string; description?: string; back?: { href: string; label: string }; actions?: React.ReactNode; icon?: LucideIcon; tone?: Tone;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        {icon && <IconTile icon={icon} tone={tone} className="size-12" />}
        <div className="min-w-0">
          {back && (
            <Link href={back.href} className="mb-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900">
              <ArrowLeft className="size-4" aria-hidden /> {back.label}
            </Link>
          )}
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-brand-950 sm:text-[2rem]">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ title, description, action, children, className, bodyClassName }: {
  title?: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-3xl border border-line bg-white shadow-card", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            {title && <h2 className="font-serif text-lg font-semibold text-brand-950">{title}</h2>}
            {description && <p className="text-sm text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function EmptyPanel({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-brand-800/25 bg-white/70 px-6 py-14 text-center">
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-brand-100 text-brand-700"><Icon className="size-7" aria-hidden /></span>
      <h2 className="font-serif text-xl font-semibold text-brand-950">{title}</h2>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Tabs({ items }: { items: { href: string; label: string; active: boolean }[] }) {
  return (
    <nav className="inline-flex rounded-full border border-line bg-white p-1 shadow-card" aria-label="View">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.active ? "page" : undefined}
          className={cn("rounded-full px-4 py-1.5 text-sm font-semibold transition-colors", i.active ? "bg-brand-800 text-white" : "text-muted hover:text-brand-800")}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}

/** Shared field styling so every admin control looks the same. */
export const adminField =
  "h-11 w-full rounded-xl border border-line bg-white px-4 text-sm text-ink placeholder:text-muted/80 focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25";
export const adminArea =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/80 focus-visible:border-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/25";
