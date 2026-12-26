"use client";

import { useEffect } from "react";

/**
 * Page-wide effects, set up once for the whole site:
 * - scroll reveal for `[data-reveal]` blocks (content already on screen when
 *   the page loads is left alone, so nothing visible ever disappears);
 * - the cursor-following glow on `.spotlight` cards.
 */
export function PageEffects() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
    );

    const scan = (initial: boolean) => {
      const blocks = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed]):not([data-watched])");
      for (const block of blocks) {
        if (initial && block.getBoundingClientRect().top < window.innerHeight) {
          block.setAttribute("data-revealed", "");
          continue;
        }
        block.setAttribute("data-watched", "");
        observer.observe(block);
      }
    };

    // Blocks already in view stay visible; only then may the rest be hidden.
    scan(true);
    root.classList.add("js-reveal");

    // Pages rendered later (client-side navigation) bring new blocks.
    let frame = 0;
    const mutations = new MutationObserver(() => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          scan(false);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      root.classList.remove("js-reveal");
      for (const block of document.querySelectorAll("[data-watched]")) block.removeAttribute("data-watched");
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;

    const apply = () => {
      frame = 0;
      const event = last;
      if (!event || !(event.target instanceof Element)) return;
      const card = event.target.closest<HTMLElement>(".spotlight");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      last = event;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
