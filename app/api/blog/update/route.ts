import { NextResponse } from "next/server";
import { BLOG_COLLECTION } from "@/lib/blog";
import { parseBlogInput, revalidateBlog } from "@/lib/blog-admin";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { badRequest, notFound, readJsonObject, serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured, toObjectId } from "@/lib/mongodb";

export async function PUT(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  const body = await readJsonObject(request);
  if (!body) return badRequest("Invalid request body.");
  const _id = toObjectId(body.id);
  if (!_id) return badRequest("Invalid blog id.");
  const input = parseBlogInput(body);
  if ("error" in input) return badRequest(input.error);

  try {
    const blogs = (await getDb()).collection(BLOG_COLLECTION);
    const existing = await blogs.findOne({ _id }, { projection: { slug: 1 } });
    if (!existing) return notFound("Blog not found");

    const clash = await blogs.findOne({ slug: input.slug, _id: { $ne: _id } }, { projection: { _id: 1 } });
    if (clash) return badRequest("Slug already exists");

    await blogs.updateOne({ _id }, { $set: { ...input, updatedAt: new Date() } });
    revalidateBlog(typeof existing.slug === "string" ? existing.slug : null, input.slug);
    return NextResponse.json({ message: "Blog updated", slug: input.slug });
  } catch {
    return serverError();
  }
}
