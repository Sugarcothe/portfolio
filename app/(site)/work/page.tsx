import type { Metadata } from "next";
import { WorkView } from "@/components/views/work-view";
import { jobs } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const companies = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" }).format(
    jobs.map((job) => job.company),
  );
  return pageMetadata({
    title: "Work",
    description: `Experience at ${companies}, with live projects and certifications in cloud, security and software development.`,
    path: "/work",
  });
}

export default function WorkPage() {
  return <WorkView />;
}
