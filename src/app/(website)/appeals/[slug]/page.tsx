import { appealHeroLines } from "@/config/page-heroes";
import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BankAccounts } from "@/components/common/bank-accounts";
import { Container } from "@/components/common/container";
import { ContentBlocks } from "@/components/common/content-blocks";
import { MediaImage } from "@/components/common/media-image";
import { PageHero } from "@/components/common/page-hero";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import { getAppeal } from "@/services/appeals";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAppeal((await params).slug);
  if (!a) return { title: "Appeal not found", robots: { index: false } };
  return pageMetadata({ title: a.title, description: a.summary, path: `/appeals/${a.slug}`, image: a.imageUrl });
}

export default async function AppealPage({ params }: Props) {
  const appeal = await getAppeal((await params).slug);
  if (!appeal) notFound();
  const donate = (item: string) => `/donate?appeal=${appeal.slug}&note=${encodeURIComponent(item)}`;
  return (
    <>
      <PageHero art="/images/hero/donate.webp" eyebrow="Appeal" title={appeal.title} description={appealHeroLines(appeal.summary)} crumbs={[{ label: appeal.title }]} />
      <Container className="max-w-4xl py-12">
        {appeal.imageUrl && (
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-3xl">
            <MediaImage src={appeal.imageUrl} alt={appeal.imageAlt || appeal.title} sizes="(min-width:896px) 56rem, 100vw" priority />
          </div>
        )}
        <ContentBlocks blocks={appeal.body} />
        <h2 className="mt-12 text-3xl font-semibold">Choose your gift</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {appeal.options.map((item) => (
            <li key={item} className="rounded-2xl border border-line bg-white p-5 text-center shadow-card">
              <h3 className="text-xl font-semibold">{item}</h3>
              <p className="mb-4 text-sm text-muted">Any amount</p>
              <Button asChild className="w-full"><Link href={donate(item)}><DonateBox /> Donate Now</Link></Button>
            </li>
          ))}
        </ul>
        {appeal.phone && (
          <p className="mt-8 text-center">Donation hotline: <a className="font-semibold text-brand-700 underline" href={`tel:${appeal.phone.replace(/[^+\d]/g, "")}`}>{appeal.phone}</a></p>
        )}
        <BankAccounts />
      </Container>
    </>
  );
}
