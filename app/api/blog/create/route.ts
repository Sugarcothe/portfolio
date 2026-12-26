import { NextResponse } from "next/server";
import { BLOG_COLLECTION } from "@/lib/blog";
import { parseBlogInput, revalidateBlog } from "@/lib/blog-admin";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { badRequest, readJsonObject, serviceUnavailable } from "@/lib/http";
import { getDb, isDatabaseConfigured } from "@/lib/mongodb";

export async function POST(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  const body = await readJsonObject(request);
  if (!body) return badRequest("Invalid request body.");
  const input = parseBlogInput(body);
  if ("error" in input) return badRequest(input.error);

  try {
    const blogs = (await getDb()).collection(BLOG_COLLECTION);
    if (await blogs.findOne({ slug: input.slug }, { projection: { _id: 1 } })) {
      return badRequest("Slug already exists");
    }

    const result = await blogs.insertOne({ ...input, likes: 0, createdAt: new Date() });
    revalidateBlog(input.slug);
    return NextResponse.json(
      { message: "Blog created", id: result.insertedId.toString(), slug: input.slug },
      { status: 201 },
    );
  } catch {
    return serverError();
  }
}
