import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminReady, db } from "@/lib/firebase/admin";
import { getSession, SESSION_COOKIE, SESSION_MS, SESSION_SHORT_MS } from "@/lib/auth/session";
import { sameOrigin } from "@/lib/auth/origin";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  if (!adminReady) return fail("Sign-in is not configured yet.", 503);
  try {
    const { idToken, remember } = (await req.json()) as { idToken?: string; remember?: boolean };
    const long = remember !== false;
    const ms = long ? SESSION_MS : SESSION_SHORT_MS;
    const token = await adminAuth().verifyIdToken(idToken ?? "", true);
    if (Date.now() / 1000 - token.auth_time > 300) return fail("Please sign in again.", 401);
    const cookie = await adminAuth().createSessionCookie(idToken!, { expiresIn: ms });

    const ref = db().collection("users").doc(token.uid);
    const exists = (await ref.get()).exists;
    await ref.set(
      {
        email: token.email ?? "",
        ...(exists ? {} : { displayName: token.name ?? "", createdAt: FieldValue.serverTimestamp() }),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

    (await cookies()).set(SESSION_COOKIE, cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(long ? { maxAge: ms / 1000 } : {}),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("session", e);
    return fail("Could not sign you in. Please try again.", 401);
  }
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Request blocked.", 403);
  const user = await getSession();
  if (user) await adminAuth().revokeRefreshTokens(user.uid); // signs out all devices
  (await cookies()).delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
