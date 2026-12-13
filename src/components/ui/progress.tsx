import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number; // 0–100
  label?: string;
  className?: string;
  barClassName?: string;
}

export function Progress({ value, label = "Funding progress", className, barClassName }: ProgressProps) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-brand-100", className)}
    >
      <div className={cn("h-full rounded-full bg-gradient-to-r from-brand-700 via-brand-600 to-gold-500", barClassName)} style={{ width: `${v}%` }} />
    </div>
  );
}
