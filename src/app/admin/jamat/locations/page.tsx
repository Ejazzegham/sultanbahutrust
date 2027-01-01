import type { Metadata } from "next";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { jamatDb, jamatReady } from "@/lib/jamat/db";
import { saveLocation } from "./actions";
import { levels } from "./levels";

export const metadata: Metadata = { title: "Jamat e Bahu locations", robots: { index: false } };

const messages: Record<string, string> = { saved: "Saved.", invalid: "Enter a name and choose where it belongs.", forbidden: "Only a super admin can change locations." };
const input = "rounded-xl border border-line bg-white px-3 py-2 text-sm";
const card = "rounded-3xl border border-line bg-white p-4 text-sm shadow-card";

export default async function Page({ searchParams }: { searchParams: Promise<{ level?: string; msg?: string }> }) {
  await requireAdmin();
  const { level: wanted, msg = "" } = await searchParams;
  const level = levels.find((l) => l.id === wanted) ?? levels[0]!;
  const header = <PageHeader icon={MapPin} tone="emerald" title="Jamat e Bahu locations" description="Places you add here appear in the app, next to its built-in world list." />;
  if (!jamatReady) return <div className="space-y-6">{header}<p>The database is not connected yet.</p></div>;

  const [rows, parents] = await Promise.all([
    jamatDb().collection(level.id).limit(500).get(),
    level.from ? jamatDb().collection(level.from).limit(500).get() : null,
  ]);
  const names = new Map(parents?.docs.map((p) => [p.id, String(p.data().name)]));

  return (
    <div className="space-y-5">
      {header}
      <Link href="/admin/jamat" className="inline-block text-sm font-semibold underline">Back to members</Link>
      {messages[msg] && <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{messages[msg]}</p>}
      <nav className="flex flex-wrap gap-3 text-sm font-semibold">
        {levels.map((l) => <Link key={l.id} href={`?level=${l.id}`} aria-current={l.id === level.id ? "page" : undefined} className={l.id === level.id ? "text-emerald-800 underline" : ""}>{l.label}</Link>)}
      </nav>
      <form action={saveLocation} className={`${card} flex flex-wrap gap-2`}>
        <input type="hidden" name="level" value={level.id} />
        <input name="name" required placeholder="New name" aria-label="New name" dir="auto" className={input} />
        {level.parent && <>
          <select name="parent" aria-label="Belongs to" className={input}><option value="">Belongs to…</option>{[...names].map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
          <input name="parentId" placeholder={level.id === "provinces" ? "or country code, e.g. PK" : "or parent ID"} aria-label="Parent ID" className={input} />
        </>}
        <Button variant="emerald">Add</Button>
      </form>
      {rows.empty && <p className="text-muted">Nothing added at this level yet.</p>}
      {rows.docs.map((d) => {
        const x = d.data();
        return (
          <form key={d.id} action={saveLocation} className={`${card} flex flex-wrap items-center gap-2`}>
            <input type="hidden" name="level" value={level.id} /><input type="hidden" name="id" value={d.id} />
            <input name="name" defaultValue={x.name} required aria-label="Name" dir="auto" className={input} />
            <span className="text-muted">{level.parent && (names.get(x[level.parent]) ?? x[level.parent])} · ID {d.id}</span>
            <StatusBadge status={x.active ? "active" : "hidden"} />
            <Button size="sm" variant="emerald">Rename</Button>
            <Button size="sm" variant="outline" name="what" value={x.active ? "hide" : "show"}>{x.active ? "Hide" : "Show"}</Button>
          </form>
        );
      })}
    </div>
  );
}
