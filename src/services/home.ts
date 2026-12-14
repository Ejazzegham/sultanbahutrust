import "server-only";
import { sampleAds, sampleCauses, sampleProjects, sampleStats, sampleTestimonials } from "@/config/sample-data";
import { adminReady, db } from "@/lib/firebase/admin";
import { adIssue } from "@/lib/ads";
import { allowedImage } from "@/lib/media/rules";
import { youtubeId } from "@/lib/youtube";
import { millis, published } from "@/services/firestore";
import { listAppeals } from "@/services/appeals";
import { listCauses, listProjects } from "@/services/content";
import type { SidebarAd, Testimonial } from "@/types/content";

const defaults = {
  hero: { heading: "Where Compassion Meets Lasting Change", description: "Empowering vulnerable communities through education, healthcare, and humanitarian relief." },
  mission: { heading: "Together, We Achieve More", text: "To uplift communities, provide essential support, and build a healthier, kinder, and more hopeful world." },
};

async function appealAds(): Promise<SidebarAd[]> {
  return (await listAppeals()).filter((a) => a.showInSidebar).map((a) => ({
    id: `appeal-${a.id}`, projectSlug: "", href: `/appeals/${a.slug}`, title: a.title, description: a.summary,
    imageUrl: a.imageUrl, status: "in-progress" as const, raised: 0, target: 0,
  }));
}

export async function getHome() {
  if (!adminReady) return { ads: [...(await appealAds()), ...sampleAds], causes: sampleCauses, projects: sampleProjects, stats: sampleStats, testimonials: sampleTestimonials, founder: { photoUrl: undefined, bio: "" }, hero: { ...defaults.hero, imageUrl: undefined }, mission: defaults.mission, video: { id: undefined, title: "Watch our latest bayan" } };

  const [settings, adDocs, testimonialDocs, causes, allProjects] = await Promise.all([
    db().collection("siteSettings").doc("public").get(),
    published("sidebarAds"),
    published("testimonials"),
    listCauses(),
    listProjects(),
  ]);
  const s = settings.data() ?? {};
  const now = Date.now();

  const projectAds: SidebarAd[] = (s.sidebarEnabled === false ? [] : adDocs)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .flatMap((a) => {
      // Funding figures always come from the project, never from the advertisement.
      const p = allProjects.find((x) => x.slug === a.projectSlug);
      if (adIssue({ published: true, startAt: millis(a.startAt), endAt: millis(a.endAt), project: p ? "published" : "missing", sidebarEnabled: true, now })) return [];
      if (!p) return [];
      return [{ id: a.id, projectSlug: p.slug, title: a.title || p.title, description: a.description || p.description, imageUrl: a.imageUrl ?? p.imageUrl, status: p.status, raised: p.raised, target: p.target }];
    });
  const ads = s.sidebarEnabled === false ? [] : [...(await appealAds()), ...projectAds].slice(0, 12); // the sidebar shows 3 at a time and the next 3 jump in every 10 seconds when there are more

  return {
    ads,
    video: { id: youtubeId(s.video?.url), title: String(s.video?.title || "Watch our latest bayan") },
    founder: { photoUrl: allowedImage(s.founder?.photoUrl) ? s.founder.photoUrl : undefined, bio: String(s.founder?.bio ?? "") },
    hero: { imageUrl: allowedImage(s.hero?.imageUrl) ? s.hero.imageUrl : undefined, heading: s.hero?.heading || defaults.hero.heading, description: s.hero?.description || defaults.hero.description },
    mission: { heading: s.mission?.heading || defaults.mission.heading, text: s.mission?.text || defaults.mission.text },
    causes: causes.slice(0, 6).map((c) => ({ slug: c.slug, title: c.title, description: c.summary, category: c.category, imageUrl: c.imageUrl })),
    projects: allProjects.filter((p) => p.status === "in-progress").slice(0, 3),
    stats: sampleStats.map((x) => ({ ...x, value: Number(s.stats?.[x.key]) || 0 })),
    testimonials: testimonialDocs as unknown as Testimonial[],
  };
}
