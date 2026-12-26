import type { Language } from "./i18n/languages";

/** Formatting helpers. They take the language explicitly so server and client agree. */

const LOCALES: Record<Language, string> = {
  en: "en-GB",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT",
  pt: "pt-BR",
};

// English is what the server renders, so it is spelled out by hand: the same
// text then comes out on the server and in every browser, whatever their ICU data.
const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function localeFor(lang: Language): string {
  return LOCALES[lang];
}

function parseYearMonth(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

/** "2023-01" → "Jan 2023" (or the equivalent in `lang`). */
export function formatMonth(value: string, lang: Language): string {
  const parsed = parseYearMonth(value);
  if (!parsed) return value;
  if (lang === "en") return `${EN_MONTHS[parsed.month - 1]} ${parsed.year}`;
  return new Intl.DateTimeFormat(LOCALES[lang], { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(parsed.year, parsed.month - 1, 1)),
  );
}

const WORDS_PER_MINUTE = 225;

/** The number of words in a piece of text. */
export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Minutes to read a text at an unhurried pace: at least 1. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(wordCount(text) / WORDS_PER_MINUTE));
}

/** "2025-03-07" → "7 Mar 2025" (or the equivalent in `lang`). */
export function formatDate(value: string, lang: Language): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (month < 1 || month > 12 || day < 1 || day > 31) return value;
  if (lang === "en") return `${day} ${EN_MONTHS[month - 1]} ${year}`;
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

const EN_COUNTRIES: Record<string, string> = {
  NG: "Nigeria",
  GB: "United Kingdom",
  IE: "Ireland",
};

/** ISO country code → country name in `lang`. */
export function countryName(code: string, lang: Language): string {
  if (lang === "en") return EN_COUNTRIES[code] ?? code;
  try {
    return new Intl.DisplayNames([LOCALES[lang]], { type: "region" }).of(code) ?? code;
  } catch {
    return EN_COUNTRIES[code] ?? code;
  }
}

/** "Manchester, United Kingdom · Remote" (any part may be missing); null when there is nothing to show. */
export function formatPlace(
  place: { city?: string; country?: string; remote?: boolean } | undefined,
  lang: Language,
  remoteLabel: string,
): string | null {
  if (!place) return null;
  const where = [place.city, place.country ? countryName(place.country, lang) : null].filter(Boolean).join(", ");
  const parts = [where, place.remote ? remoteLabel : ""].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

/** Whole years elapsed since a "YYYY-MM" start date. */
export function yearsSince(start: string, now: Date = new Date()): number {
  const parsed = parseYearMonth(start);
  if (!parsed) return 0;
  const months = (now.getUTCFullYear() - parsed.year) * 12 + (now.getUTCMonth() + 1 - parsed.month);
  return Math.max(0, Math.floor(months / 12));
}

/** The current year, for the footer. */
export function currentYear(now: Date = new Date()): number {
  return now.getUTCFullYear();
}

/** Clock text for a time zone, e.g. "14:05". */
export function formatClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}

/** UTC offset label for a time zone, e.g. "GMT+1". */
export function formatOffset(timeZone: string, date: Date = new Date()): string {
  try {
    const part = new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "shortOffset" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName");
    return part?.value ?? "";
  } catch {
    return "";
  }
}
