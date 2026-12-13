import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatMoney, percentFunded } from "@/lib/utils";

interface Props {
  raised: number;
  target: number;
  title: string;
  donateHref: string;
  /** Hide the donate button for finished/not-yet-open work. */
  donateDisabledReason?: string;
}

/** Funding totals shown here must come from verified donation records (wired in Phase 5). */
export function FundingPanel({ raised, target, title, donateHref, donateDisabledReason }: Props) {
  const pct = percentFunded(raised, target);
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
      <p className="font-serif text-3xl font-semibold text-brand-900">{formatMoney(raised)}</p>
      <p className="text-sm text-muted">raised of {formatMoney(target)} goal</p>
      <Progress value={pct} label={`${title} funding`} className="mt-4 h-2.5" />
      <p className="mt-2 text-sm font-semibold text-brand-700">{pct}% funded</p>
      {donateDisabledReason ? (
        <p className="mt-4 rounded-xl bg-brand-50 p-3 text-sm text-muted">{donateDisabledReason}</p>
      ) : (
        <Button asChild size="lg" className="mt-5 w-full">
          <Link href={donateHref}>
            <DonateBox /> Donate Now
          </Link>
        </Button>
      )}
    </div>
  );
}
