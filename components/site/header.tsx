"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, CalendarDays, Menu, Search, X } from "lucide-react";
import { MonogramTile } from "@/components/monogram";
import { useI18n } from "@/lib/i18n/client";
import { nav, site } from "@/lib/site";
import { LanguageMenu } from "./language-menu";
import { Modal } from "./modal";
import { useSite } from "./site-context";
import { ThemeToggle } from "./theme-toggle";

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const subscribeNever = () => () => {};
const getModifierKey = () => (/Mac|iPhone|iPad|iPod/.test(navigator.userAgent) ? "⌘" : "Ctrl");
const getServerModifierKey = () => null;

/** "⌘" on Apple devices, "Ctrl" elsewhere; null on the server. */
export function useModifierKey(): string | null {
  return useSyncExternalStore(subscribeNever, getModifierKey, getServerModifierKey);
}

export function Header() {
  const { t } = useI18n();
  const { openBooking, openPalette } = useSite();
  const pathname = usePathname();
  const modifier = useModifierKey();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // The bar turns into frosted glass once the page scrolls (styled in globals.css).
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      header.toggleAttribute("data-scrolled", window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header ref={headerRef} className="site-header fixed inset-x-0 top-0 z-40 pt-3 sm:pt-4">
      <div className="container-page">
        <div className="site-bar -mx-2 flex h-14 items-center gap-2 rounded-full pl-2 pr-1.5 sm:-mx-3 sm:pl-3 sm:pr-2">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-full pr-2"
            aria-label={`${site.name}, ${t.home}`}
          >
            <MonogramTile className="size-9 transition-transform duration-500 ease-out-expo group-hover:-rotate-6" />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-[0.95rem] font-medium tracking-tight">{site.name}</span>
              <span className="mt-1 hidden font-mono text-[0.62rem] uppercase tracking-[0.14em] text-subtle lg:block">
                {t.role}
              </span>
            </span>
          </Link>

          <nav aria-label={t.navigation} className="mx-auto hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {nav.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active ? "page" : undefined} className="nav-pill">
                      {t[item.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
            <button
              type="button"
              onClick={openPalette}
              className="btn btn-ghost btn-sm hidden gap-2.5 pl-3 pr-2 lg:inline-flex"
              aria-label={t.commandMenu}
              aria-keyshortcuts="Control+K Meta+K"
            >
              <Search className="size-4" aria-hidden="true" />
              <span className="flex items-center gap-1" aria-hidden="true">
                <kbd className="kbd">{modifier ?? "⌘"}</kbd>
                <kbd className="kbd">K</kbd>
              </span>
            </button>
            <button
              type="button"
              onClick={openPalette}
              className="btn btn-ghost btn-icon lg:hidden"
              aria-label={t.commandMenu}
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </button>
            <LanguageMenu />
            <ThemeToggle />
            <button type="button" onClick={openBooking} className="btn btn-primary btn-sm ml-1.5 hidden sm:inline-flex">
              {t.bookCall}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="btn btn-ghost btn-icon lg:hidden"
              aria-label={t.menu}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} className="sheet" label={t.menu}>
        <div className="w-[calc(100vw-1.5rem)] max-w-md rounded-[1.75rem] border border-line bg-surface p-2.5 shadow-lift">
          <div className="flex items-center justify-between py-1 pl-3 pr-1">
            <span className="eyebrow">{t.menu}</span>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setMenuOpen(false)}
              aria-label={t.close}
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={t.navigation}>
            <ul>
              {nav.map((item, index) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-center justify-between rounded-2xl px-3 py-3 transition-colors hover:bg-sunken aria-[current=page]:bg-sunken"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-xs text-subtle">0{index + 1}</span>
                        <span className="text-[1.75rem] font-medium leading-none tracking-tight">{t[item.key]}</span>
                      </span>
                      <ArrowUpRight className="arrow-ne size-5 text-subtle" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-2 border-t border-line p-1.5 pt-3">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                setMenuOpen(false);
                openBooking();
              }}
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              {t.bookCall}
            </button>
          </div>
        </div>
      </Modal>
    </header>
  );
}
