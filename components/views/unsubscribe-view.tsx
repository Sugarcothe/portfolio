"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ArrowLeft, LoaderCircle, MailCheck, MailX } from "lucide-react";
import { Accent } from "@/components/accent";
import { riseDelay } from "@/components/reveal";
import { HeroBackdrop } from "@/components/ui/page-hero";
import { useI18n } from "@/lib/i18n/client";

type Status = "idle" | "sending" | "done" | "invalid" | "error";

// The query string does not change while this page is open.
const subscribeNever = () => () => {};
const readSearch = () => window.location.search;
const noSearchOnServer = () => null;

export function UnsubscribeView() {
  const { t } = useI18n();
  const search = useSyncExternalStore(subscribeNever, readSearch, noSearchOnServer);
  const [status, setStatus] = useState<Status>("idle");

  const params = search === null ? null : new URLSearchParams(search);
  const email = params?.get("e")?.trim() ?? "";
  const token = params?.get("t")?.trim() ?? "";
  const ready = params !== null;
  const invalid = status === "invalid" || (ready && (!email || !token));
  const done = status === "done";

  async function unsubscribe() {
    setStatus("sending");
    try {
      const response = await fetch("/api/newsletter/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token }),
      });
      if (response.ok) setStatus("done");
      else setStatus(response.status === 400 ? "invalid" : "error");
    } catch {
      setStatus("error");
    }
  }

  const Icon = done ? MailCheck : MailX;
  const text = done ? t.unsubscribedText : invalid ? t.unsubscribeInvalid : t.unsubscribeText;

  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackdrop />
      <div className="container-page flex min-h-[80svh] items-center justify-center pb-20 pt-32 sm:pt-40">
        <div className="rise card w-full max-w-xl p-8 text-center shadow-lift sm:p-12">
          <span
            className={`mx-auto grid size-14 place-items-center rounded-2xl border ${
              done ? "border-accent bg-accent text-white" : "border-line bg-canvas text-accent"
            }`}
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>

          <h1 className="text-headline mt-8" aria-live="polite">
            <Accent text={done ? t.unsubscribedHeadline : t.unsubscribeHeadline} />
          </h1>
          <p className="mx-auto mt-5 max-w-md text-pretty leading-relaxed text-muted">{text}</p>

          {email && !invalid ? (
            <p className="mt-6">
              <span className="chip max-w-full">
                <span className="truncate">{email}</span>
              </span>
            </p>
          ) : null}

          <div className="rise mt-10 flex flex-wrap justify-center gap-3" style={riseDelay(120)}>
            {!done && !invalid ? (
              <button
                type="button"
                onClick={unsubscribe}
                disabled={!ready || status === "sending"}
                className="btn btn-primary"
              >
                {status === "sending" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
                {status === "sending" ? t.unsubscribing : t.unsubscribeButton}
              </button>
            ) : null}
            <Link href={done || invalid ? "/writing" : "/"} className="btn btn-secondary">
              <ArrowLeft className="size-4" aria-hidden="true" />
              {done || invalid ? t.backToWriting : t.backHome}
            </Link>
          </div>

          <p className="mt-6 min-h-5 text-sm text-accent-ink" aria-live="polite">
            {status === "error" ? t.genericError : null}
          </p>
        </div>
      </div>
    </section>
  );
}
