/**
 * Images are not sent through Vercel's image optimizer (next.config.ts sets
 * `images.unoptimized`): it is a paid quota that answers 402 once used up, and
 * then every picture on the site disappears.
 *
 * Local files in /public are already small WebP/PNG. Article covers live on
 * Cloudinary, which can resize and compress them itself: `coverSrc` asks it for a
 * web-sized, auto-format version. Any other address is returned as it is.
 */
const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.*)$/;

export function coverSrc(src: string, width = 1600): string {
  const match = CLOUDINARY_UPLOAD.exec(src);
  if (!match) return src;
  return `${match[1]}f_auto,q_auto,c_limit,w_${width}/${match[2]}`;
}
