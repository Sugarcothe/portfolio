import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { MonogramTile } from "@/components/monogram";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { site } from "@/lib/site";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      <div className="bg-grid absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="hero-glow absolute left-1/2 top-[-26rem] -z-10 h-[46rem] w-[min(80rem,180vw)] -translate-x-1/2"
        aria-hidden="true"
      />
      <header className="container-page flex h-20 items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5 rounded-full pr-2">
          <MonogramTile className="size-9 transition-transform duration-500 ease-out-expo group-hover:-rotate-6" />
          <span className="text-[0.95rem] font-medium tracking-tight">{site.name}</span>
        </Link>
        <ThemeToggle />
      </header>
      <main className="container-page grid flex-1 place-items-center py-10">{children}</main>
      <footer className="container-page flex items-center justify-between gap-4 py-6 font-mono text-xs text-subtle">
        <Link href="/" className="inline-flex items-center gap-1.5 hover:text-ink">
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to the site
        </Link>
        <span>Private area</span>
      </footer>
    </div>
  );
}
