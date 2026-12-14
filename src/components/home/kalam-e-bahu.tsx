"use client";

import localFont from "next/font/local";
import { useState } from "react";
import { Divider } from "@/components/about/ornaments";
import { Container } from "@/components/common/container";
import { kalamTeachings, kalamVerses } from "@/config/kalam";
import { cn } from "@/lib/utils";
import { KalamAudio } from "./kalam-audio";
import { KalamCard } from "./kalam-card";
import { VolunteerAds } from "@/components/volunteer/volunteer-ads";
import { homeVolunteerAds } from "@/config/volunteer-ads";
import { VideoCard, type HomeVideo } from "./video-card";
import s from "./kalam-card.module.css";

const urdu = localFont({
  src: "../../app/fonts/jameel-noori-nastaleeq-kasheeda.woff2",
  variable: "--font-urdu",
  display: "swap",
  preload: false,
});

const languages = [
  { id: "both", label: "Both" },
  { id: "ur", label: "اردو" },
  { id: "en", label: "English" },
] as const;

export function KalamEBahu({ video }: { video: HomeVideo }) {
  const [lang, setLang] = useState<(typeof languages)[number]["id"]>("both");
  const showUr = lang !== "en";
  const showEn = lang !== "ur";

  return (
    <section id="kalam" aria-labelledby="kalam-title" className={cn(urdu.variable, "border-y border-gold-500/30 bg-brand-50 py-16 sm:py-24")}>
      <Container>
        <header className="mx-auto max-w-3xl text-center">
            <h2 id="kalam-title" lang="ur" dir="rtl" className={cn(s.urdu, "text-4xl leading-[2] text-brand-900 sm:text-5xl")}>اسمِ اللہ ذات، اسمِ محمد ﷺ</h2>
            <p className="text-base text-muted sm:text-lg">Verse, translation and teachings on the Name of Allah</p>
            <Divider className="mt-4 justify-center" />

            <div role="group" aria-label="Language" className="mt-6 inline-flex rounded-full border border-line bg-white p-1 shadow-card">
              {languages.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  aria-pressed={lang === l.id}
                  onClick={() => setLang(l.id)}
                  className={cn("cursor-pointer rounded-full px-5 py-1.5 text-sm font-semibold transition-colors", lang === l.id ? "bg-brand-900 text-gold-400 gold-text" : "text-muted hover:text-brand-900")}
                >
                  {l.label}
                </button>
              ))}
            </div>
          <div className="mt-5 flex justify-center">
            <KalamAudio sectionId="kalam" />
          </div>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
          <div className="min-w-0 text-center">
            <h3 className="text-2xl font-semibold text-brand-900">The Verse</h3>
            <ol className="mt-4 divide-y divide-line">
              {kalamVerses.map((v) => (
                <li key={v.en} className="space-y-3 py-8 first:pt-4">
                  <p lang="pa-PK" dir="rtl" className={cn(s.urdu, "text-balance text-2xl leading-[2.2] text-brand-900 sm:text-3xl")}>{v.pa}</p>
                  {showUr && <p lang="ur" dir="rtl" className={cn(s.urdu, "mx-auto max-w-2xl text-balance text-xl leading-[2.2] text-ink/80")}>{v.ur}</p>}
                  {showEn && <p className="mx-auto max-w-xl text-balance leading-relaxed text-muted">{v.en}</p>}
                </li>
              ))}
            </ol>

            <h3 className="mt-12 text-2xl font-semibold text-brand-900">Teachings on Ism-e-Allah Zaat</h3>
            <div className="mt-6 space-y-6">
              {kalamTeachings.map((t) => (
                <article key={t.titleEn} className="rounded-2xl border border-line border-t-4 border-t-gold-500 bg-white p-5 shadow-card sm:p-7">
                  {showUr && <h4 lang="ur" dir="rtl" className={cn(s.urdu, "text-2xl leading-[2.2] text-brand-900")}>{t.titleUr}</h4>}
                  {showEn && <h4 className="text-lg font-semibold text-brand-900">{t.titleEn}</h4>}
                  {showUr && <blockquote lang="ur" dir="rtl" className={cn(s.urdu, "mt-2 text-balance text-xl leading-[2.2] text-ink/80")}>{t.ur}</blockquote>}
                  {showEn && <blockquote className="mx-auto mt-3 max-w-xl text-balance leading-relaxed text-ink/80">{t.en}</blockquote>}
                  {t.source && (
                    <p className="mt-3 text-sm font-semibold text-gold-600 gold-text-deep">
                      {t.href ? <a href={t.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t.source}</a> : t.source}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="order-first lg:order-none">
            {/* the animation and the volunteer ads share one width (28.75rem = 460px max), centred in the column */}
            <div className="mx-auto flex w-full max-w-[28.75rem] flex-col gap-6">
              <KalamCard />
              <VolunteerAds ads={homeVolunteerAds} layout="column" basePath="/volunteer" showUrdu={showUr} showEnglish={showEn} />
              <VideoCard video={video} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
