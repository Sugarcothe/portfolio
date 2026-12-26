"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Cloud,
  CodeXml,
  Compass,
  Gauge,
  Network,
  RefreshCw,
  SearchCode,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Accent } from "@/components/accent";
import { GitHubIcon } from "@/components/brand-icons";
import { MonogramTile } from "@/components/monogram";
import { Reveal, riseDelay } from "@/components/reveal";
import { useSite } from "@/components/site/site-context";
import { CountUp } from "@/components/ui/count-up";
import { CtaBand } from "@/components/ui/cta-band";
import { LocalTime } from "@/components/ui/local-time";
import { HeroBackdrop } from "@/components/ui/page-hero";
import { PostCard } from "@/components/ui/post-card";
import { ProjectCard } from "@/components/ui/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import type { PostSummary } from "@/lib/blog";
import {
  COUNTRIES_SERVED,
  certificates,
  highlights,
  jobs,
  projects,
  services,
  stack,
  type ServiceIcon,
} from "@/lib/content";
import { formatMonth, formatPlace } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/languages";
import { site } from "@/lib/site";

const SERVICE_ICONS: Record<ServiceIcon, LucideIcon> = {
  compass: Compass,
  users: Users,
  network: Network,
  refresh: RefreshCw,
  gauge: Gauge,
  search: SearchCode,
  cloud: Cloud,
  shield: ShieldCheck,
};

const github = site.socials.find((social) => social.label === "GitHub");
const currentJob = jobs.find((job) => job.end === null) ?? jobs[0];
const pad = (n: number) => String(n).padStart(2, "0");

export function HomeView({ posts }: { posts: PostSummary[] }) {
  return (
    <>
      <Hero />
      <Stats />
      <StackMarquee />
      <About />
      <SelectedWork />
      <Services />
      <Experience />
      {posts.length ? <LatestWriting posts={posts.slice(0, 3)} /> : null}
      <CtaBand />
    </>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero() {
  const { t } = useI18n();
  const { years, openBooking } = useSite();

  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-page grid items-center gap-16 pb-16 pt-32 sm:pt-40 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-44">
        <div className="lg:col-span-7">
          <Link
            href="/contact"
            className="rise group inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/80 py-1 pl-3.5 pr-1 text-sm text-muted shadow-soft backdrop-blur transition-colors hover:border-line-strong hover:text-ink"
          >
            {t.availability}
            <span className="grid size-7 place-items-center rounded-full bg-ink text-canvas">
              <ArrowRight className="arrow-e size-3.5" aria-hidden="true" />
            </span>
          </Link>

          <h1
            className="rise mt-8 text-[clamp(2.6rem,2.3vw+1.6rem,4.3rem)] font-medium leading-[1.02] tracking-[-0.045em]"
            style={riseDelay(80)}
          >
            <Accent text={t.heroTitle} />
          </h1>

          <p
            className="rise mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed"
            style={riseDelay(160)}
          >
            {fmt(t.heroIntro, { years })}
          </p>

          <div className="rise mt-10 flex flex-wrap gap-3" style={riseDelay(240)}>
            <Link href="/work" className="btn btn-primary">
              {t.viewWork}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
            <button type="button" onClick={openBooking} className="btn btn-secondary">
              <CalendarDays className="size-4" aria-hidden="true" />
              {t.bookCall}
            </button>
          </div>

          <dl
            className="rise mt-14 grid max-w-xl grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3"
            style={riseDelay(320)}
          >
            <div>
              <dt className="eyebrow">{t.locationLabel}</dt>
              <dd className="mt-2 text-sm">{t.location}</dd>
            </div>
            <div>
              <dt className="eyebrow">{t.localTime}</dt>
              <dd className="mt-2 text-sm">
                <LocalTime withOffset />
              </dd>
            </div>
            {github ? (
              <div>
                <dt className="eyebrow">{github.label}</dt>
                <dd className="mt-2 text-sm">
                  <a
                    href={github.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline transition-colors hover:text-accent-ink"
                  >
                    {github.handle}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>

        <div className="rise lg:col-span-5" style={riseDelay(200)}>
          <Portrait />
        </div>
      </div>
    </section>
  );
}

function Portrait() {
  const { t } = useI18n();
  const { years } = useSite();

  return (
    <div className="relative mx-auto w-full max-w-[25rem] lg:mr-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-surface shadow-lift">
        <div className="portrait-backdrop absolute inset-0" aria-hidden="true" />
        <div
          className="bg-dots absolute inset-0 opacity-70 [mask-image:radial-gradient(70%_55%_at_50%_30%,#000,transparent)]"
          aria-hidden="true"
        />
        <div className="absolute inset-x-0 bottom-0 h-[91%]">
          <Image
            src="/images/portrait2.webp"
            alt={t.portraitAlt}
            fill
            preload
            sizes="(min-width: 640px) 30rem, 105vw"
            className="object-cover object-bottom"
          />
        </div>
        <div className="glass absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[1.1rem] border border-line/70 py-2.5 pl-4 pr-2.5 shadow-soft">
          <div className="min-w-0">
            <p className="truncate font-medium tracking-tight">{site.name}</p>
            <p className="truncate font-mono text-[0.68rem] uppercase tracking-[0.12em] text-subtle">{t.role}</p>
          </div>
          <MonogramTile className="size-9" />
        </div>
      </div>

      <div
        className="float glass absolute -left-3 top-10 rounded-2xl border border-line/70 px-4 py-3 shadow-lift sm:-left-10"
        aria-hidden="true"
      >
        <p className="font-serif text-[2.6rem] italic leading-none text-accent">{years}+</p>
        <p className="mt-1.5 max-w-[7.5rem] text-xs leading-snug text-muted">{t.yearsExperience}</p>
      </div>
      <div
        className="float glass absolute -right-3 top-[54%] flex items-center gap-2 rounded-full border border-line/70 py-1.5 pl-1.5 pr-3.5 text-xs font-medium shadow-lift [animation-delay:-3s] sm:-right-8"
        aria-hidden="true"
      >
        <span className="grid size-7 place-items-center rounded-full bg-accent/12 text-accent">
          <CodeXml className="size-3.5" />
        </span>
        Full-Stack · DevOps
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- stats */

function Stats() {
  const { t } = useI18n();
  const { years } = useSite();
  const stats = [
    { value: years, suffix: "+", label: t.statYears },
    { value: projects.length, suffix: "", label: t.statProducts },
    { value: certificates.length, suffix: "", label: t.statCerts },
    { value: COUNTRIES_SERVED, suffix: "", label: t.statCountries },
  ];

  return (
    <section aria-label={t.atAGlance} className="container-page">
      <Reveal>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-3 bg-surface p-6 sm:p-8">
              <dt className="text-sm leading-snug text-muted">{stat.label}</dt>
              <dd className="text-5xl font-medium tracking-[-0.05em] sm:text-6xl">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

/* ----------------------------------------------------------------- stack */

function SparkleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M12 0C12.6 6.6 17.4 11.4 24 12C17.4 12.6 12.6 17.4 12 24C11.4 17.4 6.6 12.6 0 12C6.6 11.4 11.4 6.6 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

function StackMarquee() {
  const { t } = useI18n();
  // Two copies side by side; the track slides by half its width and loops.
  const items = [...stack, ...stack];

  return (
    <section aria-label={t.techStack} className="mt-16 sm:mt-20">
      <div className="marquee overflow-hidden py-3">
        <ul className="marquee-track items-center">
          {items.map((item, index) => {
            const copy = index >= stack.length;
            const serif = (index % stack.length) % 2 === 1;
            return (
              <li key={`${item}-${index}`} aria-hidden={copy || undefined} className="flex shrink-0 items-center">
                <span
                  className={
                    serif
                      ? "font-serif text-[2.1rem] italic leading-none text-muted"
                      : "text-[1.65rem] font-medium leading-none tracking-[-0.035em]"
                  }
                >
                  {item}
                </span>
                <SparkleMark className="mx-7 size-3 text-accent sm:mx-9" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- about */

function About() {
  const { t, lang } = useI18n();
  const { years } = useSite();
  const place = formatPlace(currentJob.place, lang, t.remote);

  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="about-title">
      <Reveal>
        <SectionHeading index="01" eyebrow={t.aboutMe} title={t.aboutTitle} id="about-title" />
      </Reveal>
      <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
        <Reveal className="lg:col-span-7">
          <div className="space-y-6 text-lg leading-relaxed text-muted">
            <p>{fmt(t.aboutDescription1, { years })}</p>
            <p>{t.aboutDescription2}</p>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/work#experience" className="btn btn-secondary">
              {t.viewFullExperience}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
            {github ? (
              <a href={github.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <GitHubIcon className="size-4" />
                {github.label}
                <ArrowUpRight className="arrow-ne size-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </Reveal>

        <Reveal className="flex flex-col gap-4 lg:col-span-5" delay={120}>
          <div className="card p-6 sm:p-8">
            <h3 className="eyebrow">{t.highlights}</h3>
            <ol className="mt-6 space-y-5">
              {highlights.map((key, index) => (
                <li key={key} className="flex gap-4">
                  <span className="pt-1 font-mono text-xs text-accent">{pad(index + 1)}</span>
                  <span className="leading-relaxed">{t[key]}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="card flex items-center gap-4 p-5 sm:p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-canvas">
              <Briefcase className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="eyebrow flex items-center gap-2">
                {t.currentRole}
              </p>
              <p className="mt-1.5 font-medium tracking-tight">
                {currentJob.role} <span className="text-subtle">·</span> {currentJob.company}
              </p>
              {place ? <p className="mt-0.5 text-sm text-muted">{place}</p> : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ work */

function SelectedWork() {
  const { t } = useI18n();
  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="work-title">
      <Reveal>
        <SectionHeading
          index="02"
          eyebrow={t.selectedWork}
          title={t.workTitle}
          intro={t.projectsIntro}
          id="work-title"
          action={
            <Link href="/work#projects" className="btn btn-secondary">
              {t.allProjects}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
          }
        />
      </Reveal>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {projects.map((project, index) => (
          <Reveal
            as="li"
            key={project.id}
            delay={(index % 3) * 80}
            className={project.featured ? "flex lg:col-span-2 lg:row-span-2" : "flex"}
          >
            <ProjectCard project={project} featured={project.featured} className="w-full" />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------- services */

function Services() {
  const { t } = useI18n();
  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="services-title">
      <Reveal>
        <SectionHeading
          index="03"
          eyebrow={t.howICanHelp}
          title={t.servicesTitle}
          intro={t.servicesIntro}
          id="services-title"
        />
      </Reveal>
      <Reveal className="mt-12 lg:mt-16">
        <ul className="grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = SERVICE_ICONS[service.icon];
            return (
              <li key={service.title} className="spotlight relative flex flex-col bg-surface p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl border border-line bg-canvas text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-subtle">{pad(index + 1)}</span>
                </div>
                <h3 className="mt-10 text-lg font-medium leading-snug tracking-tight">{t[service.title]}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{t[service.desc]}</p>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------ experience */

function Experience() {
  const { t, lang } = useI18n();
  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="experience-title">
      <Reveal>
        <SectionHeading
          index="04"
          eyebrow={t.workExperience}
          title={t.experienceTitle}
          id="experience-title"
          action={
            <Link href="/work#experience" className="btn btn-secondary">
              {t.viewFullExperience}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
          }
        />
      </Reveal>
      <Reveal className="mt-12 lg:mt-16">
        <ol className="border-t border-line">
          {jobs.map((job) => {
            const place = formatPlace(job.place, lang, t.remote);
            return (
              <li key={job.id} className="border-b border-line">
                <Link
                  href={`/work#${job.id}`}
                  className="group grid gap-2 py-6 sm:py-7 md:grid-cols-12 md:items-center md:gap-6"
                >
                  <span className="font-mono text-xs uppercase tracking-[0.08em] text-subtle md:col-span-3">
                    {formatMonth(job.start, lang)} - {job.end ? formatMonth(job.end, lang) : t.present}
                  </span>
                  <span className="text-xl font-medium tracking-tight transition-colors duration-300 group-hover:text-accent-ink sm:text-2xl md:col-span-5">
                    {job.role}
                  </span>
                  <span className="text-muted md:col-span-3">
                    {job.company}
                    {place ? <span className="mt-0.5 block text-sm text-subtle">{place}</span> : null}
                  </span>
                  <span className="hidden justify-self-end md:col-span-1 md:block" aria-hidden="true">
                    <span className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-canvas">
                      <ArrowUpRight className="arrow-ne size-4" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}

/* --------------------------------------------------------------- writing */

function LatestWriting({ posts }: { posts: PostSummary[] }) {
  const { t } = useI18n();
  return (
    <section className="container-page mt-28 sm:mt-36" aria-labelledby="writing-title">
      <Reveal>
        <SectionHeading
          index="05"
          eyebrow={t.latestWriting}
          title={t.writingHeadline}
          id="writing-title"
          action={
            <Link href="/writing" className="btn btn-secondary">
              {t.allArticles}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
          }
        />
      </Reveal>
      <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
        {posts.map((post, index) => (
          <Reveal as="li" key={post.id} delay={index * 80} className="flex">
            <PostCard post={post} className="w-full" />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
