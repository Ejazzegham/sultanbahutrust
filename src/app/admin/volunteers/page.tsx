import type { Metadata } from "next";
import { HandHeart, MapPin, Mail, Phone } from "lucide-react";
import { Avatar, EmptyPanel, PageHeader, StatusBadge, tones, toneOf } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { recentApplications } from "@/services/volunteers";
import { setStatus } from "./actions";

export const metadata: Metadata = { title: "Volunteer applications", robots: { index: false } };

export default async function Page() {
  await requireAdmin();
  const items = await recentApplications();
  return (
    <div className="space-y-6">
      <PageHeader icon={HandHeart} tone="violet" title="Volunteer applications" description="Review people who offered their time and approve who joins the team." />
      {items.length === 0 && <EmptyPanel icon={HandHeart} title="No applications yet">When someone applies to volunteer, you can review them here.</EmptyPanel>}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((a) => (
          <article key={a.id} className={cn("flex flex-col rounded-3xl border border-l-4 border-line bg-white p-5 text-sm shadow-card break-words", tones[toneOf(a.status)].bar)}>
            <div className="flex items-center gap-3.5">
              <Avatar name={a.fullName} tone="violet" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-serif text-lg font-semibold text-brand-950">{a.fullName}</h2>
                <StatusBadge status={a.status} />
              </div>
            </div>
            <ul className="mt-3 space-y-1 text-muted">
              <li className="flex items-center gap-2"><Mail className="size-4 shrink-0" aria-hidden />{a.email}</li>
              <li className="flex items-center gap-2"><Phone className="size-4 shrink-0" aria-hidden />{a.phone}</li>
              <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0" aria-hidden />{a.city}</li>
            </ul>
            {a.skills && <p className="mt-3 rounded-2xl bg-violet-50 p-3 text-violet-950">{a.skills}</p>}
            <form action={setStatus} className="mt-auto flex flex-wrap gap-2 pt-4">
              <input type="hidden" name="id" value={a.id} />
              {["approved", "active", "rejected"].map((s) => (
                <Button key={s} size="sm" variant={s === "rejected" ? "outline" : "emerald"} name="status" value={s} disabled={a.status === s} className="rounded-xl capitalize">{s}</Button>
              ))}
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
