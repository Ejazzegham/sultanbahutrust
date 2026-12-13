import { PencilLine } from "lucide-react";

/** Honest stand-in for facts the Trust has not supplied yet. Editable from the admin dashboard in Phase 6. */
export function PlaceholderPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-dashed border-brand-600/30 bg-brand-50 p-5 text-sm text-muted">
      <PencilLine className="mt-0.5 size-5 shrink-0 text-brand-700" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
