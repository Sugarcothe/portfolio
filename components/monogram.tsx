/** The V|E monogram. Strokes follow the text colour; the divider uses the accent. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" focusable="false">
      <path
        d="M7 10.5 L10.25 21.5 L13.5 10.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 8.75 V23.25" stroke="var(--c-accent)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M25 10.5 H19 V21.5 H25 M19 16 H23.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The monogram on its ink tile, as used in the header and footer. */
export function MonogramTile({ className = "size-9" }: { className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-[11px] bg-ink text-canvas shadow-soft ${className}`}
      aria-hidden="true"
    >
      <Monogram className="size-[72%]" />
    </span>
  );
}
