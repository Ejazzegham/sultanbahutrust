import Image from "next/image";
import Link from "next/link";
import { appealPrograms } from "@/config/appeal-programs";
import { formatMoney } from "@/lib/utils";

/** The ongoing appeals as compact tiles. The heading and intro come from the surrounding tier on the Causes page. */
export function AppealPrograms() {
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {appealPrograms.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/donate?program=${p.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-brand-50 transition duration-300 hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-lift"
            >
              <span className="relative block aspect-[16/10] overflow-hidden">
                <Image src={`/images/appeals/${p.slug}.webp`} alt="" fill sizes="(min-width:1280px) 14rem, (min-width:640px) 30vw, 94vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span className="flex flex-1 flex-col gap-1.5 p-4">
                <span className="text-[0.95rem] font-bold leading-snug text-brand-900">{p.title}</span>
                <span className="text-[0.8rem] leading-snug text-muted">{p.text}</span>
                <span className="mt-auto flex items-center justify-between gap-2 pt-3 text-sm">
                  <span className="font-semibold text-brand-900">{p.price ? formatMoney(p.price) : "You choose the amount"}</span>
                  <span className="font-bold text-brand-900 underline decoration-gold-500 decoration-2 underline-offset-4">Donate<span className="sr-only">: {p.title}</span></span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-muted">Images are illustrative.</p>
    </>
  );
}
