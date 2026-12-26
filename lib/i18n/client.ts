"use client";

import { useSyncExternalStore } from "react";
import { en, type Dict } from "./en";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  isLanguage,
  type Language,
} from "./languages";

/**
 * Client-side language store.
 *
 * The server always renders English. On the client, the visitor's saved
 * language is read from localStorage and its dictionary is loaded on demand,
 * so a visitor only downloads the language they use. Until it arrives the
 * page keeps showing English; the inline script in the root layout hides the
 * page meanwhile (see `html[data-i18n="pending"]` in globals.css) so there is
 * no flash of the wrong language.
 */

const loaders: Record<Language, () => Promise<Dict>> = {
  en: () => Promise.resolve(en),
  es: () => import("./es").then((m) => m.es),
  fr: () => import("./fr").then((m) => m.fr),
  de: () => import("./de").then((m) => m.de),
  it: () => import("./it").then((m) => m.it),
  pt: () => import("./pt").then((m) => m.pt),
};

export type I18n = {
  /** The language the page is currently rendered in. */
  lang: Language;
  /** The dictionary for `lang`. */
  t: Dict;
  /** True while the requested language is still downloading (English is shown meanwhile). */
  pending: boolean;
};

const SERVER_STATE: I18n = { lang: DEFAULT_LANGUAGE, t: en, pending: false };

const dictionaries: Partial<Record<Language, Dict>> = { en };
const inflight = new Map<Language, Promise<Dict>>();
const listeners = new Set<() => void>();

/** The language the visitor asked for; read lazily from storage. */
let requested: Language | null = null;
let state: I18n = SERVER_STATE;

function readStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function getRequestedLanguage(): Language {
  if (requested === null) requested = readStoredLanguage();
  return requested;
}

function getSnapshot(): I18n {
  const want = getRequestedLanguage();
  const dict = dictionaries[want];
  const lang = dict ? want : DEFAULT_LANGUAGE;
  const t = dict ?? en;
  const pending = !dict;
  // Keep the same object while nothing changed: React compares snapshots by identity.
  if (lang !== state.lang || t !== state.t || pending !== state.pending) state = { lang, t, pending };
  return state;
}

function getServerSnapshot(): I18n {
  return SERVER_STATE;
}

function emit() {
  for (const listener of listeners) listener();
}

/** Loads (once) and caches the dictionary for a language. */
export function loadLanguage(lang: Language): Promise<Dict> {
  const ready = dictionaries[lang];
  if (ready) return Promise.resolve(ready);

  let promise = inflight.get(lang);
  if (!promise) {
    promise = loaders[lang]().then(
      (dict) => {
        dictionaries[lang] = dict;
        inflight.delete(lang);
        return dict;
      },
      (error: unknown) => {
        inflight.delete(lang);
        throw error;
      },
    );
    inflight.set(lang, promise);
  }
  return promise;
}

/** Makes sure the requested language's dictionary is loaded, then notifies. */
function syncRequested() {
  const want = getRequestedLanguage();
  if (dictionaries[want]) {
    emit();
    return;
  }
  loadLanguage(want).then(emit, () => {
    // The dictionary could not be downloaded (offline, for example):
    // stay in English for this visit rather than keep the page hidden.
    requested = DEFAULT_LANGUAGE;
    emit();
  });
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== LANGUAGE_STORAGE_KEY) return;
  requested = readStoredLanguage();
  syncRequested();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", onStorage);
    const want = getRequestedLanguage();
    if (!dictionaries[want]) syncRequested();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** The current language and its dictionary. */
export function useI18n(): I18n {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Switches language: loads the dictionary first, then re-renders in one step. */
export async function setLanguage(lang: Language): Promise<void> {
  try {
    await loadLanguage(lang);
  } catch {
    return;
  }
  requested = lang;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this visit.
  }
  document.documentElement.lang = lang;
  emit();
}

/** Starts downloading a language in the background, e.g. when its menu item is hovered. */
export function prefetchLanguage(lang: Language) {
  loadLanguage(lang).catch(() => {});
}
