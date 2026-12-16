"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity, Archive, BookMarked, BookOpen, ChevronRight, FileText, Gift, FolderKanban, Globe, HandCoins, HandHeart, HeartHandshake, History, Images, LayoutDashboard, Library,
  LogOut, Mail, Megaphone, Menu, Newspaper, Quote, ScrollText, Settings, ShieldCheck, Users, X, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  overview: LayoutDashboard, projects: FolderKanban, causes: HeartHandshake, ads: Megaphone, appeals: Gift, news: Newspaper, reports: FileText,
  library: Library, shajra: BookOpen, libraryAds: BookMarked, testimonials: Quote, privacy: ShieldCheck, terms: ScrollText, settings: Settings, donations: HandCoins, users: Users, volunteers: HandHeart,
  messages: Mail, media: Images, logs: History, archive: Archive, activity: Activity,
};

export type NavGroup = { label?: string; items: { href: string; label: string; icon: string }[] };

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarBody({ groups, pathname, onNavigate }: { groups: NavGroup[]; pathname: string; onNavigate?: () => void }) {
  return (
    <div className="relative flex h-full flex-col">
      <div className="bg-lattice pointer-events-none absolute inset-0 opacity-40 mask-fade-radial" aria-hidden />
      <div className="relative px-4 pb-2 pt-4">
        <Link href="/admin" onClick={onNavigate} aria-label="Admin home" className="block rounded-2xl bg-[#fbf8ee] p-2 shadow-[0_10px_30px_-12px_rgb(0_0_0/0.6)] ring-1 ring-gold-500/60">
          <Image src="/logo/logo-horizontal-480w.png" alt="Sultan Bahu Trust" width={480} height={222} className="mx-auto h-10 w-auto" priority />
        </Link>
        <p className="mt-2.5 px-1 text-xs font-medium text-gold-400 gold-text">Admin console</p>
      </div>
      <nav aria-label="Admin" className="relative min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-3 pt-0.5">
        {groups.map((g, i) => (
          <div key={g.label ?? i}>
            {g.label && <p className="mb-1 px-3 text-xs font-semibold text-white/45">{g.label}</p>}
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = icons[item.icon] ?? FileText;
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-2.5 py-1 text-sm font-medium transition-colors",
                        active ? "bg-white/12 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]" : "text-white/72 hover:bg-white/8 hover:text-white",
                      )}
                    >
                      {active && <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gold-400" aria-hidden />}
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-md transition-colors", active ? "bg-gold-500 text-brand-950" : "bg-white/8 text-gold-400 gold-text group-hover:bg-white/14")}>
                        <Icon className="size-3.5" aria-hidden />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="relative border-t border-white/10 p-2.5">
        <Link href="/" target="_blank" onClick={onNavigate} className="flex items-center gap-3 rounded-xl bg-white/8 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/14">
          <Globe className="size-4 text-gold-400 gold-text" aria-hidden /> View website
          <ChevronRight className="ml-auto size-4 text-white/50" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

export function AdminShell({ groups, user, children }: { groups: NavGroup[]; user: { email: string; role: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = groups.flatMap((g) => g.items);
  const current = items.filter((i) => isActive(pathname, i.href)).sort((a, b) => b.href.length - a.href.length)[0];
  const tail = pathname.endsWith("/new") ? "New" : /^\/admin\/content\/[^/]+\/[^/]+$/.test(pathname) && !pathname.includes("/settings/") && !pathname.includes("/privacy/") && !pathname.includes("/terms/") ? "Edit" : "";
  const crumbs = [current && current.href !== "/admin" ? current.label : "Overview", tail].filter(Boolean);
  const initials = user.email.slice(0, 2).toUpperCase();

  async function signOut() {
    const res = await fetch("/api/auth/session", { method: "DELETE" });
    if (res.ok) window.location.assign("/login");
  }

  return (
    <div className="admin-canvas min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="admin-sidebar sticky top-0 hidden h-dvh text-white lg:block" aria-label="Sidebar">
        <SidebarBody groups={groups} pathname={pathname} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button className="absolute inset-0 bg-brand-950/60 backdrop-blur-sm" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="admin-sidebar relative h-full w-[17.5rem] max-w-[86vw] pt-11 text-white shadow-2xl">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-2 z-10 grid size-8 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
              <X className="size-4" aria-hidden />
            </button>
            <SidebarBody groups={groups} pathname={pathname} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-white/80 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <button onClick={() => setOpen(true)} aria-expanded={open} aria-label="Open menu" className="grid size-10 place-items-center rounded-xl border border-line bg-white text-brand-800 lg:hidden">
            <Menu className="size-5" aria-hidden />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden text-muted sm:inline">Admin</span>
            {crumbs.map((c, i) => (
              <span key={c} className="flex min-w-0 items-center gap-1.5">
                <ChevronRight className="hidden size-4 shrink-0 text-muted/60 sm:block" aria-hidden />
                <span className={cn("truncate", i === crumbs.length - 1 ? "font-semibold text-brand-950" : "text-muted")}>{c}</span>
              </span>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border border-line bg-white py-1 pl-1 pr-3.5">
              <span className="grid size-8 place-items-center rounded-full gold-foil text-xs font-bold text-brand-950" aria-hidden>{initials}</span>
              <span className="hidden min-w-0 leading-tight sm:block">
                <span className="block max-w-44 truncate text-sm font-semibold text-brand-950">{user.email}</span>
                <span className="block text-xs capitalize text-muted">{user.role}</span>
              </span>
            </div>
            <button onClick={signOut} className="inline-flex h-10 items-center gap-2 rounded-full border border-brand-800/25 bg-white px-4 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-50">
              <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
