import type { ArticleCategory, CauseCategory, ReportCategory } from "@/types/content";

export const causeCategories: { key: CauseCategory; label: string }[] = [
  { key: "education", label: "Education & Empowerment" },
  { key: "healthcare", label: "Healthcare Support" },
  { key: "food", label: "Food & Nutrition" },
  { key: "water", label: "Clean Water" },
  { key: "emergency", label: "Emergency Relief" },
  { key: "community", label: "Community Development" },
];

export const articleCategories: { key: ArticleCategory; label: string }[] = [
  { key: "news", label: "News" },
  { key: "announcement", label: "Announcements" },
  { key: "story", label: "Stories" },
  { key: "article", label: "Articles" },
];

export const reportCategories: { key: ReportCategory; label: string }[] = [
  { key: "annual", label: "Annual Reports" },
  { key: "financial", label: "Financial Reports" },
  { key: "impact", label: "Impact Reports" },
  { key: "project", label: "Project Reports" },
  { key: "transparency", label: "Transparency" },
];

export const projectStatuses = [
  { key: "in-progress", label: "In Progress" },
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "on-hold", label: "On Hold" },
] as const;

export const labelFor = (list: { key: string; label: string }[], key: string) =>
  list.find((i) => i.key === key)?.label ?? key;
