import { ImageResponse } from "next/og";
import { OG, OgBackdrop, OgMonogram, publicImage, siteHost } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The site-wide social card: name, role and the cut-out portrait. */
export default async function OpenGraphImage() {
  const portrait = await publicImage("images/portrait-og.png");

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
        <OgBackdrop glowLeft={560} glowTop={-60} />

        {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain <img> elements. */}
        <img
          src={portrait}
          alt=""
          width={543}
          height={520}
          style={{ position: "absolute", right: 24, bottom: 0 }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 760,
            height: "100%",
            padding: "64px 0 60px 72px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <OgMonogram size={60} />
            <div style={{ display: "flex", marginLeft: 20, fontSize: 24, color: OG.muted }}>{siteHost}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 92, lineHeight: 1, letterSpacing: -3.5 }}>{site.name}</div>
            <div style={{ display: "flex", marginTop: 22, fontSize: 36, color: OG.muted, letterSpacing: -0.5 }}>
              {site.role}
            </div>
            <div style={{ display: "flex", marginTop: 36, width: 88, height: 6, borderRadius: 3, backgroundColor: OG.accent }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", fontSize: 22, color: OG.muted }}>
            <div style={{ display: "flex" }}>TypeScript · React · Node.js · AWS</div>
            <div style={{ display: "flex", marginTop: 8, color: OG.faint }}>{`${site.location} · Working worldwide`}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
