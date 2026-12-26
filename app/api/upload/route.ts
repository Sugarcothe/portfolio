import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { badRequest, serviceUnavailable } from "@/lib/http";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

/** Uploads a cover image to Cloudinary for the admin editor. */
export async function POST(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return serviceUnavailable("Image uploads are not configured.");

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Invalid form data.");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return badRequest("No file provided");
  if (!ALLOWED_TYPES.has(file.type)) return badRequest("Use a JPEG, PNG, WebP, GIF or AVIF image.");
  if (file.size > MAX_BYTES) return badRequest("The image must be 5 MB or smaller.");

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

  try {
    const data = Buffer.from(await file.arrayBuffer()).toString("base64");
    const result = await cloudinary.uploader.upload(`data:${file.type};base64,${data}`, {
      folder: "blog-images",
      resource_type: "image",
      transformation: [{ width: 1200, height: 630, crop: "limit" }],
    });
    return NextResponse.json({ url: result.secure_url, public_id: result.public_id });
  } catch {
    return serverError("The upload failed. Please try again.");
  }
}
