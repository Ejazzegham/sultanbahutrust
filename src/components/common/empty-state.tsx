import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

export function EmptyState({ title, description, icon: Icon = Inbox, action }: { title: string; description?: string; icon?: LucideIcon; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-brand-600/30 bg-brand-50 px-6 py-14 text-center">
      <Icon className="mx-auto size-9 text-brand-700" aria-hidden />
      <h2 className="mt-4 text-xl font-semibold text-brand-900">{title}</h2>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
