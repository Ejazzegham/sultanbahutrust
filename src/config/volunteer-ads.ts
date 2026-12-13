/**
 * Ads on the Volunteer page (under "Common questions") and on the home page (under the animated card).
 * Each ad is shown twice, in Urdu and in English, and the pair
 * changes every 10 seconds. Edit the wording here. `href` can be a page, a page section (/#kalam)
 * or a section of this page (#apply).
 */
export type VolunteerAdTheme = "emerald" | "cream" | "night";

export interface VolunteerAdText {
  /** Short label at the top. */
  eyebrow: string;
  /** Translation or saying under the verse. */
  saying: string;
  heading: string;
  body: string;
  cta: string;
}

export interface VolunteerAd {
  id: string;
  theme: VolunteerAdTheme;
  /** Optional Arabic verse, shown on both versions in the Arabic font. */
  arabic?: string;
  /** Optional large word in the Urdu font (for example the "Hoo" emblem). */
  emblem?: string;
  href: string;
  ur: VolunteerAdText;
  en: VolunteerAdText;
}

export const volunteerAds: VolunteerAd[] = [
  {
    id: "volunteer",
    theme: "emerald",
    arabic: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ",
    href: "#apply",
    ur: {
      eyebrow: "رضاکار بنیں",
      saying: "نیکی اور پرہیزگاری میں ایک دوسرے کی مدد کرو",
      heading: "نیکی کے کام میں ہاتھ بٹائیں",
      body: "ٹرسٹ کے رضاکاروں میں شامل ہوں اور کھانے، تعلیم اور خدمتِ خلق کے کاموں میں حصہ لیں۔",
      cta: "رضاکار بننے کے لیے درخواست دیں",
    },
    en: {
      eyebrow: "Become a volunteer",
      saying: "Help one another in goodness and piety",
      heading: "Lend a hand to good work",
      body: "Join the Trust’s volunteers and take part in food, education and community service.",
      cta: "Apply to volunteer",
    },
  },
  {
    id: "clean-water",
    theme: "cream",
    href: "/causes?category=water",
    ur: {
      eyebrow: "صاف پانی",
      saying: "بہترین صدقہ پانی پلانا ہے",
      heading: "پانی پلائیں، صدقۂ جاریہ کمائیں",
      body: "رضاکار بنیں یا عطیہ دیں تاکہ ضرورت مند خاندانوں کو پینے کا صاف پانی میسر ہو۔",
      cta: "صاف پانی کی مدد کریں",
    },
    en: {
      eyebrow: "Clean water",
      saying: "The best charity is giving water to drink",
      heading: "Give water, earn lasting reward",
      body: "Volunteer or donate so that families in need can have clean drinking water.",
      cta: "Support clean water",
    },
  },
  {
    id: "kalam",
    theme: "night",
    emblem: "ھُو",
    href: "/#kalam",
    ur: {
      eyebrow: "کلامِ باہو",
      saying: "محبوب کا ذکر، دل سے دل تک",
      heading: "دلوں کو جگانے والا کلام",
      body: "حضرت سلطان باہو ؒ کا کلام پڑھیں اور محبت و خدمت کا پیغام عام کرنے میں ٹرسٹ کا ساتھ دیں۔",
      cta: "کلامِ باہو پڑھیں",
    },
    en: {
      eyebrow: "Kalam-e-Bahu",
      saying: "Remembrance of the Beloved, from heart to heart",
      heading: "Verses that awaken the heart",
      body: "Read the poetry of Hazrat Sultan Bahu and help the Trust share its message of love and service.",
      cta: "Read Kalam-e-Bahu",
    },
  },
];

/** Home page: the same ads, without the Kalam ad (that ad would just link to the section it sits in). */
export const homeVolunteerAds: VolunteerAd[] = volunteerAds.filter((a) => a.id !== "kalam");
