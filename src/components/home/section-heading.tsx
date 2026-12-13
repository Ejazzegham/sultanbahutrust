import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Divider, Eyebrow } from "@/components/about/ornaments";

interface Props {
  id: string;
  title: string;
  subtitle?: string;
  eyebrow?: string;
  action?: { label: string; href: string };
  light?: boolean;
}

/** Section title with a small gold eyebrow, a diamond divider and an optional "view all" link. */
export function SectionHeading({ id, title, subtitle, eyebrow, action, light }: Props) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow light={light} className="mb-4">{eyebrow}</Eyebrow>}
        <h2 id={id} className={`text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.6rem] ${light ? "text-white" : "text-brand-900"}`}>
          {title}
        </h2>
        <Divider className="mt-5 justify-start" />
        {subtitle && <p className={`mt-4 text-base leading-relaxed sm:text-lg ${light ? "text-white/70" : "text-muted"}`}>{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 rounded-full border border-brand-800/20 bg-white px-5 py-2.5 text-sm font-semibold text-brand-800 shadow-card transition hover:border-gold-500 hover:text-brand-950"
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </div>
  );
}
