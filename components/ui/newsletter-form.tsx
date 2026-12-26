"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import type { DictKey } from "@/lib/i18n/en";

type Status = "idle" | "loading" | "success" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Email sign-up for new-article notifications. */
export function NewsletterForm({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<DictKey | null>(null);
  const inputId = useId();
  const messageId = useId();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading") return;
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setStatus("error");
      setMessage("invalidEmail");
      return;
    }
    // A field people never see: bots that fill it in are ignored by the API.
    const company = String(new FormData(event.currentTarget).get("company") ?? "");

    setStatus("loading");
    setMessage(null);
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, company }),
      });
      if (!response.ok) throw new Error(`Subscribe failed: ${response.status}`);
      setStatus("success");
      setMessage("subscribeSuccess");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("subscribeError");
    }
  }

  const loading = status === "loading";
  const invalid = status === "error" && message === "invalidEmail";

  return (
    <form onSubmit={onSubmit} noValidate className={className}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">
          {t.email}
        </label>
        <input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder={t.emailPlaceholder}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "loading" && status !== "idle") {
              setStatus("idle");
              setMessage(null);
            }
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={messageId}
          className="field h-12 flex-1 rounded-full px-5"
        />
        <div aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button type="submit" className="btn btn-primary h-12 px-6" disabled={loading}>
          {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {loading ? t.subscribing : t.subscribe}
          {loading ? null : <ArrowRight className="arrow-e size-4" aria-hidden="true" />}
        </button>
      </div>
      <p
        id={messageId}
        role="status"
        className={`mt-3 flex min-h-5 items-start gap-2 text-sm ${status === "error" ? "text-accent-ink" : status === "success" ? "text-ink" : "text-subtle"}`}
      >
        {status === "success" ? <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" /> : null}
        <span>{message ? t[message] : t.newsletterNote}</span>
      </p>
    </form>
  );
}
