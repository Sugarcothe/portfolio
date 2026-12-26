import { NextResponse } from "next/server";
import { BLOG_COLLECTION } from "@/lib/blog";
import { revalidateBlog } from "@/lib/blog-admin";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { badRequest, notFound, readJsonObject, serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured, toObjectId } from "@/lib/mongodb";

export async function DELETE(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  const body = await readJsonObject(request);
  const _id = toObjectId(body?.id);
  if (!_id) return badRequest("Invalid blog id.");

  try {
    const deleted = await (await getDb())
      .collection(BLOG_COLLECTION)
      .findOneAndDelete({ _id }, { projection: { slug: 1 } });
    if (!deleted) return notFound("Blog not found");

    revalidateBlog(typeof deleted.slug === "string" ? deleted.slug : null);
    return NextResponse.json({ message: "Blog deleted" });
  } catch {
    return serverError();
  }
}
