import { Fragment } from "react";

const MARKED = /\*([^*]+)\*/g;

/**
 * Renders dictionary text, setting the *marked* words in the italic accent
 * style: "I build *reliable* software" puts "reliable" in the serif italic.
 */
export function Accent({ text }: { text: string }) {
  const parts = text.split(MARKED);
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <em key={index} className="accent">
            {part}
          </em>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}

/** The same text without the accent markers, for titles and labels. */
export function plain(text: string): string {
  return text.replace(MARKED, "$1");
}
