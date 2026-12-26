"use client";

import { useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";

/*
 * Likes are one per browser: the choice is remembered in localStorage under
 * `liked_<post id>` (the same key the previous version of the site used).
 */

const listeners = new Set<() => void>();
/** Remembers likes for this visit even where storage is unavailable. */
const likedThisVisit = new Set<string>();

const storageKey = (postId: string) => `liked_${postId}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function isLiked(postId: string): boolean {
  if (likedThisVisit.has(postId)) return true;
  try {
    return window.localStorage.getItem(storageKey(postId)) === "true";
  } catch {
    return false;
  }
}

function setLiked(postId: string, liked: boolean) {
  if (liked) likedThisVisit.add(postId);
  else likedThisVisit.delete(postId);
  try {
    if (liked) window.localStorage.setItem(storageKey(postId), "true");
    else window.localStorage.removeItem(storageKey(postId));
  } catch {
    // Private mode: the in-memory set above still prevents double likes.
  }
  for (const listener of listeners) listener();
}

const notLikedOnServer = () => false;

export function LikeButton({ postId, initialLikes }: { postId: string; initialLikes: number }) {
  const { t } = useI18n();
  const liked = useSyncExternalStore(subscribe, () => isLiked(postId), notLikedOnServer);
  const [likes, setLikes] = useState(initialLikes);
  const [burst, setBurst] = useState(0);

  async function like() {
    if (isLiked(postId)) return;
    setLiked(postId, true);
    setLikes((count) => count + 1);
    setBurst((count) => count + 1);
    try {
      const response = await fetch("/api/blog/like", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blogId: postId }),
      });
      if (!response.ok) throw new Error(`Like failed: ${response.status}`);
      const data: unknown = await response.json();
      if (data && typeof data === "object" && "likes" in data && typeof data.likes === "number") {
        const total = data.likes;
        setLikes(total);
      }
    } catch {
      setLiked(postId, false);
      setLikes((count) => Math.max(0, count - 1));
    }
  }

  return (
    <button
      type="button"
      onClick={like}
      // A like cannot be taken back, so once given the button has nothing left to do.
      aria-disabled={liked || undefined}
      className={`btn btn-secondary btn-sm gap-2 ${liked ? "border-accent/40 text-accent-ink hover:border-accent/50" : ""}`}
    >
      <Heart
        key={burst}
        className={`size-4 transition-colors ${liked ? "fill-current text-accent" : ""} ${burst ? "like-burst" : ""}`}
        aria-hidden="true"
      />
      <span>{liked ? t.liked : t.like}</span>
      <span className="tabular-nums text-subtle">
        <span aria-hidden="true">{likes}</span>
        <span className="sr-only">
          , {likes} {t.likes}
        </span>
      </span>
    </button>
  );
}
