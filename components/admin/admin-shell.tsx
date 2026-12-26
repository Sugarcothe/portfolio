"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import {
  ArrowUpRight,
  CircleAlert,
  FolderTree,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  PenLine,
  Users,
  type LucideIcon,
} from "lucide-react";
import { MonogramTile } from "@/components/monogram";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH, clearAdminToken, useAdminSession } from "@/lib/admin-client";
import { site } from "@/lib/site";

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/blog", label: "Articles", icon: PenLine },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/content", label: "Site content", icon: FolderTree },
];

const SessionEmail = createContext("");

/** The signed-in account's email. */
export function useAdminEmail() {
  return useContext(SessionEmail);
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The frame around every signed-in admin page. It shows the page only once
 * the server has accepted the saved token; signed-out visitors are sent to
 * the sign-in page.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const session = useAdminSession();
  const pathname = usePathname();
  const router = useRouter();
  const email = session.status === "ready" ? session.email : "";

  function signOut() {
    clearAdminToken();
    router.replace(ADMIN_LOGIN_PATH);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#admin-main"
        className="btn btn-primary btn-sm fixed left-4 top-3 z-[60] -translate-y-20 focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <header className="glass sticky top-0 z-40 border-b border-line">
        <div className="container-page flex h-16 items-center gap-3">
          <Link
            href={ADMIN_HOME_PATH}
            className="group flex items-center gap-2.5 rounded-full pr-2"
            aria-label={`${site.name} admin, overview`}
          >
            <MonogramTile className="size-9 transition-transform duration-500 ease-out-expo group-hover:-rotate-6" />
            <span className="hidden flex-col leading-none sm:flex">
              <span className="text-[0.95rem] font-medium tracking-tight">{site.name}</span>
              <span className="mt-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-subtle">Admin</span>
            </span>
          </Link>

          <nav aria-label="Admin" className="mx-auto hidden md:block">
            <ul className="flex items-center gap-0.5">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="nav-pill"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm hidden sm:inline-flex"
            >
              View site
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <ThemeToggle />
            <button
              type="button"
              onClick={signOut}
              className="btn btn-ghost btn-sm"
              title={email ? `Signed in as ${email}` : undefined}
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
              <span className="sr-only sm:hidden">Log out</span>
            </button>
          </div>
        </div>

        <nav aria-label="Admin" className="border-t border-line md:hidden">
          <ul className="container-page flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
            {NAV.map((item) => (
              <li key={item.href} className="shrink-0">
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="nav-pill gap-2"
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="admin-main" tabIndex={-1} className="container-page flex-1 py-10 outline-none sm:py-14">
        {session.status === "ready" ? (
          <SessionEmail.Provider value={email}>{children}</SessionEmail.Provider>
        ) : session.status === "error" ? (
          <div className="mx-auto mt-[8vh] max-w-md rounded-[1.5rem] border border-line bg-surface p-8 text-center shadow-soft">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
              <CircleAlert className="size-5" aria-hidden="true" />
            </span>
            <h1 className="mt-5 text-xl font-medium tracking-tight">Couldn&rsquo;t check your session</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted" role="alert">
              {session.message}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
              <button type="button" onClick={session.retry} className="btn btn-primary">
                Try again
              </button>
              <button type="button" onClick={signOut} className="btn btn-secondary">
                Sign in again
              </button>
            </div>
          </div>
        ) : (
          <div className="grid min-h-[45vh] place-items-center" role="status">
            <span className="flex items-center gap-2.5 text-sm text-muted">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Checking your session…
            </span>
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-6 font-mono text-xs text-subtle">
          <span>{site.name} · Admin</span>
          <span>Private, and kept out of search engines</span>
        </div>
      </footer>
    </div>
  );
}
