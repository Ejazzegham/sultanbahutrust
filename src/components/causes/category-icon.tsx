import { Building2, Droplets, GraduationCap, HandHeart, LifeBuoy, Stethoscope, Wheat, type LucideIcon } from "lucide-react";
import type { CauseCategory } from "@/types/content";

const icons: Record<CauseCategory, LucideIcon> = {
  education: GraduationCap,
  healthcare: Stethoscope,
  food: Wheat,
  water: Droplets,
  emergency: LifeBuoy,
  community: Building2,
};

export function CategoryIcon({ category, className }: { category: CauseCategory; className?: string }) {
  const Icon = icons[category] ?? HandHeart;
  return <Icon className={className} aria-hidden />;
}
