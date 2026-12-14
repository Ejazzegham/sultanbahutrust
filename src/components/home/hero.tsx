"use client";

import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, BadgeCheck, ChevronDown, MapPin, Network } from "lucide-react";
import { Container } from "@/components/common/container";
import { MediaImage } from "@/components/common/media-image";
import { Arches } from "@/components/common/arches";
import { Rosette } from "@/components/common/rosette";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

interface HeroProps {
  eyebrow: string;
  heading: string;
  description: string;
  imageUrl?: string;
}

const ease = [0.22, 1, 0.36, 1] as const;
const group: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } };
const word: Variants = { hidden: { y: "115%" }, show: { y: 0, transition: { duration: 0.8, ease } } };
const rise: Variants = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

/** Full-bleed hero: deep emerald, self-drawing geometric rosette, arched image frame and drifting fact cards. */
export function Hero({ eyebrow, heading, description, imageUrl }: HeroProps) {
  const reduce = useReducedMotion();
  const state = reduce ? "show" : "hidden";
  const words = heading.split(" ");

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-brand-950 text-white">
      {/* Atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--color-brand-950)_0%,#0a3629_70%,#155541_100%)]" />
      <Arches fit="meet" className="absolute bottom-0 left-[76%] -z-10 hidden h-full w-[72rem] -translate-x-1/2 lg:block" />

      <Container className="grid items-center gap-12 pb-36 pt-14 sm:pb-40 sm:pt-20 lg:min-h-[44rem] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-8 lg:pb-44">
        <motion.div variants={group} initial={state} animate="show" className="max-w-2xl">
          <motion.p variants={rise} className="inline-flex items-center gap-2.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400 gold-text backdrop-blur sm:text-[0.78rem]">
            <span aria-hidden className="size-1.5 rotate-45 bg-gold-500" />
            {eyebrow}
          </motion.p>

          <h1 id="hero-title" className="mt-5 text-[2.6rem] font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
            <motion.span variants={group} className="block">
              {words.map((w, i) => (
                <span key={`${w}-${i}`} className="mr-[0.24em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                  <motion.span variants={word} className={i === words.length - 1 ? "text-gold-shine -mb-[0.12em] inline-block pb-[0.12em]" : "inline-block"}>
                    {w}
                  </motion.span>
                </span>
              ))}
            </motion.span>
          </h1>

          <motion.p variants={rise} className="mt-6 max-w-lg text-lg leading-relaxed text-white/75">
            {description}
          </motion.p>

          <motion.div variants={rise} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="gold">
              <Link href="/donate"><DonateBox /> Donate Now</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link href="/about">Our Story <ArrowRight /></Link>
            </Button>
          </motion.div>

          <motion.p variants={rise} className="mt-8 inline-flex items-center gap-2 text-sm text-white/60">
            <BadgeCheck className="size-4 text-gold-400 gold-text" aria-hidden />
            Registered charity no. {siteConfig.charityNumber} · Serving Birmingham since 1983
          </motion.p>
        </motion.div>

        {/* Arched frame */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease }}
          className="relative mx-auto w-full max-w-sm lg:max-w-md"
        >
          <div aria-hidden className="animate-glow absolute -inset-6 rounded-t-[999px] rounded-b-[2rem] bg-gold-500/20 blur-3xl" />
          <div className="relative rounded-t-[999px] rounded-b-[2rem] border border-gold-500/60 p-3">
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[1.4rem] bg-brand-900">
              <MediaImage src={imageUrl} alt="Community supported by Hazrat Sultan Bahu Trust" sizes="(min-width:1024px) 28rem, 90vw" priority quiet className="from-brand-800 via-brand-900 to-brand-950" />
              {!imageUrl && (
                <>
                  <div aria-hidden className="bg-lattice absolute inset-0 opacity-80" />
                  <Rosette spin={false} className="absolute left-1/2 top-1/2 size-[85%] -translate-x-1/2 -translate-y-1/2 text-gold-500/70" />
                </>
              )}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/70 via-transparent to-transparent" />
            </div>
          </div>

          {/* On phones the two cards sit under the arch so they never cover the face; from sm up they float over the frame edges. */}
          <div className="mt-5 flex items-stretch justify-center gap-3 sm:contents">
            <div className="animate-float min-w-0 flex-1 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-3 shadow-2xl backdrop-blur-md sm:absolute sm:-left-10 sm:bottom-16 sm:flex-none sm:px-4">
              <p className="font-serif text-2xl font-semibold text-gold-400 gold-text sm:text-3xl">1983</p>
              <p className="flex items-start gap-1 text-xs text-white/80"><MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Balsall Heath, Birmingham</p>
            </div>
            <div className="animate-float-delay min-w-0 flex-1 rounded-2xl border border-white/20 bg-white/10 px-3.5 py-3 shadow-2xl backdrop-blur-md sm:absolute sm:-right-8 sm:top-24 sm:flex-none sm:px-4">
              <p className="font-serif text-2xl font-semibold text-gold-400 gold-text sm:text-3xl">20+</p>
              <p className="flex items-start gap-1 text-xs text-white/80"><Network className="mt-0.5 size-3.5 shrink-0" aria-hidden /> Centres across the UK</p>
            </div>
          </div>
        </motion.div>
      </Container>

      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" />
      <a href="#heritage" className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-white/50 transition-colors hover:text-gold-400 hover:gold-text lg:flex" aria-label="Scroll to content">
        Scroll
        <ChevronDown className="size-4 animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
