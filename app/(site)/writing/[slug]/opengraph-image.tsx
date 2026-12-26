import { ImageResponse } from "next/og";
import { getPost } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { OG, OgBackdrop, OgMonogram, siteHost } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `An article by ${site.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

const MAX_TITLE = 120;

function fitTitle(title: string): { text: string; fontSize: number } {
  const text = title.length > MAX_TITLE ? `${title.slice(0, MAX_TITLE - 1).trimEnd()}…` : title;
  const fontSize = text.length <= 40 ? 76 : text.length <= 72 ? 62 : 52;
  return { text, fontSize };
}

/** The social card of one article: its title, date and reading time. */
export default async function ArticleImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  const { text, fontSize } = fitTitle(post?.title || "Writing");
  const meta = post
    ? [post.date ? formatDate(post.date, "en") : "", `${post.readingMinutes} min read`].filter(Boolean).join(" · ")
    : "";

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          backgroundColor: OG.canvas,
          color: OG.ink,
        }}
      >
        <OgBackdrop glowLeft={700} glowTop={180} />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "64px 72px 60px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <OgMonogram size={56} />
            <div style={{ display: "flex", marginLeft: 20, fontSize: 24, color: OG.muted }}>
              {`${site.name} | Writing`}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 1000 }}>
            <div style={{ display: "flex", marginBottom: 30, width: 72, height: 6, borderRadius: 3, backgroundColor: OG.accent }} />
            <div style={{ display: "flex", fontSize, lineHeight: 1.08, letterSpacing: -1.5 }}>{text}</div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: OG.muted }}>
            <div style={{ display: "flex" }}>{meta}</div>
            <div style={{ display: "flex", color: OG.faint }}>{siteHost}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
