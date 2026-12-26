"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";
import { prefetchLanguage, setLanguage, useI18n } from "@/lib/i18n/client";
import { LANGUAGES, LANGUAGE_LABELS } from "@/lib/i18n/languages";

/** Language picker. A language's dictionary starts downloading on hover. */
export function LanguageMenu() {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        // Close when keyboard focus leaves the picker.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-ghost btn-sm gap-1.5 px-2.5"
        aria-label={`${t.language}: ${LANGUAGE_LABELS[lang]}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <Languages className="size-4" aria-hidden="true" />
        <span className="font-mono text-[0.7rem] uppercase tracking-wider">{lang}</span>
      </button>

      <div
        id={panelId}
        hidden={!open}
        className="popover absolute right-0 top-full z-10 mt-2 w-56 rounded-2xl border border-line bg-surface p-1.5 shadow-lift"
      >
        <p className="eyebrow px-2.5 pb-1.5 pt-1.5">{t.language}</p>
        <ul>
          {LANGUAGES.map((code) => {
            const current = code === lang;
            return (
              <li key={code}>
                <button
                  type="button"
                  lang={code}
                  aria-current={current ? "true" : undefined}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-sunken focus-visible:bg-sunken"
                  onPointerEnter={() => prefetchLanguage(code)}
                  onFocus={() => prefetchLanguage(code)}
                  onClick={() => {
                    setOpen(false);
                    buttonRef.current?.focus();
                    void setLanguage(code);
                  }}
                >
                  <span className="flex items-center gap-3">
                    <span className="w-5 font-mono text-[0.65rem] uppercase tracking-wider text-subtle">{code}</span>
                    {LANGUAGE_LABELS[code]}
                  </span>
                  {current ? <Check className="size-4 text-accent" aria-hidden="true" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
