import { pageHeroes } from "@/config/page-heroes";
import type { Metadata } from "next";
import Link from "next/link";
import { Landmark, Mail, Receipt, ShieldCheck } from "lucide-react";
import { BankAccounts } from "@/components/common/bank-accounts";
import { Container } from "@/components/common/container";
import { Reveal, Stagger, StaggerItem } from "@/components/common/motion";
import { PageHero } from "@/components/common/page-hero";
import { DonationForm } from "@/components/forms/donation-form";
import { appealPrograms, findProgram } from "@/config/appeal-programs";
import { siteConfig } from "@/config/site";
import { adminReady } from "@/lib/firebase/admin";
import { firstParam } from "@/lib/utils";
import { listAppeals } from "@/services/appeals";
import { listCauses, listProjects } from "@/services/content";

export const metadata: Metadata = { title: "Donate", description: "Support the work of Sultan Bahu Trust.", alternates: { canonical: "/donate" } };

export default async function Page({ searchParams }: { searchParams: Promise<{ project?: string; cause?: string; appeal?: string; program?: string; note?: string }> }) {
  const q = await searchParams;
  const [projects, causes, appeals] = await Promise.all([listProjects(), listCauses({ status: "active" }), listAppeals()]);
  const targets = [
    { value: "general", label: "Where it is needed most" },
    ...appealPrograms.map((p) => ({ value: `programs:${p.slug}`, label: p.title })),
    ...projects.filter((p) => p.status !== "completed").map((p) => ({ value: `projects:${p.slug}`, label: `Project: ${p.title}` })),
    ...appeals.map((a) => ({ value: `appeals:${a.slug}`, label: `Appeal: ${a.title}` })),
    ...causes.map((c) => ({ value: `causes:${c.slug}`, label: `Cause: ${c.title}` })),
  ];
  const program = findProgram(firstParam(q.program));
  const wanted = program ? `programs:${program.slug}` : firstParam(q.appeal) ? `appeals:${firstParam(q.appeal)}` : firstParam(q.project) ? `projects:${firstParam(q.project)}` : `causes:${firstParam(q.cause)}`;
  const trust = [
    { Icon: ShieldCheck, title: `Registered Charity No. ${siteConfig.charityNumber}`, text: "Your gift supports a registered charity." },
    { Icon: Receipt, title: "A reference for every pledge", text: "Quote it with your transfer so we can match it." },
    { Icon: Landmark, title: "Direct bank transfer", text: "Pakistan and international accounts are listed below." },
  ];
  return (
    <>
      <PageHero art="/images/hero/donate.webp" {...pageHeroes.donate} crumbs={[{ label: "Donate" }]} />
      <Container className="max-w-6xl py-12 sm:py-16">
        <Stagger as="ul" className="mb-10 grid gap-3 sm:grid-cols-3">
          {trust.map(({ Icon, title, text }) => (
            <StaggerItem as="li" key={title} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-800"><Icon className="size-5" aria-hidden /></span>
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted">{text}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <DonationForm targets={targets} selected={targets.some((t) => t.value === wanted) ? wanted : "general"} ready={adminReady} initialAmount={program?.price} note={firstParam(q.note)?.slice(0, 100)} />

        <Reveal><BankAccounts /></Reveal>

        <Reveal>
          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl border border-line bg-brand-50/60 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-serif text-2xl font-semibold">Questions about giving?</h2>
              <p className="mt-1 text-sm text-muted">We are happy to help with transfers, receipts or other ways to give.</p>
            </div>
            <Link href="/contact" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-brand-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-900">
              <Mail className="size-4" aria-hidden /> Contact us
            </Link>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
