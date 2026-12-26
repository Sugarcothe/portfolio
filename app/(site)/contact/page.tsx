import type { Metadata } from "next";
import { ContactView } from "@/components/views/contact-view";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Contact",
    description: `Book a call or send a message to ${site.name} about a product, a web platform, cloud infrastructure or an architecture review.`,
    path: "/contact",
  });
}

export default function ContactPage() {
  return <ContactView />;
}
