"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, CircleAlert, X, type LucideIcon } from "lucide-react";

/** The title block at the top of every admin page. */
export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="rise flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-3 text-[clamp(2rem,1.5vw+1.5rem,2.85rem)] font-medium leading-[1.04] tracking-[-0.035em]">
          {title}
        </h1>
        {description ? <p className="mt-3 leading-relaxed text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2 md:shrink-0">{actions}</div> : null}
    </header>
  );
}

/** One headline number: label, value, a line of context and an optional link. */
export function StatTile({
  label,
  value,
  detail,
  icon: Icon,
  href,
  linkLabel,
}: {
  label: string;
  /** null while loading. */
  value: string | null;
  detail: ReactNode;
  icon: LucideIcon;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="card flex flex-col p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">{label}</p>
        <span className="grid size-9 place-items-center rounded-xl bg-sunken text-subtle">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 text-[2.75rem] font-semibold leading-none tracking-[-0.045em]">
        {value ?? <span className="block h-11 w-20 animate-pulse rounded-lg bg-sunken" aria-label="Loading" />}
      </p>
      <p className="mt-3 min-h-5 text-sm text-subtle">{detail}</p>
      {href && linkLabel ? (
        <Link
          href={href}
          className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink"
        >
          <span className="link-underline">{linkLabel}</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  );
}

/** A quiet placeholder for lists with nothing in them yet. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl border border-line bg-canvas text-subtle">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="mt-5 font-medium">{title}</p>
      {children ? <div className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{children}</div> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

/** A failed request, with a way to try again. */
export function LoadError({ message, onRetry, busy }: { message: string; onRetry: () => void; busy?: boolean }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center" role="alert">
      <CircleAlert className="size-6 text-accent-ink" aria-hidden="true" />
      <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">{message}</p>
      <button type="button" onClick={onRetry} disabled={busy} className="btn btn-secondary btn-sm mt-5">
        Try again
      </button>
    </div>
  );
}

export type Notice = { tone: "success" | "error"; text: string };

/** A message for the toast. Successes fade after a few seconds; errors stay until dismissed. */
export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (!notice || notice.tone === "error") return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice] as const;
}

export function NoticeToast({ notice, onDismiss }: { notice: Notice | null; onDismiss: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4 sm:bottom-7"
    >
      {notice ? (
        <div className="pointer-events-auto flex max-w-lg animate-[pop_0.35s_var(--ease-out)] items-start gap-3 rounded-2xl border border-line bg-surface py-3 pl-4 pr-2 shadow-lift">
          {notice.tone === "success" ? (
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-ink text-canvas">
              <Check className="size-3" strokeWidth={3} aria-hidden="true" />
            </span>
          ) : (
            <CircleAlert className="mt-0.5 size-5 shrink-0 text-accent-ink" aria-hidden="true" />
          )}
          <p className="py-px text-sm leading-relaxed">{notice.text}</p>
          <button
            type="button"
            onClick={onDismiss}
            className="btn btn-ghost btn-icon -my-1.5 size-8 shrink-0"
            aria-label="Dismiss"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** A labelled form control, with an optional note under it. */
export function FieldRow({
  label,
  htmlFor,
  aside,
  note,
  children,
}: {
  label: string;
  htmlFor: string;
  aside?: ReactNode;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor={htmlFor} className="text-sm font-medium">
          {label}
        </label>
        {aside ? <span className="font-mono text-xs text-subtle">{aside}</span> : null}
      </div>
      {children}
      {note ? <div className="mt-2 text-xs leading-relaxed text-subtle">{note}</div> : null}
    </div>
  );
}
