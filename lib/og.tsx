import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "./site";

/*
 * Shared pieces of the generated social images (app/opengraph-image.tsx and the
 * per-article one). They are drawn by Satori: every element with more than one
 * child needs display:flex, and only the bundled Noto Sans font is available.
 */

export const OG = {
  canvas: "#0b0b0c",
  surface: "#141416",
  ink: "#f1efea",
  muted: "#a6a39c",
  faint: "#6f6c66",
  accent: "#ff6b3d",
  line: "rgba(241, 239, 234, 0.12)",
} as const;

/** The site's domain, e.g. "valentine.rexaconsult.com". */
export const siteHost = new URL(site.url).host;

/** A file in /public as a data URI (Satori cannot fetch relative URLs). PNG or JPEG only. */
export async function publicImage(path: string): Promise<string> {
  const bytes = await readFile(join(process.cwd(), "public", path));
  const type = path.endsWith(".png") ? "image/png" : "image/jpeg";
  return `data:${type};base64,${bytes.toString("base64")}`;
}

/** The V|E monogram on its dark tile. */
export function OgMonogram({ size }: { size: number }) {
  const mark = Math.round(size * 0.72);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        backgroundColor: OG.surface,
        border: `1px solid ${OG.line}`,
      }}
    >
      <svg width={mark} height={mark} viewBox="0 0 32 32" fill="none">
        <path
          d="M7 10.5 L10.25 21.5 L13.5 10.5"
          stroke={OG.ink}
          strokeWidth={2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M16 8.75 V23.25" stroke={OG.accent} strokeWidth={2} strokeLinecap="round" />
        <path
          d="M25 10.5 H19 V21.5 H25 M19 16 H23.5"
          stroke={OG.ink}
          strokeWidth={2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** The dotted grid and warm glow behind both images. */
export function OgBackdrop({ glowLeft, glowTop }: { glowLeft: number; glowTop: number }) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1200,
          height: 630,
          display: "flex",
          backgroundImage: "radial-gradient(circle, rgba(241, 239, 234, 0.13) 1.2px, rgba(241, 239, 234, 0) 1.8px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: glowTop,
          left: glowLeft,
          width: 720,
          height: 720,
          display: "flex",
          backgroundImage: "radial-gradient(circle, rgba(255, 107, 61, 0.28) 0%, rgba(255, 107, 61, 0) 68%)",
        }}
      />
    </div>
  );
}
