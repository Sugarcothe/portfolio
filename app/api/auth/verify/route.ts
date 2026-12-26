import { NextResponse } from "next/server";
import { getBearerToken, serverError, verifyToken } from "@/lib/auth";
import { readJsonObject, str } from "@/lib/http";
import { getDb, isDatabaseConfigured, toObjectId } from "@/lib/mongodb";

function invalid() {
  return NextResponse.json({ error: "Invalid token" }, { status: 401 });
}

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const token = str(body?.token) || getBearerToken(request) || "";
  const claims = verifyToken(token);
  if (!claims) return invalid();

  if (isDatabaseConfigured()) {
    try {
      const _id = toObjectId(claims.userId);
      const user = _id ? await (await getDb()).collection("users").findOne({ _id }, { projection: { _id: 1 } }) : null;
      // The account was removed after the token was issued.
      if (!user) return invalid();
    } catch {
      return serverError();
    }
  }

  return NextResponse.json({ valid: true, user: { id: claims.userId, email: claims.email } });
}
