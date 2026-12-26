"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Accent } from "@/components/accent";
import { Reveal } from "@/components/reveal";
import { useSite } from "@/components/site/site-context";
import { useI18n } from "@/lib/i18n/client";

/**
 * The closing call to action. It is always dark: `data-theme="dark"` switches
 * the colour tokens inside it, whichever theme the page uses.
 */
export function CtaBand() {
  const { t } = useI18n();
  const { openBooking } = useSite();

  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="cta-title">
      <Reveal>
        <div
          data-theme="dark"
          className="grain relative isolate overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-14 text-ink shadow-lift sm:px-12 sm:py-20 lg:px-16 lg:py-24"
        >
          <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div className="bg-grid absolute inset-0 opacity-70" />
            <div className="hero-glow absolute -right-56 -top-64 size-[52rem]" />
            <div className="hero-glow absolute -bottom-72 -left-40 size-[36rem] opacity-60" />
          </div>

          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
            <div className="max-w-3xl">
              <p className="eyebrow flex items-center gap-3">
                {t.letsConnect}
              </p>
              <h2 id="cta-title" className="text-headline mt-6 max-w-3xl">
                <Accent text={t.ctaTitle} />
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.ctaText}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <button type="button" onClick={openBooking} className="btn btn-accent btn-lg">
                <CalendarDays className="size-4" aria-hidden="true" />
                {t.bookCall}
              </button>
              <Link href="/contact" className="btn btn-secondary btn-lg">
                {t.sendMessage}
                <ArrowRight className="arrow-e size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
