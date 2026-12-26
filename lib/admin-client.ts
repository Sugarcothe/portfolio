"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

/**
 * The admin session, in the browser.
 *
 * Signing in returns a token (a JWT, valid for 7 days) that is kept in
 * localStorage and sent as a Bearer header to the admin API routes. Those
 * routes check it on every request, so the code here only decides what the
 * admin pages show: it is not what protects the data.
 */

export const ADMIN_TOKEN_KEY = "adminToken";
export const ADMIN_LOGIN_PATH = "/admin/login";
export const ADMIN_HOME_PATH = "/admin/dashboard";

const listeners = new Set<() => void>();

/** Tokens the server accepted during this visit, with the account's email. */
const verified = new Map<string, string>();

function emit() {
  for (const listener of listeners) listener();
}

export function getAdminToken(): string | null {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAdminToken(token: string) {
  try {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } catch {
    // Storage is unavailable (private mode, for example), so the session cannot be kept.
  }
  emit();
}

/** Signs out here and in every other open admin tab. */
export function clearAdminToken() {
  try {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  } catch {
    // Nothing was stored.
  }
  verified.clear();
  emit();
}

function onStorage(event: StorageEvent) {
  if (event.key === null || event.key === ADMIN_TOKEN_KEY) emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

const getServerToken = () => undefined;

/** The saved token: undefined until the page has hydrated, null when signed out. */
export function useAdminToken(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(subscribe, getAdminToken, getServerToken);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** The `error` an API route sent back, or the fallback. */
export function errorMessage(body: unknown, fallback: string): string {
  return text(asRecord(body)?.error) || fallback;
}

/** The `message` an API route sent back, if any. */
export function responseMessage(body: unknown): string {
  return text(asRecord(body)?.message);
}

/** A string field of a JSON response, or "". */
export function responseField(body: unknown, key: string): string {
  return text(asRecord(body)?.[key]);
}

/** A whole-number field of a JSON response, or 0. */
export function responseCount(body: unknown, key: string): number {
  const value = asRecord(body)?.[key];
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/**
 * fetch() for the admin API routes. It sends the token, and forgets it when
 * the server answers 401 (expired or revoked), which takes every admin page
 * back to the sign-in page.
 */
export async function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const token = getAdminToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(input, { cache: "no-store", ...init, headers });
  if (response.status === 401) clearAdminToken();
  return response;
}

/* ------------------------------------------------------------- session */

export type AdminSession =
  | { status: "checking" }
  | { status: "ready"; email: string }
  | { status: "error"; message: string; retry: () => void };

type Outcome = { token: string; attempt: number; error: string };

const CHECKING: AdminSession = { status: "checking" };

function verifiedEmail(body: unknown): string | null {
  const data = asRecord(body);
  if (data?.valid !== true) return null;
  return text(asRecord(data.user)?.email);
}

/**
 * Checks the saved token with the server once per visit. Visitors without a
 * token, and tokens the server turns down, go to the sign-in page.
 */
export function useAdminSession(): AdminSession {
  const router = useRouter();
  const token = useAdminToken();
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState<Outcome | null>(null);
  const [, setChecked] = useState(0);

  useEffect(() => {
    if (token === undefined) return;
    if (token === null) {
      router.replace(ADMIN_LOGIN_PATH);
      return;
    }
    if (verified.has(token)) return;

    const controller = new AbortController();
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (controller.signal.aborted) return;
        if (response.status === 401) {
          clearAdminToken();
          return;
        }
        const email = verifiedEmail(body);
        if (response.ok && email !== null) {
          verified.set(token, email);
          setChecked((n) => n + 1);
        } else {
          setFailure({ token, attempt, error: errorMessage(body, "Your session could not be checked.") });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setFailure({ token, attempt, error: "The server could not be reached. Check your connection." });
        }
      });
    return () => controller.abort();
  }, [token, attempt, router]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  if (!token) return CHECKING;
  const email = verified.get(token);
  if (email !== undefined) return { status: "ready", email };
  if (failure && failure.token === token && failure.attempt === attempt) {
    return { status: "error", message: failure.error, retry };
  }
  return CHECKING;
}

/* ---------------------------------------------------------------- data */

export type Resource<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string };

const LOADING = { status: "loading" } as const;

/**
 * Loads JSON from an API route with the admin token. `read` turns the body
 * into the data; define it outside the component so it stays the same
 * function. During a reload the previous result stays on screen and
 * `refreshing` is true.
 */
export function useAdminResource<T>(url: string, read: (body: unknown) => T) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ version: number; value: Resource<T> } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    adminFetch(url, { signal: controller.signal })
      .then(async (response) => {
        const body: unknown = await response.json().catch(() => null);
        if (controller.signal.aborted) return;
        let value: Resource<T>;
        if (!response.ok) {
          value = { status: "error", message: errorMessage(body, `The request failed (${response.status}).`) };
        } else {
          try {
            value = { status: "ready", data: read(body) };
          } catch {
            value = { status: "error", message: "The server sent something unexpected." };
          }
        }
        setResult({ version, value });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({ version, value: { status: "error", message: "The server could not be reached." } });
        }
      });
    return () => controller.abort();
  }, [url, read, version]);

  const reload = useCallback(() => setVersion((n) => n + 1), []);

  return {
    state: result ? result.value : (LOADING as Resource<T>),
    refreshing: result !== null && result.version !== version,
    reload,
  };
}

/* --------------------------------------------------------------- shapes */

export type AdminPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  /** "YYYY-MM-DD" */
  date: string;
  imageUrl: string;
  likes: number;
};

export type Subscriber = {
  id: string;
  email: string;
  /** ISO timestamp, or "" when unknown. */
  subscribedAt: string;
};

const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;

/** Reads /api/blog/list: every post, newest first by the date shown on the site. */
export function readPosts(body: unknown): AdminPost[] {
  const list = asRecord(body)?.blogs;
  if (!Array.isArray(list)) return [];
  const posts: AdminPost[] = [];
  for (const item of list) {
    const doc = asRecord(item);
    const id = text(doc?._id);
    if (!doc || !id) continue;
    const chosen = text(doc.date);
    posts.push({
      id,
      title: text(doc.title),
      slug: text(doc.slug),
      excerpt: text(doc.excerpt),
      content: text(doc.content),
      date: (ISO_DAY.test(chosen) ? chosen : text(doc.createdAt)).slice(0, 10),
      imageUrl: text(doc.imageUrl),
      likes: typeof doc.likes === "number" && doc.likes > 0 ? Math.floor(doc.likes) : 0,
    });
  }
  // The list arrives newest-created first; a stable sort keeps that order for equal dates.
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

/** Reads /api/newsletter/list: active subscribers, newest first. */
export function readSubscribers(body: unknown): Subscriber[] {
  const list = asRecord(body)?.subscribers;
  if (!Array.isArray(list)) return [];
  const subscribers: Subscriber[] = [];
  for (const item of list) {
    const doc = asRecord(item);
    const email = text(doc?.email);
    if (!doc || !email) continue;
    const at = text(doc.subscribedAt);
    subscribers.push({
      id: text(doc._id) || email,
      email,
      subscribedAt: at && !Number.isNaN(Date.parse(at)) ? at : "",
    });
  }
  return subscribers;
}

/** Today's date where the browser is, as "YYYY-MM-DD". */
export function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
