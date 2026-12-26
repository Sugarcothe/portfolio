/**
 * Site-wide facts. Change these in one place.
 * Contact goes through the form and the booking link: no email address is
 * published on the site.
 */
export const site = {
  name: "Valentine Eze",
  initials: "VE",
  role: "Senior Full-Stack Engineer",
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    "https://valentine.rexaconsult.com"
  ).replace(/\/+$/, ""),
  location: "Lagos, Nigeria",
  timeZone: "Africa/Lagos",
  calendly: "https://calendly.com/valezeval/30min",
  socials: [
    { label: "GitHub", href: "https://github.com/Sugarcothe", handle: "@Sugarcothe" },
  ],
} as const;

export const nav = [
  { href: "/", key: "home" },
  { href: "/work", key: "work" },
  { href: "/writing", key: "writing" },
  { href: "/contact", key: "contact" },
] as const;

export type NavKey = (typeof nav)[number]["key"];
