"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  ArrowUpRight,
  Heart,
  ImagePlus,
  LoaderCircle,
  Mail,
  PenLine,
  Plus,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/site/modal";
import { riseDelay } from "@/components/reveal";
import {
  adminFetch,
  errorMessage,
  readPosts,
  responseCount,
  responseField,
  todayIso,
  useAdminResource,
  type AdminPost,
} from "@/lib/admin-client";
import { formatDate, readingMinutes, wordCount } from "@/lib/format";
import { canOptimize } from "@/lib/images";
import { renderMarkdown } from "@/lib/markdown";
import { fold, slugify } from "@/lib/slug";
import { AdminPageHeader, EmptyState, FieldRow, LoadError, NoticeToast, useNotice, type Notice } from "./ui";

const LIMITS = { title: 200, excerpt: 600 };
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const OFFLINE = "The server could not be reached. Nothing was lost: try again.";

type Draft = { title: string; date: string; excerpt: string; content: string; imageUrl: string };

function draftFrom(post: AdminPost | null): Draft {
  return post
    ? {
        title: post.title,
        date: post.date || todayIso(),
        excerpt: post.excerpt,
        content: post.content,
        imageUrl: post.imageUrl,
      }
    : { title: "", date: todayIso(), excerpt: "", content: "", imageUrl: "" };
}

function scrollIntoView(element: HTMLElement | null) {
  if (!element || element.getBoundingClientRect().top >= 0) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** Emails the subscribers about a post that is now live. */
async function notifySubscribers(title: string, slug: string): Promise<{ ok: boolean; text: string }> {
  try {
    const response = await adminFetch("/api/newsletter/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blogTitle: title, blogSlug: slug }),
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      return { ok: false, text: `Subscribers weren’t emailed: ${errorMessage(body, "the request failed.")}` };
    }
    const sent = responseCount(body, "sent");
    const failed = responseCount(body, "failed");
    if (sent === 0 && failed === 0) return { ok: true, text: "There was no one on the list to email yet." };
    if (sent === 0) return { ok: false, text: `None of the ${failed} emails could be sent.` };
    const emailed = `Emailed ${sent} subscriber${sent === 1 ? "" : "s"}`;
    return { ok: true, text: failed ? `${emailed}; ${failed} couldn’t be reached.` : `${emailed}.` };
  } catch {
    return { ok: false, text: "Subscribers weren’t emailed: the server could not be reached." };
  }
}

/* -------------------------------------------------------------- manager */

export function BlogManager({ initialEditId }: { initialEditId?: string }) {
  const { state, refreshing, reload } = useAdminResource("/api/blog/list", readPosts);
  const [editingId, setEditingId] = useState<string | null>(initialEditId ?? null);
  const [formKey, setFormKey] = useState(0);
  const [notice, setNotice] = useNotice();
  const [deleteTarget, setDeleteTarget] = useState<AdminPost | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [query, setQuery] = useState("");
  const dirty = useRef(false);
  const editorTop = useRef<HTMLDivElement>(null);

  const posts = state.status === "ready" ? state.data : [];
  const editing = editingId ? (posts.find((post) => post.id === editingId) ?? null) : null;
  const shown = query.trim() ? posts.filter((post) => fold(post.title).includes(fold(query.trim()))) : posts;

  const handleDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  function confirmDiscard() {
    return !dirty.current || window.confirm("Discard the changes you haven’t saved?");
  }

  function resetToNew() {
    dirty.current = false;
    setEditingId(null);
    setFormKey((n) => n + 1);
    window.history.replaceState(null, "", "/admin/blog");
  }

  function startNew() {
    if (!confirmDiscard()) return;
    resetToNew();
    scrollIntoView(editorTop.current);
  }

  function startEdit(id: string) {
    if (id !== editingId) {
      if (!confirmDiscard()) return;
      dirty.current = false;
      setEditingId(id);
      window.history.replaceState(null, "", `/admin/blog?edit=${encodeURIComponent(id)}`);
    }
    scrollIntoView(editorTop.current);
  }

  function handleSaved(text: string, tone: Notice["tone"]) {
    resetToNew();
    setNotice({ tone, text });
    reload();
    scrollIntoView(editorTop.current);
  }

  async function confirmDelete() {
    const target = deleteTarget;
    if (!target || deleting) return;
    setDeleting(true);
    try {
      const response = await adminFetch("/api/blog/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (response.status === 401) return;
      if (!response.ok) {
        setNotice({ tone: "error", text: errorMessage(body, "The article could not be deleted.") });
        return;
      }
      if (editingId === target.id) resetToNew();
      setNotice({ tone: "success", text: `Deleted “${target.title}”.` });
      reload();
    } catch {
      setNotice({ tone: "error", text: "The server could not be reached, so nothing was deleted." });
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  let editor;
  if (editingId && state.status === "loading") {
    editor = (
      <div className="card grid min-h-[28rem] place-items-center" role="status">
        <span className="flex items-center gap-2.5 text-sm text-muted">
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          Opening the article…
        </span>
      </div>
    );
  } else if (editingId && state.status === "error") {
    editor = (
      <div className="card">
        <LoadError message={state.message} onRetry={reload} busy={refreshing} />
      </div>
    );
  } else if (editingId && !editing) {
    editor = (
      <div className="card">
        <EmptyState
          icon={PenLine}
          title="That article couldn’t be found"
          action={
            <button type="button" onClick={resetToNew} className="btn btn-primary btn-sm">
              <Plus className="size-4" aria-hidden="true" />
              Write a new article
            </button>
          }
        >
          It may have been deleted, or the link is out of date.
        </EmptyState>
      </div>
    );
  } else {
    editor = (
      <Editor
        key={editing ? `edit-${editing.id}` : `new-${formKey}`}
        post={editing}
        posts={posts}
        onSaved={handleSaved}
        onCancel={startNew}
        onDirtyChange={handleDirty}
      />
    );
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Articles"
        title={
          <>
            Write, edit and <span className="accent">publish</span>.
          </>
        }
        description="Articles go live on the Writing page as soon as you publish. New ones can be emailed to your subscribers."
        actions={
          <>
            <a href="/writing" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              Open the blog
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <button type="button" onClick={startNew} className="btn btn-primary">
              <Plus className="size-4" aria-hidden="true" />
              New article
            </button>
          </>
        }
      />

      <div
        className="rise mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]"
        style={riseDelay(80)}
      >
        <div ref={editorTop} className="scroll-mt-32">
          {editor}
        </div>

        <aside aria-labelledby="posts-title" className="card overflow-clip xl:sticky xl:top-24">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h2 id="posts-title" className="font-medium tracking-tight">
              Published
              {state.status === "ready" ? <span className="ml-1.5 text-subtle">{posts.length}</span> : null}
            </h2>
            <button type="button" onClick={startNew} className="btn btn-secondary btn-sm">
              <Plus className="size-4" aria-hidden="true" />
              New
            </button>
          </div>

          {posts.length > 5 ? (
            <div className="border-b border-line px-5 py-3">
              <label className="relative block">
                <span className="sr-only">Search articles</span>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search by title"
                  className="field py-2 pl-10 text-sm"
                />
              </label>
            </div>
          ) : null}

          {state.status === "loading" ? (
            <ul aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <li key={n} className="space-y-2.5 border-b border-line px-5 py-5 last:border-b-0">
                  <span className="block h-2.5 w-24 animate-pulse rounded bg-sunken" />
                  <span className="block h-3.5 w-4/5 animate-pulse rounded bg-sunken" />
                </li>
              ))}
            </ul>
          ) : state.status === "error" ? (
            <LoadError message={state.message} onRetry={reload} busy={refreshing} />
          ) : posts.length === 0 ? (
            <EmptyState icon={PenLine} title="Nothing published yet">
              Your articles will be listed here.
            </EmptyState>
          ) : shown.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No title matches “{query.trim()}”.</p>
          ) : (
            <ul className="xl:max-h-[calc(100dvh-15rem)] xl:overflow-y-auto">
              {shown.map((post) => {
                const active = post.id === editingId;
                return (
                  <li
                    key={post.id}
                    className={`relative border-b border-line px-5 py-4 last:border-b-0 ${
                      active
                        ? "bg-sunken/70 before:absolute before:inset-y-3 before:left-0 before:w-0.5 before:rounded-full before:bg-accent"
                        : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 font-mono text-xs text-subtle">
                      <time dateTime={post.date}>{formatDate(post.date, "en")}</time>
                      <span className="flex items-center gap-1 tabular-nums">
                        <Heart className="size-3" aria-hidden="true" />
                        {post.likes}
                        <span className="sr-only">{post.likes === 1 ? "like" : "likes"}</span>
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 font-medium leading-snug">{post.title || "Untitled"}</p>
                    <div className="mt-3 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(post.id)}
                        aria-current={active ? "true" : undefined}
                        className="btn btn-secondary btn-sm"
                      >
                        <SquarePen className="size-3.5" aria-hidden="true" />
                        {active ? "Editing" : "Edit"}
                        <span className="sr-only"> “{post.title}”</span>
                      </button>
                      <a
                        href={`/writing/${encodeURIComponent(post.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-sm"
                      >
                        View
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        <span className="sr-only"> “{post.title}” (opens in a new tab)</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteTarget(post);
                          setDeleteOpen(true);
                        }}
                        className="btn btn-ghost btn-icon ml-auto size-8 text-subtle hover:text-accent-ink"
                        aria-label={`Delete “${post.title}”`}
                        title="Delete"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} labelledBy="delete-title">
        <div className="w-[min(28rem,calc(100vw-2rem))] rounded-[1.5rem] border border-line bg-surface p-6 shadow-lift sm:p-7">
          <span className="grid size-11 place-items-center rounded-2xl bg-accent/10 text-accent">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <h2 id="delete-title" className="mt-5 text-xl font-medium tracking-tight">
            Delete this article?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            <span className="text-ink">“{deleteTarget?.title}”</span> will be taken off the site, its link will stop
            working and its likes will be lost. This can’t be undone.
          </p>
          <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setDeleteOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={confirmDelete} disabled={deleting} className="btn btn-accent">
              {deleting ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="size-4" aria-hidden="true" />
              )}
              {deleting ? "Deleting…" : "Delete article"}
            </button>
          </div>
        </div>
      </Modal>

      <NoticeToast notice={notice} onDismiss={() => setNotice(null)} />
    </>
  );
}

/* --------------------------------------------------------------- editor */

type Phase = "idle" | "uploading" | "saving" | "notifying";

type EditorProps = {
  post: AdminPost | null;
  posts: AdminPost[];
  onSaved: (text: string, tone: Notice["tone"]) => void;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
};

function Editor({ post, posts, onSaved, onCancel, onDirtyChange }: EditorProps) {
  const id = useId();
  const [initial] = useState(() => draftFrom(post));
  const [draft, setDraft] = useState(initial);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [notify, setNotify] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [problem, setProblem] = useState("");
  const [imageProblem, setImageProblem] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const busy = phase !== "idle";
  const slug = post ? post.slug : slugify(draft.title);
  const taken = !post && slug !== "" && posts.some((other) => other.slug === slug);
  const dirty =
    file !== null || (Object.keys(draft) as (keyof Draft)[]).some((key) => draft[key] !== initial[key]);
  const image = preview ?? (draft.imageUrl || null);
  const words = wordCount(draft.content);

  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Frees the local preview of a chosen image once it is replaced or saved.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  // Ctrl+S / ⌘S saves.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      if (document.querySelector("dialog[open]")) return;
      formRef.current?.requestSubmit();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setProblem("");
  }

  function takeImage(chosen: File | undefined) {
    if (!chosen) return;
    if (!IMAGE_TYPES.includes(chosen.type)) {
      setImageProblem("Choose a JPEG, PNG, WebP, GIF or AVIF image.");
      return;
    }
    if (chosen.size > MAX_IMAGE_BYTES) {
      setImageProblem("That image is over 5 MB. Choose a smaller one.");
      return;
    }
    setImageProblem("");
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  function onChooseImage(event: ChangeEvent<HTMLInputElement>) {
    takeImage(event.target.files?.[0]);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (!busy) takeImage(event.dataTransfer.files[0]);
  }

  function removeImage() {
    setFile(null);
    setPreview(null);
    setImageProblem("");
    update("imageUrl", "");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!draft.content.trim()) {
      setTab("write");
      setProblem("The article has no content yet.");
      requestAnimationFrame(() => contentRef.current?.focus());
      return;
    }
    if (taken) {
      setProblem(`Another article already uses /writing/${slug}. Change the title a little.`);
      return;
    }
    setProblem("");

    try {
      let imageUrl = draft.imageUrl;
      if (file) {
        setPhase("uploading");
        const form = new FormData();
        form.append("file", file);
        const response = await adminFetch("/api/upload", { method: "POST", body: form });
        const body: unknown = await response.json().catch(() => null);
        if (response.status === 401) return;
        const url = responseField(body, "url");
        if (!response.ok || !url) {
          setImageProblem(errorMessage(body, "The image could not be uploaded."));
          setProblem("Nothing was saved, because the image didn’t upload.");
          return;
        }
        // Kept, so trying again after a failed save doesn't upload the image twice.
        imageUrl = url;
        setDraft((current) => ({ ...current, imageUrl: url }));
        setFile(null);
        setPreview(null);
      }

      setPhase("saving");
      const payload = {
        title: draft.title,
        slug,
        excerpt: draft.excerpt,
        content: draft.content,
        date: draft.date,
        imageUrl,
      };
      const response = await adminFetch(post ? "/api/blog/update" : "/api/blog/create", {
        method: post ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post ? { ...payload, id: post.id } : payload),
      });
      const body: unknown = await response.json().catch(() => null);
      if (response.status === 401) return;
      if (!response.ok) {
        const message = errorMessage(body, "The article could not be saved.");
        setProblem(
          message === "Slug already exists"
            ? `Another article already uses /writing/${slug}. Change the title a little.`
            : message,
        );
        return;
      }

      const title = draft.title.trim();
      if (post) {
        onSaved(`Saved your changes to “${title}”.`, "success");
        return;
      }
      if (notify) {
        setPhase("notifying");
        const sent = await notifySubscribers(title, responseField(body, "slug") || slug);
        onSaved(`Published “${title}”. ${sent.text}`, sent.ok ? "success" : "error");
        return;
      }
      onSaved(`Published “${title}”.`, "success");
    } catch {
      setProblem(OFFLINE);
    } finally {
      setPhase("idle");
    }
  }

  const submitLabel = {
    idle: post ? "Save changes" : notify ? "Publish and email" : "Publish",
    uploading: "Uploading image…",
    saving: post ? "Saving…" : "Publishing…",
    notifying: "Emailing subscribers…",
  }[phase];

  return (
    <form ref={formRef} onSubmit={submit} aria-labelledby={`${id}-heading`} className="card overflow-clip">
      <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-2">
            {post ? "Editing" : "New article"}
            {dirty ? (
              <span className="flex items-center gap-1.5 normal-case tracking-normal text-accent-ink">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                Unsaved changes
              </span>
            ) : null}
          </p>
          <h2 id={`${id}-heading`} className="mt-1 truncate font-medium tracking-tight">
            {draft.title.trim() || "Untitled draft"}
          </h2>
        </div>
        {post ? (
          <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm shrink-0">
            <X className="size-4" aria-hidden="true" />
            Stop editing
          </button>
        ) : null}
      </div>

      <fieldset disabled={busy} className="grid min-w-0 gap-7 p-6 sm:p-8">
        <FieldRow
          label="Title"
          htmlFor={`${id}-title`}
          aside={`${draft.title.length}/${LIMITS.title}`}
          note={
            <>
              <span className="break-all font-mono">
                /writing/<span className="text-ink">{slug || "…"}</span>
              </span>
              {post ? (
                " · The link stays the same, so shared links keep working."
              ) : taken ? (
                <span className="text-accent-ink"> · Another article already uses this link.</span>
              ) : null}
            </>
          }
        >
          <input
            id={`${id}-title`}
            className="field text-lg font-medium"
            value={draft.title}
            onChange={(event) => update("title", event.target.value)}
            maxLength={LIMITS.title}
            placeholder="A clear, specific title"
            autoComplete="off"
            required
          />
        </FieldRow>

        <div className="grid gap-7 sm:grid-cols-[13rem_minmax(0,1fr)]">
          <FieldRow label="Date" htmlFor={`${id}-date`} note="Shown on the article and used to order the list.">
            <input
              id={`${id}-date`}
              type="date"
              className="field font-mono text-sm"
              value={draft.date}
              onChange={(event) => update("date", event.target.value)}
              required
            />
          </FieldRow>

          <div>
            <p className="mb-2 text-sm font-medium" id={`${id}-image-label`}>
              Cover image <span className="font-normal text-subtle">(optional)</span>
            </p>
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`rounded-[0.9rem] border border-dashed p-3 transition-colors ${
                dragging ? "border-accent bg-accent/5" : "border-line-strong bg-canvas"
              }`}
            >
              <input
                ref={fileInput}
                type="file"
                accept={IMAGE_TYPES.join(",")}
                onChange={onChooseImage}
                className="hidden"
                aria-labelledby={`${id}-image-label`}
              />
              {image ? (
                <div className="flex items-center gap-4">
                  <div className="relative aspect-[16/10] w-32 shrink-0 overflow-hidden rounded-lg bg-sunken sm:w-36">
                    <Image
                      src={image}
                      alt="Cover image preview"
                      fill
                      sizes="9rem"
                      className="object-cover"
                      unoptimized={image.startsWith("blob:") || !canOptimize(image)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file ? file.name : "Current cover"}</p>
                    <p className="text-xs text-subtle">{file ? "Uploads when you save" : "Shown on the article and in link previews"}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-secondary btn-sm">
                        Replace
                      </button>
                      <button type="button" onClick={removeImage} className="btn btn-ghost btn-sm">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line bg-surface text-subtle">
                    <ImagePlus className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 text-xs leading-relaxed text-subtle">
                    Drop an image here, or choose one. JPEG, PNG, WebP, GIF or AVIF, up to 5 MB.
                  </div>
                  <button type="button" onClick={() => fileInput.current?.click()} className="btn btn-secondary btn-sm shrink-0">
                    Choose
                  </button>
                </div>
              )}
            </div>
            {imageProblem ? (
              <p className="mt-2 text-xs text-accent-ink" role="alert">
                {imageProblem}
              </p>
            ) : null}
          </div>
        </div>

        <FieldRow
          label="Excerpt"
          htmlFor={`${id}-excerpt`}
          aside={`${draft.excerpt.length}/${LIMITS.excerpt}`}
          note="One or two sentences for the article list, search results and the subscriber email."
        >
          <textarea
            id={`${id}-excerpt`}
            className="field min-h-24 resize-y leading-relaxed"
            rows={3}
            value={draft.excerpt}
            onChange={(event) => update("excerpt", event.target.value)}
            maxLength={LIMITS.excerpt}
            placeholder="What the reader will get from this article."
            required
          />
        </FieldRow>

        <div>
          <div className="mb-2 flex items-center justify-between gap-4">
            <label htmlFor={`${id}-content`} className="text-sm font-medium">
              Content
            </label>
            <div role="tablist" aria-label="Content view" className="inline-flex rounded-full border border-line bg-canvas p-0.5">
              {(["write", "preview"] as const).map((name) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${name}`}
                  aria-selected={tab === name}
                  aria-controls={`${id}-panel-${name}`}
                  onClick={() => setTab(name)}
                  className="rounded-full px-3.5 py-1 text-sm capitalize text-muted transition-colors aria-selected:bg-surface aria-selected:text-ink aria-selected:shadow-soft"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div role="tabpanel" id={`${id}-panel-write`} aria-labelledby={`${id}-tab-write`} hidden={tab !== "write"}>
            <textarea
              ref={contentRef}
              id={`${id}-content`}
              className="field min-h-[26rem] resize-y font-mono text-[0.88rem] leading-relaxed"
              value={draft.content}
              onChange={(event) => update("content", event.target.value)}
              placeholder={"Start writing. Markdown works:\n\n## A heading\n\nA paragraph with **bold**, *italic* and a [link](https://example.com)."}
              spellCheck
            />
          </div>
          <div
            role="tabpanel"
            id={`${id}-panel-preview`}
            aria-labelledby={`${id}-tab-preview`}
            hidden={tab !== "preview"}
            className="min-h-[26rem] rounded-[0.9rem] border border-line bg-canvas px-6 py-6 sm:px-8"
          >
            {draft.content.trim() ? (
              <div className="prose-article">{renderMarkdown(draft.content)}</div>
            ) : (
              <p className="text-sm text-subtle">Nothing to preview yet.</p>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-subtle">
            <span className="font-mono">## heading · **bold** · *italic* · [link](url) · ![image](url) · ```code```</span>
            <span className="tabular-nums">
              {words.toLocaleString("en-GB")} {words === 1 ? "word" : "words"}
              {words > 0 ? ` · ${readingMinutes(draft.content)} min read` : ""}
            </span>
          </div>
        </div>

        {post ? null : (
          <label className="flex cursor-pointer items-start gap-4 rounded-2xl border border-line bg-canvas p-4 transition-colors hover:border-line-strong has-checked:border-accent/50 has-checked:bg-accent/5">
            <input
              type="checkbox"
              checked={notify}
              onChange={(event) => setNotify(event.target.checked)}
              className="mt-1 size-4 shrink-0 accent-accent"
            />
            <span>
              <span className="flex items-center gap-2 font-medium">
                <Mail className="size-4 text-muted" aria-hidden="true" />
                Email my subscribers
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-muted">
                Once the article is live, everyone on the list gets its title, excerpt and a link, with a one-click
                way to unsubscribe.
              </span>
            </span>
          </label>
        )}
      </fieldset>

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/90 px-6 py-4 backdrop-blur sm:px-8">
        <p className="min-h-5 text-sm" aria-live="polite">
          {problem ? (
            <span className="text-accent-ink" role="alert">
              {problem}
            </span>
          ) : busy ? null : (
            <span className="hidden text-subtle sm:inline">
              <kbd className="kbd">Ctrl</kbd> <kbd className="kbd">S</kbd> saves
            </span>
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          {post ? (
            <a
              href={`/writing/${encodeURIComponent(post.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              View live
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          ) : null}
          <button type="submit" disabled={busy} className="btn btn-primary min-w-36">
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
