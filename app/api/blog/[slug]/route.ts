import { NextResponse } from "next/server";
import { BLOG_COLLECTION } from "@/lib/blog";
import { serverError } from "@/lib/auth";
import { notFound, serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured } from "@/lib/mongodb";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");
  try {
    const db = await getDb();
    const blog = await db.collection(BLOG_COLLECTION).findOne({ slug });
    if (!blog) return notFound("Blog not found");
    return NextResponse.json({ blog });
  } catch {
    return serverError();
  }
}
