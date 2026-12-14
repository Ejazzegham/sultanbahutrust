import Image from "next/image";
import { Quote } from "lucide-react";
import { Eyebrow } from "@/components/about/ornaments";
import { Reveal } from "@/components/common/motion";
import type { Testimonial } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  const first = items[0]!;
  return (
    <section aria-labelledby="stories-title" className="rounded-3xl bg-brand-50 px-6 py-14 sm:px-12 sm:py-20">
      <div>
        <Reveal className="mx-auto max-w-3xl text-center">
          <Eyebrow className="mb-4">Stories</Eyebrow>
          <h2 id="stories-title" className="text-3xl font-semibold text-brand-900 sm:text-4xl">Real Stories. Real Impact.</h2>
          <span aria-hidden className="mx-auto mt-4 block h-1 w-14 rounded-full bg-gold-500" />
          <figure className="relative mt-12">
            <Quote className="mx-auto size-10 text-gold-500 gold-text" aria-hidden />
            <blockquote className="mt-5 font-serif text-2xl leading-relaxed text-ink sm:text-3xl"><RichText text={first.quote} /></blockquote>
            <figcaption className="mt-8 flex items-center justify-center gap-3 text-sm">
              {first.imageUrl && <Image src={first.imageUrl} alt={first.name} width={48} height={48} className="size-12 rounded-full object-cover ring-2 ring-gold-500" />}
              <span><span className="font-semibold">{first.name}</span> <span className="text-muted">· {first.role}</span></span>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
