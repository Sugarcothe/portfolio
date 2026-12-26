import { NextResponse } from "next/server";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { serviceUnavailable } from "@/lib/http";
import { getSubscribersDb, isDatabaseConfigured } from "@/lib/mongodb";
import { SUBSCRIBERS_COLLECTION } from "@/lib/newsletter";

export async function GET(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  try {
    const subscribers = await (await getSubscribersDb())
      .collection(SUBSCRIBERS_COLLECTION)
      .find({ active: true })
      .sort({ subscribedAt: -1 })
      .toArray();
    return NextResponse.json({ subscribers });
  } catch {
    return serverError();
  }
}
