"use client";

import { Mail } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { NewsletterForm } from "./newsletter-form";

/** The newsletter sign-up as a self-contained panel. */
export function NewsletterCard({ className = "", id }: { className?: string; id?: string }) {
  const { t } = useI18n();
  return (
    <div id={id} className={`card relative isolate overflow-hidden p-6 sm:p-10 ${className}`}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hero-glow absolute -right-40 -top-48 size-[34rem]" />
        <div className="bg-dots absolute inset-0 opacity-40 [mask-image:linear-gradient(to_left,#000,transparent_60%)]" />
      </div>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <span className="grid size-11 place-items-center rounded-xl border border-line bg-canvas text-accent">
            <Mail className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-6 text-title">{t.newsletterTitle}</h2>
          <p className="mt-2 leading-relaxed text-muted">{t.newsletterDescription}</p>
        </div>
        <NewsletterForm className="lg:col-span-7" />
      </div>
    </div>
  );
}
