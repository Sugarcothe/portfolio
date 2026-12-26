import type { Metadata } from "next";
import { WritingView } from "@/components/views/writing-view";
import { getPosts } from "@/lib/blog";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// Picks up newly published articles within five minutes.
export const revalidate = 300;

const DESCRIPTION = `Articles by ${site.name} on software architecture, delivery, cloud infrastructure and running software in production.`;

export function generateMetadata(): Metadata {
  return pageMetadata({ title: "Writing", description: DESCRIPTION, path: "/writing" });
}

export default async function WritingPage() {
  const posts = await getPosts();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${site.url}/writing#blog`,
    name: `${site.name} — Writing`,
    description: DESCRIPTION,
    url: `${site.url}/writing`,
    inLanguage: "en",
    author: { "@type": "Person", name: site.name, url: site.url },
    blogPost: posts.slice(0, 20).map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${site.url}/writing/${post.slug}`,
      ...(post.date ? { datePublished: post.date } : {}),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <WritingView posts={posts} />
    </>
  );
}
