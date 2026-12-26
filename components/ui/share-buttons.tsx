"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { LinkedInIcon, XIcon } from "@/components/brand-icons";
import { useI18n } from "@/lib/i18n/client";

const subscribeNever = () => () => {};
const canShareNatively = () => typeof navigator.share === "function";
const cannotShareOnServer = () => false;

/** Copy link, X, LinkedIn and (where the device offers it) the native share sheet. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const { t } = useI18n();
  const nativeShare = useSyncExternalStore(subscribeNever, canShareNatively, cannotShareOnServer);
  // Counts copies, so copying again restarts the "copied" timer.
  const [copied, setCopied] = useState(0);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(0), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied((count) => count + 1);
    } catch {
      window.prompt(t.copyLink, url);
    }
  }

  const encodedUrl = encodeURIComponent(url);
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodedUrl}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.shareArticle}>
      <button type="button" onClick={copy} className="btn btn-secondary btn-sm">
        {copied ? <Check className="size-4 text-accent" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t.linkCopied : t.copyLink}</span>
      </button>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-secondary btn-icon size-9"
        aria-label={t.shareOnX}
        title={t.shareOnX}
      >
        <XIcon className="size-3.5" />
      </a>
      <a
        href={linkedInHref}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-secondary btn-icon size-9"
        aria-label={t.shareOnLinkedIn}
        title={t.shareOnLinkedIn}
      >
        <LinkedInIcon className="size-3.5" />
      </a>
      {nativeShare ? (
        <button
          type="button"
          onClick={() => {
            navigator.share({ title, url }).catch(() => {});
          }}
          className="btn btn-secondary btn-icon size-9"
          aria-label={t.share}
          title={t.share}
        >
          <Share2 className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
