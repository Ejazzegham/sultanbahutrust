import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Eyebrow } from "@/components/about/ornaments";
import { DonateBox } from "@/components/common/donate-box";
import { Reveal } from "@/components/common/motion";
import { Rosette } from "@/components/common/rosette";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

interface Props {
  heading: string;
  text: string;
}

/** Dark panel that carries the Trust's mission. */
export function MissionVision({ heading, text }: Props) {
  return (
    <section aria-labelledby="vision-title" className="relative isolate overflow-hidden rounded-[2rem] border border-gold-500/30 bg-brand-950 px-6 py-14 text-white shadow-lift sm:px-12 sm:py-16">
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-60" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(40rem_26rem_at_90%_40%,rgb(19_139_80/0.4),transparent_65%),radial-gradient(30rem_18rem_at_0%_100%,rgb(200_166_75/0.16),transparent_65%)]" />
      <Rosette className="pointer-events-none absolute -right-40 top-1/2 -z-10 size-[34rem] -translate-y-1/2 text-gold-500/30" />
      <Reveal className="max-w-xl">
        <Eyebrow light className="mb-5">Our mission</Eyebrow>
        <h2 id="vision-title" className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.6rem]">{heading}</h2>
        <p className="mt-5 text-base leading-relaxed text-white/75 sm:text-lg">{text}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="gold" size="lg"><Link href="/donate"><DonateBox /> Donate Now</Link></Button>
          <Button asChild variant="glass" size="lg"><Link href="/about">About the Trust <ArrowRight /></Link></Button>
        </div>
        <p className="mt-8 border-t border-white/15 pt-5 text-xs tracking-wide text-white/55">Registered charity no. {siteConfig.charityNumber}</p>
      </Reveal>
    </section>
  );
}
