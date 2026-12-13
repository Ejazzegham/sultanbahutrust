import { FileText, FolderKanban, HeartHandshake, Landmark, ShieldCheck, type LucideIcon } from "lucide-react";
import type { ReportCategory } from "@/types/content";

/** One colour identity per report type. Full class names so Tailwind can see them. */
export const reportStyle: Record<ReportCategory, { Icon: LucideIcon; grad: string; soft: string; text: string; ring: string; blurb: string }> = {
  annual: { Icon: FileText, grad: "from-emerald-500 via-emerald-700 to-brand-950", soft: "bg-emerald-50", text: "text-emerald-800", ring: "ring-emerald-200", blurb: "The year in review" },
  financial: { Icon: Landmark, grad: "from-amber-400 via-amber-600 to-orange-800", soft: "bg-amber-50", text: "text-amber-800", ring: "ring-amber-200", blurb: "Income and spending" },
  impact: { Icon: HeartHandshake, grad: "from-sky-400 via-cyan-600 to-sky-900", soft: "bg-sky-50", text: "text-sky-800", ring: "ring-sky-200", blurb: "Lives and communities reached" },
  project: { Icon: FolderKanban, grad: "from-indigo-400 via-indigo-600 to-violet-900", soft: "bg-indigo-50", text: "text-indigo-800", ring: "ring-indigo-200", blurb: "Progress on the ground" },
  transparency: { Icon: ShieldCheck, grad: "from-rose-400 via-rose-600 to-fuchsia-900", soft: "bg-rose-50", text: "text-rose-800", ring: "ring-rose-200", blurb: "Policies and governance" },
};
