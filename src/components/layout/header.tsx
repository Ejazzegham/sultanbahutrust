"use client";

import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Construction,
  Droplets,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Home,
  Info,
  LayoutGrid,
  Library,
  LifeBuoy,
  Menu,
  Newspaper,
  Phone,
  Stethoscope,
  UserRound,
  Users,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Logo } from "@/components/common/logo";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SearchDialog } from "@/components/layout/search-dialog";
import { mainNav, siteConfig, type NavItem } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

const linkBase =
  "inline-flex h-10 items-center gap-1 rounded-full px-3 text-sm 2xl:px-4 font-semibold transition-colors";

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-gradient-to-b from-white/[0.14] to-white/[0.05] p-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_10px_28px_-14px_rgb(0_0_0/0.7)] backdrop-blur-md xl:flex">
      {mainNav.map((item) => {
        const active = isActive(pathname, item);
        const cls = cn(linkBase, active ? "relative bg-white/[0.12] text-gold-400 shadow-[inset_0_0_0_1px_rgb(224_200_131/0.45)] after:absolute after:-bottom-0.5 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rotate-45 after:bg-gold-400" : "text-white hover:bg-white/10 hover:text-gold-400");
        if (!item.children) {
          return (
            <Link key={item.href} href={item.href} className={cls} aria-current={active ? "page" : undefined}>
              {item.label}
            </Link>
          );
        }
        return (
          <DropdownMenu.Root key={item.href}>
            <DropdownMenu.Trigger className={cn(cls, "data-[state=open]:bg-white/10 data-[state=open]:text-gold-400")}>
              {item.label}
              <ChevronDown className="size-3.5 opacity-70" aria-hidden />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={22}
                className="z-50 min-w-72 rounded-2xl border border-line border-t-2 border-t-gold-500 bg-white p-2 shadow-lift"
              >
                {item.children.map((c) => (
                  <DropdownMenu.Item key={c.href} asChild>
                    <Link
                      href={c.href}
                      className="block cursor-pointer rounded-xl border-l-2 border-transparent px-3.5 py-3 text-sm outline-none transition-all data-[highlighted]:border-gold-500 data-[highlighted]:bg-brand-50 data-[highlighted]:pl-4"
                    >
                      <span className="font-semibold">{c.label}</span>
                      {c.description && <span className="mt-0.5 block text-xs text-muted">{c.description}</span>}
                    </Link>
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        );
      })}
    </nav>
  );
}

const drawerEase = [0.22, 1, 0.36, 1] as const;

/** Icons for the phone menu, matched by link label. Anything unmatched falls back to a small arrow. */
const navIcons: Record<string, LucideIcon> = {
  Home,
  "About Us": Info,
  Causes: HeartHandshake,
  Projects: FolderKanban,
  Volunteer: Users,
  News: Newspaper,
  Library,
  Contact: Phone,
};
const childIcons: Record<string, LucideIcon> = {
  "All Causes": LayoutGrid,
  "Education & Empowerment": GraduationCap,
  "Healthcare Support": Stethoscope,
  "Food & Nutrition": Wheat,
  "Clean Water": Droplets,
  "Emergency Relief": LifeBuoy,
  "All Projects": LayoutGrid,
  Ongoing: Construction,
  Completed: CheckCircle2,
  Upcoming: CalendarDays,
};

/** Premium phone menu: a slim emerald drawer (page stays visible behind it), icons, staggered entrance, animated sub-menus. */
function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const reduce = useReducedMotion();

  // Each time the menu opens, expand the section that holds the current page.
  const onOpenChange = (next: boolean) => {
    if (next) setExpanded(mainNav.find((n) => n.children && isActive(pathname, n))?.href ?? null);
    setOpen(next);
  };

  const enter = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, x: 18 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.45, delay: 0.08 + i * 0.045, ease: drawerEase } };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="border border-gold-500/50 text-white hover:bg-white/10 xl:hidden">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent
        overlayClassName="bg-brand-950/45 backdrop-blur-sm"
        closeClassName="right-3 top-4 size-10 border border-gold-500/60 text-gold-400 hover:bg-white/10"
        className="isolate bottom-auto h-dvh w-[72vw] max-w-[17rem] overflow-hidden border-l border-gold-500/50 bg-brand-950/80 text-white backdrop-blur-xl backdrop-saturate-150 shadow-[-24px_0_60px_-20px_rgb(0_0_0/0.8)]"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>

        {/* atmosphere */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(22rem_16rem_at_100%_0%,rgb(19_139_80/0.38),transparent_65%),radial-gradient(18rem_14rem_at_0%_100%,rgb(200_166_75/0.16),transparent_65%)]" />
        <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-15" />

        <div className="px-4 pb-2 pr-14 pt-3">
          <div className="grid h-14 w-32 place-items-center rounded-b-md rounded-t-[1.75rem] bg-[#fbf7ea] ring-1 ring-gold-500">
            <Logo />
          </div>
        </div>
        <div aria-hidden className="mihrab-edge h-[22px] shrink-0" />

        <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-2 pt-1">
          <ul>
            {mainNav.map((item, i) => {
              const active = isActive(pathname, item);
              const Icon = navIcons[item.label] ?? ChevronRight;
              const rowBase = "relative flex min-h-[2.65rem] w-full items-center gap-3 rounded-xl px-2.5 text-left text-[1rem] font-semibold transition-colors";
              const marker = active ? <span aria-hidden className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-gold-500" /> : null;
              const iconBox = (
                <span aria-hidden className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-lg ring-1 transition-colors", active ? "bg-gold-500 text-brand-950 ring-gold-400" : "bg-white/[0.07] text-gold-400 ring-white/10")}>
                  <Icon className="size-4" />
                </span>
              );
              if (!item.children) {
                return (
                  <motion.li key={item.href} {...enter(i)}>
                    <SheetClose asChild>
                      <Link href={item.href} aria-current={active ? "page" : undefined} className={cn(rowBase, active ? "bg-white/[0.07] text-gold-400" : "text-white/90 hover:bg-white/[0.06] hover:text-gold-400")}>
                        {marker}
                        {iconBox}
                        {item.label}
                      </Link>
                    </SheetClose>
                  </motion.li>
                );
              }
              const isOpen = expanded === item.href;
              const panelId = `m-${item.label.toLowerCase()}`;
              return (
                <motion.li key={item.href} {...enter(i)}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setExpanded(isOpen ? null : item.href)}
                    className={cn(rowBase, active || isOpen ? "bg-white/[0.07] text-gold-400" : "text-white/90 hover:bg-white/[0.06] hover:text-gold-400")}
                  >
                    {marker}
                    {iconBox}
                    <span className="flex-1">{item.label}</span>
                    <ChevronDown className={cn("size-4 shrink-0 text-gold-400/80 transition-transform duration-300", isOpen && "rotate-180")} aria-hidden />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.ul
                        id={panelId}
                        key="panel"
                        initial={reduce ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: drawerEase }}
                        className="ml-6 overflow-hidden border-l border-gold-500/40"
                      >
                        {item.children.map((c) => {
                          const ChildIcon = childIcons[c.label] ?? ChevronRight;
                          return (
                            <li key={c.href}>
                              <SheetClose asChild>
                                <Link href={c.href} className="flex items-center gap-2.5 rounded-lg py-2.5 pl-3 pr-2 text-[0.9rem] leading-snug text-white/75 transition-colors hover:bg-white/[0.06] hover:text-gold-400">
                                  <ChildIcon className="size-3.5 shrink-0 text-gold-400/80" aria-hidden />
                                  {c.label}
                                </Link>
                              </SheetClose>
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </motion.li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-gold-500/30 bg-brand-950/80 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur">
          <div className="grid grid-cols-2 gap-2">
            <SheetClose asChild>
              <Button asChild size="md" variant="gold" className="w-full gap-1.5 px-2">
                <Link href="/donate">
                  <DonateBox /> Donate
                </Link>
              </Button>
            </SheetClose>
            <SheetClose asChild>
              <Button asChild size="md" variant="glass" className="w-full gap-1.5 px-2">
                <Link href="/login">
                  <UserRound /> Login
                </Link>
              </Button>
            </SheetClose>
          </div>
          <p className="mt-2 text-center text-[0.7rem] text-white/55">
            Powered by{" "}
            <a href={siteConfig.techPartner.url} target="_blank" rel="noopener noreferrer" className="font-medium text-gold-400 underline-offset-4 hover:underline">
              {siteConfig.techPartner.name}
            </a>
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("sticky top-0 z-40 w-full border-b border-white/10 bg-gradient-to-b from-brand-900 to-brand-950 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300", scrolled && "from-brand-900/75 to-brand-950/70 shadow-[0_14px_30px_-18px_rgb(0_0_0/0.7)]")}>
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />
      <Container className="flex h-[4.5rem] items-center justify-between gap-3">
        <div className="grid h-14 w-32 shrink-0 place-items-center rounded-b-md rounded-t-[1.75rem] bg-[#fbf7ea] ring-1 ring-gold-500">
          <Logo priority />
        </div>
        <DesktopNav pathname={pathname} />
        <div className="flex items-center gap-2">
          <SearchDialog />
          <Button asChild variant="ghost" className="hidden h-12 w-[7.25rem] gap-2.5 rounded-b-md rounded-t-[1.5rem] bg-[#fbf7ea] px-0 text-[0.95rem] leading-none text-brand-950 ring-1 ring-gold-500 hover:bg-gold-100 sm:inline-flex">
            <Link href="/donate">
              <DonateBox /> Donate
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" className="hidden border border-gold-500/50 text-white hover:bg-white/10 xl:inline-flex">
            <Link href="/login" aria-label="Donor login">
              <UserRound className="size-[1.1rem]" />
            </Link>
          </Button>
          <MobileNav pathname={pathname} />
        </div>
      </Container>
      {/* Mihrab gate edge: a row of pointed arches hanging under the bar */}
      <div aria-hidden className="mihrab-edge pointer-events-none absolute inset-x-0 top-full h-[22px]" />
    </header>
  );
}
