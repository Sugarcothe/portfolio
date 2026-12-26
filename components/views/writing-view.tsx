"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail, PenLine, Rss } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { NewsletterCard } from "@/components/ui/newsletter-card";
import { PageHero } from "@/components/ui/page-hero";
import { PostCover, PostMeta } from "@/components/ui/post-card";
import type { PostSummary } from "@/lib/blog";
import { canOptimize } from "@/lib/images";
import { useI18n } from "@/lib/i18n/client";

/** Older articles are listed this many at a time. */
const PAGE_SIZE = 8;

export function WritingView({ posts }: { posts: PostSummary[] }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(PAGE_SIZE);
  const [latest, ...older] = posts;

  return (
    <>
      <PageHero eyebrow={t.writingTitle} title={t.writingHeadline} intro={t.writingIntro}>
        <a href="#newsletter" className="btn btn-secondary btn-sm">
          <Mail className="size-4" aria-hidden="true" />
          {t.newsletterTitle}
          <ArrowDown className="size-3.5 text-subtle" aria-hidden="true" />
        </a>
        <a href="/writing/feed.xml" className="btn btn-ghost btn-sm" type="application/rss+xml">
          <Rss className="size-4" aria-hidden="true" />
          RSS
        </a>
      </PageHero>

      <section className="container-page" aria-label={t.allArticles}>
        {latest ? (
          <Reveal>
            <FeaturedPost post={latest} />
          </Reveal>
        ) : (
          <Reveal>
            <div className="card flex flex-col items-center gap-6 px-6 py-20 text-center sm:py-24">
              <span className="grid size-14 place-items-center rounded-2xl border border-line bg-canvas text-accent">
                <PenLine className="size-6" aria-hidden="true" />
              </span>
              <p className="max-w-md text-lg leading-relaxed text-muted">{t.noArticles}</p>
              <a href="#newsletter" className="btn btn-primary">
                {t.subscribe}
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        )}

        {older.length ? (
          <div className="mt-16 sm:mt-20">
            <Reveal className="flex items-baseline justify-between gap-4">
              <h2 className="eyebrow">{t.allArticles}</h2>
              <span className="font-mono text-xs text-subtle">{posts.length}</span>
            </Reveal>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {older.slice(0, shown).map((post) => (
                <li key={post.id}>
                  <PostRow post={post} />
                </li>
              ))}
            </ul>
            {older.length > shown ? (
              <div className="mt-10 flex justify-center">
                <button type="button" onClick={() => setShown((count) => count + PAGE_SIZE)} className="btn btn-secondary">
                  {t.viewMoreArticles}
                  <ArrowDown className="size-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="container-page mt-24 sm:mt-28" aria-label={t.newsletterTitle}>
        <Reveal>
          <NewsletterCard id="newsletter" />
        </Reveal>
      </section>
    </>
  );
}

function FeaturedPost({ post }: { post: PostSummary }) {
  const { t } = useI18n();
  const visual = "transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]";

  return (
    <Link
      href={`/writing/${post.slug}`}
      className="group spotlight card grid p-2 transition-[translate,box-shadow,border-color] duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong hover:shadow-lift lg:grid-cols-12"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem] border border-line bg-sunken lg:col-span-7 lg:aspect-auto lg:min-h-[26rem]">
        {post.imageUrl ? (
          <Image
            src={post.imageUrl}
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 44rem, 100vw"
            unoptimized={!canOptimize(post.imageUrl)}
            className={`object-cover ${visual}`}
          />
        ) : (
          <PostCover title={post.title} className={`absolute inset-0 ${visual}`} />
        )}
      </div>
      <div className="flex flex-col p-5 sm:p-8 lg:col-span-5 lg:p-10">
        <p className="eyebrow flex items-center gap-2.5">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          {t.latestWriting}
        </p>
        <PostMeta date={post.date} minutes={post.readingMinutes} className="mt-6" />
        <h2 className="mt-4 text-[clamp(1.6rem,1.2vw+1.2rem,2.3rem)] font-medium leading-[1.12] tracking-[-0.03em]">
          {post.title}
        </h2>
        {post.excerpt ? <p className="mt-4 line-clamp-4 text-lg leading-relaxed text-muted">{post.excerpt}</p> : null}
        <span className="mt-auto inline-flex items-center gap-2 pt-8 font-medium">
          <span className="link-underline">{t.readMore}</span>
          <ArrowRight className="arrow-e size-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function PostRow({ post }: { post: PostSummary }) {
  return (
    <Link href={`/writing/${post.slug}`} className="group grid gap-3 py-7 sm:grid-cols-12 sm:gap-8 sm:py-8">
      <PostMeta date={post.date} minutes={post.readingMinutes} className="sm:col-span-3 sm:pt-2" />
      <div className="sm:col-span-8">
        <h3 className="text-xl font-medium leading-snug tracking-tight sm:text-2xl">
          <span className="link-underline">{post.title}</span>
        </h3>
        {post.excerpt ? <p className="mt-2 line-clamp-2 leading-relaxed text-muted">{post.excerpt}</p> : null}
      </div>
      <span className="hidden justify-self-end sm:col-span-1 sm:block" aria-hidden="true">
        <span className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-canvas">
          <ArrowUpRight className="arrow-ne size-4" />
        </span>
      </span>
    </Link>
  );
}
