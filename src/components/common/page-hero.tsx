import { textDirection } from "@/lib/script";
import { Container } from "@/components/common/container";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { HeroArt } from "@/components/common/hero-art";
import { Rosette } from "@/components/common/rosette";
import { HeroNur } from "@/components/about/sky-scene";
import { cn } from "@/lib/utils";
import { RichText } from "@/components/common/rich-text";

interface Props {
  title: string;
  eyebrow?: string;
  description?: string;
  crumbs: { label: string; href?: string }[];
  children?: React.ReactNode;
  /** Optional illustration (transparent WebP) shown on the right and animated in. Files live in /public/images/hero. */
  art?: string;
  /** Backdrop ornament. "rosette" (default) is the slowly drawing star; "nur" is a soft moonlit halo with twinkling stars. */
  ornament?: "rosette" | "nur";
  /** Urdu banners only: two lines of the description on larger screens, none on phones (the full text follows on the page). */
  teaser?: boolean;
}

/** Small golden specks that drift in the backdrop (position in %, size in px). */
const dust = [
  { l: "46%", t: "18%", s: 5, d: "0s", alt: false },
  { l: "58%", t: "78%", s: 7, d: "-2s", alt: true },
  { l: "72%", t: "12%", s: 4, d: "-4s", alt: false },
  { l: "83%", t: "84%", s: 6, d: "-1s", alt: true },
  { l: "93%", t: "30%", s: 5, d: "-5s", alt: false },
  { l: "38%", t: "64%", s: 4, d: "-3s", alt: true },
];

/** The shared backdrop used by every inner-page banner: emerald gradient, gold glow, star lattice, slow rosette, drifting specks. */
function HeroBackdrop({ ornament }: { ornament: "rosette" | "nur" }) {
  return (
    <>
      <div aria-hidden className="hero-bg absolute inset-0 -z-10" />
      <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-70" />
      {ornament === "nur" ? (
        <HeroNur />
      ) : (
        <div aria-hidden className="absolute -right-28 top-1/2 -z-10 size-[40rem] -translate-y-1/2 text-gold-500/20">
          <Rosette className="size-full" />
        </div>
      )}
      <div aria-hidden className="hero-sheen absolute inset-0 -z-10" />
      {dust.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("absolute -z-10 rounded-full bg-gold-400/60 blur-[1px]", p.alt ? "animate-float-delay" : "animate-float")}
          style={{ left: p.l, top: p.t, width: p.s, height: p.s, animationDelay: p.d }}
        />
      ))}
    </>
  );
}

/**
 * Banner for inner pages. Every page shares the same backdrop (HeroBackdrop) and the same minimum height
 * (25rem on phones, 22.5rem to 32rem on larger screens; a banner with extra content such as a search box
 * grows instead of clipping). The home page hero is a separate component and is not affected.
 *
 * `art` is the page's illustration: it slides in and then floats (see HeroArt). Without it the banner
 * shows the backdrop only.
 */
export function PageHero({ title, eyebrow, description, crumbs, children, art, ornament = "rosette", teaser = false }: Props) {
  // Urdu headings are long and Nastaleeq is tall, so they get a wider column and closer lines (same font sizes).
  const urdu = textDirection(title).dir === "rtl";
  const rise = (ms: number) => ({ "--d": ms }) as React.CSSProperties;
  return (
    <section className={cn("relative isolate flex min-h-[25rem] flex-col overflow-hidden bg-brand-950 text-white sm:min-h-[clamp(22.5rem,29vw,32rem)]", urdu && "hero-urdu")}>
      <HeroBackdrop ornament={ornament} />
      {art && (
        <>
          <HeroArt src={art} className={urdu ? "lg:w-[40%]" : undefined} />
          {/* keeps the text readable where it sits over the faint artwork on smaller screens */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-brand-950/85 via-brand-950/45 to-transparent lg:hidden" />
        </>
      )}
      <Container className={cn("relative flex flex-1 flex-col justify-center", urdu ? "py-6" : "py-9 sm:py-10")}>
        <div className={cn(art && (urdu ? "lg:max-w-[62%]" : "lg:max-w-[46%]"))}>
          <div className="hero-rise" style={rise(0)}>
            <Breadcrumbs items={crumbs} />
          </div>
          {eyebrow && (
            <p className="hero-rise mt-5 inline-flex items-center gap-3 text-sm font-semibold tracking-wide text-gold-400" style={rise(90)}>
              <span aria-hidden className="h-px w-10 bg-gold-500" />
              {eyebrow}
            </p>
          )}
          <h1 {...textDirection(title)} className={cn("read-hero-title hero-rise pb-1.5 text-3xl font-semibold leading-[1.1] sm:text-4xl xl:text-5xl", urdu ? "mt-2 line-clamp-5 sm:line-clamp-3" : "mt-3 line-clamp-3 max-w-3xl")} style={rise(170)}>
            <RichText text={title} />
          </h1>
          {description && (
            <p {...textDirection(description)} className={cn("read-hero-desc hero-rise whitespace-pre-line text-base leading-relaxed text-white/75 sm:text-lg", urdu ? "mt-1" : "mt-4 max-w-2xl", urdu && teaser && "line-clamp-2 max-sm:hidden")} style={rise(250)}>
              <RichText text={description} />
            </p>
          )}
          {children && (
            <div className={cn("hero-rise", urdu ? "mt-3" : "mt-6")} style={rise(330)}>
              {children}
            </div>
          )}
        </div>
      </Container>
      <div aria-hidden className="h-1 bg-gradient-to-r from-transparent via-gold-500 to-transparent opacity-70" />
    </section>
  );
}
