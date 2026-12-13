/**
 * Central site configuration.
 * Static brand + navigation lives here. Anything an administrator should edit
 * (contact details, social links, footer text) moves to Firestore `siteSettings` in Phase 6;
 * until then optional values come from environment variables and are hidden when empty.
 */

export const siteConfig = {
  name: "Sultan Bahu Trust",
  charityNumber: "292697",
  shortName: "Bahu Trust",
  tagline: "Together for a Better Tomorrow",
  description:
    "Sultan Bahu Trust empowers vulnerable communities through education, healthcare, clean water, food and humanitarian relief.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  founder: "Hazrat Sakhi Sultan Fiaz ul Hassan Sarwari Qadri",
  techPartner: { name: "Bahu Technology", url: "https://bahutechnology.vercel.app" },
  showSampleNotice: process.env.NEXT_PUBLIC_SHOW_SAMPLE_NOTICE !== "false",
  /** Flip to "true" once Firestore (Phase 3/4) is storing contact + volunteer submissions. Until then forms show an honest notice. */
  formsConnected: process.env.NEXT_PUBLIC_FORMS_CONNECTED === "true",
  /** Admin-configured Google Maps embed URL (moves to Settings in Phase 6). Only google.com/maps/embed URLs are accepted. */
  mapEmbedUrl: (process.env.NEXT_PUBLIC_MAP_EMBED_URL || "").startsWith("https://www.google.com/maps/embed")
    ? (process.env.NEXT_PUBLIC_MAP_EMBED_URL as string)
    : "",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || "",
  },
  social: {
    facebook: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || "https://www.facebook.com/sultanfiazulhassan?mibextid=LQQJ4d",
    x: process.env.NEXT_PUBLIC_SOCIAL_X || "https://x.com/haqbahu?t=tLwATs-7Bk9pAF4__IJgTw&s=09",
    youtube: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || "https://www.youtube.com/@SultanFiazulHassan-Qadri",
    linkedin: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN || "",
    instagram: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || "https://instagram.com/sultanfiazulhassan?igsh=MWtndGNwNjVpYWRoNw%3D%3D",
  },
} as const;

export type NavChild = { label: string; href: string; description?: string };
export type NavItem = { label: string; href: string; children?: NavChild[] };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Causes",
    href: "/causes",
    children: [
      { label: "All Causes", href: "/causes" },
      { label: "Education & Empowerment", href: "/causes?category=education" },
      { label: "Healthcare Support", href: "/causes?category=healthcare" },
      { label: "Food & Nutrition", href: "/causes?category=food" },
      { label: "Clean Water", href: "/causes?category=water" },
      { label: "Emergency Relief", href: "/causes?category=emergency" },
    ],
  },
  {
    label: "Projects",
    href: "/projects",
    children: [
      { label: "All Projects", href: "/projects" },
      { label: "Ongoing", href: "/projects?status=in-progress" },
      { label: "Completed", href: "/projects?status=completed" },
      { label: "Upcoming", href: "/projects?status=upcoming" },
    ],
  },
  { label: "Volunteer", href: "/volunteer" },
  { label: "News", href: "/news" },
  { label: "Contact", href: "/contact" },
];

export const footerNav = {
  quickLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Causes", href: "/causes" },
    { label: "Projects", href: "/projects" },
    { label: "News & Articles", href: "/news" },
  ],
  causes: [
    { label: "Education & Empowerment", href: "/causes?category=education" },
    { label: "Healthcare Support", href: "/causes?category=healthcare" },
    { label: "Clean Water", href: "/causes?category=water" },
    { label: "Food & Nutrition", href: "/causes?category=food" },
  ],
  support: [
    { label: "Donate", href: "/donate" },
    { label: "Volunteer", href: "/volunteer" },
    { label: "Donor Login", href: "/login" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms & Conditions", href: "/terms" },
    { label: "Contact", href: "/contact" },
  ],
};
