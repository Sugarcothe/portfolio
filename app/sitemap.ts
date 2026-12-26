import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { site } from "@/lib/site";

// New articles appear in the sitemap within the hour.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  const latestPost = posts.find((post) => post.date)?.date;

  return [
    { url: `${site.url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/work`, changeFrequency: "monthly", priority: 0.8 },
    {
      url: `${site.url}/writing`,
      ...(latestPost ? { lastModified: latestPost } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    { url: `${site.url}/contact`, changeFrequency: "yearly", priority: 0.6 },
    ...posts.map((post) => ({
      url: `${site.url}/writing/${encodeURIComponent(post.slug)}`,
      ...(post.date ? { lastModified: post.date } : {}),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
