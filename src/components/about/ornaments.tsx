import { cn } from "@/lib/utils";

/** Small gold diamond used as a bullet and as the centre of dividers. */
export function Diamond({ className }: { className?: string }) {
  return <span aria-hidden className={cn("inline-block size-2 rotate-45 bg-gold-500", className)} />;
}

/** Small gold label that sits above a section heading. */
export function Eyebrow({ children, className, light }: { children: React.ReactNode; className?: string; light?: boolean }) {
  return (
    <p className={cn("inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] sm:text-[0.8rem]", light ? "text-gold-400 gold-text" : "text-gold-600 gold-text-deep", className)}>
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
    </p>
  );
}

/** Thin gold rule with a diamond in the middle; replaces the plain gold bar under headings. */
export function Divider({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex items-center gap-2", className)}>
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-500" />
      <Diamond className="size-1.5" />
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-500" />
    </span>
  );
}
