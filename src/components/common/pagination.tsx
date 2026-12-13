import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  basePath: string;
  page: number;
  pageCount: number;
  params?: Record<string, string | undefined>;
}

function href(basePath: string, params: Record<string, string | undefined>, page: number) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({ basePath, page, pageCount, params = {} }: Props) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  const item = "inline-flex size-10 items-center justify-center rounded-full border text-sm font-semibold transition-colors";
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(basePath, params, page - 1)} rel="prev" aria-label="Previous page" className={cn(item, "border-line hover:bg-brand-50")}>
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : null}
      {pages.map((p) => (
        <Link
          key={p}
          href={href(basePath, params, p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(item, p === page ? "border-brand-800 bg-brand-800 text-white" : "border-line hover:bg-brand-50")}
        >
          {p}
        </Link>
      ))}
      {page < pageCount ? (
        <Link href={href(basePath, params, page + 1)} rel="next" aria-label="Next page" className={cn(item, "border-line hover:bg-brand-50")}>
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
