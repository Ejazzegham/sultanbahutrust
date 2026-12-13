"use server";

import { revalidatePath } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";

const statuses = ["pending", "approved", "rejected", "active"];

export async function setStatus(form: FormData) {
  const admin = await requireAdmin(); // actions are public endpoints, so check here too
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  if (!id || id.includes("/") || !statuses.includes(status)) return;

  const ref = db().collection("volunteerApplications").doc(id);
  const app = (await ref.get()).data();
  if (!app) return;
  const now = FieldValue.serverTimestamp();
  const batch = db().batch();
  batch.update(ref, { status, updatedAt: now });
  batch.set(db().collection("volunteers").doc(app.uid ?? id), { fullName: app.fullName, email: app.email, status, updatedAt: now }, { merge: true });
  batch.create(db().collection("activityLogs").doc(), { userId: admin.uid, action: "volunteer.status", record: id, change: { from: app.status, to: status }, createdAt: now });
  await batch.commit();
  revalidatePath("/admin/volunteers");
}
