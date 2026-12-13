/**
 * The appeals shown on the Causes page.
 * `price` is in the site currency (NEXT_PUBLIC_CURRENCY). Leave it out and the donor chooses the amount.
 * Each slug is also the image name in /public/images/appeals.
 */
export interface AppealProgram {
  slug: string;
  title: string;
  text: string;
  price?: number;
}

export const appealPrograms: AppealProgram[] = [
  { slug: "food-pack", title: "Food Pack", text: "Essential groceries for a family in need." },
  { slug: "cooked-meal-1", title: "Cooked Meal (Per Person)", text: "A freshly cooked meal for one person." },
  { slug: "cooked-meal-10", title: "Cooked Meal (10 People)", text: "Freshly cooked meals shared between ten people." },
  { slug: "water-pump", title: "Water Pumps", text: "Clean drinking water for a community." },
  { slug: "sadqa-goat", title: "Sadqa Goat", text: "Give a goat as Sadqa for those in need." },
  { slug: "sadqa-cow", title: "Sadqa Cow", text: "Give a cow as Sadqa for those in need." },
  { slug: "sewing-machine", title: "Sewing Machine", text: "Help someone earn a living from tailoring." },
  { slug: "fruit-cart", title: "Fruit Cart", text: "Set up a small trade and a steady income." },
  { slug: "kirana-store", title: "Small Kirana Stores", text: "Help a family run a small grocery shop." },
  { slug: "orphan-sponsorship", title: "Orphan Sponsorship (Yearly)", text: "Support an orphaned child for a year." },
  { slug: "hifz-sponsorship", title: "Hifz Sponsorship (Yearly)", text: "Support a student memorising the Qur’an for a year." },
  { slug: "scholarship", title: "Scholarship (Yearly)", text: "Fund a student’s education for a year." },
];

export const findProgram = (slug: string | undefined) => appealPrograms.find((p) => p.slug === slug);
