import { useId, type CSSProperties, type ReactNode } from "react";
import type { ProjectArt as ArtKind } from "@/lib/content";

/*
 * Generated artwork for projects without a screenshot: a browser window
 * showing a sketch of the product, tinted with the project's hue.
 * Colours come from the --art-* variables in globals.css (light and dark).
 */

const fill = {
  bg: "fill-(--art-bg)",
  bg2: "fill-(--art-bg2)",
  panel: "fill-(--art-panel)",
  soft: "fill-(--art-soft)",
  ink: "fill-(--art-ink)",
  strong: "fill-(--art-strong)",
};

const stroke = {
  line: "stroke-(--art-line)",
  soft: "stroke-(--art-soft)",
  strong: "stroke-(--art-strong)",
  panel: "stroke-(--art-panel)",
};

/** Five-pointed star, radius 4, centred on 0,0. */
const STAR = "M0 -4L1.06 -1.46L3.8 -1.24L1.71 0.56L2.35 3.24L0 1.8L-2.35 3.24L-1.71 0.56L-3.8 -1.24L-1.06 -1.46Z";
/** Four-pointed sparkle, radius 4, centred on 0,0. */
const SPARKLE = "M0 -4C0.5 -1.3 1.3 -0.5 4 0C1.3 0.5 0.5 1.3 0 4C-0.5 1.3 -1.3 0.5 -4 0C-1.3 -0.5 -0.5 -1.3 0 -4Z";

type ProjectArtProps = {
  kind: ArtKind;
  hue: number;
  domain: string;
  className?: string;
};

export function ProjectArt({ kind, hue, domain, className = "" }: ProjectArtProps) {
  const id = `art${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className={`project-art ${className}`}
      style={{ "--h": hue } as CSSProperties}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="[stop-color:var(--art-bg)]" />
          <stop offset="1" className="[stop-color:var(--art-bg2)]" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.9" cy="0" r="0.75">
          <stop offset="0" className="[stop-color:var(--art-strong)]" stopOpacity="0.28" />
          <stop offset="1" className="[stop-color:var(--art-strong)]" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:var(--art-strong)]" stopOpacity="0.34" />
          <stop offset="1" className="[stop-color:var(--art-strong)]" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}-hero`}>
          <rect x="148" y="32" width="102" height="64" rx="8" />
        </clipPath>
      </defs>

      <rect width="320" height="200" fill={`url(#${id}-bg)`} />
      <rect width="320" height="200" fill={`url(#${id}-glow)`} />

      <g transform="translate(28 26)">
        <rect width="264" height="190" rx="10" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
        <circle cx="11" cy="11" r="2.4" className={fill.soft} />
        <circle cx="19" cy="11" r="2.4" className={fill.soft} />
        <circle cx="27" cy="11" r="2.4" className={fill.soft} />
        <rect x="70" y="5" width="124" height="12" rx="6" className={fill.bg} />
        <text x="132" y="13.2" textAnchor="middle" fontSize="6.4" className={`${fill.ink} font-mono`} opacity="0.62">
          {domain}
        </text>
        <path d="M0 22.5H264" className={stroke.line} strokeWidth="0.75" />
        <g transform="translate(0 22)">{scenes[kind](id)}</g>
      </g>
    </svg>
  );
}

const scenes: Record<ArtKind, (id: string) => ReactNode> = {
  /** Event dashboard: sidebar, KPI cards and a bar chart. */
  bars: () => (
    <>
      <rect width="54" height="170" className={fill.bg} opacity="0.6" />
      <rect x="10" y="12" width="26" height="5" rx="2.5" className={fill.ink} opacity="0.8" />
      {[30, 42, 54, 66].map((y, i) => (
        <rect key={y} x="10" y={y} width={i === 0 ? 34 : 28 - i * 3} height="4" rx="2" className={i === 0 ? fill.strong : fill.soft} />
      ))}
      {[64, 130, 196].map((x, i) => (
        <g key={x} transform={`translate(${x} 10)`}>
          <rect width="58" height="32" rx="6" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
          <rect x="8" y="8" width="22" height="3" rx="1.5" className={fill.soft} />
          <rect x="8" y="17" width={[30, 24, 34][i]} height="7" rx="2" className={fill.ink} opacity="0.85" />
          <circle cx="48" cy="10" r="3" className={i === 0 ? fill.strong : fill.soft} />
        </g>
      ))}
      <rect x="64" y="50" width="190" height="94" rx="6" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
      <rect x="74" y="60" width="40" height="4" rx="2" className={fill.ink} opacity="0.7" />
      {[26, 38, 31, 48, 42, 58, 50, 66, 60, 72].map((h, i) => (
        <rect key={i} x={76 + i * 17} y={134 - h} width="9" height={h} rx="2" className={i === 9 ? fill.strong : fill.soft} />
      ))}
    </>
  ),

  /** Poll results with a donut chart and a star rating. */
  poll: () => (
    <>
      <rect x="16" y="14" width="96" height="7" rx="3" className={fill.ink} opacity="0.85" />
      <rect x="16" y="26" width="140" height="3.5" rx="1.75" className={fill.soft} />
      {[
        { share: 0.62, label: "62%", width: 44 },
        { share: 0.21, label: "21%", width: 36 },
        { share: 0.11, label: "11%", width: 50 },
        { share: 0.06, label: "6%", width: 30 },
      ].map((row, i) => {
        const y = 42 + i * 24;
        return (
          <g key={row.label}>
            <rect x="16" y={y} width={row.width} height="3.5" rx="1.75" className={fill.soft} />
            <rect x="16" y={y + 7} width="150" height="9" rx="4.5" className={fill.bg} />
            <rect x="16" y={y + 7} width={150 * row.share} height="9" rx="4.5" className={i === 0 ? fill.strong : fill.soft} />
            <text x="174" y={y + 14.2} fontSize="6.5" className={`${fill.ink} font-mono`} opacity="0.7">
              {row.label}
            </text>
          </g>
        );
      })}
      <circle cx="226" cy="64" r="22" fill="none" className={stroke.soft} strokeWidth="8" opacity="0.7" />
      <circle
        cx="226"
        cy="64"
        r="22"
        fill="none"
        className={stroke.strong}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray="85.7 138.23"
        transform="rotate(-90 226 64)"
      />
      <text x="226" y="67.2" textAnchor="middle" fontSize="9" fontWeight="600" className={fill.ink}>
        4.8
      </text>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={STAR} transform={`translate(${204 + i * 11} 104)`} className={i < 4 ? fill.strong : fill.soft} />
      ))}
      <rect x="204" y="116" width="44" height="3.5" rx="1.75" className={fill.soft} />
    </>
  ),

  /** Marketing site: navigation, hero and a row of cards. */
  grid: (id) => (
    <>
      <circle cx="20" cy="14" r="4.5" className={fill.strong} />
      <rect x="29" y="12" width="30" height="4" rx="2" className={fill.ink} opacity="0.8" />
      {[146, 170, 194].map((x) => (
        <rect key={x} x={x} y="12.25" width="18" height="3.5" rx="1.75" className={fill.soft} />
      ))}
      <rect x="220" y="8" width="32" height="12" rx="6" className={fill.ink} opacity="0.85" />
      <rect x="16" y="36" width="118" height="9" rx="3" className={fill.ink} opacity="0.85" />
      <rect x="16" y="49" width="86" height="9" rx="3" className={fill.ink} opacity="0.85" />
      <rect x="16" y="64" width="110" height="3.5" rx="1.75" className={fill.soft} />
      <rect x="16" y="71" width="92" height="3.5" rx="1.75" className={fill.soft} />
      <rect x="16" y="82" width="46" height="12" rx="6" className={fill.strong} />
      <rect x="66" y="82" width="40" height="12" rx="6" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
      <g clipPath={`url(#${id}-hero)`}>
        <rect x="148" y="32" width="102" height="64" className={fill.bg2} />
        <circle cx="226" cy="50" r="8" className={fill.panel} opacity="0.85" />
        <path d="M148 96V84L176 60L196 76L214 64L250 90V96Z" className={fill.strong} opacity="0.55" />
        <path d="M148 96V90L184 72L214 86L250 78V96Z" className={fill.strong} opacity="0.5" />
      </g>
      {[16, 76, 136, 196].map((x, i) => (
        <g key={x} transform={`translate(${x} 108)`}>
          <rect width="54" height="48" rx="6" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
          <rect x="6" y="6" width="14" height="14" rx="4" className={i === 1 ? fill.strong : fill.bg} />
          <rect x="6" y="26" width="34" height="3.5" rx="1.75" className={fill.ink} opacity="0.75" />
          <rect x="6" y="33" width="40" height="3" rx="1.5" className={fill.soft} />
        </g>
      ))}
    </>
  ),

  /** System diagram: a core service connected to its neighbours. */
  nodes: () => {
    const satellites = [
      { x: 54, y: 32 },
      { x: 46, y: 104 },
      { x: 214, y: 30 },
      { x: 222, y: 100 },
      { x: 132, y: 138 },
    ];
    return (
      <>
        {satellites.map((s) => (
          <path key={`${s.x}-${s.y}`} d={`M132 72L${s.x} ${s.y}`} className={stroke.soft} strokeWidth="1" strokeDasharray="3 3" />
        ))}
        <path d="M54 32Q30 68 46 104" fill="none" className={stroke.soft} strokeWidth="1" opacity="0.6" />
        <path d="M214 30Q250 64 222 100" fill="none" className={stroke.soft} strokeWidth="1" opacity="0.6" />
        <circle cx="132" cy="72" r="28" fill="none" className={stroke.strong} strokeWidth="1" opacity="0.25" />
        <circle cx="132" cy="72" r="20" className={fill.strong} opacity="0.14" />
        <circle cx="132" cy="72" r="13" className={fill.strong} />
        <path d={SPARKLE} transform="translate(132 72) scale(1.25)" className={fill.panel} />
        {satellites.map((s, i) => (
          <g key={`${s.x}:${s.y}`} transform={`translate(${s.x - 21} ${s.y - 10})`}>
            <rect width="42" height="20" rx="5" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
            <circle cx="9" cy="10" r="3.5" className={i === 2 ? fill.strong : fill.soft} />
            <rect x="16" y="6.8" width="19" height="2.6" rx="1.3" className={fill.ink} opacity="0.7" />
            <rect x="16" y="11.4" width="13" height="2.2" rx="1.1" className={fill.soft} />
          </g>
        ))}
      </>
    );
  },

  /** Investment dashboard: balance and an area chart. */
  chart: (id) => (
    <>
      <rect x="16" y="14" width="40" height="3.5" rx="1.75" className={fill.soft} />
      <text x="16" y="34" fontSize="13" fontWeight="600" letterSpacing="-0.3" className={fill.ink}>
        $128,420
      </text>
      <rect x="82" y="24.5" width="32" height="12" rx="6" className={fill.strong} opacity="0.18" />
      <text x="98" y="32.8" textAnchor="middle" fontSize="6.4" fontWeight="600" className={`${fill.strong} font-mono`}>
        +12.4%
      </text>
      {["1M", "6M", "1Y"].map((label, i) => (
        <g key={label} transform={`translate(${188 + i * 21} 22)`}>
          <rect width="18" height="11" rx="5.5" className={i === 2 ? fill.ink : fill.bg} />
          <text
            x="9"
            y="7.6"
            textAnchor="middle"
            fontSize="5.5"
            className={`${i === 2 ? fill.panel : fill.ink} font-mono`}
            opacity={i === 2 ? 1 : 0.6}
          >
            {label}
          </text>
        </g>
      ))}
      {[60, 88, 116].map((y) => (
        <path key={y} d={`M16 ${y}H248`} className={stroke.line} strokeWidth="0.75" strokeDasharray="2 3" />
      ))}
      <path
        d="M16 128L37 120L58 124L79 110L100 114L121 98L142 104L163 88L184 92L205 74L226 66L248 52V160H16Z"
        fill={`url(#${id}-area)`}
      />
      <path
        d="M16 128L37 120L58 124L79 110L100 114L121 98L142 104L163 88L184 92L205 74L226 66L248 52"
        fill="none"
        className={stroke.strong}
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="248" cy="52" r="6.5" className={fill.strong} opacity="0.2" />
      <circle cx="248" cy="52" r="3" className={`${fill.panel} ${stroke.strong}`} strokeWidth="1.6" />
    </>
  ),

  /** AI assistant conversation. */
  chat: () => (
    <>
      <circle cx="22" cy="20" r="7" className={fill.strong} />
      <path d={SPARKLE} transform="translate(22 20)" className={fill.panel} />
      <rect x="34" y="11" width="128" height="22" rx="8" className={fill.bg} />
      <rect x="42" y="17.5" width="96" height="3.2" rx="1.6" className={fill.ink} opacity="0.6" />
      <rect x="42" y="24" width="70" height="3.2" rx="1.6" className={fill.ink} opacity="0.35" />

      <rect x="120" y="42" width="128" height="22" rx="8" className={fill.strong} />
      <rect x="130" y="48.5" width="100" height="3.2" rx="1.6" className={fill.panel} opacity="0.9" />
      <rect x="130" y="55" width="64" height="3.2" rx="1.6" className={fill.panel} opacity="0.6" />

      <circle cx="22" cy="82" r="7" className={fill.strong} />
      <path d={SPARKLE} transform="translate(22 82)" className={fill.panel} />
      <rect x="34" y="73" width="160" height="34" rx="8" className={fill.bg} />
      <rect x="42" y="80" width="130" height="3.2" rx="1.6" className={fill.ink} opacity="0.6" />
      <rect x="42" y="87" width="140" height="3.2" rx="1.6" className={fill.ink} opacity="0.45" />
      <rect x="42" y="94" width="88" height="3.2" rx="1.6" className={fill.ink} opacity="0.35" />

      <rect x="34" y="112" width="30" height="11" rx="5.5" className={fill.bg} />
      {[43, 49, 55].map((cx) => (
        <circle key={cx} cx={cx} cy="117.5" r="1.7" className={fill.soft} />
      ))}

      <rect x="16" y="130" width="232" height="20" rx="10" className={`${fill.panel} ${stroke.line}`} strokeWidth="0.75" />
      <rect x="28" y="138.5" width="70" height="3" rx="1.5" className={fill.soft} />
      <circle cx="238" cy="140" r="7" className={fill.strong} />
      <path
        d="M235 140h6M238.6 137.4L241 140l-2.4 2.6"
        fill="none"
        className={stroke.panel}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};
