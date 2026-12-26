import type { Metadata } from "next";
import { BlogManager } from "@/components/admin/blog-manager";

export const metadata: Metadata = { title: "Articles" };

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ edit?: string | string[] }> }) {
  const { edit } = await searchParams;
  const initialEditId = typeof edit === "string" && edit ? edit : undefined;
  return <BlogManager key={initialEditId ?? "new"} initialEditId={initialEditId} />;
}
