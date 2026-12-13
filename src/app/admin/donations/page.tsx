import type { Metadata } from "next";
import { ChevronDown, Download, HandCoins, Search } from "lucide-react";
import { EmptyPanel, PageHeader, Panel, StatusBadge, adminField, tones, toneOf, type Tone } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { recentDonations } from "@/services/donations";
import { cn, formatMoney } from "@/lib/utils";
import { updateDonation } from "./actions";

export const metadata: Metadata = { title: "Donations", robots: { index: false } };

const cycle: Tone[] = ["emerald", "gold", "sky", "violet", "teal", "rose"];

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireAdmin();
  const { q = "", status = "" } = await searchParams;
  const all = await recentDonations();
  const items = all.filter((d) => (!status || d.status === status) && `${d.reference} ${d.email} ${d.name}`.toLowerCase().includes(q.toLowerCase()));
  const totals = new Map<string, number>();
  for (const d of all) if (d.status === "successful") totals.set(d.targetTitle, (totals.get(d.targetTitle) ?? 0) + d.amount);
  return (
    <div className="space-y-6">
      <PageHeader icon={HandCoins} tone="emerald" title="Donations" description="Search gifts, confirm bank transfers and export records for your accounts." />

      {totals.size > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Totals by project">
          {[...totals].map(([title, sum], i) => {
            const t = tones[cycle[i % cycle.length]!];
            return (
              <li key={title} className={cn("rounded-2xl border border-line border-l-4 bg-white p-4 shadow-card", t.bar)}>
                <p className="truncate text-sm text-muted">{title}</p>
                <p className="mt-0.5 font-serif text-2xl font-semibold text-brand-950">{formatMoney(sum)}</p>
              </li>
            );
          })}
        </ul>
      )}

      <Panel bodyClassName="space-y-4">
        <form className="flex flex-wrap gap-2">
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input name="q" defaultValue={q} placeholder="Name, email or reference" aria-label="Search" className={cn(adminField, "pl-10")} />
          </div>
          <select name="status" defaultValue={status} aria-label="Status" className={cn(adminField, "w-auto min-w-40")}>
            <option value="">All statuses</option>
            {["pending", "successful", "failed", "refunded"].map((s) => <option key={s}>{s}</option>)}
          </select>
          <Button className="h-11 rounded-xl">Filter</Button>
        </form>
        <form action="/admin/export" className="flex flex-wrap items-end gap-3 rounded-2xl bg-brand-50 p-3.5 text-sm">
          <input type="hidden" name="type" value="donations" />
          <label className="font-semibold text-brand-900">From <input type="date" name="from" className={cn(adminField, "mt-1 block h-10 w-auto font-normal")} /></label>
          <label className="font-semibold text-brand-900">To <input type="date" name="to" className={cn(adminField, "mt-1 block h-10 w-auto font-normal")} /></label>
          <Button variant="emerald" className="h-10 rounded-xl"><Download aria-hidden /> Export CSV</Button>
        </form>
      </Panel>

      {items.length === 0 && <EmptyPanel icon={HandCoins} title="No donations found">Try a different search or clear the status filter.</EmptyPanel>}
      <div className="space-y-3">
        {items.map((d) => {
          const next = d.status === "pending" ? ["successful", "failed"] : d.status === "successful" ? ["refunded"] : [];
          return (
            <article key={d.id} className={cn("rounded-2xl border border-l-4 border-line bg-white p-4 text-sm shadow-card break-words sm:p-5", tones[toneOf(d.status)].bar)}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-serif text-2xl font-semibold text-brand-950">{formatMoney(d.amount, d.currency)}</h2>
                  <StatusBadge status={d.status} />
                </div>
                <p className="text-muted">{d.date}</p>
              </div>
              <div className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                <p><span className="text-muted">Donor </span><span className="font-semibold text-ink">{d.name}</span></p>
                <p><span className="text-muted">Email </span>{d.email}</p>
                <p><span className="text-muted">For </span>{d.targetTitle}</p>
                <p><span className="text-muted">Reference </span><span className="font-semibold text-ink">{d.reference}</span></p>
              </div>
              {next.length > 0 && (
                <details className="group mt-4 rounded-2xl bg-brand-50">
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl px-4 py-2.5 font-semibold text-brand-800 [&::-webkit-details-marker]:hidden">
                    Update status <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <form action={updateDonation} className="space-y-3 px-4 pb-4">
                    <input type="hidden" name="id" value={d.id} />
                    <input name="bankRef" required minLength={4} placeholder="Bank transaction reference" aria-label="Bank transaction reference" className={adminField} />
                    <div className="flex flex-wrap gap-2">
                      {next.map((s) => (
                        <Button key={s} size="sm" variant={s === "successful" ? "emerald" : "outline"} name="status" value={s} className="rounded-xl capitalize">Mark {s}</Button>
                      ))}
                    </div>
                  </form>
                </details>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
