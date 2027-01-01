import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { jamatDb, jamatReady } from "@/lib/jamat/db";
import { changeKhalifa, decideRequest, saveKhalifa } from "./actions";

export const metadata: Metadata = { title: "Jamat e Bahu Khalifas", robots: { index: false } };

const messages: Record<string, string> = {
  saved: "Saved.", invalid: "Please check the details.", area: "Choose an area that has a province.", confirm: "Tick the box to delete.", forbidden: "Only a super admin can delete.",
};
const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
const card = "rounded-3xl border border-line bg-white p-5 text-sm shadow-card break-words";

function Fields({ k = {} }: { k?: Record<string, string> }) {
  return (
    <>
      {([["name", "Name"], ["fatherName", "Father's name"], ["designation", "Designation"], ["phone", "Phone (+923001234567)"], ["address", "Address"]] as const).map(([n, label]) => (
        <label key={n} className="font-medium">{label}<input name={n} defaultValue={k[n]} dir="auto" required={["name", "designation", "phone"].includes(n)} className={input} /></label>
      ))}
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const user = await requireAdmin();
  const { msg = "" } = await searchParams;
  const header = <PageHeader icon={Users} tone="emerald" title="Khalifas and access requests" description="Shared with the Jamat e Bahu app." />;
  if (!jamatReady) return <div className="space-y-6">{header}<p>The app database is not connected yet.</p></div>;

  const accounts = jamatDb().collection("khalifaAccounts");
  const [pending, approved, records] = await Promise.all([
    accounts.where("status", "==", "pending").limit(200).get(),
    accounts.where("status", "==", "approved").limit(200).get(),
    jamatDb().collection("khalifas").limit(500).get(),
  ]);

  return (
    <div className="space-y-5">
      {header}
      <Link href="/admin/jamat" className="inline-block text-sm font-semibold underline">Back to members</Link>
      {messages[msg] && <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{messages[msg]}</p>}
      <h2 className="font-serif text-xl font-semibold">Access requests ({pending.size} waiting)</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {[...pending.docs, ...approved.docs].map((d) => {
          const r = d.data();
          return (
            <form key={d.id} action={decideRequest} className={card}>
              <input type="hidden" name="id" value={d.id} />
              <p className="font-semibold">{r.name}</p>
              <p className="mb-3 text-muted">{[r.phone, r.email, r.districtName, r.countryName].filter(Boolean).join(" · ")}</p>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={r.status} />
                {r.status === "pending" && <Button size="sm" variant="emerald" name="status" value="approved">Approve</Button>}
                <Button size="sm" variant="outline" name="status" value="rejected">{r.status === "pending" ? "Reject" : "Remove access"}</Button>
              </div>
            </form>
          );
        })}
      </div>
      <h2 className="font-serif text-xl font-semibold">Khalifa directory ({records.size})</h2>
      <details className={card}>
        <summary className="cursor-pointer font-semibold">Add a Khalifa</summary>
        <form action={saveKhalifa} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Fields />
          <label className="font-medium">Area<select name="area" required className={input}>{approved.docs.filter((d) => d.data().provinceId).map((d) => <option key={d.id} value={d.id}>{d.data().districtName}, {d.data().countryName}</option>)}</select></label>
          <Button variant="emerald" className="sm:col-span-2">Add</Button>
        </form>
      </details>
      <div className="grid gap-4 md:grid-cols-2">
        {records.docs.map((d) => {
          const k = d.data() as Record<string, string>;
          const active = Boolean(d.data().active);
          return (
            <article key={d.id} className={card}>
              <p className="font-semibold">{k.name} <StatusBadge status={active ? "active" : "hidden"} /></p>
              <p className="text-muted">{[k.designation, k.jurisdiction, k.phone].filter(Boolean).join(" · ")}</p>
              <details className="mt-3">
                <summary className="cursor-pointer font-medium">Manage</summary>
                <form action={saveKhalifa} className="mt-3 grid gap-3">
                  <input type="hidden" name="id" value={d.id} /><Fields k={k} />
                  <Button variant="emerald">Save changes</Button>
                </form>
                <form action={changeKhalifa} className="mt-3 flex flex-wrap items-center gap-3">
                  <input type="hidden" name="id" value={d.id} />
                  <Button size="sm" variant="outline" name="what" value={active ? "hide" : "show"}>{active ? "Hide" : "Show"}</Button>
                  {user.role === "superadmin" && <><label className="flex items-center gap-2"><input type="checkbox" name="confirm" /> Confirm</label><Button size="sm" variant="outline" name="what" value="delete">Delete</Button></>}
                </form>
              </details>
            </article>
          );
        })}
      </div>
    </div>
  );
}
