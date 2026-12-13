/**
 * SAMPLE CONTENT — Phase 2 only.
 * Replaced by Firestore queries in Phase 4 (see src/services/content.ts, the only importer).
 * Nothing here is verified: no real beneficiaries, locations, dates or money figures.
 * Images are intentionally absent; MediaImage shows a neutral placeholder until Phase 7 uploads.
 */
import type { Article, Branch, Cause, Faq, Project } from "@/types/content";

const sampleNote = "This is sample text. The Trust will replace it with verified information from the admin dashboard.";

export const sampleCauseList: Cause[] = [
  {
    slug: "education-for-all",
    title: "Education for All",
    summary: "Bright future for every child.",
    category: "education",
    featured: true,
    status: "active",
    goal: 50000,
    raised: 0,
    description: [
      "Education is one of the most lasting ways to lift a family out of poverty. This cause is about helping children and young people access learning with dignity.",
      sampleNote,
    ],
    objectives: ["Help children stay enrolled in school", "Provide learning materials", "Support teachers and school facilities"],
    beneficiaries: "Children and young people from families who cannot afford schooling.",
    gallery: [],
  },
  {
    slug: "clean-water",
    title: "Clean Water",
    summary: "Pure water, healthy life.",
    category: "water",
    featured: true,
    status: "active",
    goal: 40000,
    raised: 0,
    description: [
      "Safe drinking water protects health, saves time and keeps children in school. This cause focuses on dependable access to clean water for communities that lack it.",
      sampleNote,
    ],
    objectives: ["Provide safe drinking water points", "Maintain existing water sources", "Share basic hygiene guidance"],
    beneficiaries: "Households in communities without reliable clean water.",
    gallery: [],
  },
  {
    slug: "healthcare-support",
    title: "Healthcare Support",
    summary: "Better health for all.",
    category: "healthcare",
    featured: true,
    status: "active",
    goal: 45000,
    raised: 0,
    description: [
      "Preventable illness is far more costly for families who cannot reach a clinic. This cause supports basic medical care, check-ups and health awareness.",
      sampleNote,
    ],
    objectives: ["Organise medical camps", "Help with essential medicines", "Promote preventive health"],
    beneficiaries: "Patients and families unable to afford basic healthcare.",
    gallery: [],
  },
  {
    slug: "food-and-nutrition",
    title: "Food & Nutrition",
    summary: "Nourishment for a brighter tomorrow.",
    category: "food",
    featured: false,
    status: "active",
    goal: 30000,
    raised: 0,
    description: ["Nutritious food is the foundation of health and learning. This cause supports families facing hunger with regular, dignified food assistance.", sampleNote],
    objectives: ["Distribute food packs", "Support child nutrition", "Respond to seasonal hardship"],
    beneficiaries: "Low-income families and children at risk of hunger.",
    gallery: [],
  },
  {
    slug: "emergency-relief",
    title: "Emergency Relief",
    summary: "Fast help when disaster strikes.",
    category: "emergency",
    featured: false,
    status: "active",
    goal: 60000,
    raised: 0,
    description: ["When floods, fires or other emergencies hit, speed matters. This cause funds immediate relief such as shelter, food, water and medical aid.", sampleNote],
    objectives: ["Provide emergency supplies", "Support temporary shelter", "Coordinate with local responders"],
    beneficiaries: "Families affected by sudden disasters and emergencies.",
    gallery: [],
  },
  {
    slug: "community-development",
    title: "Community Development",
    summary: "Building stronger, self-reliant communities.",
    category: "community",
    featured: false,
    status: "completed",
    goal: 25000,
    raised: 25000,
    description: ["Lasting change comes when communities have the skills and facilities to grow. This cause supports shared infrastructure and local skills training.", sampleNote],
    objectives: ["Build shared community facilities", "Offer skills training", "Strengthen local participation"],
    beneficiaries: "Local communities and their families.",
    gallery: [],
  },
];

const sampleProjectNote = "Sample text. Replace it with the real description from the admin dashboard.";

/** Compact builder for sample branches. All names, addresses, phone numbers and coordinates below are placeholders. */
const br = (name: string, address: string, city: string, lat: number, lng: number, phone: string, hours: string, details: string): Branch =>
  ({ name, address, city, lat, lng, phone, hours, details });
const schoolHours = "Mon to Sat, 7:30 am to 2:30 pm";
const prayerHours = "Open daily, five prayers";

const proj = (p: Partial<Project> & Pick<Project, "slug" | "title" | "location" | "description" | "category" | "branches">): Project => ({
  status: "in-progress", raised: 0, target: 100000, featured: false,
  longDescription: [p.description, sampleNote], objectives: [], beneficiaries: "", milestones: [], updates: [], gallery: [], ...p,
});

export const sampleProjectList: Project[] = [
  proj({
    slug: "united-school-system", title: "United School System", category: "education", featured: true,
    location: "Faisalabad, Jhang, Chiniot, Toba Tek Singh",
    description: "A network of schools bringing quality, affordable education close to every family.",
    objectives: ["Keep fees affordable for families", "Train and support teachers", "Give every child a safe, well-equipped classroom"],
    beneficiaries: "Children and families in the cities and towns where each campus stands.",
    branches: [
      br("Main Campus", "Jhang Road", "Faisalabad", 31.4504, 73.135, "+92 41 0000001", schoolHours, "Montessori to Matric"),
      br("Satiana Road Branch", "Satiana Road", "Faisalabad", 31.4122, 73.0925, "+92 41 0000002", schoolHours, "Montessori to Matric"),
      br("Samanabad Branch", "Samanabad", "Faisalabad", 31.4377, 73.1076, "+92 41 0000003", schoolHours, "Montessori to Middle"),
      br("Jhang City Branch", "Model Town", "Jhang", 31.2681, 72.3181, "+92 47 0000004", schoolHours, "Montessori to Matric"),
      br("Chiniot Branch", "Rabwah Road", "Chiniot", 31.7292, 72.9822, "+92 47 0000005", schoolHours, "Montessori to Middle"),
      br("Toba Tek Singh Branch", "Gojra Road", "Toba Tek Singh", 30.9709, 72.4826, "+92 46 0000006", schoolHours, "Montessori to Matric"),
    ],
  }),
  proj({
    slug: "united-college", title: "United College", category: "education", featured: true,
    location: "Faisalabad, Jhang, Chiniot",
    description: "Intermediate and degree-level education that prepares young people for university and work.",
    objectives: ["Offer quality intermediate education", "Guide students toward university and careers"],
    beneficiaries: "Students finishing school who want to continue their studies.",
    branches: [
      br("Main College Campus", "Canal Road", "Faisalabad", 31.4281, 73.0905, "+92 41 0000011", "Mon to Sat, 8:00 am to 2:00 pm", "FA, FSc, ICS and ICom"),
      br("Girls Campus", "Peoples Colony", "Faisalabad", 31.4172, 73.0716, "+92 41 0000012", "Mon to Sat, 8:00 am to 2:00 pm", "Girls, FA, FSc and ICS"),
      br("Jhang Campus", "Satellite Town", "Jhang", 31.2755, 72.3248, "+92 47 0000013", "Mon to Sat, 8:00 am to 2:00 pm", "FA and FSc"),
      br("Chiniot Campus", "Lahore Road", "Chiniot", 31.7231, 72.9903, "+92 47 0000014", "Mon to Sat, 8:00 am to 2:00 pm", "FA and FSc"),
    ],
  }),
  proj({
    slug: "al-hira-education", title: "Al Hira Education", category: "education",
    location: "Faisalabad, Sargodha",
    description: "Faith-centred education that joins Quranic learning with modern subjects.",
    objectives: ["Teach the Quran with understanding", "Combine religious and modern education"],
    beneficiaries: "Children and young people seeking an Islamic education alongside regular schooling.",
    branches: [
      br("Al Hira Main Campus", "Millat Road", "Faisalabad", 31.4087, 73.1123, "+92 41 0000021", "Mon to Sat, 8:00 am to 1:00 pm", "Hifz and Nazra, with school subjects"),
      br("Al Hira Girls Wing", "Gulistan Colony", "Faisalabad", 31.4351, 73.1189, "+92 41 0000022", "Mon to Sat, 8:00 am to 1:00 pm", "Girls, Hifz and Nazra"),
      br("Al Hira Sargodha", "University Road", "Sargodha", 32.0836, 72.6711, "+92 48 0000023", "Mon to Sat, 8:00 am to 1:00 pm", "Hifz and Nazra"),
    ],
  }),
  proj({
    slug: "masjid-e-hussain", title: "Masjid e Hussain", category: "community",
    location: "Faisalabad, Jhang",
    description: "Masjids that open their doors for prayer, learning and community gatherings.",
    objectives: ["Keep each masjid open for the five daily prayers", "Host Quran classes and community events"],
    beneficiaries: "Worshippers and families in the neighbourhoods around each masjid.",
    branches: [
      br("Masjid e Hussain, Main", "Gulberg Road", "Faisalabad", 31.4398, 73.1012, "+92 41 0000031", prayerHours, "Jumu'ah and Quran classes"),
      br("Masjid e Hussain, Eden Garden", "Eden Garden", "Faisalabad", 31.3796, 73.0472, "+92 41 0000032", prayerHours, "Daily prayers"),
      br("Masjid e Hussain, Jhang", "Jhang Bazaar", "Jhang", 31.2702, 72.3114, "+92 47 0000033", prayerHours, "Daily prayers"),
    ],
  }),
  proj({
    slug: "markaz-e-hussain", title: "Markaz e Hussain", category: "community",
    location: "Faisalabad, Chiniot",
    description: "Community centres for gatherings, learning, welfare and remembrance.",
    objectives: ["Provide a welcoming space for the community", "Run welfare, learning and remembrance programmes"],
    beneficiaries: "Local families who use the centres for gatherings, classes and support.",
    branches: [
      br("Markaz e Hussain, Faisalabad", "Peoples Colony No. 2", "Faisalabad", 31.4213, 73.0644, "+92 41 0000041", "Open daily, 9:00 am to 9:00 pm", "Gatherings, classes and welfare desk"),
      br("Markaz e Hussain, Chiniot", "Shahi Road", "Chiniot", 31.7203, 72.9778, "+92 47 0000042", "Open daily, 9:00 am to 9:00 pm", "Gatherings and welfare desk"),
    ],
  }),
  proj({
    slug: "technical-institutes", title: "Technical Institutes", category: "education",
    location: "Faisalabad, Jhang, Toba Tek Singh",
    description: "Practical skills training that prepares young people and adults for work.",
    objectives: ["Teach job-ready technical skills", "Help graduates find work or start their own"],
    beneficiaries: "Young people and adults looking for a skill and a livelihood.",
    branches: [
      br("Technical Institute, Faisalabad", "Sargodha Road", "Faisalabad", 31.4672, 73.1021, "+92 41 0000051", "Mon to Sat, 9:00 am to 4:00 pm", "Electrician, computer, tailoring"),
      br("Women's Skills Centre", "Ghulam Muhammad Abad", "Faisalabad", 31.4519, 73.1618, "+92 41 0000052", "Mon to Sat, 9:00 am to 3:00 pm", "Stitching, beautician, computer"),
      br("Technical Institute, Jhang", "Chenab Road", "Jhang", 31.2599, 72.3302, "+92 47 0000053", "Mon to Sat, 9:00 am to 4:00 pm", "Electrician and computer"),
      br("Technical Institute, T.T. Singh", "Jhang Road", "Toba Tek Singh", 30.9778, 72.4871, "+92 46 0000054", "Mon to Sat, 9:00 am to 4:00 pm", "Computer and tailoring"),
    ],
  }),
];

const sampleBody = (extra: string) => [
  { type: "paragraph" as const, text: extra },
  { type: "paragraph" as const, text: sampleNote },
];

export const sampleArticleList: Article[] = [
  { slug: "welcome-to-our-new-website", title: "Welcome to our new website", excerpt: "A sample announcement introducing the new Sultan Bahu Trust website.", category: "announcement", author: "Sultan Bahu Trust", publishedAt: "2026-11-20", featured: true, body: sampleBody("Sample article. This is where the Trust will announce news about its work.") },
  { slug: "how-your-donation-is-used", title: "How your donation is used", excerpt: "A sample article about transparency and how donations are tracked.", category: "article", author: "Sultan Bahu Trust", publishedAt: "2026-11-12", featured: false, body: sampleBody("Sample article about transparency and accountability.") },
  { slug: "a-sample-beneficiary-story", title: "A sample beneficiary story", excerpt: "A placeholder for the real stories the Trust will share with consent.", category: "story", author: "Sultan Bahu Trust", publishedAt: "2026-10-30", featured: false, body: sampleBody("Sample story. Real stories are published only with the consent of those involved.") },
  { slug: "volunteer-orientation-announced", title: "Volunteer orientation announced", excerpt: "A sample announcement for upcoming volunteer orientation.", category: "announcement", author: "Sultan Bahu Trust", publishedAt: "2026-10-18", featured: false, body: sampleBody("Sample announcement for volunteers.") },
  { slug: "clean-water-project-update", title: "Clean water project update", excerpt: "A sample progress update on a water project.", category: "news", author: "Sultan Bahu Trust", publishedAt: "2026-10-02", featured: false, body: sampleBody("Sample news update on project progress.") },
  { slug: "why-education-matters", title: "Why education matters", excerpt: "A sample article on the long-term impact of schooling.", category: "article", author: "Sultan Bahu Trust", publishedAt: "2026-09-21", featured: false, body: sampleBody("Sample article on education.") },
  { slug: "medical-camp-preparations", title: "Medical camp preparations", excerpt: "A sample news item about preparing a medical camp.", category: "news", author: "Sultan Bahu Trust", publishedAt: "2026-09-05", featured: false, body: sampleBody("Sample news item on medical camp planning.") },
];

export const faqs: Faq[] = [
  { question: "How can I donate?", answer: "Online giving is being set up. Until it is live, the Donate page will list the Trust's official alternative donation instructions." },
  { question: "Will I receive a receipt?", answer: "Once online donations are enabled, every successful donation will generate a unique reference and a receipt available in your donor dashboard and by email." },
  { question: "Can I volunteer?", answer: "Please get in touch through the contact form and the team will let you know how you can help." },
  { question: "How do I know my donation reaches a project?", answer: "Project pages will show funding progress calculated from verified donation records only." },
  { question: "How do I contact the Trust?", answer: "Use the contact form on this page. Messages are reviewed by the Trust's team." },
];
