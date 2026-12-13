"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { adminAuth, db } from "@/lib/firebase/admin";

export async function updateUser(form: FormData) {
  const admin = await requireAdmin();
  const uid = String(form.get("uid") ?? "");
  const action = String(form.get("action"));
  if (!uid || uid === admin.uid) return; // nobody changes their own access
  const user = await adminAuth().getUser(uid);
  const role = String(user.customClaims?.role ?? "donor");
  const isSuper = admin.role === "superadmin";
  let change: unknown;
  if (action === "toggle") {
    if (!isSuper && (role === "admin" || role === "superadmin")) return;
    await adminAuth().updateUser(uid, { disabled: !user.disabled });
    change = { disabled: !user.disabled };
  } else if (action === "role") {
    const next = String(form.get("role"));
    if (!isSuper || !["donor", "volunteer", "admin", "superadmin"].includes(next)) return;
    await adminAuth().setCustomUserClaims(uid, { ...user.customClaims, role: next });
    change = { from: role, to: next };
  } else return;
  await adminAuth().revokeRefreshTokens(uid);
  await db().collection("activityLogs").add({ userId: admin.uid, action: `user.${action}`, record: uid, change, createdAt: new Date() });
  revalidatePath("/admin/users");
}
