import type { Metadata } from "next";
import { SiteShell } from "@/components/site/site-shell";
import { NotFoundView } from "@/components/views/not-found-view";
import { getCurrentYear, getYearsOfExperience } from "@/lib/content";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

/*
 * Shown for unknown addresses and whenever a page calls notFound(). It renders
 * outside the (site) layout, so it brings the header and footer itself.
 */
export default function NotFound() {
  return (
    <SiteShell years={getYearsOfExperience()} year={getCurrentYear()}>
      <NotFoundView />
    </SiteShell>
  );
}
