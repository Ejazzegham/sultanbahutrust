import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export interface FilterSelect {
  name: string;
  label: string;
  allLabel: string;
  value?: string;
  options: readonly { key: string; label: string }[];
}

interface Props {
  action: string;
  q?: string;
  placeholder?: string;
  selects?: FilterSelect[];
  /** Extra params preserved across submits (e.g. view=list). */
  hidden?: Record<string, string | undefined>;
}

/** Plain GET form: filtering works without client JavaScript and every result is a shareable URL. */
export function FilterForm({ action, q, placeholder, selects = [], hidden = {} }: Props) {
  const hasSearch = !!placeholder;
  const active = !!q || selects.some((s) => s.value);
  return (
    <form action={action} method="get" role="search" className="rounded-2xl border border-line bg-white p-3 shadow-card sm:p-4">
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <div className={hasSearch ? "grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,1fr)_repeat(var(--n),minmax(0,12rem))_auto]" : "grid grid-cols-2 gap-3 lg:grid-cols-[repeat(var(--n),minmax(0,14rem))_auto]"} style={{ ["--n" as string]: selects.length }}>
        {hasSearch && (
          <div className="relative col-span-2 lg:col-span-1">
            <label htmlFor="f-q" className="sr-only">Search</label>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <Input id="f-q" name="q" defaultValue={q} placeholder={placeholder} maxLength={100} className="pl-11" />
          </div>
        )}
        {selects.map((s) => (
          <div key={s.name} className="col-span-1">
            <label htmlFor={`f-${s.name}`} className="sr-only">{s.label}</label>
            <Select id={`f-${s.name}`} name={s.name} defaultValue={s.value ?? ""}>
              <option value="">{s.allLabel}</option>
              {s.options.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </Select>
          </div>
        ))}
        <div className="col-span-2 flex gap-2 lg:col-span-1">
          <Button type="submit" className="flex-1 lg:flex-none">Apply</Button>
          {active && (
            <Button asChild variant="ghost">
              <Link href={action}>Clear</Link>
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
