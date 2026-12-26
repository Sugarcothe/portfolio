import { NextResponse } from "next/server";
import { serverError } from "@/lib/auth";
import { badRequest, isEmail, readJsonObject, serviceUnavailable, str } from "@/lib/http";
import { CASE_INSENSITIVE, getSubscribersDb, isDatabaseConfigured } from "@/lib/mongodb";
import { SUBSCRIBERS_COLLECTION } from "@/lib/newsletter";

const OK = { message: "Successfully subscribed" };

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) return serviceUnavailable("Subscriptions are not available right now.");

  const body = await readJsonObject(request);
  if (!body) return badRequest("Invalid request body.");
  // Honeypot: people never see this field, bots fill it in.
  if (str(body.company)) return NextResponse.json(OK);

  const email = str(body.email).toLowerCase();
  if (!isEmail(email)) return badRequest("Please enter a valid email address.");

  try {
    // Subscribing twice (or again after unsubscribing) simply keeps one active record,
    // and the response never reveals whether an address was already on the list.
    await (await getSubscribersDb())
      .collection(SUBSCRIBERS_COLLECTION)
      .updateOne(
        { email },
        { $set: { active: true }, $setOnInsert: { subscribedAt: new Date() }, $unset: { unsubscribedAt: "" } },
        { upsert: true, collation: CASE_INSENSITIVE },
      );
    return NextResponse.json(OK);
  } catch {
    return serverError();
  }
}
