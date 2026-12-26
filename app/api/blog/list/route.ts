import { NextResponse } from "next/server";
import { BLOG_COLLECTION } from "@/lib/blog";
import { serverError } from "@/lib/auth";
import { serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured } from "@/lib/mongodb";

/** All posts, newest first (used by the admin editor). */
export async function GET() {
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");
  try {
    const db = await getDb();
    const blogs = await db.collection(BLOG_COLLECTION).find({}).sort({ createdAt: -1 }).toArray();
    return NextResponse.json({ blogs });
  } catch {
    return serverError();
  }
}
