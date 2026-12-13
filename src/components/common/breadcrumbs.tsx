import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-white/80">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-white">Home</Link>
        </li>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1">
            <ChevronRight className="size-3.5 opacity-70" aria-hidden />
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:text-white">{it.label}</Link>
            ) : (
              <span aria-current="page" className="font-semibold text-white">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
