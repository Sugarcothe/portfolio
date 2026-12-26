/**
 * next/image only optimizes local files and the hosts allowed in next.config.ts
 * (Cloudinary, where the admin uploads covers). Any other address is shown as is
 * with `unoptimized`, instead of failing the render.
 */
export function canOptimize(src: string): boolean {
  if (src.startsWith("/")) return !src.startsWith("//");
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com";
  } catch {
    return false;
  }
}
