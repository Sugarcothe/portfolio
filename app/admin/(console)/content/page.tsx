import type { Metadata } from "next";
import { ContentGuide } from "@/components/admin/content-guide";

export const metadata: Metadata = { title: "Site content" };

export default function ContentPage() {
  return <ContentGuide />;
}
