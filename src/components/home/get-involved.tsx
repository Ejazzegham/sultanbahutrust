import Link from "next/link";
import { ArrowRight, HandHeart, Mail, Users, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/common/motion";
import { SectionHeading } from "@/components/home/section-heading";

const ways: { Icon: LucideIcon; title: string; text: string; href: string; cta: string; primary?: boolean }[] = [
  { Icon: HandHeart, title: "Give", text: "Support a project or appeal with a one-off or regular gift.", href: "/donate", cta: "Donate now", primary: true },
  { Icon: Users, title: "Volunteer", text: "Give your time and skills to the work of the Trust.", href: "/volunteer", cta: "Join us" },
  { Icon: Mail, title: "Get in touch", text: "Ask a question, visit the mosque or partner with us.", href: "/contact", cta: "Contact us" },
];

export function GetInvolved() {
  return (
    <section aria-labelledby="involved-title">
      <SectionHeading id="involved-title" eyebrow="Get involved" title="Be part of the work" subtitle="There are many ways to help, whatever you can offer." />
      <ul className="grid gap-4 md:grid-cols-3">
        {ways.map(({ Icon, title, text, href, cta, primary }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.08} className="h-full">
              <Link
                href={href}
                className={`group flex h-full flex-col rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${primary ? "border-gold-500/50 bg-gradient-to-br from-brand-900 to-brand-950 text-white shadow-lift" : "border-line bg-white text-ink shadow-card hover:border-gold-500/70"}`}
              >
                <span className={`inline-flex size-12 items-center justify-center rounded-2xl ${primary ? "bg-gold-500 text-brand-950" : "bg-brand-50 text-brand-700 ring-1 ring-gold-500/40"}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className={`mt-5 text-xl font-semibold ${primary ? "text-white" : "text-brand-900"}`}>{title}</h3>
                <p className={`mt-2 flex-1 text-sm leading-relaxed ${primary ? "text-white/70" : "text-muted"}`}>{text}</p>
                <span className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold ${primary ? "text-gold-400 gold-text" : "text-brand-800"}`}>
                  {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
