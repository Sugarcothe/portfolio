"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, Command, MapPin } from "lucide-react";
import { SOCIAL_ICONS } from "@/components/brand-icons";
import { MonogramTile } from "@/components/monogram";
import { LocalTime } from "@/components/ui/local-time";
import { useI18n } from "@/lib/i18n/client";
import { nav, site } from "@/lib/site";
import { useSite } from "./site-context";

export function Footer() {
  const { t } = useI18n();
  const { year, openBooking, openPalette } = useSite();

  return (
    <footer className="relative mt-28 overflow-hidden border-t border-line sm:mt-36">
      <div className="container-page grid gap-12 pb-14 pt-16 sm:pt-20 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3" aria-label={`${site.name}, ${t.home}`}>
            <MonogramTile className="size-10" />
            <span className="text-lg font-medium tracking-tight">{site.name}</span>
          </Link>
          <p className="mt-5 max-w-sm leading-relaxed text-muted">{t.footerTagline}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="chip">
              {t.availability}
            </span>
            <span className="chip">
              <Clock className="size-3" aria-hidden="true" />
              <LocalTime withOffset />
            </span>
            <span className="chip">
              <MapPin className="size-3" aria-hidden="true" />
              {t.location}
            </span>
          </div>
        </div>

        <nav aria-labelledby="footer-pages" className="md:col-span-3 md:col-start-7">
          <h2 id="footer-pages" className="eyebrow">
            {t.footerPages}
          </h2>
          <ul className="mt-5 grid gap-3">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group inline-flex items-center gap-2 text-muted hover:text-ink">
                  <span className="link-underline">{t[item.key]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="eyebrow">{t.elsewhere}</h2>
          <ul className="mt-5 grid gap-3">
            {site.socials.map((social) => {
              const Icon = SOCIAL_ICONS[social.label] ?? ArrowUpRight;
              return (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2.5 text-muted hover:text-ink"
                  >
                    <Icon className="size-4" />
                    <span className="link-underline">{social.label}</span>
                    <ArrowUpRight className="arrow-ne size-3.5 text-subtle" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
            <li>
              <button
                type="button"
                onClick={openBooking}
                className="group inline-flex items-center gap-2.5 text-muted hover:text-ink"
              >
                <CalendarDays className="size-4" aria-hidden="true" />
                <span className="link-underline">{t.bookCall}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={openPalette}
                className="group inline-flex items-center gap-2.5 text-muted hover:text-ink"
              >
                <Command className="size-4" aria-hidden="true" />
                <span className="link-underline">{t.commandMenu}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-page @container" aria-hidden="true">
        <p className="wordmark">
          Valentine <em className="font-serif font-normal italic text-accent">Eze</em>
        </p>
      </div>

      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.name}
          </p>
          <p className="font-mono text-xs uppercase tracking-[0.12em]">{t.role}</p>
        </div>
      </div>
    </footer>
  );
}
