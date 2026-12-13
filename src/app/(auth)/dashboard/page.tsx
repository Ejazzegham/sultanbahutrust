import { DonateBox } from "@/components/common/donate-box";
import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Clock, HandCoins, MailWarning, ReceiptText, ShieldCheck } from "lucide-react";
import { SignOutButton } from "@/components/auth/account-panel";
import { Button } from "@/components/ui/button";
import { myDonations, type DonationStatus } from "@/services/donations";
import { myApplications } from "@/services/volunteers";
import { cn, formatDate, formatMoney, currency } from "@/lib/utils";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const tone: Record<DonationStatus, string> = {
  successful: "bg-brand-100 text-brand-900",
  pending: "bg-gold-100 text-brand-950",
  processing: "bg-gold-100 text-brand-950",
  failed: "bg-red-50 text-red-800",
  refunded: "bg-gray-100 text-gray-700",
};
const card = "rounded-3xl border border-line bg-white shadow-card";

export default async function Page() {
  const user = await requireUser();
  const [donations, applications] = await Promise.all([myDonations(user), myApplications(user)]);
  const given = donations.filter((d) => d.status === "successful");
  const total = given.filter((d) => d.currency === currency).reduce((n, d) => n + d.amount, 0);
  const waiting = donations.filter((d) => d.status === "pending" || d.status === "processing").length;
  const isAdmin = user.verified && (user.role === "admin" || user.role === "superadmin");
  const stats = [
    { label: "Total confirmed giving", value: formatMoney(total), Icon: HandCoins },
    { label: "Confirmed donations", value: given.length, Icon: ReceiptText },
    { label: "Awaiting confirmation", value: waiting, Icon: Clock },
  ];

  return (
    <div data-wide className="space-y-5">
      <header className="admin-hero relative isolate overflow-hidden rounded-3xl p-6 text-white shadow-lift sm:p-9">
        <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10" />
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-400 to-gold-600 font-serif text-2xl font-semibold text-brand-950 ring-4 ring-white/15">
            {user.email.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="font-serif text-3xl font-semibold">My account</h1>
            <p className="break-all text-white/80">{user.email}</p>
          </div>
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm text-gold-400">
          {user.verified ? <BadgeCheck className="size-5 shrink-0" aria-hidden /> : <MailWarning className="size-5 shrink-0" aria-hidden />}
          {user.verified ? "Email verified" : "Email not verified. Use the link we emailed you, then sign out and in again."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="gold"><Link href="/donate"><DonateBox /> Donate</Link></Button>
          {isAdmin && <Button asChild variant="glass"><Link href="/admin"><ShieldCheck /> Admin area</Link></Button>}
          <SignOutButton />
        </div>
      </header>

      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, Icon }) => (
          <div key={label} className={cn(card, "p-5")}>
            <Icon className="size-6 text-gold-600" aria-hidden />
            <dd className="mt-3 font-serif text-2xl font-semibold text-brand-900">{value}</dd>
            <dt className="text-sm text-muted">{label}</dt>
          </div>
        ))}
      </dl>

      <section className={cn(card, "p-6")}>
        <h2 className="font-serif text-xl font-semibold">My donations</h2>
        {donations.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No donations yet. Your donations and receipts will appear here.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {donations.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold">{d.targetTitle}</p>
                  <p className="text-sm text-muted">{formatDate(d.date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold tabular-nums">{formatMoney(d.amount, d.currency)}</span>
                  <span className={cn("rounded-full px-3 py-1 text-xs font-semibold capitalize", tone[d.status])}>{d.status}</span>
                  {d.status === "successful" && <Button asChild size="sm" variant="outline"><Link href={`/dashboard/receipts/${d.id}`}>Receipt</Link></Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {applications.length > 0 && (
        <section className={cn(card, "p-6")}>
          <h2 className="font-serif text-xl font-semibold">Volunteer applications</h2>
          <ul className="mt-2 divide-y divide-line">
            {applications.map((a) => (
              <li key={a.id} className="flex justify-between gap-3 py-3 text-sm">
                <span>Sent {formatDate(a.date)}</span>
                <span className="font-semibold capitalize">{a.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
