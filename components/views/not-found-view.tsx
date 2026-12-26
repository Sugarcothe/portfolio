"use client";

import Link from "next/link";
import { ArrowLeft, Command } from "lucide-react";
import { Accent } from "@/components/accent";
import { riseDelay } from "@/components/reveal";
import { useSite } from "@/components/site/site-context";
import { HeroBackdrop } from "@/components/ui/page-hero";
import { useI18n } from "@/lib/i18n/client";

export function NotFoundView() {
  const { t } = useI18n();
  const { openPalette } = useSite();

  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-page flex min-h-[82svh] flex-col items-center justify-center pb-20 pt-36 text-center">
        <p
          aria-hidden="true"
          className="rise select-none font-serif text-[clamp(7.5rem,24vw,17rem)] italic leading-[0.8] tracking-[-0.04em] text-accent"
        >
          404
        </p>
        <h1 className="rise text-headline mt-10 max-w-2xl" style={riseDelay(90)}>
          <Accent text={t.notFoundTitle} />
        </h1>
        <p className="rise mt-5 max-w-md text-lg leading-relaxed text-muted" style={riseDelay(170)}>
          {t.notFoundText}
        </p>
        <div className="rise mt-10 flex flex-wrap justify-center gap-3" style={riseDelay(250)}>
          <Link href="/" className="btn btn-primary">
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t.backHome}
          </Link>
          <button type="button" onClick={openPalette} className="btn btn-secondary">
            <Command className="size-4" aria-hidden="true" />
            {t.commandMenu}
          </button>
        </div>
      </div>
    </section>
  );
}
