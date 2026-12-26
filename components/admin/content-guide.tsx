import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  FolderKanban,
  Images,
  Languages,
  Newspaper,
  Settings2,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { riseDelay } from "@/components/reveal";
import { AdminPageHeader } from "./ui";
import { certificates, CAREER_START, getYearsOfExperience, jobs, projects, services, stack } from "@/lib/content";
import { LANGUAGES, LANGUAGE_LABELS } from "@/lib/i18n/languages";
import { site } from "@/lib/site";

function Path({ children }: { children: ReactNode }) {
  return <code className="rounded-md border border-line bg-canvas px-1.5 py-0.5 font-mono text-[0.8em] text-ink">{children}</code>;
}

function Guide({
  icon: Icon,
  title,
  file,
  facts,
  children,
}: {
  icon: LucideIcon;
  title: string;
  file: string;
  facts?: string[];
  children: ReactNode;
}) {
  return (
    <section className="card flex flex-col p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-10 place-items-center rounded-xl bg-sunken text-muted">
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="truncate font-mono text-xs text-subtle">{file}</span>
      </div>
      <h2 className="mt-5 text-lg font-medium tracking-tight">{title}</h2>
      {facts && facts.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {facts.map((fact) => (
            <li key={fact} className="chip">
              {fact}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">{children}</div>
    </section>
  );
}

/** Where each part of the public site is edited. The data shown is read live from the code. */
export function ContentGuide() {
  const featured = projects.filter((project) => project.featured).length;
  const withImages = projects.filter((project) => project.image).length;
  const current = jobs.filter((job) => job.end === null).length;

  return (
    <>
      <AdminPageHeader
        eyebrow="Site content"
        title={
          <>
            Where everything <span className="accent">lives</span>.
          </>
        }
        description="Your profile, work history and projects are part of the code, so they load instantly and are checked before every deploy. Here is the file for each part of the site."
      />

      <div className="rise mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3" style={riseDelay(80)}>
        <Guide icon={UserRound} title="Profile" file="lib/site.ts" facts={[site.role, site.location]}>
          <p>Your name, role, location, time zone, booking link and social profiles.</p>
          <p>
            Only GitHub is listed under <Path>socials</Path>. LinkedIn and X already have icons: add an entry with the
            same shape and it appears in the footer and on the contact page.
          </p>
        </Guide>

        <Guide
          icon={BriefcaseBusiness}
          title="Experience"
          file="lib/content.ts"
          facts={[`${jobs.length} roles`, `${current} current`, `${getYearsOfExperience()}+ years`]}
        >
          <p>
            Each entry in <Path>jobs</Path> has a role, company, place and dates as <Path>YYYY-MM</Path>. Set{" "}
            <Path>end: null</Path> for the job you’re in now.
          </p>
          <p>
            Years of experience count up on their own from <Path>CAREER_START</Path> ({CAREER_START}).
            Responsibilities are dictionary keys, translated in <Path>lib/i18n</Path>.
          </p>
        </Guide>

        <Guide
          icon={FolderKanban}
          title="Projects"
          file="lib/content.ts"
          facts={[`${projects.length} projects`, `${featured} featured`, `${withImages} with screenshots`]}
        >
          <p>
            Add to <Path>projects</Path> with a link, tags and a description key. <Path>featured: true</Path> puts a
            project on the home page.
          </p>
          <p>
            For a screenshot, save a 16:10 image in <Path>public/images</Path> and set <Path>image</Path>; without
            one, the card draws its own artwork.
          </p>
        </Guide>

        <Guide
          icon={BadgeCheck}
          title="Certifications, services and stack"
          file="lib/content.ts"
          facts={[`${certificates.length} certificates`, `${services.length} services`, `${stack.length} tools`]}
        >
          <p>
            <Path>certificates</Path>, <Path>services</Path> and <Path>stack</Path> feed the Work and home pages. Pick
            an icon from the names listed next to each type.
          </p>
        </Guide>

        <Guide
          icon={Languages}
          title="Words and translations"
          file="lib/i18n/"
          facts={LANGUAGES.map((lang) => LANGUAGE_LABELS[lang])}
        >
          <p>
            Every sentence on the site lives in <Path>en.ts</Path>, with a translation in each other language file.
            TypeScript flags any key a language is missing.
          </p>
          <p>
            Wrap a word in <Path>*asterisks*</Path> in a heading to set it in the accent typeface.
          </p>
        </Guide>

        <Guide icon={Images} title="Images" file="public/images/" facts={["portrait2.webp", "avatar.webp", "portrait-og.png"]}>
          <p>
            <Path>portrait2.webp</Path> is on the home page, <Path>avatar.webp</Path> beside each article, and{" "}
            <Path>portrait-og.png</Path> in link previews. Replace a file with one of the same name and shape.
          </p>
        </Guide>

        <Guide icon={Newspaper} title="Articles and subscribers" file="In this admin">
          <p>Articles, likes and newsletter readers are kept in the database, so they change without a deploy.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/admin/blog" className="group inline-flex items-center gap-1 font-medium text-ink">
              <span className="link-underline">Articles</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link href="/admin/subscribers" className="group inline-flex items-center gap-1 font-medium text-ink">
              <span className="link-underline">Subscribers</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </p>
        </Guide>

        <Guide icon={Settings2} title="Settings and keys" file=".env.local">
          <p>
            The site address, database, email, contact form and image uploads are set with environment variables. Each
            one is described in <Path>.env.example</Path>; set the same values with your host.
          </p>
        </Guide>
      </div>

      <section
        aria-labelledby="publish-title"
        className="rise mt-4 rounded-[1.5rem] border border-line bg-sunken/60 p-6 sm:p-8"
        style={riseDelay(160)}
      >
        <h2 id="publish-title" className="font-medium tracking-tight">
          Publishing a change
        </h2>
        <ol className="mt-5 grid gap-5 sm:grid-cols-3">
          {[
            ["Edit", "Change the file in your editor."],
            ["Check", <>Run <Path>npm run dev</Path> and look at the page.</>],
            ["Ship", "Commit and push. The host rebuilds the site in a minute or two."],
          ].map(([step, text], index) => (
            <li key={String(step)} className="flex gap-4">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong bg-surface font-mono text-xs">
                {index + 1}
              </span>
              <span className="text-sm leading-relaxed text-muted">
                <span className="block font-medium text-ink">{step}</span>
                {text}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
