"use client";

import Link from "next/link";
import { useId, useState } from "react";
import {
  applyActionCode, confirmPasswordReset, createUserWithEmailAndPassword, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, updateProfile,
  GoogleAuthProvider, signInWithPopup, type User,
} from "firebase/auth";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Eye, EyeOff, Lock, Mail, UserRound, type LucideIcon } from "lucide-react";
import { Rosette } from "@/components/common/rosette";
import { FormBanner } from "@/components/forms/form-banner";
import { clientAuth, firebaseReady } from "@/lib/firebase/client";
import { cn } from "@/lib/utils";

type Mode = "login" | "register" | "forgot" | "reset" | "verify";
const copy: Record<Mode, [title: string, action: string, eyebrow: string, subtitle: string]> = {
  login: ["Sign in", "Sign in", "Welcome back", "Access your donations and receipts."],
  register: ["Create your account", "Create account", "Join the Trust", "Keep track of your giving and download receipts."],
  forgot: ["Reset your password", "Send reset link", "Forgot password", "Enter your email and we will send a reset link."],
  reset: ["Choose a new password", "Save password", "Almost done", "Pick a new password of at least 8 characters."],
  verify: ["Verify your email", "Verify email", "One last step", "Confirm your email address to finish."],
};

/** 0–4 score from length and character variety. Only a hint; Firebase enforces the real rules. */
function strength(pw: string) {
  let n = 0;
  if (pw.length >= 8) n++;
  if (pw.length >= 12) n++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) n++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) n++;
  return n;
}
const strengthLabel = ["Too short", "Weak", "Fair", "Good", "Strong"];
const strengthColor = ["bg-red-500", "bg-red-500", "bg-gold-500", "bg-brand-600", "bg-brand-700"];

function AuthInput({ id, label, Icon, trailing, hint, ...props }: { id: string; label: string; Icon: LucideIcon; trailing?: React.ReactNode; hint?: React.ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">{label}</label>
      <div className="group relative">
        <Icon aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-[1.1rem] -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand-700" />
        <input
          id={id}
          name={id}
          required
          className={cn(
            "h-12 w-full rounded-2xl border border-line bg-brand-50/50 pl-11 text-sm text-ink transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-muted/70 hover:border-brand-600/40 focus-visible:border-brand-600 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/10",
            trailing ? "pr-12" : "pr-4",
          )}
          {...props}
        />
        {trailing}
      </div>
      {hint}
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

function message(e: unknown) {
  const code = (e as { code?: string }).code ?? "";
  if (/invalid-credential|wrong-password|user-not-found/.test(code)) return "Email or password is incorrect.";
  if (code.includes("email-already-in-use")) return "An account already exists for this email. Sign in or reset your password.";
  if (code.includes("weak-password") || code.includes("password-does-not-meet")) return "Choose a stronger password.";
  if (code.includes("too-many-requests")) return "Too many attempts. Wait a few minutes and try again.";
  if (code.includes("popup-blocked")) return "Your browser blocked the Google window. Allow pop-ups and try again.";
  if (code.includes("unauthorized-domain")) return "Google sign-in is not enabled for this web address.";
  if (code.includes("account-exists-with-different-credential")) return "Sign in with your email and password for this account.";
  if (code.includes("action-code")) return "This link has expired or was already used. Request a new one.";
  return (e as Error).message && !code ? (e as Error).message : "Something went wrong. Please try again.";
}

export function AuthForm({ mode, code }: { mode: Mode; code?: string }) {
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const [remember, setRemember] = useState(false);
  const reduce = useReducedMotion();
  const rememberId = useId();
  const [title, action, eyebrow, subtitle] = copy[mode];

  // "Remember me" exists on the sign-in form only. Sign-up and Google keep the longer session.
  async function startSession(user: User, keep = true) {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: await user.getIdToken(true), remember: keep }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    window.location.assign("/dashboard");
  }

  async function google() {
    setError("");
    setBusy(true);
    try {
      const { user } = await signInWithPopup(clientAuth(), new GoogleAuthProvider());
      await startSession(user, mode === "login" ? remember : true);
      return;
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      if (!/popup-closed-by-user|cancelled-popup-request/.test(code)) setError(message(e));
    }
    setBusy(false);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "");
    const email = get("email").trim();
    const password = get("password");
    setError("");
    setBusy(true);
    try {
      const auth = clientAuth();
      if (mode === "forgot") {
        // Same reply whether or not the account exists.
        await sendPasswordResetEmail(auth, email).catch((e) => {
          if (e.code !== "auth/user-not-found") throw e;
        });
        setDone("If an account exists for that email, a reset link is on its way.");
      } else if (mode === "reset") {
        await confirmPasswordReset(auth, code!, password);
        setDone("Password saved. You can now sign in.");
      } else if (mode === "verify") {
        await applyActionCode(auth, code!);
        setDone("Email verified. Sign in again to refresh your account.");
      } else {
        const { user } =
          mode === "register"
            ? await createUserWithEmailAndPassword(auth, email, password)
            : await signInWithEmailAndPassword(auth, email, password);
        if (mode === "register") {
          await updateProfile(user, { displayName: get("name").trim() });
          // A failed verification email must not block the new account; the dashboard says it is unverified.
          await sendEmailVerification(user).catch(console.error);
        }
        await startSession(user, mode === "login" ? remember : true);
        return;
      }
    } catch (e) {
      setError(message(e));
    }
    setBusy(false);
  }

  const eye = (
    <button
      type="button"
      onClick={() => setShow((v) => !v)}
      aria-label={show ? "Hide password" : "Show password"}
      aria-pressed={show}
      className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-brand-100 hover:text-brand-800"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={show ? "off" : "on"} initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.15 }} className="inline-flex">
          {show ? <EyeOff className="size-[1.1rem]" aria-hidden /> : <Eye className="size-[1.1rem]" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
  const score = strength(pw);

  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
      <div className="relative isolate overflow-hidden bg-brand-950 px-6 pb-7 pt-8 text-white sm:px-8">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(22rem_14rem_at_100%_0%,rgb(19_139_80/0.4),transparent_65%)]" />
        <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-70" />
        <Rosette className="pointer-events-none absolute -right-14 -top-14 -z-10 size-52 text-gold-500/30" />
        <p className="inline-flex items-center gap-3 text-sm font-semibold tracking-wide text-gold-400 gold-text">
          <span aria-hidden className="h-px w-8 bg-gold-500" />
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-white/70">{subtitle}</p>
      </div>
      <div className="p-6 sm:p-8">
        {!firebaseReady && <div className="mb-4"><FormBanner kind="info">Accounts are not configured on this site yet.</FormBanner></div>}
        {done ? (
          <FormBanner kind="success">{done}</FormBanner>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <AuthInput id="name" label="Full name" Icon={UserRound} autoComplete="name" minLength={2} maxLength={100} placeholder="Your full name" />}
            {["login", "register", "forgot"].includes(mode) && <AuthInput id="email" label="Email" Icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" />}
            {["login", "register", "reset"].includes(mode) && (
              <AuthInput
                id="password"
                label={mode === "reset" ? "New password" : "Password"}
                Icon={Lock}
                type={show ? "text" : "password"}
                minLength={mode === "login" ? undefined : 8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder={mode === "login" ? "Your password" : "At least 8 characters"}
                onChange={(e) => setPw(e.target.value)}
                trailing={eye}
                hint={
                  mode !== "login" && pw ? (
                    <div className="pt-1" aria-live="polite">
                      <div className="flex gap-1.5" aria-hidden>
                        {[1, 2, 3, 4].map((n) => (
                          <span key={n} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", score >= n ? strengthColor[score] : "bg-line")} />
                        ))}
                      </div>
                      <p className="mt-1 text-xs text-muted">Strength: {strengthLabel[score]}</p>
                    </div>
                  ) : undefined
                }
              />
            )}

            {mode === "login" && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label htmlFor={rememberId} className="inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-ink">
                  <input id={rememberId} type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="peer sr-only" />
                  <span aria-hidden className="inline-flex size-5 items-center justify-center rounded-md border border-brand-800/40 bg-white text-white transition-colors peer-checked:border-brand-700 peer-checked:bg-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-600/20 peer-checked:[&_svg]:scale-100 peer-checked:[&_svg]:opacity-100">
                    <Check className="size-3.5 scale-50 opacity-0 transition duration-200" strokeWidth={3} />
                  </span>
                  Remember me
                </label>
                <Link href="/forgot-password" className="text-sm font-semibold text-brand-700 hover:underline">Forgot password?</Link>
              </div>
            )}

            <AnimatePresence initial={false}>
              {error && (
                <motion.div key="err" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <FormBanner kind="error">{error}</FormBanner>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={busy || !firebaseReady}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              className="btn-shimmer inline-flex h-12 w-full items-center justify-center rounded-full bg-brand-800 text-base font-semibold text-white shadow-[0_14px_30px_-14px_rgb(7_91_53/0.8)] transition-colors hover:bg-brand-900 disabled:pointer-events-none disabled:opacity-60"
            >
              {busy ? "Please wait…" : action}
            </motion.button>
          </form>
        )}

        {(mode === "login" || mode === "register") && !done && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted" aria-hidden>
              <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
            </div>
            <button type="button" onClick={google} disabled={busy || !firebaseReady} className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-line bg-white text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-600/40 hover:bg-brand-50 disabled:pointer-events-none disabled:opacity-60">
              <GoogleG /> Continue with Google
            </button>
          </>
        )}

        <p className="mt-6 text-center text-sm text-muted">
          {mode === "login" && <>New here? <Link href="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link></>}
          {mode === "register" && <>Already have an account? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Sign in</Link></>}
          {(mode === "forgot" || mode === "reset" || mode === "verify") && <Link href="/login" className="font-semibold text-brand-700 hover:underline">Back to sign in</Link>}
        </p>
      </div>
    </motion.div>
  );
}
