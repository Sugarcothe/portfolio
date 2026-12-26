"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

/** Appears after some scrolling; its ring fills as the page is read. */
export function BackToTop() {
  const { t } = useI18n();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      button.style.setProperty("--progress", progress.toFixed(4));
      const visible = window.scrollY > 640;
      button.toggleAttribute("data-visible", visible);
      button.tabIndex = visible ? 0 : -1;
      button.setAttribute("aria-hidden", visible ? "false" : "true");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className="back-to-top"
      aria-label={t.backToTop}
      aria-hidden="true"
      tabIndex={-1}
      onClick={() => {
        window.scrollTo({ top: 0 });
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
    >
      <svg viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="22" cy="22" r="20" className="back-to-top-track" />
        <circle cx="22" cy="22" r="20" className="back-to-top-ring" />
      </svg>
      <ArrowUp className="relative size-4" aria-hidden="true" />
    </button>
  );
}
