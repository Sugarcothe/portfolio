"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Reveal, riseDelay } from "@/components/reveal";
import { LikeButton } from "@/components/ui/like-button";
import { NewsletterCard } from "@/components/ui/newsletter-card";
import { HeroBackdrop } from "@/components/ui/page-hero";
import { PostCard, PostMeta } from "@/components/ui/post-card";
import { ShareButtons } from "@/components/ui/share-buttons";
import type { PostSummary } from "@/lib/blog";
import { canOptimize } from "@/lib/images";
import { useI18n } from "@/lib/i18n/client";
import { site } from "@/lib/site";

type ArticleViewProps = {
  post: PostSummary;
  /** Other articles to suggest at the end. */
  more: PostSummary[];
  /** The canonical address of the article, for sharing. */
  shareUrl: string;
  /** The rendered article body. */
  children: ReactNode;
};

export function ArticleView({ post, more, shareUrl, children }: ArticleViewProps) {
  const { t } = useI18n();

  return (
    <>
      <div className="read-progress" aria-hidden="true" />

      <article>
        <header className="relative isolate overflow-hidden">
          <HeroBackdrop />
          <div className="container-page pb-12 pt-32 sm:pb-16 sm:pt-40">
            <div className="mx-auto max-w-3xl">
              <Link
                href="/writing"
                className="rise group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
              >
                <ArrowLeft
                  className="size-4 transition-transform duration-300 group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                {t.backToWriting}
              </Link>

              <div className="rise mt-10 sm:mt-12" style={riseDelay(60)}>
                <PostMeta date={post.date} minutes={post.readingMinutes} />
              </div>
              <h1
                className="rise mt-5 text-balance text-[clamp(2.3rem,2.6vw+1.3rem,3.9rem)] font-medium leading-[1.06] tracking-[-0.035em]"
                style={riseDelay(120)}
              >
                {post.title}
              </h1>
              {post.excerpt ? (
                <p className="rise mt-6 text-pretty text-xl leading-relaxed text-muted" style={riseDelay(180)}>
                  {post.excerpt}
                </p>
              ) : null}

              <div
                className="rise mt-10 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-6"
                style={riseDelay(240)}
              >
                <div className="flex items-center gap-3">
                  <Image
                    src="/images/avatar.webp"
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 rounded-full border border-line bg-sunken object-cover"
                  />
                  <p className="leading-tight">
                    <span className="block text-xs text-subtle">{t.writtenBy}</span>
                    <span className="mt-1 block font-medium">{site.name}</span>
                  </p>
                </div>
                <ShareButtons url={shareUrl} title={post.title} />
              </div>
            </div>
          </div>
        </header>

        {post.imageUrl ? (
          <div className="container-page">
            <div
              className="rise relative mx-auto aspect-video max-w-5xl overflow-hidden rounded-[1.75rem] border border-line bg-sunken shadow-soft"
              style={riseDelay(300)}
            >
              <Image
                src={post.imageUrl}
                alt=""
                fill
                preload
                sizes="(min-width: 1100px) 64rem, 100vw"
                unoptimized={!canOptimize(post.imageUrl)}
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className="container-page mt-12 sm:mt-16">
          <div className="prose-article mx-auto max-w-3xl">{children}</div>

          <footer className="mx-auto mt-16 max-w-3xl sm:mt-20">
            <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <p className="font-medium">{t.shareArticle}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <LikeButton postId={post.id} initialLikes={post.likes} />
                <ShareButtons url={shareUrl} title={post.title} />
              </div>
            </div>
          </footer>
        </div>
      </article>

      {more.length ? (
        <section className="container-page mt-24 sm:mt-32" aria-labelledby="more-title">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-title" className="text-headline">
              {t.keepReading}
            </h2>
            <Link href="/writing" className="btn btn-ghost btn-sm">
              {t.allArticles}
              <ArrowRight className="arrow-e size-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <ul className="mt-10 grid gap-4 md:grid-cols-2">
            {more.map((item, index) => (
              <Reveal as="li" key={item.id} delay={index * 90} className="flex">
                <PostCard post={item} className="w-full" />
              </Reveal>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="container-page mt-24 sm:mt-28" aria-label={t.newsletterTitle}>
        <Reveal>
          <NewsletterCard />
        </Reveal>
      </section>
    </>
  );
}
