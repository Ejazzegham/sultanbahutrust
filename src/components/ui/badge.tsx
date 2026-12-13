import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", {
  variants: {
    tone: {
      progress: "bg-brand-600 text-white",
      completed: "bg-brand-800 text-white",
      upcoming: "bg-gold-100 text-[#6b5516]",
      hold: "bg-slate-200 text-slate-700",
      soft: "bg-brand-100 text-brand-800",
    },
  },
  defaultVariants: { tone: "soft" },
});

export function Badge({ className, tone, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
