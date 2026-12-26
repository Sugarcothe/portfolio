"use client";

import emailjs from "@emailjs/browser";
import { useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, Check, Clock, Globe, LoaderCircle, MapPin, RotateCcw, Send } from "lucide-react";
import { SOCIAL_ICONS } from "@/components/brand-icons";
import { Reveal } from "@/components/reveal";
import { useSite } from "@/components/site/site-context";
import { LocalTime } from "@/components/ui/local-time";
import { PageHero } from "@/components/ui/page-hero";
import { useI18n } from "@/lib/i18n/client";
import { en, type DictKey } from "@/lib/i18n/en";
import { site } from "@/lib/site";

const PROJECT_TYPES = [
  "ptProduct",
  "ptWebApp",
  "ptCloud",
  "ptArchitecture",
  "ptMentoring",
  "ptOther",
] as const satisfies readonly DictKey[];

type ProjectType = (typeof PROJECT_TYPES)[number];

type Status = "idle" | "invalid" | "sending" | "sent" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMAILJS = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID,
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID,
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY,
};

export function ContactView() {
  const { t } = useI18n();
  // Changing the key gives a fresh, empty form after a message is sent.
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <PageHero eyebrow={t.contactTitle} title={t.contactHeadline} intro={t.contactIntro} />

      <section className="container-page" aria-label={t.getInTouch}>
        <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-5">
            <Reveal>
              <BookingCard />
            </Reveal>
            <Reveal delay={80}>
              <DetailsCard />
            </Reveal>
          </div>

          <Reveal delay={140} className="lg:col-span-7">
            <div className="card h-full p-6 sm:p-10">
              <h2 id="message-title" className="text-title">
                {t.sendMessage}
              </h2>
              <p className="mt-2 text-muted">{t.sendMessageDesc}</p>
              <ContactForm key={formKey} onReset={() => setFormKey((key) => key + 1)} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function BookingCard() {
  const { t } = useI18n();
  const { openBooking } = useSite();

  return (
    <div
      data-theme="dark"
      className="grain relative isolate overflow-hidden rounded-[1.5rem] border border-line bg-surface p-7 text-ink shadow-lift sm:p-9"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]" />
        <div className="hero-glow absolute -right-40 -top-44 size-[32rem]" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="grid size-12 place-items-center rounded-2xl border border-line bg-canvas/70 text-accent">
          <CalendarDays className="size-5" aria-hidden="true" />
        </span>
        <span className="chip">
          {t.availability}
        </span>
      </div>

      <h2 className="text-title mt-10">{t.bookMeeting}</h2>
      <p className="mt-3 max-w-sm leading-relaxed text-muted">{t.bookCallDesc}</p>

      <div className="mt-8 flex flex-wrap gap-2">
        <button type="button" onClick={openBooking} className="btn btn-accent">
          <CalendarDays className="size-4" aria-hidden="true" />
          {t.scheduleCall}
        </button>
        <a href={site.calendly} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
          {t.openInCalendly}
          <ArrowUpRight className="arrow-ne size-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function DetailsCard() {
  const { t } = useI18n();

  return (
    <div className="card px-2 py-1 sm:px-3">
      <dl className="divide-y divide-line">
        <Detail icon={Clock} label={t.localTime}>
          <LocalTime withOffset />
        </Detail>
        <Detail icon={Globe} label={t.timeZone}>
          {site.timeZone.replace(/_/g, " ")}
        </Detail>
        <Detail icon={MapPin} label={t.locationLabel}>
          {t.location}
        </Detail>
        {site.socials.map((social) => (
          <Detail key={social.href} icon={SOCIAL_ICONS[social.label] ?? ArrowUpRight} label={social.label}>
            <a
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-accent-ink"
            >
              <span className="link-underline">{social.handle}</span>
              <ArrowUpRight className="arrow-ne size-3.5 text-subtle" aria-hidden="true" />
            </a>
          </Detail>
        ))}
      </dl>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 px-3 py-4">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-canvas text-muted"
        aria-hidden="true"
      >
        <Icon className="size-4" />
      </span>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="ml-auto text-right font-medium">{children}</dd>
    </div>
  );
}

function ContactForm({ onReset }: { onReset: () => void }) {
  const { t } = useI18n();
  const [types, setTypes] = useState<ProjectType[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  function toggle(type: ProjectType) {
    setTypes((current) => (current.includes(type) ? current.filter((item) => item !== type) : [...current, type]));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();

    // People never see the "company" field; bots fill in everything.
    if (read("company")) {
      setStatus("sent");
      return;
    }

    const name = read("name");
    const email = read("email");
    const message = read("message");
    if (!EMAIL_PATTERN.test(email)) {
      setStatus("invalid");
      return;
    }

    const { serviceId, templateId, publicKey } = EMAILJS;
    if (!serviceId || !templateId || !publicKey) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    // The email is read by me, so the project types go out in English whatever the page language is.
    const chosen = PROJECT_TYPES.filter((type) => types.includes(type)).map((type) => en[type]);
    const details = chosen.length ? `Project type: ${chosen.join(", ")}\n\n` : "";

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: name,
          from_email: email,
          subject: `New message from ${name}`,
          message: `${details}${message}`,
        },
        publicKey,
      );
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        ref={(node) => node?.focus()}
        tabIndex={-1}
        className="mt-8 flex flex-col items-center rounded-2xl border border-line bg-canvas px-6 py-14 text-center outline-none"
      >
        <span className="grid size-14 animate-[pop_0.5s_cubic-bezier(0.16,1,0.3,1)] place-items-center rounded-full bg-accent text-white shadow-lift">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-6 max-w-sm text-lg leading-relaxed">{t.messageSent}</p>
        <button type="button" onClick={onReset} className="btn btn-secondary mt-8">
          <RotateCcw className="size-4" aria-hidden="true" />
          {t.sendAnother}
        </button>
      </div>
    );
  }

  const problem = status === "invalid" ? t.invalidEmail : status === "error" ? t.messageError : "";

  return (
    <form
      onSubmit={handleSubmit}
      onInput={() => {
        if (status === "invalid") setStatus("idle");
      }}
      aria-labelledby="message-title"
      className="relative mt-8 space-y-7"
    >
      <fieldset>
        <legend className="text-sm font-medium">
          {t.projectType}
          <span className="ml-2 font-mono text-xs font-normal text-subtle">{t.optional}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {PROJECT_TYPES.map((type) => {
            const selected = types.includes(type);
            return (
              <button
                key={type}
                type="button"
                aria-pressed={selected}
                onClick={() => toggle(type)}
                className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition-[background-color,border-color,color] duration-200 ${
                  selected
                    ? "border-ink bg-ink text-canvas"
                    : "border-line bg-canvas text-muted hover:border-line-strong hover:text-ink"
                }`}
              >
                {selected ? <Check className="-ml-1 size-3.5" aria-hidden="true" /> : null}
                {t[type]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.name} htmlFor="contact-name">
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            placeholder={t.namePlaceholder}
            className="field"
          />
        </Field>
        <Field label={t.email} htmlFor="contact-email">
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            aria-invalid={status === "invalid" || undefined}
            aria-describedby={status === "invalid" ? "contact-status" : undefined}
            className="field"
          />
        </Field>
      </div>

      <Field label={t.message} htmlFor="contact-message">
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          placeholder={t.messagePlaceholder}
          className="field min-h-40 resize-y leading-relaxed"
        />
      </Field>

      {/* A trap for bots, out of sight and out of the tab order. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-0 size-px overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col-reverse gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-status" aria-live="polite" className="text-sm text-accent-ink">
          {problem}
        </p>
        <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full sm:w-auto">
          {status === "sending" ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {status === "sending" ? t.sending : t.sendMessageBtn}
        </button>
      </div>
    </form>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
