"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PostSummary } from "@/lib/blog";
import { formatDate } from "@/lib/format";
import { canOptimize } from "@/lib/images";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/languages";

/** "7 Mar 2025 · 4 min read" */
export function PostMeta({ date, minutes, className = "" }: { date: string; minutes: number; className?: string }) {
  const { t, lang } = useI18n();
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-subtle ${className}`}>
      {date ? (
        <>
          <time dateTime={date}>{formatDate(date, lang)}</time>
          <span aria-hidden="true">·</span>
        </>
      ) : null}
      <span>{fmt(t.minRead, { n: minutes })}</span>
    </p>
  );
}

/** A typographic stand-in for articles without a cover image. */
export function PostCover({ title, className = "" }: { title: string; className?: string }) {
  const letter = Array.from(title.trim())[0]?.toUpperCase() ?? "V";
  return (
    <div className={`portrait-backdrop grid place-items-center overflow-hidden ${className}`} aria-hidden="true">
      <div className="bg-dots absolute inset-0 opacity-50 [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      <span className="relative font-serif text-[clamp(6rem,14vw,11rem)] italic leading-none text-accent">{letter}</span>
    </div>
  );
}

/** An article in a grid: cover, date, title, excerpt. */
export function PostCard({ post, className = "" }: { post: PostSummary; className?: string }) {
  const { t } = useI18n();
  const visual = "transition-transform duration-700 ease-out-expo group-hover:scale-[1.035]";

  return (
    <Link
      href={`/writing/${post.slug}`}
      className={`group spotlight card flex h-full flex-col p-2 transition-[translate,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong hover:shadow-lift ${className}`}
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-[1.1rem] border border-line bg-sunken">
        {post.imageUrl ? (
          <Image
            src={post.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 26rem, (min-width: 768px) 50vw, 100vw"
            unoptimized={!canOptimize(post.imageUrl)}
            className={`object-cover ${visual}`}
          />
        ) : (
          <PostCover title={post.title} className={`absolute inset-0 ${visual}`} />
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4 sm:px-4 sm:pb-4">
        <PostMeta date={post.date} minutes={post.readingMinutes} />
        <h3 className="mt-3 text-xl font-medium leading-snug tracking-tight">{post.title}</h3>
        {post.excerpt ? <p className="mt-2.5 line-clamp-3 leading-relaxed text-muted">{post.excerpt}</p> : null}
        <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium">
          <span className="link-underline">{t.readMore}</span>
          <ArrowRight className="arrow-e size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
