import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/views/article-view";
import { getPost, getPosts, toSummary } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

// Edits and like counts show up within five minutes.
export const revalidate = 300;

type ArticlePageProps = { params: Promise<{ slug: string }> };

/** Published articles are built ahead of time; newer ones are rendered on their first visit. */
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: true } };

  return pageMetadata({
    title: post.title,
    description: post.excerpt || `An article by ${site.name}.`,
    path: `/writing/${post.slug}`,
    type: "article",
    publishedTime: post.date || undefined,
    modifiedTime: post.updatedAt ?? undefined,
    // A chosen cover image wins; otherwise the card drawn by ./opengraph-image.tsx is used.
    ...(post.imageUrl ? { images: [{ url: post.imageUrl, alt: post.title }] } : { ownImageFile: true }),
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const posts = await getPosts();
  const more = posts.filter((item) => item.id !== post.id).slice(0, 2);
  const url = `${site.url}/writing/${post.slug}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: post.date || undefined,
    dateModified: post.updatedAt ?? (post.date || undefined),
    image: post.imageUrl ?? undefined,
    wordCount: post.content.trim().split(/\s+/).filter(Boolean).length,
    inLanguage: "en",
    author: { "@type": "Person", name: site.name, url: site.url },
    publisher: { "@type": "Person", name: site.name, url: site.url },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <ArticleView post={toSummary(post)} more={more} shareUrl={url}>
        {renderMarkdown(post.content)}
      </ArticleView>
    </>
  );
}
