/**
 * Text helpers shared by the server and the browser (no server-only imports).
 */

/** Combining accents (U+0300 to U+036F) left behind by NFKD normalisation. */
const COMBINING_MARKS = /[\u0300-\u036f]/g;

/** Lowercase text without accents, for matching: "Español" becomes "espanol". */
export function fold(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(COMBINING_MARKS, "");
}

/** URL slug: lowercase letters, digits and single hyphens ("Café & Co" becomes "cafe-co"). */
export function slugify(value: string): string {
  return fold(value)
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
