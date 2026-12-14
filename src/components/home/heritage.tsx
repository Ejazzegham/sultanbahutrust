import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, MapPinned, Users } from "lucide-react";
import { ArchDefs, ArchFrame } from "@/components/about/arch-frame";
import { Divider } from "@/components/about/ornaments";
import { Reveal } from "@/components/common/motion";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

// Wording follows the About page, so the two pages tell the same story.
const points = [
  { Icon: BookOpen, title: "Education and spirituality", text: "Courses and programmes that help people understand and live their faith with knowledge." },
  { Icon: Users, title: "Confident communities", text: "Projects that give communities a constructive voice in modern Britain." },
  { Icon: MapPinned, title: "A national network", text: "More than 20 centres and numerous partnerships across the UK." },
];

const portrait = "/images/founder.jpg";

export function Heritage() {
  return (
    <section id="heritage" aria-labelledby="heritage-title" className="scroll-mt-24">
      <ArchDefs />
      <div className="grid items-center gap-12 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] xl:gap-16">
        <Reveal>
          <figure className="mx-auto w-full max-w-[21rem]">
            <ArchFrame className="drop-shadow-[0_28px_40px_rgb(5_74_43/0.28)]">
              <Image src={portrait} alt={`Portrait of ${siteConfig.founder}`} fill sizes="(min-width:1280px) 21rem, 90vw" className="object-cover object-top" />
            </ArchFrame>
            {/* the name sits on its own plate, never across the face */}
            <figcaption className="border-x border-b-2 border-gold-500 bg-brand-950 px-4 py-5 text-center">
              <span className="block text-base font-semibold leading-snug text-white">{siteConfig.founder}</span>
              <span className="mt-1.5 block text-sm text-gold-400 gold-text">Co-founder, 1983</span>
            </figcaption>
          </figure>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 id="heritage-title" className="text-3xl font-semibold leading-tight text-brand-900 sm:text-4xl lg:text-[2.6rem]">
            Rooted in the heart of Birmingham
          </h2>
          <Divider className="mt-5 justify-start" />
          <p className="mt-6 text-lg font-medium leading-relaxed text-brand-800 sm:text-xl">
            At the heart of this venture was preserving and understanding the message of God as conveyed by the beloved Prophet Muhammad.
          </p>
          <p className="mt-5 max-w-xl leading-relaxed text-ink/75">
            Hazrat Sultan Bahu Trust is a registered charity founded in 1983 in Balsall Heath. Its mosque has become not only a place of worship for the Muslim community but a focal point for the wider community as a whole.
          </p>
          <Button asChild className="mt-8" size="lg">
            <Link href="/about">Read our story <ArrowRight /></Link>
          </Button>
        </Reveal>
      </div>

      <Reveal>
        <ul className="mt-14 grid border-y border-gold-500/40 sm:grid-cols-3 sm:divide-x sm:divide-gold-500/30 max-sm:divide-y max-sm:divide-gold-500/30">
          {points.map(({ Icon, title, text }) => (
            <li key={title} className="px-5 py-7 text-center">
              <Icon className="mx-auto size-7 text-gold-600 gold-text-deep" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-3 text-base font-semibold text-brand-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
