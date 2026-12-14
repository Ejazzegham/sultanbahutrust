import { BookOpen, Languages, Library, Link2, Monitor, ScrollText, Smartphone, type LucideIcon } from "lucide-react";
import type { LibrarySection } from "@/config/library";

export const sectionIcons: Record<LibrarySection, LucideIcon> = {
  quran: BookOpen,
  tarjuma: Languages,
  tafseer: ScrollText,
  books: Library,
  "mobile-apps": Smartphone,
  "desktop-software": Monitor,
  "other-links": Link2,
};
