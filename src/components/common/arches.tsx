import { cn } from "@/lib/utils";

/** Concentric gold archways with a soft rising sun: the shared backdrop of the page banners. */
export function Arches({ className, fit = "slice" }: { className?: string; fit?: "slice" | "meet" }) {
  return (
    <svg aria-hidden viewBox="180 -30 1080 790" preserveAspectRatio={`xMidYMax ${fit}`} fill="none" stroke="#c9a45c" className={cn("pointer-events-none [mask-image:linear-gradient(to_bottom,transparent,#000_40%)]", className)}>
      <circle cx="720" cy="620" r="150" fill="#e9d395" fillOpacity=".1" stroke="none" />
      <path d="M500 760V500A220 220 0 0 1 940 500V760" strokeWidth="1.4" />
      <path d="M440 760V500A280 280 0 0 1 1000 500V760" strokeOpacity=".65" />
      <path d="M370 760V500A350 350 0 0 1 1070 500V760" strokeOpacity=".42" />
      <path d="M290 760V500A430 430 0 0 1 1150 500V760" strokeOpacity=".26" />
      <path d="M200 760V500A520 520 0 0 1 1240 500V760" strokeOpacity=".14" />
    </svg>
  );
}
