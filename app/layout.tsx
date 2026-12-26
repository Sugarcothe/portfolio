import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { I18nReady } from "@/components/site/i18n-ready";
import { headScript } from "@/lib/head-script";
import { siteDescription } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

const sans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const serif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

// A function rather than a constant, so the years of experience stay current.
export async function generateMetadata(): Promise<Metadata> {
  const title = `${site.name} | ${site.role}`;
  const description = siteDescription();

  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    description,
    applicationName: site.name,
    keywords: [
      site.name,
      "Senior Full-Stack Engineer",
      "Software Engineer",
      "Full-Stack Developer",
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "AWS",
      "Cloud Engineering",
      "DevOps",
      "System Architecture",
      "Lagos",
      "Nigeria",
      "Remote",
    ],
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    publisher: site.name,
    category: "technology",
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: site.name,
      url: "/",
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    formatDetection: { email: false, address: false, telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f2ed" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0c" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${mono.variable} ${serif.variable}`}
    >
      <head>
        {/* Applies the saved theme and language before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="bg-canvas text-ink antialiased" suppressHydrationWarning>
        {children}
        <I18nReady />
      </body>
    </html>
  );
}
