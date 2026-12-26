import type { DictKey } from "./i18n/en";
import { currentYear, yearsSince } from "./format";

/**
 * Portfolio content that is not prose: dates, links, tags.
 * Prose lives in the dictionaries (lib/i18n) so it can be translated.
 */

/** First professional role; the years of experience shown on the site are counted from here. */
export const CAREER_START = "2019-02";

export function getYearsOfExperience(): number {
  return yearsSince(CAREER_START);
}

export function getCurrentYear(): number {
  return currentYear();
}

export type CountryCode = "NG" | "GB" | "IE";

export type Place = {
  city?: string;
  country?: CountryCode;
  remote?: boolean;
};

export type Job = {
  id: string;
  role: string;
  company: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM", or null while it is the current role. */
  end: string | null;
  place: Place;
  responsibilities: DictKey[];
  stack: string[];
};

export const jobs: Job[] = [
  {
    id: "digital-works",
    role: "Senior Full-Stack Engineer",
    company: "Digital Works Technologies",
    start: "2023-01",
    end: null,
    place: { city: "Manchester", country: "GB", remote: true },
    responsibilities: ["job1_resp1", "job1_resp2", "job1_resp3", "job1_resp4", "job1_resp5"],
    stack: ["Architecture", "Full-stack", "Code review", "Mentorship"],
  },
  {
    id: "darey",
    role: "DevOps Engineer",
    company: "Darey.io",
    start: "2023-06",
    end: "2023-12",
    place: {},
    responsibilities: ["job2_resp1", "job2_resp2", "job2_resp3", "job2_resp4", "job2_resp5", "job2_resp6"],
    stack: ["CI/CD", "IaC", "Monitoring", "NGINX", "REST APIs", "Networking"],
  },
  {
    id: "new-horizons",
    role: "Full-Stack & Cloud Computing Instructor",
    company: "New Horizons",
    start: "2021-06",
    end: "2023-06",
    place: { city: "Lagos", country: "NG" },
    responsibilities: ["job3_resp1", "job3_resp2", "job3_resp3", "job3_resp4", "job3_resp5", "job3_resp6"],
    stack: ["React", "Node.js", "Express", "Docker", "Firebase", "AWS", "Git"],
  },
  {
    id: "pematrix",
    role: "Full-Stack Engineer",
    company: "Pematrix Technology",
    start: "2018-02",
    end: "2021-03",
    place: { city: "Lagos", country: "NG" },
    responsibilities: ["job4_resp1", "job4_resp2", "job4_resp3", "job4_resp4", "job4_resp5"],
    stack: ["React", "Next.js", "Node.js", "Python", "REST APIs", "Micro-frontends"],
  },
];

export type ProjectArt = "bars" | "poll" | "grid" | "nodes" | "chart" | "chat";

export type Project = {
  id: string;
  domain: string;
  url: string;
  descKey: DictKey;
  place?: Place;
  /** Hue (0–360) of the generated artwork. */
  hue: number;
  art: ProjectArt;
  tags?: string[];
  /**
   * Optional screenshot in /public, e.g. "/images/projects/evenx.webp" (16:10 works best).
   * Without one, the card shows generated artwork.
   */
  image?: string;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    id: "evenx",
    domain: "evenx.site",
    url: "https://evenx.site",
    descKey: "evenxDesc",
    place: { country: "NG" },
    hue: 25,
    art: "bars",
    tags: ["AI"],
    featured: true,
  },
  {
    id: "votemaster",
    domain: "poll.votemaster.co.uk",
    url: "https://poll.votemaster.co.uk",
    descKey: "pollDesc",
    place: { city: "Manchester", country: "GB" },
    hue: 250,
    art: "poll",
  },
  {
    id: "prevail",
    domain: "prevailagency.ie",
    url: "https://prevailagency.ie",
    descKey: "prevailDesc",
    place: { city: "Cork", country: "IE" },
    hue: 155,
    art: "grid",
  },
  {
    id: "rexa",
    domain: "rexaconsult.com",
    url: "https://rexaconsult.com",
    descKey: "rexaDesc",
    place: { city: "Lagos", country: "NG" },
    hue: 300,
    art: "nodes",
  },
  {
    id: "wevesting",
    domain: "wevesting.vercel.app",
    url: "https://wevesting.vercel.app",
    descKey: "wevestingDesc",
    hue: 85,
    art: "chart",
  },
  {
    id: "congress",
    domain: "the-congress.vercel.app",
    url: "https://the-congress.vercel.app",
    descKey: "congressDesc",
    hue: 200,
    art: "chat",
    tags: ["AI"],
  },
];

export type CertificateIcon = "cloud" | "code" | "network" | "shield" | "database" | "award";

export const certificates: { key: DictKey; icon: CertificateIcon }[] = [
  { key: "cert1", icon: "cloud" },
  { key: "cert2", icon: "code" },
  { key: "cert3", icon: "network" },
  { key: "cert4", icon: "shield" },
  { key: "cert5", icon: "code" },
  { key: "cert6", icon: "cloud" },
  { key: "cert7", icon: "database" },
  { key: "cert8", icon: "cloud" },
  { key: "cert9", icon: "shield" },
  { key: "cert10", icon: "cloud" },
  { key: "cert11", icon: "code" },
];

export const stack = [
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "Python",
  "MongoDB",
  "Docker",
  "AWS",
  "GitHub Actions",
  "NGINX",
  "Stripe",
  "Firebase",
  "Tailwind CSS",
  "Oracle Cloud",
  "Git",
  "REST APIs",
];

export const highlights: DictKey[] = ["highlight1", "highlight2", "highlight3", "highlight4"];

export type ServiceIcon = "compass" | "users" | "network" | "refresh" | "gauge" | "search" | "cloud" | "shield";

export const services: { title: DictKey; desc: DictKey; icon: ServiceIcon }[] = [
  { title: "service1", desc: "service1_desc", icon: "compass" },
  { title: "service2", desc: "service2_desc", icon: "users" },
  { title: "service3", desc: "service3_desc", icon: "network" },
  { title: "service4", desc: "service4_desc", icon: "refresh" },
  { title: "service5", desc: "service5_desc", icon: "gauge" },
  { title: "service6", desc: "service6_desc", icon: "search" },
  { title: "service7", desc: "service7_desc", icon: "cloud" },
  { title: "service8", desc: "service8_desc", icon: "shield" },
];

/** Countries the products above serve: Nigeria, the United Kingdom and Ireland. */
export const COUNTRIES_SERVED = 3;
