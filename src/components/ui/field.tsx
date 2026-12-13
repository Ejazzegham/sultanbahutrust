import { cn } from "@/lib/utils";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + accessible error text. The control must set id={id} and aria-describedby={`${id}-msg`}. */
export function Field({ id, label, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
        {required && <span aria-hidden className="ml-0.5 text-red-700">*</span>}
      </label>
      {children}
      <p id={`${id}-msg`} className={cn("min-h-4 text-xs", error ? "text-red-700" : "text-muted")} role={error ? "alert" : undefined}>
        {error ?? hint ?? ""}
      </p>
    </div>
  );
}
