import { Hero } from "@/components/home/hero";
import { StatsStrip } from "@/components/home/stats-strip";
import { Heritage } from "@/components/home/heritage";
import { CausesGrid } from "@/components/home/causes-grid";
import { GetInvolved } from "@/components/home/get-involved";
import { Pillars } from "@/components/home/pillars";
import { KalamEBahu } from "@/components/home/kalam-e-bahu";
import { OngoingProjects } from "@/components/home/ongoing-projects";
import { Testimonials } from "@/components/home/testimonials";
import { Newsletter } from "@/components/home/newsletter";
import { ProjectAdsCarousel, ProjectAdsSidebar } from "@/components/home/project-ads-sidebar";
import { Container } from "@/components/common/container";
import { getHome } from "@/services/home";
import { listLibraryAds } from "@/services/library-ads";
import { LibraryPromoSlider } from "@/components/home/library-promo-slider";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const [{ ads, causes, projects, stats, testimonials, hero, video }, libraryAds] = await Promise.all([getHome(), listLibraryAds()]);
  const hasSidebar = ads.length > 0;

  return (
    <>
      {/* 1 · Full-bleed animated hero + overlapping stats */}
      <Hero eyebrow="Together for a better tomorrow" imageUrl={hero.imageUrl} heading={hero.heading} description={hero.description} />
      <StatsStrip stats={stats} />

      {/* 2 · Mobile/tablet: the live ad directly under the hero */}
      <ProjectAdsCarousel ads={ads} />

      {/* 3 · Desktop: all page content on the left, one full-height ad rail on the right.
              The rail starts under the stats and ends exactly where the content ends, just above the newsletter. */}
      <div className="relative bg-gradient-to-b from-white via-brand-50/70 to-white">
        <div aria-hidden className="bg-lattice mask-fade-radial pointer-events-none absolute inset-x-0 top-0 h-[40rem] opacity-[0.35]" />
        <Container className="relative py-16 sm:py-24">
          <div className={cn("grid gap-8", hasSidebar && "lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_26rem]")}>
            <div className="min-w-0 space-y-24 sm:space-y-28">
              <Heritage />
              {causes.length > 0 ? <CausesGrid causes={causes} /> : <Pillars />}
              {projects.length > 0 && <OngoingProjects projects={projects} />}
              {testimonials.length > 0 && <Testimonials items={testimonials} />}
              <GetInvolved />
            </div>
            <ProjectAdsSidebar ads={ads} />
          </div>
        </Container>
      </div>

      {/* 4 · Library promo slider (ads added in Admin > Library ads) */}
      <LibraryPromoSlider ads={libraryAds} />

      {/* 5 · Kalam-e-Bahu, full width */}
      <KalamEBahu video={video} />

      {/* 6 · Newsletter, then the footer */}
      <Newsletter />
    </>
  );
}
