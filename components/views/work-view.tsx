"use client";

import { Award, Cloud, CodeXml, Database, Network, ShieldCheck, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useSite } from "@/components/site/site-context";
import { CtaBand } from "@/components/ui/cta-band";
import { PageHero } from "@/components/ui/page-hero";
import { ProjectCard } from "@/components/ui/project-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { certificates, jobs, projects, type CertificateIcon, type Job } from "@/lib/content";
import { formatMonth, formatPlace } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/languages";

const CERTIFICATE_ICONS: Record<CertificateIcon, LucideIcon> = {
  cloud: Cloud,
  code: CodeXml,
  network: Network,
  shield: ShieldCheck,
  database: Database,
  award: Award,
};

const pad = (n: number) => String(n).padStart(2, "0");

export function WorkView() {
  const { t } = useI18n();
  const { years } = useSite();
  const sections = [
    { href: "#experience", label: t.workExperienceTitle, count: jobs.length },
    { href: "#projects", label: t.liveProjects, count: projects.length },
    { href: "#certificates", label: t.certificates, count: certificates.length },
  ];

  return (
    <>
      <PageHero eyebrow={t.work} title={t.workPageTitle} intro={fmt(t.workIntro, { years })}>
        <nav aria-label={t.onThisPage}>
          <ul className="flex flex-wrap gap-2">
            {sections.map((section) => (
              <li key={section.href}>
                <a
                  href={section.href}
                  className="inline-flex h-10 items-center gap-2.5 rounded-full border border-line bg-surface pl-4 pr-1.5 text-sm text-muted shadow-soft transition-colors hover:border-line-strong hover:text-ink"
                >
                  {section.label}
                  <span className="grid h-7 min-w-7 place-items-center rounded-full bg-sunken px-2 font-mono text-xs text-ink">
                    {section.count}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHero>

      <section id="experience" aria-labelledby="experience-title" className="container-page mt-10 sm:mt-14">
        <Reveal>
          <SectionHeading index="01" eyebrow={t.workExperienceTitle} title={t.experienceTitle} id="experience-title" />
        </Reveal>
        <ol className="mt-12 space-y-5 lg:mt-16">
          {jobs.map((job, index) => (
            <JobEntry key={job.id} job={job} index={index} />
          ))}
        </ol>
      </section>

      <section id="projects" aria-labelledby="projects-title" className="container-page mt-28 sm:mt-36">
        <Reveal>
          <SectionHeading
            index="02"
            eyebrow={t.liveProjects}
            title={t.workTitle}
            intro={t.projectsIntro}
            id="projects-title"
          />
        </Reveal>
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-16">
          {projects.map((project, index) => (
            <Reveal as="li" key={project.id} delay={(index % 2) * 90} className="flex">
              <ProjectCard project={project} className="w-full" />
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="certificates" aria-labelledby="certificates-title" className="container-page mt-28 sm:mt-36">
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow={t.certificates}
            title={t.certificatesTitle}
            intro={t.certificatesIntro}
            id="certificates-title"
          />
        </Reveal>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {certificates.map((certificate, index) => {
            // Entries read "Name | Issuer"; most have no issuer.
            const [name, issuer] = t[certificate.key].split("|").map((part) => part.trim());
            const Icon = CERTIFICATE_ICONS[certificate.icon];
            return (
              <Reveal
                as="li"
                key={certificate.key}
                delay={(index % 3) * 70}
                className="spotlight card flex items-start gap-4 p-5 sm:p-6"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-canvas text-accent">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="font-medium leading-snug tracking-tight">{name}</p>
                  {issuer ? <p className="mt-1.5 font-mono text-xs text-subtle">{issuer}</p> : null}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </section>

      <CtaBand />
    </>
  );
}

function JobEntry({ job, index }: { job: Job; index: number }) {
  const { t, lang } = useI18n();
  const place = formatPlace(job.place, lang, t.remote);
  const current = job.end === null;

  return (
    <Reveal as="li" id={job.id} className="grid gap-5 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4 lg:col-span-3">
        <div className="md:sticky md:top-28 md:pt-7">
          <p className="font-mono text-sm text-ink">
            {formatMonth(job.start, lang)} - {job.end ? formatMonth(job.end, lang) : t.present}
          </p>
          {place ? <p className="mt-2 text-sm text-muted">{place}</p> : null}
          {current ? (
            <span className="chip mt-4">
              {t.currentRole}
            </span>
          ) : null}
        </div>
      </div>

      <article className="card p-6 sm:p-8 md:col-span-8 lg:col-span-9">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h3 className="text-title">{job.role}</h3>
            <p className="mt-1.5 text-muted">{job.company}</p>
          </div>
          <span className="pt-1.5 font-mono text-xs text-subtle">{pad(index + 1)}</span>
        </div>
        <ul className="mt-7 space-y-3.5">
          {job.responsibilities.map((key) => (
            <li key={key} className="flex gap-3.5 leading-relaxed text-muted">
              <span className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              <span>{t[key]}</span>
            </li>
          ))}
        </ul>
        <ul className="mt-8 flex flex-wrap gap-1.5 border-t border-line pt-6" aria-label={t.techStack}>
          {job.stack.map((item) => (
            <li key={item} className="chip">
              {item}
            </li>
          ))}
        </ul>
      </article>
    </Reveal>
  );
}
