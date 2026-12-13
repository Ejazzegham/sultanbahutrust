import { History, Search } from "lucide-react";
import { Avatar, EmptyPanel, PageHeader, StatusBadge, adminField, type Tone } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { cn } from "@/lib/utils";

export const metadata = { title: "Activity logs" };

const toneFor = (action: string): Tone =>
  /delete|remove|suspend|reject|refund/.test(action) ? "rose" : /create|add|approve|success/.test(action) ? "emerald" : /role|user/.test(action) ? "violet" : /media/.test(action) ? "sky" : "gold";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  const snap = await db().collection("activityLogs").orderBy("createdAt", "desc").limit(500).get();
  const rows = snap.docs
    .map((d) => ({
      id: d.id, action: String(d.get("action") ?? ""), record: String(d.get("record") ?? ""), userId: String(d.get("userId") ?? ""),
      change: d.get("change") === undefined ? "" : typeof d.get("change") === "string" ? String(d.get("change")) : JSON.stringify(d.get("change")),
      text: `${d.get("action")} ${d.get("record")} by ${d.get("userId")} ${JSON.stringify(d.get("change"))}`,
      when: d.get("createdAt")?.toDate().toISOString().slice(0, 16).replace("T", " "),
    }))
    .filter((r) => r.text.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader icon={History} tone="amber" title="Activity logs" description="A record of every change made in the admin area. Times are in UTC." />
      <form className="flex gap-2 rounded-3xl border border-line bg-white p-3 shadow-card">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input name="q" defaultValue={q} aria-label="Search logs" placeholder="Search the latest 500 entries" className={cn(adminField, "pl-10")} />
        </div>
        <Button className="h-11 rounded-xl">Search</Button>
      </form>
      {rows.length === 0 && <EmptyPanel icon={History} title="No entries">{q ? "Nothing matches that search." : "Changes made in the admin area will be recorded here."}</EmptyPanel>}
      <ol className="relative space-y-3 before:absolute before:bottom-4 before:left-[1.35rem] before:top-4 before:w-px before:bg-line">
        {rows.map((r) => (
          <li key={r.id} className="relative flex gap-4">
            <Avatar name={r.userId || "?"} tone={toneFor(r.action)} className="z-10 size-11 text-xs" />
            <div className="min-w-0 flex-1 rounded-2xl border border-line bg-white p-3.5 text-sm shadow-card break-words">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <StatusBadge status={r.action} label={r.action.replace(/\./g, " · ")} tone={toneFor(r.action)} />
                <span className="text-muted">{r.when} UTC</span>
              </div>
              <p className="mt-1.5 text-ink"><span className="text-muted">Record </span>{r.record}</p>
              {r.change && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{r.change}</p>}
              <p className="mt-1 truncate text-xs text-muted">By {r.userId}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
