import "server-only";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export type AdminClaims = { userId: string; email: string };

export const TOKEN_TTL = "7d";

export function getJwtSecret(): string | null {
  return process.env.JWT_SECRET || null;
}

export function signAdminToken(claims: AdminClaims): string | null {
  const secret = getJwtSecret();
  if (!secret) return null;
  return jwt.sign(claims, secret, { algorithm: "HS256", expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): AdminClaims | null {
  const secret = getJwtSecret();
  if (!secret || !token) return null;
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ["HS256"] });
    if (!decoded || typeof decoded === "string") return null;
    const { userId, email } = decoded as jwt.JwtPayload;
    if (typeof userId !== "string" || !userId) return null;
    return { userId, email: typeof email === "string" ? email : "" };
  } catch {
    return null;
  }
}

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

/** Returns the admin's claims, or null when the request is not authenticated. */
export function verifyAdmin(request: Request): AdminClaims | null {
  const token = getBearerToken(request);
  return token ? verifyToken(token) : null;
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function serverError(message = "Something went wrong. Please try again.") {
  return NextResponse.json({ error: message }, { status: 500 });
}
