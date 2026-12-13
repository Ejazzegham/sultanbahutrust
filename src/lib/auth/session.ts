import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth, adminReady } from "@/lib/firebase/admin";

export const SESSION_COOKIE = "__session";
export const SESSION_MS = 5 * 24 * 60 * 60 * 1000;
/** Without "Remember me" the cookie ends with the browser session and is valid for at most 12 hours. */
export const SESSION_SHORT_MS = 12 * 60 * 60 * 1000;
export type Role = "donor" | "volunteer" | "admin" | "superadmin";

export async function getSession() {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value || !adminReady) return null;
  try {
    // `true` also rejects revoked sessions and disabled (suspended) accounts.
    const t = await adminAuth().verifySessionCookie(value, true);
    return { uid: t.uid, email: t.email ?? "", verified: t.email_verified === true, role: ((t.role as Role) ?? "donor") };
  } catch {
    return null;
  }
}

export async function requireUser() {
  return (await getSession()) ?? redirect("/login");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!user.verified || (user.role !== "admin" && user.role !== "superadmin")) redirect("/dashboard");
  return user;
}
