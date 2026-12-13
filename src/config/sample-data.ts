/**
 * SAMPLE DATA — Phase 1 only.
 * Replaced by Firestore queries in Phase 4. None of these figures are real;
 * the organisation must supply verified numbers via the admin dashboard.
 */
import type { CauseCard, ProjectCard, SidebarAd, Stat, Testimonial } from "@/types/content";

export const sampleStats: Stat[] = [
  { key: "people", label: "People Helped", value: 0 },
  { key: "beneficiaries", label: "Annual Beneficiaries", value: 0 },
  { key: "projects", label: "Projects Completed", value: 0 },
  { key: "communities", label: "Communities Reached", value: 0 },
];

export const sampleCauses: CauseCard[] = [
  { slug: "education-for-all", title: "Education for All", description: "Bright future for every child.", category: "education" },
  { slug: "clean-water", title: "Clean Water", description: "Pure water, healthy life.", category: "water" },
  { slug: "healthcare-support", title: "Healthcare Support", description: "Better health for all.", category: "healthcare" },
  { slug: "food-and-nutrition", title: "Food & Nutrition", description: "Nourishment for a brighter tomorrow.", category: "food" },
];

export const sampleProjects: ProjectCard[] = [
  { slug: "united-school-system", title: "United School System", location: "Faisalabad, Jhang, Chiniot, Toba Tek Singh", description: "A network of schools bringing quality, affordable education close to every family.", status: "in-progress", raised: 0, target: 100000 },
  { slug: "united-college", title: "United College", location: "Faisalabad, Jhang, Chiniot", description: "Intermediate and degree-level education that prepares young people for university and work.", status: "in-progress", raised: 0, target: 100000 },
  { slug: "technical-institutes", title: "Technical Institutes", location: "Faisalabad, Jhang, Toba Tek Singh", description: "Practical skills training that prepares young people and adults for work.", status: "in-progress", raised: 0, target: 100000 },
];

export const sampleAds: SidebarAd[] = sampleProjects.map((p, i) => ({
  id: `ad-${i + 1}`,
  projectSlug: p.slug,
  title: p.title,
  description: p.description,
  status: p.status,
  raised: p.raised,
  target: p.target,
}));

export const sampleTestimonials: Testimonial[] = [
  {
    id: "t1",
    quote: "Sample testimonial text. Real beneficiary and donor stories are added from the admin dashboard.",
    name: "Sample Name",
    role: "Beneficiary",
  },
];
