"use client";

import { useState } from "react";
import { ArrowUpRight, CalendarDays, LoaderCircle, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { site } from "@/lib/site";
import { Modal } from "./modal";

const COLORS = {
  light: { background_color: "fbfaf7", text_color: "151514", primary_color: "e2522c" },
  dark: { background_color: "131315", text_color: "f1efea", primary_color: "ff6b3d" },
} as const;

/** The Calendly page embedded in the site's colours. Call from an event handler. */
export function bookingUrl(): string {
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const params = new URLSearchParams({
    embed_domain: window.location.host,
    embed_type: "Inline",
    hide_gdpr_banner: "1",
    ...COLORS[theme],
  });
  return `${site.calendly}?${params}`;
}

type BookingDialogProps = {
  open: boolean;
  /** The embed URL; set when the dialog first opens, so Calendly only loads on demand. */
  src: string | null;
  onClose: () => void;
};

export function BookingDialog({ open, src, onClose }: BookingDialogProps) {
  const { t } = useI18n();
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loading = src !== null && src !== loadedSrc;

  return (
    <Modal open={open} onClose={onClose} labelledBy="booking-title">
      <div className="flex h-[min(46rem,calc(100dvh-1.5rem))] w-[min(62rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-lift">
        <div className="flex items-center justify-between gap-3 border-b border-line py-3 pl-4 pr-2.5 sm:pl-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
              <CalendarDays className="size-[18px]" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="booking-title" className="truncate font-medium tracking-tight">
                {t.bookMeeting}
              </h2>
              <p className="hidden truncate text-sm text-muted sm:block">{t.bookCallDesc}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={site.calendly}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm hidden sm:inline-flex"
            >
              {t.openInCalendly}
              <ArrowUpRight className="arrow-ne size-4" aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label={t.close}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-surface">
          {loading ? (
            <div className="absolute inset-0 grid place-items-center" role="status">
              <span className="flex items-center gap-2.5 text-sm text-muted">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                {t.loading}
              </span>
            </div>
          ) : null}
          {src ? (
            <iframe
              src={src}
              title={t.bookMeeting}
              className={`absolute inset-0 size-full transition-opacity duration-500 ${loading ? "opacity-0" : "opacity-100"}`}
              onLoad={() => setLoadedSrc(src)}
            />
          ) : null}
        </div>

        <a
          href={site.calendly}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 border-t border-line py-3 text-sm text-muted sm:hidden"
        >
          {t.openInCalendly}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </Modal>
  );
}
