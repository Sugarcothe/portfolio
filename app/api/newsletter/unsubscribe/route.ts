import { NextResponse } from "next/server";
import { serverError } from "@/lib/auth";
import { badRequest, isEmail, readJsonObject, serviceUnavailable, str } from "@/lib/http";
import { CASE_INSENSITIVE, getSubscribersDb, isDatabaseConfigured } from "@/lib/mongodb";
import { isValidUnsubscribeToken, SUBSCRIBERS_COLLECTION } from "@/lib/newsletter";

/**
 * Unsubscribes an address. Mail clients call it with the link's query string
 * (RFC 8058 one-click); the confirmation page sends { email, token } as JSON.
 */
export async function POST(request: Request) {
  const query = new URL(request.url).searchParams;
  let email = query.get("e") ?? "";
  let token = query.get("t") ?? "";
  if (!email || !token) {
    const body = await readJsonObject(request);
    email = str(body?.email);
    token = str(body?.token);
  }
  email = email.trim().toLowerCase();

  if (!isEmail(email) || !isValidUnsubscribeToken(email, token)) {
    return badRequest("This unsubscribe link is invalid.");
  }
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  try {
    await (await getSubscribersDb())
      .collection(SUBSCRIBERS_COLLECTION)
      .updateMany({ email }, { $set: { active: false, unsubscribedAt: new Date() } }, { collation: CASE_INSENSITIVE });
    return NextResponse.json({ message: "Unsubscribed" });
  } catch {
    return serverError();
  }
}
