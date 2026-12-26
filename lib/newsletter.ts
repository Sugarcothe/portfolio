import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getJwtSecret } from "./auth";
import { escapeHtml } from "./http";
import { site } from "./site";

export const SUBSCRIBERS_COLLECTION = "subscribers";

function signingKey(): string | null {
  return process.env.NEWSLETTER_SECRET || getJwtSecret();
}

/** A stable token that proves an unsubscribe link came from one of our e-mails. */
export function unsubscribeToken(email: string): string | null {
  const key = signingKey();
  if (!key) return null;
  return createHmac("sha256", key).update(`unsubscribe:${email.trim().toLowerCase()}`).digest("base64url");
}

export function isValidUnsubscribeToken(email: string, token: string): boolean {
  const expected = unsubscribeToken(email);
  if (!expected || !token) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The confirmation page (for people) and the one-click endpoint (for mail clients). */
export function unsubscribeLinks(email: string): { page: string; oneClick: string } | null {
  const token = unsubscribeToken(email);
  if (!token) return null;
  const query = `e=${encodeURIComponent(email.trim().toLowerCase())}&t=${token}`;
  return {
    page: `${site.url}/newsletter/unsubscribe?${query}`,
    oneClick: `${site.url}/api/newsletter/unsubscribe?${query}`,
  };
}

type NewPostEmail = {
  title: string;
  excerpt: string;
  url: string;
  unsubscribeUrl: string | null;
};

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
const SERIF = "Georgia,'Times New Roman',serif";

export function renderNewPostEmail({ title, excerpt, url, unsubscribeUrl }: NewPostEmail) {
  const host = new URL(site.url).host;
  const t = escapeHtml(title);
  const e = escapeHtml(excerpt);
  const u = escapeHtml(url);
  const home = escapeHtml(site.url);
  const unsubscribe = unsubscribeUrl ? escapeHtml(unsubscribeUrl) : null;

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${t}</title>
</head>
<body style="margin:0;padding:0;background:#f4f2ed;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${e || t}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ed;">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fbfaf7;border:1px solid #e0ddd5;border-radius:16px;">
<tr><td style="padding:32px 32px 0;font-family:${MONO};font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#716e67;">
<span style="color:#151514;font-weight:700;letter-spacing:.08em;">V<span style="color:#e2522c;">|</span>E</span>&nbsp;&nbsp;&middot;&nbsp;&nbsp;New article
</td></tr>
<tr><td style="padding:20px 32px 0;font-family:${SERIF};font-size:30px;line-height:1.15;color:#151514;">${t}</td></tr>
${e ? `<tr><td style="padding:16px 32px 0;font-family:${SANS};font-size:16px;line-height:1.6;color:#5d5b56;">${e}</td></tr>` : ""}
<tr><td style="padding:28px 32px 32px;">
<a href="${u}" style="display:inline-block;background:#151514;color:#f4f2ed;text-decoration:none;font-family:${SANS};font-size:15px;font-weight:600;padding:14px 22px;border-radius:999px;">Read the article &rarr;</a>
</td></tr>
</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:20px 32px;font-family:${SANS};font-size:12px;line-height:1.6;color:#716e67;text-align:center;">
${escapeHtml(site.name)} &middot; You get this e-mail because you subscribed to new posts on <a href="${home}" style="color:#716e67;">${escapeHtml(host)}</a>.${
    unsubscribe ? ` <a href="${unsubscribe}" style="color:#716e67;">Unsubscribe</a>.` : ""
  }
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `New article from ${site.name}`,
    "",
    title,
    ...(excerpt ? ["", excerpt] : []),
    "",
    `Read it: ${url}`,
    "",
    `You get this e-mail because you subscribed to new posts on ${host}.`,
    ...(unsubscribeUrl ? [`Unsubscribe: ${unsubscribeUrl}`] : []),
  ].join("\n");

  return { html, text };
}
