import type { Metadata } from "next";
import { UnsubscribeView } from "@/components/views/unsubscribe-view";
import { pageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Unsubscribe",
    description: "Stop receiving an email when a new article is published.",
    path: "/newsletter/unsubscribe",
    noindex: true,
  });
}

export default function UnsubscribePage() {
  return <UnsubscribeView />;
}
