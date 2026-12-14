import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-white/80">
      <ol className="flex items-center gap-1">
        <li className="shrink-0">
          <Link href="/" className="hover:text-white">Home</Link>
        </li>
        {items.map((it, i) => (
          <li key={it.label} className={i === items.length - 1 ? "flex min-w-0 items-center gap-1" : "flex shrink-0 items-center gap-1"}>
            <ChevronRight className="size-3.5 shrink-0 opacity-70" aria-hidden />
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:text-white">{it.label}</Link>
            ) : (
              <span aria-current="page" dir="auto" title={it.label} className="truncate font-semibold text-white">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
