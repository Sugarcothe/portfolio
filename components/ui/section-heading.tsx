import type { ReactNode } from "react";
import { Accent } from "@/components/accent";

type SectionHeadingProps = {
  /** Section number, e.g. "01". */
  index?: string;
  eyebrow: string;
  /** Heading text; *marked* words get the accent style. */
  title: string;
  intro?: ReactNode;
  /** A link or button shown at the end of the row on wide screens. */
  action?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
  className?: string;
};

export function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
  action,
  id,
  as: Heading = "h2",
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-3xl">
        <p className="eyebrow flex items-center gap-3">
          {index ? (
            <>
              <span className="text-accent">{index}</span>
              <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
            </>
          ) : null}
          <span>{eyebrow}</span>
        </p>
        <Heading id={id} className={`mt-5 ${Heading === "h1" ? "text-display" : "text-headline"}`}>
          <Accent text={title} />
        </Heading>
        {intro ? <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
