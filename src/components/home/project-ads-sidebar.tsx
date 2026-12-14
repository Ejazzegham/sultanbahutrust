import Link from "next/link";
import { HandHeart } from "lucide-react";
import { DonateBox } from "@/components/common/donate-box";
import { Rosette } from "@/components/common/rosette";
import { Button } from "@/components/ui/button";
import { AdCarousel } from "@/components/home/ad-carousel";
import { AdPanel } from "@/components/home/ad-panel";
import { siteConfig } from "@/config/site";
import type { SidebarAd } from "@/types/content";

/** Fills whatever length of the rail the ads leave free, and stays in view while the visitor scrolls. */
function RailSupport() {
  return (
    <div className="h-full">
      <div className="sticky top-28 overflow-hidden rounded-2xl border border-gold-500/40 bg-gradient-to-b from-brand-800 to-brand-950 p-6 text-center">
        <Rosette className="pointer-events-none absolute -right-16 -top-16 size-56 text-gold-500/25" />
        <span className="relative mx-auto inline-flex size-12 items-center justify-center rounded-full bg-gold-500 text-brand-950"><HandHeart className="size-6" aria-hidden /></span>
        <h3 className="relative mt-4 font-serif text-xl font-semibold text-white">Every gift counts</h3>
        <p className="relative mt-2 text-sm leading-relaxed text-white/70">Your support keeps our projects and community centres running.</p>
        <Button asChild variant="gold" className="relative mt-5 w-full"><Link href="/donate"><DonateBox /> Donate Now</Link></Button>
        <p className="relative mt-4 text-[0.7rem] uppercase tracking-[0.16em] text-white/45">Registered charity {siteConfig.charityNumber}</p>
      </div>
    </div>
  );
}

/**
 * Desktop (lg+): a rail that runs the full length of the page content, filled top to bottom by 3 large ads.
 * If more ads exist, the next 3 jump in every 10 seconds. A donate card appears only when there are too few
 * ads to cover the length.
 */
export function ProjectAdsSidebar({ ads }: { ads: SidebarAd[] }) {
  if (ads.length === 0) return null;
  return (
    <aside aria-label="Current projects" className="relative hidden min-h-[44rem] lg:block">
      <div className="absolute inset-0">
        <AdPanel ads={ads} fill visible={3} rest={<RailSupport />} />
      </div>
    </aside>
  );
}

/** Mobile/tablet (<lg): the same live ads directly under the hero, as a swipeable carousel. */
export function ProjectAdsCarousel({ ads }: { ads: SidebarAd[] }) {
  if (ads.length === 0) return null;
  return (
    <section aria-label="Current projects" className="bg-brand-50 py-6 lg:hidden">
      <div className="mx-auto max-w-2xl px-4">
        <AdCarousel ads={ads} />
      </div>
    </section>
  );
}
