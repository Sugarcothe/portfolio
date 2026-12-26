import type { ReactNode } from "react";
import { Accent } from "@/components/accent";
import { riseDelay } from "@/components/reveal";

/** Grid lines and a soft accent light behind the top of a page. */
export function HeroBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div className="bg-grid absolute inset-0" />
      <div className="hero-glow absolute left-1/2 top-[-26rem] h-[46rem] w-[min(80rem,180vw)] -translate-x-1/2" />
    </div>
  );
}

type PageHeroProps = {
  eyebrow: string;
  /** Page heading; *marked* words get the accent style. */
  title: string;
  intro?: ReactNode;
  /** Shown under the introduction, e.g. buttons or links within the page. */
  children?: ReactNode;
};

/** The top of an inner page: eyebrow, large heading, introduction. */
export function PageHero({ eyebrow, title, intro, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-page pb-12 pt-32 sm:pb-16 sm:pt-44">
        <p className="rise eyebrow flex items-center gap-3">
          <span className="h-px w-8 bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="rise text-display mt-6 max-w-4xl" style={riseDelay(70)}>
          <Accent text={title} />
        </h1>
        {intro ? (
          <p
            className="rise mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed"
            style={riseDelay(140)}
          >
            {intro}
          </p>
        ) : null}
        {children ? (
          <div className="rise mt-10" style={riseDelay(210)}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
