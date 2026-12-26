import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getPost } from "@/lib/blog";
import { slugify } from "@/lib/slug";
import { serverError, unauthorized, verifyAdmin } from "@/lib/auth";
import { badRequest, isEmail, readJsonObject, serviceUnavailable, str } from "@/lib/http";
import { getSubscribersDb, isDatabaseConfigured } from "@/lib/mongodb";
import { renderNewPostEmail, SUBSCRIBERS_COLLECTION, unsubscribeLinks } from "@/lib/newsletter";
import { site } from "@/lib/site";

export const maxDuration = 60;

/** E-mails every active subscriber about a new post. */
export async function POST(request: Request) {
  if (!verifyAdmin(request)) return unauthorized();
  if (!isDatabaseConfigured()) return serviceUnavailable("The database is not configured.");

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return serviceUnavailable("Email sending is not configured.");

  const body = await readJsonObject(request);
  const slug = slugify(str(body?.blogSlug));
  if (!slug) return badRequest("blogSlug is required.");

  try {
    const post = await getPost(slug);
    const title = (post?.title || str(body?.blogTitle)).replace(/\s+/g, " ");
    if (!title) return badRequest("blogTitle is required.");

    const subscribers = await (await getSubscribersDb())
      .collection(SUBSCRIBERS_COLLECTION)
      .find({ active: true }, { projection: { email: 1 } })
      .toArray();
    const recipients = [
      ...new Set(
        subscribers
          .map((subscriber) => (typeof subscriber.email === "string" ? subscriber.email.trim() : ""))
          .filter(isEmail),
      ),
    ];
    if (recipients.length === 0) {
      return NextResponse.json({ message: "No subscribers to notify", sent: 0, failed: 0 });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      pool: true,
      maxConnections: 3,
      auth: { user, pass },
    });
    const url = `${site.url}/writing/${encodeURIComponent(slug)}`;

    const results = await Promise.allSettled(
      recipients.map((to) => {
        const links = unsubscribeLinks(to);
        const { html, text } = renderNewPostEmail({
          title,
          excerpt: post?.excerpt ?? "",
          url,
          unsubscribeUrl: links?.page ?? null,
        });
        return transporter.sendMail({
          from: { name: site.name, address: user },
          to,
          subject: `New post: ${title}`,
          html,
          text,
          headers: links
            ? { "List-Unsubscribe": `<${links.oneClick}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }
            : undefined,
        });
      }),
    );
    transporter.close();

    const sent = results.filter((result) => result.status === "fulfilled").length;
    const failed = recipients.length - sent;
    if (failed > 0) console.error(`[newsletter] ${failed} of ${recipients.length} e-mails could not be sent.`);
    return NextResponse.json({ message: `Notified ${sent} of ${recipients.length} subscribers`, sent, failed });
  } catch {
    return serverError();
  }
}
