/**
 * Ads shown one at a time under "Common questions" on the Volunteer page (a new one every 15 seconds).
 * Edit the wording here. Urdu text uses Jameel Noori Nastaleeq and the Arabic verse uses PDMS Saleem QuranFont
 * automatically (see globals.css). `href` can be a page, a page section (/#kalam) or a section of this page (#apply).
 */
export type VolunteerAdTheme = "emerald" | "cream" | "night";

export interface VolunteerAd {
  id: string;
  theme: VolunteerAdTheme;
  /** Short label at the top. */
  eyebrow: string;
  /** Optional Arabic verse, shown in the Arabic font. */
  arabic?: string;
  /** Optional large word in the Urdu font (for example the "Hoo" emblem). */
  emblem?: string;
  /** Translation or saying under the verse. */
  saying: string;
  heading: string;
  body: string;
  cta: string;
  href: string;
}

export const volunteerAds: VolunteerAd[] = [
  {
    id: "volunteer",
    theme: "emerald",
    eyebrow: "رضاکار بنیں",
    arabic: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ",
    saying: "نیکی اور پرہیزگاری میں ایک دوسرے کی مدد کرو",
    heading: "نیکی کے کام میں ہاتھ بٹائیں",
    body: "ٹرسٹ کے رضاکاروں میں شامل ہوں اور کھانے، تعلیم اور خدمتِ خلق کے کاموں میں حصہ لیں۔",
    cta: "رضاکار بننے کے لیے درخواست دیں",
    href: "#apply",
  },
  {
    id: "clean-water",
    theme: "cream",
    eyebrow: "صاف پانی",
    saying: "بہترین صدقہ پانی پلانا ہے",
    heading: "پانی پلائیں، صدقۂ جاریہ کمائیں",
    body: "رضاکار بنیں یا عطیہ دیں تاکہ ضرورت مند خاندانوں کو پینے کا صاف پانی میسر ہو۔",
    cta: "صاف پانی کی مدد کریں",
    href: "/causes?category=water",
  },
  {
    id: "kalam",
    theme: "night",
    eyebrow: "کلامِ باہو",
    emblem: "ھُو",
    saying: "محبوب کا ذکر، دل سے دل تک",
    heading: "دلوں کو جگانے والا کلام",
    body: "حضرت سلطان باہو ؒ کا کلام پڑھیں اور محبت و خدمت کا پیغام عام کرنے میں ٹرسٹ کا ساتھ دیں۔",
    cta: "کلامِ باہو پڑھیں",
    href: "/#kalam",
  },
];
