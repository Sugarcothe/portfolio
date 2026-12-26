import type { CSSProperties, ElementType, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Delay in milliseconds, to stagger neighbours. */
  delay?: number;
  className?: string;
  as?: ElementType;
  id?: string;
};

/**
 * Fades its content in when it scrolls into view (see PageEffects and the
 * `[data-reveal]` rules in globals.css). Without JavaScript it is simply visible.
 */
export function Reveal({ children, delay = 0, className, as: Tag = "div", id }: RevealProps) {
  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;
  return (
    <Tag data-reveal="" id={id} className={className} style={style}>
      {children}
    </Tag>
  );
}

/** Delay for the `.rise` entrance animation, to stagger the top of a page. */
export function riseDelay(ms: number): CSSProperties {
  return { "--delay": `${ms}ms` } as CSSProperties;
}
