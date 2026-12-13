import * as React from "react";
import { cn } from "@/lib/utils";

const control =
  "peer w-full rounded-2xl border border-line bg-brand-50/50 px-4 pb-2 pt-6 text-sm text-ink placeholder-transparent transition-[border-color,box-shadow,background-color] duration-200 hover:border-brand-600/40 focus-visible:border-brand-600 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/10";
const floating =
  "pointer-events-none absolute left-4 top-4 text-sm text-muted transition-all duration-200 peer-focus:top-2 peer-focus:text-[0.7rem] peer-focus:font-semibold peer-focus:text-brand-700 peer-not-placeholder-shown:top-2 peer-not-placeholder-shown:text-[0.7rem] peer-not-placeholder-shown:font-semibold";

type Props = { id: string; label: string; multiline?: boolean; wrapperClassName?: string } & Omit<React.ComponentProps<"input">, "id" | "placeholder">;

/** Input or textarea whose label floats up once there is text. `name` defaults to `id`. */
export function FloatInput({ id, label, multiline, wrapperClassName, className, required, ...rest }: Props) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      {multiline ? (
        <textarea id={id} name={id} required={required} rows={4} placeholder=" " className={cn(control, "min-h-28 resize-y pt-7", className)} {...(rest as React.ComponentProps<"textarea">)} />
      ) : (
        <input id={id} name={id} required={required} placeholder=" " className={cn(control, "h-14", className)} {...rest} />
      )}
      <label htmlFor={id} className={floating}>
        {label}
        {required && <span aria-hidden className="ml-0.5 text-red-700">*</span>}
      </label>
    </div>
  );
}
