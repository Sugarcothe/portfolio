"use client";

import { createContext, useContext } from "react";

export type SiteContextValue = {
  /** Whole years of experience, counted from the first role. */
  years: number;
  /** The current year, for the footer. */
  year: number;
  /** Opens the booking (Calendly) dialog. */
  openBooking: () => void;
  /** Opens the command menu. */
  openPalette: () => void;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite(): SiteContextValue {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite() must be used inside <SiteShell>.");
  return value;
}
