import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import type { ZodType } from "zod";
import { getSession } from "@/lib/auth/session";
import { sameOrigin } from "@/lib/auth/origin";
import { adminReady, db } from "@/lib/firebase/admin";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
const hash = (v: string) => createHash("sha256").update(v).digest("hex");
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;

/** Fixed-window limit per IP and form, stored in Firestore so it holds across server instances. */
export async function allow(req: Request, kind: string) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const ref = db().collection("rateLimits").doc(hash(`${kind}:${ip}`));
  return db().runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data();
    const fresh = !d || Date.now() > d.resetAt;
    if (!fresh && d.count >= LIMIT) return false;
    tx.set(ref, fresh ? { count: 1, resetAt: Date.now() + WINDOW_MS } : { count: d.count + 1, resetAt: d.resetAt });
    return true;
  });
}

/** Shared handler for public forms: origin check, validate, rate-limit, store. */
export async function handleSubmission<T extends { website?: string; email: string }>(
  req: Request,
  schema: ZodType<T>,
  collection: "contactMessages" | "volunteerApplications" | "newsletterSubscribers",
) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input.", 400);
  if (!adminReady) return fail("This form is not connected yet, so nothing was sent. Please contact us directly.", 503);

  const { website: _honeypot, ...data } = parsed.data;
  try {
    if (!(await allow(req, collection))) return fail("Too many submissions. Please try again in an hour.", 429);
    const col = db().collection(collection);
    // One subscriber document per email address, so repeats do not duplicate.
    const ref = collection === "newsletterSubscribers" ? col.doc(hash(data.email)) : col.doc();
    await ref.set({
      ...data,
      // Links an application to a signed-in account so the applicant can track it.
      ...(collection === "volunteerApplications" ? { uid: (await getSession())?.uid ?? null } : {}),
      status: collection === "volunteerApplications" ? "pending" : "new",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(collection, e);
    return fail("We could not save your submission. Please try again.", 500);
  }
}
