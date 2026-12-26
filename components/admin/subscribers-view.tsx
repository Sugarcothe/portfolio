"use client";

import { useState } from "react";
import { Copy, Download, Inbox, Search } from "lucide-react";
import { riseDelay } from "@/components/reveal";
import { readSubscribers, todayIso, useAdminResource, type Subscriber } from "@/lib/admin-client";
import { formatDate } from "@/lib/format";
import { fold } from "@/lib/slug";
import { AdminPageHeader, EmptyState, LoadError, NoticeToast, useNotice } from "./ui";

/** A CSV cell, quoted, and kept from being read as a formula by spreadsheet apps. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(subscribers: Subscriber[]) {
  const rows = [["email", "subscribed_at"], ...subscribers.map((s) => [s.email, s.subscribedAt])];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  // The byte-order mark makes Excel read the file as UTF-8.
  const blob = new Blob([String.fromCharCode(0xfeff), csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `subscribers-${todayIso()}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SubscribersView() {
  const { state, refreshing, reload } = useAdminResource("/api/newsletter/list", readSubscribers);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useNotice();

  const all = state.status === "ready" ? state.data : [];
  const needle = fold(query.trim());
  const shown = needle ? all.filter((s) => fold(s.email).includes(needle)) : all;

  async function copyAddresses() {
    try {
      await navigator.clipboard.writeText(shown.map((s) => s.email).join(", "));
      setNotice({
        tone: "success",
        text: `Copied ${shown.length} address${shown.length === 1 ? "" : "es"}. Paste them into the Bcc field to keep them private.`,
      });
    } catch {
      setNotice({ tone: "error", text: "The browser didn’t allow copying. Export a CSV instead." });
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Newsletter"
        title={
          <>
            Your <span className="accent">readers</span>.
          </>
        }
        description="Everyone who signed up on the Writing page and hasn’t unsubscribed. They hear from you when you publish with “Email my subscribers” ticked."
        actions={
          <>
            <button type="button" onClick={copyAddresses} disabled={shown.length === 0} className="btn btn-secondary">
              <Copy className="size-4" aria-hidden="true" />
              Copy addresses
            </button>
            <button
              type="button"
              onClick={() => downloadCsv(shown)}
              disabled={shown.length === 0}
              className="btn btn-primary"
            >
              <Download className="size-4" aria-hidden="true" />
              Export CSV
            </button>
          </>
        }
      />

      <section aria-labelledby="list-title" className="rise card mt-8 overflow-clip" style={riseDelay(80)}>
        <div className="flex flex-col gap-3 border-b border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="list-title" className="font-medium tracking-tight">
            Subscribers
            {state.status === "ready" ? (
              <span className="ml-2 font-mono text-xs font-normal text-subtle" aria-live="polite">
                {needle ? `${shown.length} of ${all.length}` : all.length}
              </span>
            ) : null}
          </h2>
          {all.length > 0 ? (
            <label className="relative block sm:w-72">
              <span className="sr-only">Search by email</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by email"
                className="field py-2 pl-10 text-sm"
              />
            </label>
          ) : null}
        </div>

        {state.status === "loading" ? (
          <ul aria-hidden="true">
            {[0, 1, 2, 3, 4].map((n) => (
              <li key={n} className="flex items-center justify-between gap-6 border-b border-line px-6 py-4 last:border-b-0">
                <span className="h-3.5 w-56 animate-pulse rounded bg-sunken" />
                <span className="h-3 w-20 animate-pulse rounded bg-sunken" />
              </li>
            ))}
          </ul>
        ) : state.status === "error" ? (
          <LoadError message={state.message} onRetry={reload} busy={refreshing} />
        ) : all.length === 0 ? (
          <EmptyState icon={Inbox} title="No subscribers yet">
            Readers can sign up with the form at the bottom of the Writing page. They’ll appear here.
          </EmptyState>
        ) : shown.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm text-muted">No address matches “{query.trim()}”.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[0.7rem] uppercase tracking-[0.12em] text-subtle">
                  <th scope="col" className="px-6 py-3 font-normal">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3 text-right font-normal">
                    Subscribed
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((subscriber) => (
                  <tr key={subscriber.id} className="border-b border-line transition-colors last:border-b-0 hover:bg-sunken/60">
                    <td className="max-w-0 truncate px-6 py-3.5 font-medium sm:max-w-none">{subscriber.email}</td>
                    <td className="whitespace-nowrap px-6 py-3.5 text-right font-mono text-xs tabular-nums text-muted">
                      {subscriber.subscribedAt ? formatDate(subscriber.subscribedAt.slice(0, 10), "en") : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <NoticeToast notice={notice} onDismiss={() => setNotice(null)} />
    </>
  );
}
