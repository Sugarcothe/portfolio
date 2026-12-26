import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getJwtSecret, serverError, signAdminToken } from "@/lib/auth";
import { badRequest, readJsonObject, serviceUnavailable, str } from "@/lib/http";
import { CASE_INSENSITIVE, getDb, isDatabaseConfigured } from "@/lib/mongodb";

/** Compared against when the e-mail is unknown, so both failures take the same time. */
const DUMMY_HASH = "$2b$12$cQ63IloQmJTEdEC6sW5.u.D8QN3fTUxjYfS3isgaOfH57SCmNd9vy";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");
  if (!getJwtSecret()) return serverError("Sign-in is not configured.");

  const body = await readJsonObject(request);
  const email = str(body?.email);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password) return badRequest("Email and password required");

  try {
    const user = await (await getDb())
      .collection("users")
      .findOne({ email }, { collation: CASE_INSENSITIVE });
    const hash = typeof user?.password === "string" ? user.password : DUMMY_HASH;
    const valid = await bcrypt.compare(password, hash);
    if (!user || !valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = signAdminToken({
      userId: user._id.toString(),
      email: typeof user.email === "string" ? user.email : email,
    });
    if (!token) return serverError("Sign-in is not configured.");
    return NextResponse.json({ token, message: "Login successful" });
  } catch {
    return serverError();
  }
}
