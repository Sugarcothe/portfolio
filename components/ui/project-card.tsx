"use client";

import Image from "next/image";
import { ArrowUpRight, Star } from "lucide-react";
import type { Project } from "@/lib/content";
import { formatPlace } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { ProjectArt } from "./project-art";

type ProjectCardProps = {
  project: Project;
  /** The large card in the home page grid. */
  featured?: boolean;
  className?: string;
};

/** A live product: artwork (or screenshot), what it is, where, and a link to it. */
export function ProjectCard({ project, featured = false, className = "" }: ProjectCardProps) {
  const { t, lang } = useI18n();
  // Descriptions read "Event Management Platform | Ticketing | Event Analytics":
  // the first part is the title, the rest become tags.
  const [title, ...topics] = t[project.descKey]
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  const place = formatPlace(project.place, lang, t.remote);
  const visual = "transition-transform duration-700 ease-out-expo group-hover:scale-[1.035]";

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group spotlight card flex flex-col p-2 transition-[translate,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong hover:shadow-lift ${className}`}
    >
      <div
        className={`relative overflow-hidden rounded-[1.1rem] border border-line bg-sunken ${
          featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-80 lg:flex-1" : "aspect-[16/10]"
        }`}
      >
        {project.image ? (
          <Image
            src={project.image}
            alt=""
            fill
            sizes={featured ? "(min-width: 1024px) 52rem, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 26rem, (min-width: 768px) 50vw, 100vw"}
            className={`object-cover ${visual}`}
          />
        ) : (
          <ProjectArt kind={project.art} hue={project.hue} domain={project.domain} className={`absolute inset-0 size-full ${visual}`} />
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-4 sm:px-4 sm:pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-subtle">
              {project.featured ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-accent-ink">
                    <Star className="size-3 fill-current text-accent" aria-hidden="true" />
                    {t.featured}
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              <span>{project.domain}</span>
              {place ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{place}</span>
                </>
              ) : null}
            </p>
            <h3 className={`mt-2 font-medium tracking-tight ${featured ? "text-2xl lg:text-[1.9rem] lg:leading-tight" : "text-xl"}`}>
              {title}
            </h3>
          </div>
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-canvas"
            aria-hidden="true"
          >
            <ArrowUpRight className="arrow-ne size-4" />
          </span>
        </div>
        {project.tags?.length || topics.length ? (
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
            {project.tags?.map((tag) => (
              <li key={tag} className="chip border-accent/30 bg-accent/8 text-accent-ink">
                {tag}
              </li>
            ))}
            {topics.map((topic) => (
              <li key={topic} className="chip">
                {topic}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <span className="sr-only">({t.visitSite})</span>
    </a>
  );
}
