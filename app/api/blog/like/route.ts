import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { BLOG_COLLECTION } from "@/lib/blog";
import { serverError } from "@/lib/auth";
import { badRequest, notFound, readJsonObject, serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured, toObjectId } from "@/lib/mongodb";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return serviceUnavailable("Likes are not available right now.");

  const body = await readJsonObject(request);
  const _id = toObjectId(body?.blogId);
  if (!_id) return badRequest("Invalid blog id.");

  try {
    const blog = await (await getDb())
      .collection(BLOG_COLLECTION)
      .findOneAndUpdate(
        { _id },
        { $inc: { likes: 1 } },
        { returnDocument: "after", projection: { likes: 1, slug: 1 } },
      );
    if (!blog) return notFound("Blog not found");

    if (typeof blog.slug === "string" && blog.slug) revalidatePath(`/writing/${blog.slug}`);
    return NextResponse.json({ likes: typeof blog.likes === "number" ? blog.likes : 0 });
  } catch {
    return serverError();
  }
}
