import type { ReactNode } from "react";
import { SiteShell } from "@/components/site/site-shell";
import { getCurrentYear, getYearsOfExperience } from "@/lib/content";

// Rebuilt daily, so the years of experience and the footer year stay current.
export const revalidate = 86400;

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell years={getYearsOfExperience()} year={getCurrentYear()}>
      {children}
    </SiteShell>
  );
}
