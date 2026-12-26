import type { Metadata } from "next";
import { HomeView } from "@/components/views/home-view";
import { getPosts } from "@/lib/blog";
import { stack } from "@/lib/content";
import { jsonLd, pageMetadata, siteDescription } from "@/lib/seo";
import { site } from "@/lib/site";

// Picks up newly published articles within five minutes.
export const revalidate = 300;

export function generateMetadata(): Metadata {
  return pageMetadata({ description: siteDescription(), path: "/" });
}

export default async function HomePage() {
  const posts = await getPosts();
  const description = siteDescription();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        description,
        inLanguage: "en",
        publisher: { "@id": `${site.url}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${site.url}/#person`,
        name: site.name,
        url: site.url,
        image: `${site.url}/images/portrait-og.png`,
        jobTitle: site.role,
        description,
        address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
        sameAs: site.socials.map((social) => social.href),
        knowsAbout: stack,
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structuredData)} />
      <HomeView posts={posts.slice(0, 3)} />
    </>
  );
}
