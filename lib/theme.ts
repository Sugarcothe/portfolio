"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

/**
 * Theme store. The saved choice lives in localStorage under "theme"
 * ("light" or "dark"); no saved value means "follow the system".
 * The inline script in the root layout applies it before the first paint.
 */

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

const listeners = new Set<() => void>();
let preference: ThemePreference | null = null;

function readPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function systemQuery() {
  return window.matchMedia("(prefers-color-scheme: dark)");
}

function getPreference(): ThemePreference {
  if (preference === null) preference = readPreference();
  return preference;
}

function resolve(pref: ThemePreference): ResolvedTheme {
  if (pref !== "system") return pref;
  return systemQuery().matches ? "dark" : "light";
}

function applyTheme(theme: ResolvedTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

function emit() {
  for (const listener of listeners) listener();
}

function onSystemChange() {
  if (getPreference() !== "system") return;
  applyTheme(resolve("system"));
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
  preference = readPreference();
  applyTheme(resolve(preference));
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    systemQuery().addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      systemQuery().removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    }
  };
}

const getServerSnapshot = () => null;

/** The saved choice, or null while rendering on the server. */
export function useThemePreference(): ThemePreference | null {
  return useSyncExternalStore(subscribe, getPreference, getServerSnapshot);
}

/** The theme actually shown, or null while rendering on the server. */
export function useResolvedTheme(): ResolvedTheme | null {
  return useSyncExternalStore(subscribe, () => resolve(getPreference()), getServerSnapshot);
}

/**
 * Changes the theme. When the browser supports view transitions, the new
 * theme grows as a circle from `origin` (for example the button clicked).
 */
export function setThemePreference(next: ThemePreference, origin?: { x: number; y: number }) {
  const commit = () => {
    preference = next;
    try {
      if (next === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
      else window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice then lasts for this visit.
    }
    applyTheme(resolve(next));
    emit();
  };

  const changes = document.documentElement.dataset.theme !== resolve(next);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!changes || reduceMotion || typeof document.startViewTransition !== "function") {
    commit();
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => {
    flushSync(commit);
  });
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        {
          duration: 620,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {});
}
