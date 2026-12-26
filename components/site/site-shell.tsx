"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n/client";
import { BackToTop } from "./back-to-top";
import { BookingDialog, bookingUrl } from "./booking-dialog";
import { CommandPalette } from "./command-palette";
import { Footer } from "./footer";
import { Header } from "./header";
import { PageEffects } from "./page-effects";
import { SiteContext, type SiteContextValue } from "./site-context";

type Booking = { open: boolean; src: string | null };
type Palette = { open: boolean; session: number };

const openPaletteState = (palette: Palette): Palette =>
  palette.open ? palette : { open: true, session: palette.session + 1 };
const closePaletteState = (palette: Palette): Palette => (palette.open ? { ...palette, open: false } : palette);
const togglePaletteState = (palette: Palette): Palette =>
  palette.open ? closePaletteState(palette) : openPaletteState(palette);

/** Everything around the page content: header, footer, dialogs and page effects. */
export function SiteShell({ years, year, children }: { years: number; year: number; children: ReactNode }) {
  const { t } = useI18n();
  const [booking, setBooking] = useState<Booking>({ open: false, src: null });
  const [palette, setPalette] = useState<Palette>({ open: false, session: 0 });

  // ⌘K / Ctrl+K toggles the command menu from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setPalette(togglePaletteState);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo<SiteContextValue>(
    () => ({
      years,
      year,
      openBooking: () => setBooking({ open: true, src: bookingUrl() }),
      openPalette: () => setPalette(openPaletteState),
    }),
    [years, year],
  );

  return (
    <SiteContext value={value}>
      <a href="#main" className="skip-link">
        {t.skipToContent}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <BookingDialog
        open={booking.open}
        src={booking.src}
        onClose={() => setBooking((current) => (current.open ? { ...current, open: false } : current))}
      />
      <CommandPalette open={palette.open} session={palette.session} onClose={() => setPalette(closePaletteState)} />
      <BackToTop />
      <PageEffects />
    </SiteContext>
  );
}
