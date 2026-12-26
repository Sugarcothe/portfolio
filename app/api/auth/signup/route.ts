import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { serverError } from "@/lib/auth";
import { badRequest, isEmail, readJsonObject, serviceUnavailable, str } from "@/lib/http";
import { CASE_INSENSITIVE, getDb, isDatabaseConfigured } from "@/lib/mongodb";

/**
 * Creates an admin account. Only the first account can be created freely;
 * after that, sign-up stays closed unless ALLOW_ADMIN_SIGNUP is "true".
 */
export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  const body = await readJsonObject(request);
  const email = str(body?.email).toLowerCase();
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return badRequest("Email and password required");
  if (!isEmail(email)) return badRequest("Enter a valid email address.");
  if (password.length < 8) return badRequest("Use a password with at least 8 characters.");
  // bcrypt ignores everything after 72 bytes.
  if (Buffer.byteLength(password, "utf8") > 72) return badRequest("Use a password of at most 72 characters.");

  try {
    const users = (await getDb()).collection("users");
    const open = process.env.ALLOW_ADMIN_SIGNUP === "true" || (await users.countDocuments({}, { limit: 1 })) === 0;
    if (!open) return NextResponse.json({ error: "Sign-up is closed." }, { status: 403 });

    if (await users.findOne({ email }, { collation: CASE_INSENSITIVE, projection: { _id: 1 } })) {
      return badRequest("User already exists");
    }

    await users.insertOne({ email, password: await bcrypt.hash(password, 12), createdAt: new Date() });
    return NextResponse.json({ message: "User created successfully" }, { status: 201 });
  } catch {
    return serverError();
  }
}
