"use client";

import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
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
  X,
  type LucideIcon,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Logo } from "@/components/common/logo";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { SearchDialog } from "@/components/layout/search-dialog";
import { mainNav, siteConfig, type NavItem } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

const linkBase =
  "relative z-10 inline-flex h-11 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-sm font-medium tracking-[0.01em] transition-colors duration-300 2xl:px-4 2xl:text-[0.95rem]";

/** Desktop links, with one gold pill that glides to the page you are on. */
function DesktopNav({ pathname }: { pathname: string }) {
  const ref = useRef<HTMLElement>(null);
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    const measure = () => {
      const el = nav.querySelector<HTMLElement>("[data-active]");
      // width is 0 while the desktop menu is hidden on smaller screens
      setPill(el && el.offsetWidth ? { x: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    // also re-measures when the window changes size or the font arrives
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    nav.querySelectorAll("a, button").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav ref={ref} aria-label="Main" className="relative hidden items-center xl:flex">
      {pill && (
        <span
          aria-hidden
          className="gold-foil absolute left-0 top-0 h-11 rounded-full transition-[transform,width] duration-500 ease-[cubic-bezier(.65,0,.25,1)]"
          style={{ width: pill.width, transform: `translateX(${pill.x}px)` }}
        />
      )}
      {mainNav.map((item) => {
        const active = isActive(pathname, item);
        // until the pill is measured, the active link paints its own gold background
        const cls = cn(linkBase, active ? cn("text-brand-950", !pill && "gold-foil") : "text-white/85 hover:bg-white/[0.07] hover:text-gold-300 hover:gold-text");
        if (!item.children) {
          return (
            <Link key={item.href} href={item.href} className={cls} data-active={active || undefined} aria-current={active ? "page" : undefined}>
              {item.label}
            </Link>
          );
        }
        return (
          <DropdownMenu.Root key={item.href} modal={false}>
            <DropdownMenu.Trigger data-active={active || undefined} className={cn(cls, "cursor-pointer", !active && "data-[state=open]:bg-white/[0.07] data-[state=open]:text-gold-300 data-[state=open]:gold-text")}>
              {item.label}
              <ChevronDown className="size-3.5 opacity-70" aria-hidden />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="start"
                sideOffset={18}
                className="capsule-panel z-50 min-w-72 rounded-3xl p-2.5 text-white"
              >
                {item.children.map((c) => (
                  <DropdownMenu.Item key={c.href} asChild>
                    <Link
                      href={c.href}
                      className="block cursor-pointer rounded-2xl px-4 py-2.5 text-sm outline-none transition-all data-[highlighted]:bg-white/[0.08] data-[highlighted]:pl-5 data-[highlighted]:text-gold-300 data-[highlighted]:gold-text"
                    >
                      <span className="font-semibold">{c.label}</span>
                      {c.description && <span className="mt-0.5 block text-xs text-white/60">{c.description}</span>}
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

/**
 * The part of the screen the visitor can really see. Phone browsers can report a page that is larger than the
 * screen (bottom toolbars, a wide element somewhere on the page, pinch zoom), which pushed the menu's buttons
 * out of view. The menu is sized to this box instead.
 */
function useVisibleScreen(open: boolean) {
  const [box, setBox] = useState<CSSProperties>({ top: 0, left: 0, width: "100%", height: "100dvh" });
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const sync = () => setBox({ top: vv.offsetTop, left: vv.offsetLeft, width: vv.width, height: vv.height });
    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
    };
  }, [open]);
  return box;
}

/** Phone menu: a solid emerald drawer with a clean list. Donate, Login and the credit line are always pinned in view. */
function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const screen = useVisibleScreen(open);

  // Each time the menu opens, expand the section that holds the current page.
  const onOpenChange = (next: boolean) => {
    if (next) setExpanded(mainNav.find((n) => n.children && isActive(pathname, n))?.href ?? null);
    setOpen(next);
  };

  const rowBase = "flex min-h-[2.75rem] w-full items-center gap-3.5 rounded-full px-4 text-left text-[0.95rem] font-medium transition-colors";
  const rowTone = (on: boolean) => (on ? "bg-white/[0.08] text-gold-300 gold-text" : "text-white/90 hover:bg-white/[0.05]");

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="size-11 border border-gold-500/70 text-gold-300 gold-text hover:bg-white/10 xl:hidden">
          <Menu className="size-5" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
        <Dialog.Content
          className="fixed z-50 flex justify-end overflow-hidden p-2.5 focus:outline-none"
          style={screen}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Description className="sr-only">Site navigation</Dialog.Description>

          <motion.div
            initial={reduce ? false : { x: "100%" }}
            animate={{ x: 0 }}
            transition={{ duration: 0.35, ease: drawerEase }}
            className="capsule-panel flex h-full w-[88%] max-w-[20rem] flex-col overflow-hidden rounded-[2rem] text-white"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gold-500/30 px-4 py-3">
              <div className="grid h-12 w-28 place-items-center rounded-full bg-[#fbf7ea] [&_img]:h-9">
                <Logo />
              </div>
              <Dialog.Close aria-label="Close" className="grid size-10 shrink-0 place-items-center rounded-full border border-white/15 text-white transition-colors hover:bg-white/10">
                <X className="size-5" aria-hidden />
              </Dialog.Close>
            </div>

            <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2">
              <ul>
                {mainNav.map((item) => {
                  const active = isActive(pathname, item);
                  const Icon = navIcons[item.label] ?? ChevronRight;
                  const icon = <Icon aria-hidden className={cn("size-[1.15rem] shrink-0", active ? "text-gold-400 gold-text" : "text-gold-500/80")} />;
                  if (!item.children) {
                    return (
                      <li key={item.href}>
                        <Dialog.Close asChild>
                          <Link href={item.href} aria-current={active ? "page" : undefined} className={cn(rowBase, active ? "gold-foil text-brand-950 [&_svg]:text-brand-950" : rowTone(false))}>
                            {icon}
                            {item.label}
                          </Link>
                        </Dialog.Close>
                      </li>
                    );
                  }
                  const isOpen = expanded === item.href;
                  const panelId = `m-${item.label.toLowerCase()}`;
                  return (
                    <li key={item.href}>
                      <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setExpanded(isOpen ? null : item.href)} className={cn(rowBase, rowTone(active || isOpen))}>
                        {icon}
                        <span className="flex-1">{item.label}</span>
                        <ChevronDown className={cn("size-4 shrink-0 text-white/50 transition-transform duration-300", isOpen && "rotate-180")} aria-hidden />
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
                            className="ml-[1.35rem] overflow-hidden border-l border-gold-500/35"
                          >
                            {item.children.map((c) => {
                              const ChildIcon = childIcons[c.label] ?? ChevronRight;
                              return (
                                <li key={c.href}>
                                  <Dialog.Close asChild>
                                    <Link href={c.href} className="flex items-center gap-2.5 rounded-lg py-2.5 pl-4 pr-2 text-[0.85rem] leading-snug text-white/70 transition-colors hover:bg-white/[0.05] hover:text-gold-400 hover:gold-text">
                                      <ChildIcon className="size-3.5 shrink-0 text-gold-500/80" aria-hidden />
                                      {c.label}
                                    </Link>
                                  </Dialog.Close>
                                </li>
                              );
                            })}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="shrink-0 border-t border-gold-500/30 bg-black/20 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
              <div className="grid grid-cols-2 gap-2.5">
                <Dialog.Close asChild>
                  <Button asChild size="md" variant="gold" className="w-full gap-1.5 px-2 shadow-none">
                    <Link href="/donate">
                      <DonateBox /> Donate
                    </Link>
                  </Button>
                </Dialog.Close>
                <Dialog.Close asChild>
                  <Button asChild size="md" variant="ghost" className="w-full gap-1.5 border border-white/25 px-2 text-white hover:bg-white/10">
                    <Link href="/login">
                      <UserRound /> Login
                    </Link>
                  </Button>
                </Dialog.Close>
              </div>
              <p className="mt-2.5 text-center text-xs text-white/60">
                Powered by{" "}
                <a href={siteConfig.techPartner.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold-400 gold-text underline-offset-4 hover:underline">
                  {siteConfig.techPartner.name}
                </a>
              </p>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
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
    <header className={cn("sticky top-0 z-40 w-full py-2 transition-colors duration-300 lg:py-3", scrolled ? "bg-transparent" : "bg-brand-950")}>
      <Container>
        <div className={cn("capsule flex min-h-16 items-center justify-between gap-3 rounded-full px-2 transition-shadow duration-300 lg:min-h-[4.5rem] lg:px-2.5", scrolled && "shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]")}>
          <div className="grid h-12 w-[6.75rem] shrink-0 place-items-center rounded-full bg-[#fbf7ea] lg:h-[3.25rem] lg:w-[7.5rem] [&_img]:h-9 lg:[&_img]:h-10">
            <Logo priority />
          </div>
          <DesktopNav pathname={pathname} />
          <div className="flex items-center gap-2">
            <SearchDialog />
            <Button asChild variant="gold" className="hidden h-11 gap-2 px-5 shadow-none sm:inline-flex">
              <Link href="/donate">
                <DonateBox /> Donate
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="hidden size-11 border border-gold-500/70 text-gold-300 gold-text hover:bg-white/10 xl:inline-flex">
              <Link href="/login" aria-label="Donor login">
                <UserRound className="size-[1.1rem]" />
              </Link>
            </Button>
            <MobileNav pathname={pathname} />
          </div>
        </div>
      </Container>
    </header>
  );
}
