import "server-only";
import { cache } from "react";
import type { ObjectId } from "mongodb";
import { readingMinutes } from "./format";
import { getDb, isDatabaseConfigured } from "./mongodb";

export const BLOG_COLLECTION = "blogs";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  /** "YYYY-MM-DD" */
  date: string;
  readingMinutes: number;
  likes: number;
  imageUrl: string | null;
};

export type Post = PostSummary & {
  content: string;
  /** ISO timestamp of the last edit, if any. */
  updatedAt: string | null;
};

type BlogDocument = {
  _id: ObjectId;
  title?: unknown;
  slug?: unknown;
  excerpt?: unknown;
  content?: unknown;
  date?: unknown;
  imageUrl?: unknown;
  likes?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
};

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function toIso(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString();
  return null;
}

/** The date chosen in the admin form, falling back to when the post was created. */
function displayDate(doc: BlogDocument): string {
  const chosen = text(doc.date);
  if (/^\d{4}-\d{2}-\d{2}$/.test(chosen)) return chosen;
  return (toIso(doc.createdAt) ?? "").slice(0, 10);
}

function toPost(doc: BlogDocument): Post {
  const content = text(doc.content);
  const imageUrl = text(doc.imageUrl);
  return {
    id: doc._id.toString(),
    title: text(doc.title),
    slug: text(doc.slug),
    excerpt: text(doc.excerpt),
    date: displayDate(doc),
    readingMinutes: readingMinutes(content),
    likes: typeof doc.likes === "number" && doc.likes > 0 ? Math.floor(doc.likes) : 0,
    imageUrl: /^https?:\/\//i.test(imageUrl) ? imageUrl : null,
    content,
    updatedAt: toIso(doc.updatedAt),
  };
}

/** The listing fields of a post, without its body. */
export function toSummary(post: Post): PostSummary {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    date: post.date,
    readingMinutes: post.readingMinutes,
    likes: post.likes,
    imageUrl: post.imageUrl,
  };
}

/** All published posts, newest first. Empty when the database is not configured or unreachable. */
export const getPosts = cache(async (): Promise<PostSummary[]> => {
  if (!isDatabaseConfigured()) return [];
  try {
    const db = await getDb();
    const docs = await db
      .collection<BlogDocument>(BLOG_COLLECTION)
      .find({}, { projection: { content: 1, title: 1, slug: 1, excerpt: 1, date: 1, imageUrl: 1, likes: 1, createdAt: 1 } })
      .sort({ createdAt: -1, _id: -1 })
      .toArray();
    return (
      docs
        .map(toPost)
        .filter((post) => post.slug && post.title)
        // Newest first by the date shown on each post; the query order breaks ties.
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(toSummary)
    );
  } catch (error) {
    console.error("[blog] Could not load posts:", error instanceof Error ? error.message : error);
    return [];
  }
});

/** One post by slug, or null. */
export const getPost = cache(async (slug: string): Promise<Post | null> => {
  if (!isDatabaseConfigured() || !slug) return null;
  try {
    const db = await getDb();
    const doc = await db.collection<BlogDocument>(BLOG_COLLECTION).findOne({ slug });
    if (!doc) return null;
    const post = toPost(doc);
    return post.title ? post : null;
  } catch (error) {
    console.error("[blog] Could not load post:", error instanceof Error ? error.message : error);
    return null;
  }
});
