import Link from "next/link";
import { Download, HandCoins, Search, Users } from "lucide-react";
import { Avatar, EmptyPanel, PageHeader, StatusBadge, adminField, type Tone } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { adminAuth } from "@/lib/firebase/admin";
import { cn } from "@/lib/utils";
import { updateUser } from "./actions";

export const metadata = { title: "Donors and users" };

const roleTone: Record<string, Tone> = { superadmin: "gold", admin: "emerald", volunteer: "violet", donor: "sky" };

export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const admin = await requireAdmin();
  const { email = "" } = await searchParams;
  const users = email
    ? await adminAuth().getUserByEmail(email.trim()).then((u) => [u], () => [])
    : (await adminAuth().listUsers(100)).users;
  return (
    <div className="space-y-6">
      <PageHeader icon={Users} tone="sky" title="Donors and users" description="Everyone with an account. Find a person, check their giving or manage their access."
        actions={<a href="/admin/export?type=donors" className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"><Download className="size-4" aria-hidden /> Export CSV</a>} />
      <form className="flex gap-2 rounded-3xl border border-line bg-white p-3 shadow-card">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input name="email" type="email" defaultValue={email} placeholder="Find by exact email" aria-label="Email" className={cn(adminField, "pl-10")} />
        </div>
        <Button className="h-11 rounded-xl">Search</Button>
      </form>
      {users.length === 0 && <EmptyPanel icon={Users} title="No users found">Check the email address and try again.</EmptyPanel>}
      <div className="grid gap-4 md:grid-cols-2">
        {users.map((u) => {
          const role = String(u.customClaims?.role ?? "donor");
          const canToggle = u.uid !== admin.uid && (admin.role === "superadmin" || (role !== "admin" && role !== "superadmin"));
          return (
            <article key={u.uid} className="flex flex-col rounded-3xl border border-line bg-white p-5 text-sm shadow-card break-words">
              <div className="flex items-center gap-3.5">
                <Avatar name={u.displayName || u.email || "?"} tone={roleTone[role] ?? "sky"} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-lg font-semibold text-brand-950">{u.displayName || u.email}</p>
                  <p className="truncate text-muted">{u.email}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={role} />
                {u.disabled && <StatusBadge status="suspended" />}
                <Link href={`/admin/donations?q=${encodeURIComponent(u.email ?? "")}`} className="ml-auto inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-900"><HandCoins className="size-4" aria-hidden /> Donation history</Link>
              </div>
              {(canToggle || (admin.role === "superadmin" && u.uid !== admin.uid)) && (
                <form action={updateUser} className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <input type="hidden" name="uid" value={u.uid} />
                  {canToggle && <Button size="sm" variant="outline" name="action" value="toggle" className="rounded-xl">{u.disabled ? "Restore account" : "Suspend account"}</Button>}
                  {admin.role === "superadmin" && u.uid !== admin.uid && (
                    <>
                      <select name="role" defaultValue={role} aria-label="Role" className={cn(adminField, "h-9 w-auto")}>
                        {["donor", "volunteer", "admin", "superadmin"].map((r) => <option key={r}>{r}</option>)}
                      </select>
                      <Button size="sm" name="action" value="role" className="rounded-xl">Set role</Button>
                    </>
                  )}
                </form>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
