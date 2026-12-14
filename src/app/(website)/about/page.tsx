import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck, BookOpen, CalendarDays, GraduationCap, HeartHandshake, MapPin, MapPinned, Newspaper, Quote, Users,
} from "lucide-react";
import { ArchDefs, ArchFrame } from "@/components/about/arch-frame";
import { HooCard } from "@/components/about/hoo-card";
import { Diamond, Divider, Eyebrow } from "@/components/about/ornaments";
import { FundsPlan } from "@/components/about/funds-plan";
import { Timeline } from "@/components/about/timeline";
import { Container } from "@/components/common/container";
import { DonateBox } from "@/components/common/donate-box";
import { CountUp, Reveal } from "@/components/common/motion";
import { PageHero } from "@/components/common/page-hero";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About Us",
  description:
    "Hazrat Sultan Bahu Trust is a registered charity founded in 1983 in Balsall Heath, Birmingham, with more than 20 centres across the UK.",
  path: "/about",
});

const pillars = [
  { Icon: BookOpen, title: "Education", text: "Courses and programmes that help people understand and live their faith with knowledge.", foundation: true },
  { Icon: HeartHandshake, title: "Spirituality", text: "Preserving and conveying the message of God as brought by the beloved Prophet Muhammad.", foundation: true },
  { Icon: Users, title: "Community", text: "Projects that build dynamic, confident communities with a constructive voice in modern Britain.", foundation: false },
  { Icon: Newspaper, title: "Guidance & publications", text: "A national reputation for religious guidance and publications for the Muslim community.", foundation: false },
];

const milestones = [
  { year: "1983", title: "The Trust is founded", text: "Established by Hazrat Sheikh Sultan Fiaz ul Hassan Sarwari Qadri and Hazrat Sheikh Sultan Niaz ul Hassan Sarwari Qadri, to preserve and understand the message of God." },
  { year: "1983", title: "Headquarters and first mosque", text: "Opened in a 19th-century three-storey building in Balsall Heath, Birmingham, that once housed the Mozart Works piano factory." },
  { year: "Today", title: "A national network", text: "More than 20 centres and numerous partnerships across the UK, offering educational courses and community projects." },
];

const sisterOrgs = ["Birmingham Qur’an Academy", "As-Siraat", "Takbeer TV", "and many more"];
const impact = [
  { Icon: BookOpen, title: "Huffaz", text: "Hundreds of students who have memorised the entire Qur’an." },
  { Icon: GraduationCap, title: "Ulema", text: "Scholars with specialist knowledge of Islamic law and theology." },
];
const leaderWork = [
  "Talks on Islamic ethics and Sufism",
  "Lessons from the Qur’an and Hadith with modern relevance",
  "Live recordings from spiritual gatherings and conferences",
  "Annual Urs celebrations and community events",
  "Guidance on social welfare, education and inner purification",
];
const fundSplit = [
  { pct: 40, label: "Food aid", text: "Meals for people in need." },
  { pct: 35, label: "Education", text: "Student scholarships and learning resources." },
  { pct: 25, label: "Medical care", text: "Healthcare support for low-income families." },
];

const founders = ["Hazrat Sheikh Sultan Fiaz ul Hassan Sarwari Qadri", "Hazrat Sheikh Sultan Niaz ul Hassan Sarwari Qadri"];

export default function AboutPage() {
  return (
    <>
      <ArchDefs />
      <PageHero
        art="/images/hero/about.webp"
        ornament="nur"
        eyebrow="Since 1983"
        title="About Hazrat Sultan Bahu Trust"
        description="A registered charity at the heart of Birmingham, serving communities across the UK through faith, education and service."
        crumbs={[{ label: "About Us" }]}
      />

      {/* Story */}
      <section aria-labelledby="story-title" className="relative isolate overflow-hidden py-20 sm:py-28">
        <div aria-hidden className="absolute -left-40 top-10 -z-10 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.22),transparent_70%)]" />
        <div aria-hidden className="absolute -right-48 bottom-0 -z-10 size-[30rem] rounded-full bg-[radial-gradient(closest-side,rgb(19_139_80/0.10),transparent_70%)]" />
        <Container className="grid items-center gap-16 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-24">
          <Reveal>
            <figure className="relative mx-auto w-full max-w-[21rem] sm:max-w-[23rem]">
              {/* soft light behind the arch */}
              <div aria-hidden className="animate-glow absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.5),transparent_72%)] blur-xl" />
              <ArchFrame className="drop-shadow-[0_28px_40px_rgb(5_74_43/0.3)]">
                {/* a blurred copy fills the top of the arch so the pointed top never cuts the cap */}
                <Image src="/images/founder.jpg" alt="" aria-hidden fill sizes="(min-width:1024px) 23rem, 90vw" className="scale-125 object-cover opacity-90 blur-2xl" />
                <div className="absolute inset-x-0 bottom-0 h-[86%] [mask-image:linear-gradient(to_bottom,transparent,#000_16%)]">
                  <Image
                    src="/images/founder.jpg"
                    alt={`Portrait of ${siteConfig.founder}`}
                    fill
                    priority
                    sizes="(min-width:1024px) 23rem, 90vw"
                    className="object-cover object-[50%_20%]"
                  />
                </div>
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/25 via-transparent to-transparent" />
              </ArchFrame>
              <figcaption className="relative z-10 mx-auto -mt-8 w-[calc(100%-2.5rem)] rounded-2xl border border-gold-500/40 bg-white px-5 pb-4 pt-5 text-center shadow-lift">
                <span aria-hidden className="absolute -top-2.5 left-1/2 inline-flex size-5 -translate-x-1/2 rotate-45 items-center justify-center border border-gold-500 bg-white"><Diamond className="size-1.5" /></span>
                <span className="block text-base font-semibold leading-snug text-brand-900 sm:text-lg">{siteConfig.founder}</span>
                <span className="mt-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-gold-600 gold-text-deep">Co-founder</span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.1}>
            <div>
              <Eyebrow className="[&>span:last-child]:hidden">Who we are</Eyebrow>
              <h2 id="story-title" className="mt-4 text-4xl font-semibold leading-tight text-brand-900 sm:text-5xl">Our story</h2>
              <Divider className="mt-5 justify-start" />

              <blockquote className="relative mt-8 rounded-3xl border border-gold-500/30 bg-gradient-to-br from-brand-50 to-white p-6 pl-8 sm:p-8 sm:pl-10">
                <span aria-hidden className="absolute inset-y-6 left-0 w-1 rounded-r-full gold-foil" />
                <Quote aria-hidden className="size-8 text-gold-500/70" />
                <p className="mt-3 text-xl font-medium leading-snug text-brand-800 sm:text-2xl">
                  At the heart of this venture was preserving and understanding the message of God as conveyed by the beloved Prophet Muhammad.
                </p>
              </blockquote>

              <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink/80">
                <p>
                  Hazrat Sultan Bahu Trust (HSBT) is a registered charity founded in 1983 by Hazrat Sheikh Sultan Fiaz ul Hassan Sarwari Qadri and Hazrat Sheikh Sultan Niaz ul Hassan Sarwari Qadri.
                </p>
                <p>
                  While education and spirituality remain its core ethos, the Trust has realised the potential of building dynamic and confident communities that can express their faith and knowledge in a manner that is meaningful, productive and constructive in a modern British context.
                </p>
              </div>

              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Founded in 1983 by</p>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {founders.map((name) => (
                    <li key={name} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-card">
                      <span aria-hidden className="inline-flex size-9 shrink-0 rotate-45 items-center justify-center rounded-lg bg-brand-900"><Diamond className="size-2 -rotate-0 bg-gold-400" /></span>
                      <span className="text-sm font-semibold leading-snug text-brand-900">{name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* At a glance */}
      <section aria-label="The Trust at a glance" className="relative isolate overflow-hidden bg-brand-950 py-16 text-white sm:py-20">
        <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-40" />
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" />
        <Container>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { Icon: CalendarDays, value: <>1983</>, label: "Year founded" },
              { Icon: MapPinned, value: <CountUp value={20} suffix="+" />, label: "Centres across the UK" },
              { Icon: MapPin, value: <>Birmingham</>, label: "Headquarters, Balsall Heath" },
              { Icon: BadgeCheck, value: <>{siteConfig.charityNumber}</>, label: "Registered charity number" },
            ].map(({ Icon, value, label }, i) => (
              <Reveal key={label} delay={i * 0.07} className="h-full">
                <div className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-white/[0.02] p-6 text-center backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-gold-500/40">
                  <div aria-hidden className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
                  <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10 text-gold-400 gold-text"><Icon className="size-5" aria-hidden /></span>
                  <dd className="mt-4 text-3xl font-semibold leading-none text-gold-400 gold-text sm:text-4xl">{value}</dd>
                  <dt className="mt-3 text-sm text-white/70">{label}</dt>
                </div>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* What we do */}
      <section aria-labelledby="pillars-title" className="py-20 sm:py-28">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow>Our work</Eyebrow>
            <h2 id="pillars-title" className="mt-4 text-4xl font-semibold text-brand-900 sm:text-5xl">What we do</h2>
            <Divider className="mt-5 justify-center" />
            <p className="mt-5 text-xl font-medium leading-snug text-brand-800">Our mission: to foster spiritual growth and community empowerment through education, outreach and compassionate support.</p>
            <p className="mt-3 text-lg text-ink/80">Education and spirituality are the foundation. Around them the Trust has grown a wider ministry of service to the community.</p>
          </Reveal>
          <ul className="mt-14 grid gap-5 md:grid-cols-2">
            {pillars.map(({ Icon, title, text, foundation }, i) => (
              <li key={title}>
                <Reveal delay={(i % 2) * 0.08} className="h-full">
                  <div
                    className={
                      foundation
                        ? "group relative h-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-8 text-white shadow-lift transition duration-300 hover:-translate-y-1 sm:p-10"
                        : "group relative h-full overflow-hidden rounded-[1.75rem] border border-line bg-white p-8 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-10"
                    }
                  >
                    {foundation && <div aria-hidden className="bg-lattice absolute inset-0 opacity-40" />}
                    <div aria-hidden className={foundation ? "absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.25),transparent_70%)]" : "absolute -right-16 -top-16 size-56 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.22),transparent_70%)]"} />
                    <span aria-hidden className={foundation ? "absolute right-7 top-5 text-6xl font-semibold text-gold-400/20" : "absolute right-7 top-5 text-6xl font-semibold text-brand-900/[0.06]"}>0{i + 1}</span>
                    <div className="relative">
                      <span className="relative inline-flex size-16 items-center justify-center">
                        <span aria-hidden className={foundation ? "absolute inset-1 rotate-45 rounded-2xl border border-gold-500/70 bg-gold-500/10" : "absolute inset-1 rotate-45 rounded-2xl bg-brand-900"} />
                        <Icon className={foundation ? "relative size-7 text-gold-400 gold-text" : "relative size-7 text-gold-400 gold-text"} aria-hidden />
                      </span>
                      <p className={foundation ? "mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-gold-400 gold-text" : "mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-gold-600 gold-text-deep"}>
                        {foundation ? "Foundation" : "Wider ministry"}
                      </p>
                      <h3 className={foundation ? "mt-2 text-2xl font-semibold" : "mt-2 text-2xl font-semibold text-brand-900"}>{title}</h3>
                      <p className={foundation ? "mt-3 max-w-md text-lg leading-relaxed text-white/75" : "mt-3 max-w-md text-lg leading-relaxed text-muted"}>{text}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* History */}
      <section aria-labelledby="history-title" className="relative isolate overflow-hidden bg-brand-50 py-20 sm:py-28">
        <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-72 w-[48rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(224_200_131/0.2),transparent_70%)]" />
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <Eyebrow>Since 1983</Eyebrow>
            <h2 id="history-title" className="mt-4 text-4xl font-semibold text-brand-900 sm:text-5xl">Our history</h2>
            <Divider className="mt-5 justify-center" />
            <p className="mt-5 text-lg text-ink/80">From a converted piano factory in Balsall Heath to a national network of centres.</p>
          </Reveal>
          <div className="mt-14 sm:mt-16">
            <Timeline items={milestones} />
          </div>
        </Container>
      </section>

      {/* Birmingham */}
      <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-gradient-to-b from-brand-950 via-[#04301d] to-brand-950 py-20 text-white sm:py-28">
        <div aria-hidden className="absolute left-0 top-1/2 -z-10 size-[44rem] -translate-x-1/3 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.14),transparent_70%)]" />
        <Container className="grid items-center gap-14 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-24">
          <Reveal>
            <div className="mx-auto w-full max-w-[20rem] sm:max-w-sm">
              <ArchFrame className="drop-shadow-[0_30px_50px_rgb(0_0_0/0.5)]">
                <HooCard />
              </ArchFrame>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3.5 py-1.5 text-sm font-semibold text-gold-400 gold-text"><MapPin className="size-4" aria-hidden /> Balsall Heath, Birmingham</p>
            <h2 id="home-title" className="mt-5 text-4xl font-semibold leading-tight sm:text-5xl">Rooted in the heart of Birmingham</h2>
            <Divider className="mt-6 justify-start" />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-white/75">
              <p>
                The Trust is situated at the heart of Birmingham, in a thriving community that is diverse in ethnicity and rich in culture and heritage. The mosque has become not only a primary place of worship for the Muslim community but a focal point for the wider community as a whole.
              </p>
              <p>
                Hazrat Sultan Bahu Trust has firmly established itself as a leader within the British community, offering countless educational courses and community projects.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Impact */}
      <section aria-labelledby="impact-title" className="py-20 sm:py-28">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 id="impact-title" className="text-4xl font-semibold text-brand-900 sm:text-5xl">Our impact</h2>
            <Divider className="mt-5 justify-center" />
            <p className="mt-5 text-lg text-ink/80">The Trust has produced Huffaz and Ulema who now spread the message of peace worldwide.</p>
          </Reveal>
          <ul className="mt-14 grid gap-5 md:grid-cols-2">
            {impact.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="h-full rounded-[1.75rem] border border-line bg-white p-8 shadow-card sm:p-10">
                    <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand-900 text-gold-400 gold-text"><Icon className="size-7" aria-hidden /></span>
                    <h3 className="mt-5 text-2xl font-semibold text-brand-900">{title}</h3>
                    <p className="mt-2 max-w-md text-lg leading-relaxed text-muted">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-12 max-w-3xl text-center">
            <p className="text-lg text-ink/80">The Trust also founded sister organisations that now work successfully in their own fields.</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {sisterOrgs.map((name) => (
                <li key={name} className="rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-800">{name}</li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Leadership */}
      <section aria-labelledby="leader-title" className="relative isolate overflow-hidden bg-brand-950 py-20 text-white sm:py-28">
        <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-30" />
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <h2 id="leader-title" className="text-4xl font-semibold leading-tight sm:text-5xl">Pir Sultan Fiaz ul Hassan</h2>
            <Divider className="mt-5 justify-start" />
            <p className="mt-6 text-lg leading-relaxed text-white/75">
              Spiritual guide, Islamic scholar and leader of the Sarwari Qadri Sufi Order. He shares the message of Hazrat Sultan Bahu (r.a.) with people around the world.
            </p>
            <Button asChild variant="gold" size="lg" className="mt-8">
              <a href={siteConfig.social.youtube} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
            </Button>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-sm font-semibold text-gold-400 gold-text">What he shares</p>
            <ul className="mt-4 divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.04]">
              {leaderWork.map((item) => (
                <li key={item} className="flex items-start gap-4 px-6 py-4 text-lg text-white/85">
                  <Diamond className="mt-2.5 size-1.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* Our plan */}
      <section aria-labelledby="funds-title" className="bg-brand-50 py-14 sm:py-20">
        <Container>
          <Reveal>
            <div className="rounded-[2rem] bg-gradient-to-br from-gold-400/70 via-gold-500/20 to-gold-400/40 p-px shadow-lift">
              <div className="relative isolate overflow-hidden rounded-[calc(2rem-1px)] bg-gradient-to-br from-brand-900 via-brand-950 to-brand-950 px-6 py-10 text-white sm:px-12 sm:py-12">
                <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-30" />
                <div aria-hidden className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.2),transparent_70%)]" />
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-14">
                  <div>
                    <h2 id="funds-title" className="text-3xl font-semibold sm:text-4xl">Our plan</h2>
                    <Divider className="mt-4 justify-start" />
                    <p className="mt-4 text-base leading-relaxed text-white/75 sm:text-lg">
                      The donation website supports educational initiatives, especially Quranic education for madrasa students. Funds are split as follows.
                    </p>
                  </div>
                  <FundsPlan slices={fundSplit} />
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* CTA */}
      <section aria-labelledby="cta-title" className="py-20 sm:py-28">
        <Container>
          <Reveal>
            <div className="rounded-[2rem] bg-gradient-to-br from-gold-400/70 via-gold-500/20 to-brand-600/40 p-px shadow-lift">
              <div className="relative isolate overflow-hidden rounded-[calc(2rem-1px)] bg-gradient-to-br from-white via-white to-gold-100/70 px-6 py-14 text-center sm:px-12 sm:py-16">
                <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-brand-50/80 to-transparent" />
                <div aria-hidden className="absolute -bottom-32 left-1/2 -z-10 h-64 w-[44rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(224_200_131/0.28),transparent_72%)]" />
                <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full border border-gold-500/50 bg-white text-gold-600 gold-text-deep shadow-card"><HeartHandshake aria-hidden className="size-8" /></span>
                <h2 id="cta-title" className="mt-5 text-3xl font-semibold text-brand-900 sm:text-5xl">Be part of the work</h2>
                <Divider className="mt-5 justify-center" />
                <p className="mx-auto mt-5 max-w-xl text-lg text-ink/75">Give, volunteer or get in touch. Every contribution helps.</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button asChild variant="gold" size="lg" className="w-full sm:w-auto sm:min-w-44"><Link href="/donate"><DonateBox /> Donate Now</Link></Button>
                  <Button asChild variant="outline" size="lg" className="w-full sm:w-auto sm:min-w-44"><Link href="/contact">Contact Us</Link></Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
