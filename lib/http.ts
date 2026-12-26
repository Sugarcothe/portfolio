import "server-only";
import { NextResponse } from "next/server";

/** Parses a JSON object body; returns null for anything else (bad JSON, arrays, primitives). */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** A trimmed string, or "" when the value is not a string. */
export function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export function notFound(error = "Not found") {
  return NextResponse.json({ error }, { status: 404 });
}

export function serviceUnavailable(error = "This feature is not configured yet.") {
  return NextResponse.json({ error }, { status: 503 });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

/** Escapes text for safe use inside HTML (e-mail bodies). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
