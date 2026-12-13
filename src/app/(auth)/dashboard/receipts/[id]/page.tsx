import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { myDonations } from "@/services/donations";
import { formatDate, formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Donation receipt", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Looked up only among the signed-in donor's own records.
  const d = (await myDonations(await requireUser())).find((x) => x.id === id && x.status === "successful");
  if (!d) notFound();
  return (
    <article className="space-y-3 rounded-3xl border border-line border-t-4 border-t-gold-500 bg-white p-8 shadow-lift print:shadow-none">
      <h1 className="font-serif text-2xl font-semibold">Donation receipt</h1>
      <p>Reference: {d.reference}</p>
      <p>Donor: {d.name}</p>
      <p className="rounded-2xl bg-brand-50 p-4 font-serif text-3xl font-semibold text-brand-900">{formatMoney(d.amount, d.currency)}</p>
      <p>For: {d.targetTitle}</p>
      <p>Pledged: {formatDate(d.date)}</p>
      <p className="text-sm text-muted">Use your browser’s Print option to save this as a PDF.</p>
      <Link href="/dashboard" className="underline print:hidden">Back to my account</Link>
    </article>
  );
}
