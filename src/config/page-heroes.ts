/**
 * Hero banner text for every inner page (the heading, the small line above it and the lines below it).
 * Edit the words here; the pages read from this file. The home page and the About page keep their own hero text.
 */
import { siteConfig } from "@/config/site";

export interface HeroText { eyebrow: string; title: string; description: string }

export const pageHeroes = {
  projects: {
    eyebrow: "Our work",
    title: "Our Projects and Institutions",
    description:
      "Schools, colleges, technical institutes, masjids and community centres run by the Trust. Open a project to see all of its branches, where they are and what the buildings look like.",
  },
  causes: {
    eyebrow: "What we do",
    title: "Causes You Can Support",
    description:
      "Education, healthcare, food, clean water and emergency relief. Choose a cause close to your heart; every contribution is directed to the work it describes.",
  },
  donate: {
    eyebrow: "Give",
    title: "Make a Donation",
    description:
      "Support the work of Hazrat Sultan Bahu Trust with a gift to a project, a cause or wherever help is needed most. Every donation is recorded, and donor details are never shown publicly.",
  },
  volunteer: {
    eyebrow: "Get involved",
    title: "Volunteer With Us",
    description:
      "Give your time and skills to schools, community centres and relief work. Tell us how you would like to help and where you are based, and the Trust will review your application.",
  },
  news: {
    eyebrow: "Latest",
    title: "News, Stories and Announcements",
    description:
      "Updates from our projects, stories from the communities we serve and announcements from the Trust. Search by keyword or browse by category.",
  },
  library: {
    eyebrow: "Read and learn",
    title: "Library",
    description: "Quran Pak, tarjuma, tafseer and books, together with our mobile apps, desktop software and useful links.",
  },
  contact: {
    eyebrow: "We would love to hear from you",
    title: "Get in Touch",
    description:
      "Have a question about a project, a donation or volunteering? Send us a message using the form below and we will get back to you.",
  },
  reports: {
    eyebrow: "Transparency",
    title: "Reports and Transparency",
    description: `Annual reports, financial statements and policies that show how the Trust works and how funds are used. The Trust is a registered charity, number ${siteConfig.charityNumber}.`,
  },
  privacy: {
    eyebrow: "Your data",
    title: "Privacy Policy",
    description:
      "How we collect, use and protect your personal information when you donate, volunteer, register or contact us, and the choices and rights you have.",
  },
  terms: {
    eyebrow: "Using this website",
    title: "Terms & Conditions",
    description:
      "The terms for using this website and donating through it, including how accounts, donations and refund requests are handled.",
  },
} satisfies Record<string, HeroText>;

/** Makes sure a sentence ends with punctuation before another sentence is added after it. */
const sentence = (s: string) => {
  const t = s.trim();
  return !t || /[.!?]$/.test(t) ? t : `${t}.`;
};

/** Project page: the project's own line, then what the visitor will find below. */
export const projectHeroLines = (description: string, branchCount: number) =>
  branchCount > 0
    ? `${sentence(description)} Find all ${branchCount} ${branchCount === 1 ? "branch" : "branches"}, where ${branchCount === 1 ? "it is" : "they are"} and what the ${branchCount === 1 ? "building looks" : "buildings look"} like.`
    : `${sentence(description)} See its goals, timeline and funding progress below.`;

/** Cause page. */
export const causeHeroLines = (summary: string) => `${sentence(summary)} See the goal, who benefits and how to give below.`;

/** Appeal page. */
export const appealHeroLines = (summary: string) => `${sentence(summary)} Choose how you would like to give below.`;
