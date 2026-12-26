import "server-only";
import { revalidatePath } from "next/cache";
import { slugify } from "./slug";
import { str } from "./http";

export type BlogInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  date: string;
  imageUrl: string | null;
};

const LIMITS = { title: 200, excerpt: 600, content: 200_000 };

/** Validates the admin editor's payload. Returns the clean values or an error message. */
export function parseBlogInput(body: Record<string, unknown>): BlogInput | { error: string } {
  const title = str(body.title);
  const excerpt = str(body.excerpt);
  const content = typeof body.content === "string" ? body.content.replace(/\r\n/g, "\n").trim() : "";
  const date = str(body.date);
  const slug = slugify(str(body.slug) || title);
  const imageUrl = str(body.imageUrl);

  if (!title || !excerpt || !content || !date) return { error: "Title, date, excerpt and content are required." };
  if (title.length > LIMITS.title) return { error: `The title must be at most ${LIMITS.title} characters.` };
  if (excerpt.length > LIMITS.excerpt) return { error: `The excerpt must be at most ${LIMITS.excerpt} characters.` };
  if (content.length > LIMITS.content) return { error: "The content is too long." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    return { error: "The date must look like YYYY-MM-DD." };
  }
  if (!slug) return { error: "The title must contain letters or digits." };
  if (imageUrl && !/^https:\/\//i.test(imageUrl)) return { error: "The image URL must start with https://." };

  return { title, slug, excerpt, content, date, imageUrl: imageUrl || null };
}

/** Refreshes every page that shows posts. */
export function revalidateBlog(...slugs: (string | null | undefined)[]) {
  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath("/sitemap.xml");
  revalidatePath("/writing/feed.xml");
  for (const slug of new Set(slugs)) {
    if (slug) revalidatePath(`/writing/${slug}`);
  }
}
