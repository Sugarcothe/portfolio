import { getPosts } from "@/lib/blog";
import { escapeHtml } from "@/lib/http";
import { FEED } from "@/lib/seo";
import { site } from "@/lib/site";

// Built once, then refreshed at most every five minutes, like the article list.
export const dynamic = "force-static";
export const revalidate = 300;

const MAX_ITEMS = 50;

/** "2025-03-07" → an RFC 822 date, as RSS expects; null when the date is unusable. */
function rssDate(day: string): string | null {
  const time = Date.parse(`${day}T09:00:00Z`);
  return Number.isNaN(time) ? null : new Date(time).toUTCString();
}

export async function GET() {
  const posts = (await getPosts()).slice(0, MAX_ITEMS);
  const feedUrl = `${site.url}${FEED.url}`;
  const lastBuild = posts.length ? rssDate(posts[0].date) : null;

  const items = posts.map((post) => {
    const link = `${site.url}/writing/${encodeURIComponent(post.slug)}`;
    const published = rssDate(post.date);
    return [
      "    <item>",
      `      <title>${escapeHtml(post.title)}</title>`,
      `      <link>${escapeHtml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeHtml(link)}</guid>`,
      published ? `      <pubDate>${published}</pubDate>` : null,
      post.excerpt ? `      <description>${escapeHtml(post.excerpt)}</description>` : null,
      "    </item>",
    ]
      .filter(Boolean)
      .join("\n");
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeHtml(FEED.title)}</title>`,
    `    <link>${escapeHtml(`${site.url}/writing`)}</link>`,
    `    <description>${escapeHtml(`Articles by ${site.name}, ${site.role}.`)}</description>`,
    "    <language>en-gb</language>",
    lastBuild ? `    <lastBuildDate>${lastBuild}</lastBuildDate>` : null,
    `    <atom:link href="${escapeHtml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...items,
    "  </channel>",
    "</rss>",
  ]
    .filter(Boolean)
    .join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
