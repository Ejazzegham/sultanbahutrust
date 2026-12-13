import Link from "next/link";
import { Construction } from "lucide-react";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  description: string;
  phase: string;
  compact?: boolean;
}

/** Honest placeholder for routes whose real implementation lands in a later phase. */
export function ComingSoon({ title, description, phase, compact }: Props) {
  return (
    <Container className={compact ? "py-10" : "py-20 sm:py-28"}>
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-brand-600/40 bg-brand-50 p-8 text-center sm:p-12">
        <Construction className="mx-auto size-9 text-brand-700" aria-hidden />
        <h1 className="mt-4 text-3xl font-semibold text-brand-900">{title}</h1>
        <p className="mt-3 text-muted">{description}</p>
        <p className="mt-2 text-sm font-medium text-brand-700">Planned for {phase}.</p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </Container>
  );
}
