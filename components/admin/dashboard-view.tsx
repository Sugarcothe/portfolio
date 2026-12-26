"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  FolderTree,
  Heart,
  Newspaper,
  PenLine,
  Plus,
  RotateCcw,
  Rss,
  SquarePen,
  Users,
  type LucideIcon,
} from "lucide-react";
import { riseDelay } from "@/components/reveal";
import { readPosts, readSubscribers, useAdminResource, type AdminPost, type Resource } from "@/lib/admin-client";
import { formatDate } from "@/lib/format";
import { useAdminEmail } from "./admin-shell";
import { AdminPageHeader, EmptyState, LoadError, StatTile } from "./ui";

const DAY_MS = 86_400_000;
const RECENT_DAYS = 30;

type SubscriberStats = { total: number; recent: number };

function readSubscriberStats(body: unknown): SubscriberStats {
  const subscribers = readSubscribers(body);
  const since = Date.now() - RECENT_DAYS * DAY_MS;
  return {
    total: subscribers.length,
    recent: subscribers.filter((s) => s.subscribedAt !== "" && Date.parse(s.subscribedAt) >= since).length,
  };
}

const plain = new Intl.NumberFormat("en-GB");
const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

/** 1,284 stays whole; 12,900 becomes 12.9K. */
function figure(n: number): string {
  return n < 10_000 ? plain.format(n) : compact.format(n);
}

function value<T>(state: Resource<T>, pick: (data: T) => number): string | null {
  if (state.status === "loading") return null;
  if (state.status === "error") return "—";
  return figure(pick(state.data));
}

function Retry({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <span role="alert">
      {message}{" "}
      <button type="button" onClick={onRetry} className="link-underline font-medium text-ink">
        Try again
      </button>
    </span>
  );
}

function mostLiked(posts: AdminPost[]): AdminPost | null {
  let best: AdminPost | null = null;
  for (const post of posts) if (post.likes > 0 && (!best || post.likes > best.likes)) best = post;
  return best;
}

export function DashboardView() {
  const email = useAdminEmail();
  const posts = useAdminResource("/api/blog/list", readPosts);
  const readers = useAdminResource("/api/newsletter/list", readSubscriberStats);
  const refreshing =
    posts.refreshing || readers.refreshing || posts.state.status === "loading" || readers.state.status === "loading";

  const postList = posts.state.status === "ready" ? posts.state.data : [];
  const latest = postList[0];
  const favourite = mostLiked(postList);

  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title={
          <>
            Your site at a <span className="accent">glance</span>.
          </>
        }
        description={
          email ? (
            <>
              Signed in as <span className="text-ink">{email}</span>.
            </>
          ) : null
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                posts.reload();
                readers.reload();
              }}
              disabled={refreshing}
              className="btn btn-secondary"
            >
              <RotateCcw className={`size-4 ${refreshing ? "animate-spin [animation-direction:reverse]" : ""}`} aria-hidden="true" />
              Refresh
            </button>
            <Link href="/admin/blog" className="btn btn-primary">
              <Plus className="size-4" aria-hidden="true" />
              New article
            </Link>
          </>
        }
      />

      <section aria-label="Headline numbers" className="rise mt-8 grid gap-4 md:grid-cols-3" style={riseDelay(80)}>
        <StatTile
          label="Articles"
          icon={Newspaper}
          value={value(posts.state, (list) => list.length)}
          detail={
            posts.state.status === "error" ? (
              <Retry message="Couldn’t load articles." onRetry={posts.reload} />
            ) : posts.state.status === "loading" ? null : latest ? (
              `Latest on ${formatDate(latest.date, "en")}`
            ) : (
              "Nothing published yet"
            )
          }
          href="/admin/blog"
          linkLabel="Manage articles"
        />
        <StatTile
          label="Subscribers"
          icon={Users}
          value={value(readers.state, (stats) => stats.total)}
          detail={
            readers.state.status === "error" ? (
              <Retry message="Couldn’t load subscribers." onRetry={readers.reload} />
            ) : readers.state.status === "loading" ? null : readers.state.data.recent > 0 ? (
              `+${figure(readers.state.data.recent)} in the last ${RECENT_DAYS} days`
            ) : (
              `No one new in the last ${RECENT_DAYS} days`
            )
          }
          href="/admin/subscribers"
          linkLabel="View subscribers"
        />
        <StatTile
          label="Likes"
          icon={Heart}
          value={value(posts.state, (list) => list.reduce((sum, post) => sum + post.likes, 0))}
          detail={
            posts.state.status === "error" ? (
              <Retry message="Couldn’t load likes." onRetry={posts.reload} />
            ) : posts.state.status === "loading" ? null : favourite ? (
              <span className="line-clamp-1">
                Most liked: <span className="text-muted">{favourite.title}</span>
              </span>
            ) : (
              "Across all articles"
            )
          }
          href={favourite ? `/admin/blog?edit=${encodeURIComponent(favourite.id)}` : undefined}
          linkLabel={favourite ? "Open the most liked" : undefined}
        />
      </section>

      <div
        className="rise mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]"
        style={riseDelay(160)}
      >
        <section aria-labelledby="recent-title" className="card overflow-hidden">
          <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
            <h2 id="recent-title" className="font-medium tracking-tight">
              Recent articles
            </h2>
            <Link href="/admin/blog" className="group inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
              <span className="link-underline">All articles</span>
              <ArrowRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {posts.state.status === "loading" ? (
            <ul aria-hidden="true">
              {[0, 1, 2, 3].map((n) => (
                <li key={n} className="flex items-center gap-5 border-b border-line px-6 py-4 last:border-b-0">
                  <span className="h-3 w-20 animate-pulse rounded bg-sunken" />
                  <span className="h-3.5 flex-1 animate-pulse rounded bg-sunken" />
                </li>
              ))}
            </ul>
          ) : posts.state.status === "error" ? (
            <LoadError message={posts.state.message} onRetry={posts.reload} busy={posts.refreshing} />
          ) : postList.length === 0 ? (
            <EmptyState
              icon={PenLine}
              title="No articles yet"
              action={
                <Link href="/admin/blog" className="btn btn-primary btn-sm">
                  <Plus className="size-4" aria-hidden="true" />
                  Write the first one
                </Link>
              }
            >
              Articles appear on the Writing page as soon as they’re published.
            </EmptyState>
          ) : (
            <ul>
              {postList.slice(0, 5).map((post) => (
                <li key={post.id} className="border-b border-line last:border-b-0">
                  <Link
                    href={`/admin/blog?edit=${encodeURIComponent(post.id)}`}
                    className="group flex items-center gap-4 px-6 py-4 transition-colors hover:bg-sunken/70 sm:gap-5"
                  >
                    <time
                      dateTime={post.date}
                      className="hidden w-24 shrink-0 font-mono text-xs tabular-nums text-subtle sm:block"
                    >
                      {formatDate(post.date, "en")}
                    </time>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{post.title || "Untitled"}</span>
                      <span className="mt-0.5 block font-mono text-xs text-subtle sm:hidden">
                        {formatDate(post.date, "en")}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 text-sm tabular-nums text-muted">
                      <Heart className="size-3.5" aria-hidden="true" />
                      {figure(post.likes)}
                      <span className="sr-only">{post.likes === 1 ? "like" : "likes"}</span>
                    </span>
                    <SquarePen
                      className="size-4 shrink-0 text-subtle opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="shortcuts-title" className="card p-2">
          <h2 id="shortcuts-title" className="px-4 pb-2 pt-4 font-medium tracking-tight">
            Shortcuts
          </h2>
          <ul>
            <Shortcut href="/admin/blog" icon={SquarePen} title="Write an article">
              Draft, preview and publish, then email your subscribers.
            </Shortcut>
            <Shortcut href="/admin/content" icon={FolderTree} title="Update your profile and work">
              Where the bio, jobs, projects and translations live.
            </Shortcut>
            <Shortcut href="/writing" icon={BookOpenText} title="Read the blog" external>
              The Writing page, as visitors see it.
            </Shortcut>
            <Shortcut href="/writing/feed.xml" icon={Rss} title="RSS feed" external>
              For feed readers and newsletters.
            </Shortcut>
          </ul>
        </section>
      </div>
    </>
  );
}

function Shortcut({
  href,
  icon: Icon,
  title,
  children,
  external,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  external?: boolean;
}) {
  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-canvas text-muted transition-colors group-hover:border-line-strong group-hover:text-ink">
        <Icon className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 font-medium">
          {title}
          {external ? (
            <>
              <ArrowUpRight className="size-3.5 text-subtle" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </>
          ) : null}
        </span>
        <span className="mt-0.5 block text-sm leading-snug text-muted">{children}</span>
      </span>
    </>
  );
  const className = "group flex items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-sunken/70";
  return (
    <li>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {body}
        </a>
      ) : (
        <Link href={href} className={className}>
          {body}
        </Link>
      )}
    </li>
  );
}
