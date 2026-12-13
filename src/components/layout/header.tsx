"use client";

import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, UserRound } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Logo } from "@/components/common/logo";
import { Container } from "@/components/common/container";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SearchDialog } from "@/components/layout/search-dialog";
import { mainNav, type NavItem } from "@/config/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

const linkBase =
  "inline-flex h-10 items-center gap-1 rounded-full px-4 text-sm font-semibold transition-colors";

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
      {mainNav.map((item) => {
        const active = isActive(pathname, item);
        const cls = cn(linkBase, active ? "relative text-gold-400 after:absolute after:-bottom-0.5 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rotate-45 after:bg-gold-400" : "text-white hover:bg-white/10 hover:text-gold-400");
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

function MobileNav({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="border border-gold-500/50 text-white hover:bg-white/10 xl:hidden">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <div className="border-b-2 border-gold-500 bg-[#fbf7ea] px-5 py-4">
          <Logo />
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-3">
          {mainNav.map((item) =>
            item.children ? (
              <details key={item.href} className="group" open={isActive(pathname, item)}>
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-xl px-3 font-semibold hover:bg-brand-50 [&::-webkit-details-marker]:hidden">
                  {item.label}
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <ul className="mb-1 ml-3 border-l border-line pl-2">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <SheetClose asChild>
                        <Link href={c.href} className="block rounded-lg px-3 py-2.5 text-sm text-ink/90 hover:bg-brand-50">
                          {c.label}
                        </Link>
                      </SheetClose>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <SheetClose asChild key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item) ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center rounded-xl px-3 font-semibold hover:bg-brand-50",
                    isActive(pathname, item) && "bg-brand-50 text-brand-800",
                  )}
                >
                  {item.label}
                </Link>
              </SheetClose>
            ),
          )}
        </nav>
        <div className="grid gap-2 border-t border-line p-4">
          <SheetClose asChild>
            <Button asChild size="lg" className="w-full">
              <Link href="/donate">
                <DonateBox /> Donate
              </Link>
            </Button>
          </SheetClose>
          <SheetClose asChild>
            <Button asChild size="lg" variant="outline" className="w-full">
              <Link href="/login">
                <UserRound /> Login
              </Link>
            </Button>
          </SheetClose>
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
    <header className={cn("sticky top-0 z-40 w-full bg-brand-950 transition-shadow duration-200", scrolled && "shadow-[0_14px_30px_-18px_rgb(0_0_0/0.7)]")}>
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
