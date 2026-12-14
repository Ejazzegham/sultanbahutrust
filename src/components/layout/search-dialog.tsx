"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SCOPES = [
  { label: "Causes", path: "/causes" },
  { label: "Projects", path: "/projects" },
  { label: "News", path: "/news" },
] as const;

export function SearchDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<(typeof SCOPES)[number]["path"]>("/causes");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    router.push(`${scope}?q=${encodeURIComponent(term)}`);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Search" className="size-11 border border-gold-500/70 text-gold-300 gold-text hover:bg-white/10">
          <Search className="size-[1.1rem]" />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" className="px-4 pb-8 pt-6 sm:px-6">
        <div className="mx-auto max-w-2xl">
          <SheetTitle className="font-serif text-xl font-semibold">Search Sultan Bahu Trust</SheetTitle>
          <SheetDescription className="mt-1 text-sm text-muted">Choose where to search, then press Enter.</SheetDescription>
          <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row" role="search">
            <Input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              aria-label="Search term"
              className="sm:flex-1"
            />
            <Button type="submit" className="sm:w-auto">
              Search
            </Button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Search in">
            {SCOPES.map((s) => (
              <button
                key={s.path}
                type="button"
                role="radio"
                aria-checked={scope === s.path}
                onClick={() => setScope(s.path)}
                className={
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors " +
                  (scope === s.path ? "border-brand-800 bg-brand-800 text-white" : "border-line text-ink hover:bg-brand-50")
                }
              >
                {s.label}
              </button>
            ))}
          </div>
          <SheetClose className="sr-only">Close search</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
