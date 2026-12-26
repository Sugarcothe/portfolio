"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, LoaderCircle, LockKeyhole } from "lucide-react";
import {
  ADMIN_HOME_PATH,
  ADMIN_LOGIN_PATH,
  errorMessage,
  responseField,
  setAdminToken,
  useAdminToken,
} from "@/lib/admin-client";

const MIN_PASSWORD = 8;
const MAX_PASSWORD_BYTES = 72;

function AuthCard({
  icon,
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  icon: ReactNode;
  eyebrow: string;
  title: ReactNode;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="rise w-full max-w-[27rem]">
      <div className="rounded-[1.75rem] border border-line bg-surface p-7 shadow-lift sm:p-9">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">{icon}</span>
        <p className="eyebrow mt-7">{eyebrow}</p>
        <h1 className="mt-3 text-[2.1rem] font-medium leading-[1.05] tracking-[-0.04em]">{title}</h1>
        <p className="mt-3 leading-relaxed text-muted">{description}</p>
        {children}
      </div>
      {footer ? <p className="mt-6 text-center text-sm text-muted">{footer}</p> : null}
    </div>
  );
}

function TextField({
  label,
  ...input
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  return (
    <div>
      <label htmlFor={input.id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <input {...input} className="field" />
    </div>
  );
}

function PasswordField({
  label,
  hint,
  ...input
}: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement> & { id: string }) {
  const [visible, setVisible] = useState(false);
  const hintId = `${input.id}-hint`;

  return (
    <div>
      <label htmlFor={input.id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          {...input}
          type={visible ? "text" : "password"}
          aria-describedby={hint ? hintId : undefined}
          className="field pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label="Show password"
          aria-pressed={visible}
          aria-controls={input.id}
          className="absolute inset-y-0 right-1.5 my-auto grid size-9 place-items-center rounded-lg text-subtle transition-colors hover:text-ink"
        >
          {visible ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
        </button>
      </div>
      {hint ? (
        <p id={hintId} className="mt-2 text-xs text-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function SubmitButton({ busy, children, busyLabel }: { busy: boolean; children: ReactNode; busyLabel: string }) {
  return (
    <button type="submit" disabled={busy} className="btn btn-primary btn-lg group w-full">
      {busy ? (
        <>
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          {busyLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

/** Signs in and keeps the token for the admin pages. Returns an error message, or null on success. */
async function signIn(email: string, password: string): Promise<string | null> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body: unknown = await response.json().catch(() => null);
  const token = responseField(body, "token");
  if (response.ok && token) {
    setAdminToken(token);
    return null;
  }
  if (response.status === 401) return "That email and password don’t match an admin account.";
  return errorMessage(body, "Signing in didn’t work. Please try again.");
}

const OFFLINE = "The server could not be reached. Check your connection and try again.";

export function LoginForm() {
  const router = useRouter();
  const token = useAdminToken();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  // Already signed in: go on to the console, which checks the token again.
  useEffect(() => {
    if (token) router.replace(ADMIN_HOME_PATH);
  }, [token, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setProblem("");
    try {
      const error = await signIn(String(form.get("email") ?? "").trim(), String(form.get("password") ?? ""));
      if (error === null) {
        router.replace(ADMIN_HOME_PATH);
        return;
      }
      setProblem(error);
    } catch {
      setProblem(OFFLINE);
    }
    setBusy(false);
  }

  return (
    <AuthCard
      icon={<LockKeyhole className="size-5" aria-hidden="true" />}
      eyebrow="Admin"
      title={
        <>
          Welcome <span className="accent">back</span>.
        </>
      }
      description="Sign in to write articles and reach your subscribers."
    >
      <form
        onSubmit={handleSubmit}
        onInput={() => setProblem("")}
        className="mt-8 space-y-5"
        aria-describedby={`${id}-status`}
      >
        <TextField
          id={`${id}-email`}
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          maxLength={254}
        />
        <PasswordField
          id={`${id}-password`}
          label="Password"
          name="password"
          required
          autoComplete="current-password"
          maxLength={200}
        />
        <p id={`${id}-status`} aria-live="polite" className="min-h-5 text-sm text-accent-ink">
          {problem}
        </p>
        <SubmitButton busy={busy} busyLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </AuthCard>
  );
}

export function SignupForm() {
  const router = useRouter();
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<ReactNode>("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirm") ?? "");

    if (password !== confirm) {
      setProblem("The two passwords don’t match.");
      return;
    }
    if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) {
      setProblem(`Use a password of at most ${MAX_PASSWORD_BYTES} characters.`);
      return;
    }

    setBusy(true);
    setProblem("");
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body: unknown = await response.json().catch(() => null);

      if (response.ok) {
        // The account exists: sign straight in rather than asking for the password again.
        const error = await signIn(email, password).catch(() => OFFLINE);
        router.replace(error === null ? ADMIN_HOME_PATH : ADMIN_LOGIN_PATH);
        return;
      }
      if (response.status === 403) {
        setProblem(
          <>
            Sign-up is closed because an admin account already exists.{" "}
            <Link href={ADMIN_LOGIN_PATH} className="font-medium text-ink underline underline-offset-4">
              Sign in instead
            </Link>
            .
          </>,
        );
      } else {
        setProblem(errorMessage(body, "The account could not be created. Please try again."));
      }
    } catch {
      setProblem(OFFLINE);
    }
    setBusy(false);
  }

  return (
    <AuthCard
      icon={<KeyRound className="size-5" aria-hidden="true" />}
      eyebrow="First-time setup"
      title={
        <>
          Create the <span className="accent">admin</span> account.
        </>
      }
      description="This is the account you’ll use to publish articles. Once it exists, sign-up closes."
      footer={
        <>
          Already set up?{" "}
          <Link href={ADMIN_LOGIN_PATH} className="font-medium text-ink underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit}
        onInput={() => setProblem("")}
        className="mt-8 space-y-5"
        aria-describedby={`${id}-status`}
      >
        <TextField
          id={`${id}-email`}
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          autoFocus
          maxLength={254}
        />
        <PasswordField
          id={`${id}-password`}
          label="Password"
          name="password"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          hint={`At least ${MIN_PASSWORD} characters. A passphrase of a few words works well.`}
        />
        <PasswordField
          id={`${id}-confirm`}
          label="Confirm password"
          name="confirm"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
        />
        <p id={`${id}-status`} aria-live="polite" className="min-h-5 text-sm text-accent-ink">
          {problem}
        </p>
        <SubmitButton busy={busy} busyLabel="Creating the account…">
          Create account
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
