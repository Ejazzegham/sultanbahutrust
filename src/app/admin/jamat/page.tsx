import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { EmptyPanel, PageHeader, StatusBadge } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { jamatDb, jamatReady } from "@/lib/jamat/db";
import { addMember, deleteMember, setMemberStatus, updateMember } from "./actions";

export const metadata: Metadata = { title: "Jamat e Bahu members", robots: { index: false } };

const messages: Record<string, string> = {
  added: "Member added.", updated: "Changes saved.", deleted: "Member deleted.", duplicate: "This phone number is already registered.",
  invalid: "Please check the details and try again.", missing: "That member no longer exists.", forbidden: "Only a super admin can delete members.",
};
const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
const card = "rounded-3xl border border-line bg-white p-5 shadow-card";

function Fields({ m = {} }: { m?: Record<string, string> }) {
  return (
    <>
      {([["name", "Name"], ["fatherName", "Father's name"], ["phone", "Phone (+923001234567)"], ["occupation", "Occupation"], ["address", "Address"]] as const).map(([k, label]) => (
        <label key={k} className="text-sm font-medium">{label}<input name={k} defaultValue={m[k]} required={k !== "occupation"} dir="auto" className={input} /></label>
      ))}
      <label className="text-sm font-medium">Gender
        <select name="gender" defaultValue={m.gender ?? ""} required className={input}><option value="" disabled>Select</option><option value="male">Male</option><option value="female">Female</option></select>
      </label>
    </>
  );
}

function AreaFields({ areas, none }: { areas: { id: string; label: string }[]; none: string }) {
  return (
    <>
      <label className="text-sm font-medium sm:col-span-2">Khalifa area<select name="area" className={input}><option value="">{none}</option>{areas.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}</select></label>
      <label className="text-sm font-medium">Country code<input name="countryId" defaultValue="PK" maxLength={2} className={input} /></label>
      <label className="text-sm font-medium">New district, if not in the list<input name="districtName" dir="auto" className={input} /></label>
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; msg?: string }> }) {
  const user = await requireAdmin();
  const { q = "", status = "", msg = "" } = await searchParams;
  const header = <PageHeader icon={Users} tone="emerald" title="Jamat e Bahu members" description="The same members as in the app." />;
  if (!jamatReady) return <div className="space-y-6">{header}<EmptyPanel icon={Users} title="Not connected yet">Add the three JAMAT_ADMIN_ settings to your server, then restart it.</EmptyPanel></div>;

  const [members, khalifas] = await Promise.all([
    jamatDb().collection("members").orderBy("createdAt", "desc").limit(500).get(),
    jamatDb().collection("khalifaAccounts").where("status", "==", "approved").limit(200).get(),
  ]);
  const areas = khalifas.docs.map((k) => ({ id: k.id, label: `${k.data().districtName}, ${k.data().countryName} (${k.data().name})` }));
  const needle = q.trim().toLowerCase();
  const rows = members.docs
    .map((d) => ({ ...(d.data() as Record<string, string>), id: d.id }) as Record<string, string>)
    .filter((m) => (!status || m.registrationStatus === status) && (!needle || [m.name, m.fatherName, m.phone, m.memberId, m.districtName].join(" ").toLowerCase().includes(needle)));

  return (
    <div className="space-y-5">
      {header}
      <Link href="/admin/jamat/khalifas" className="inline-block text-sm font-semibold underline">Khalifas and access requests</Link>
      <Link href="/admin/jamat/posts" className="ml-4 inline-block text-sm font-semibold underline">Posts, events and live</Link>
      <Link href="/admin/jamat/locations" className="ml-4 inline-block text-sm font-semibold underline">Locations</Link>
      {messages[msg] && <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{messages[msg]}</p>}
      <details className={card}>
        <summary className="cursor-pointer font-semibold">Add a member</summary>
        <form action={addMember} className="mt-4 grid gap-3 sm:grid-cols-2">
          <Fields />
          <AreaFields areas={areas} none="Other (type below)" />
          <Button variant="emerald" className="sm:col-span-2">Add member</Button>
        </form>
      </details>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, phone, ID or district" aria-label="Search" className={`${input} min-w-48 flex-1`} />
        <select name="status" defaultValue={status} aria-label="Status" className="rounded-xl border border-line bg-white px-3 text-sm"><option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        <Button variant="outline">Search</Button>
      </form>
      <p className="text-sm text-muted">{rows.length} shown{members.size === 500 && " (searching the newest 500 only)"}</p>
      {rows.length === 0 && <EmptyPanel icon={Users} title="No members found">Change the search or add a member.</EmptyPanel>}
      <div className="grid gap-4 xl:grid-cols-2">
        {rows.map((m) => (
          <article key={m.id} className={`${card} break-words text-sm`}>
            <div className="flex items-start justify-between gap-3">
              <div><h2 dir="auto" className="font-serif text-lg font-semibold">{m.name}</h2><p className="text-muted">{m.fatherName} · {m.phone} · {m.districtName} · {m.memberId}</p></div>
              <StatusBadge status={m.registrationStatus ?? "pending"} />
            </div>
            <form action={setMemberStatus} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={m.id} />
              <Button size="sm" variant="emerald" name="status" value="approved" disabled={m.registrationStatus === "approved"}>Approve</Button>
              <Button size="sm" variant="outline" name="status" value="rejected" disabled={m.registrationStatus === "rejected"}>Reject</Button>
            </form>
            <details className="mt-3">
              <summary className="cursor-pointer font-medium">Edit{user.role === "superadmin" && " or delete"}</summary>
              <form action={updateMember} className="mt-3 grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="id" value={m.id} /><Fields m={m} />
                <AreaFields areas={areas} none="Keep current location (or type a new district)" />
                <Button variant="emerald" className="sm:col-span-2">Save changes</Button>
              </form>
              {user.role === "superadmin" && (
                <form action={deleteMember} className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                  <input type="hidden" name="id" value={m.id} />
                  <label className="flex items-center gap-2"><input type="checkbox" name="confirm" required /> Delete permanently</label>
                  <Button size="sm" variant="outline">Delete</Button>
                </form>
              )}
            </details>
          </article>
        ))}
      </div>
    </div>
  );
}
