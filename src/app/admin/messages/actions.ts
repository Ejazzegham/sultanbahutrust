"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";
import { db } from "@/lib/firebase/admin";

export async function updateMessage(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const action = String(form.get("action"));
  if (!/^\w{1,100}$/.test(id) || !["read", "archived", "reply"].includes(action)) return;
  const ref = db().collection("contactMessages").doc(id);
  const msg = (await ref.get()).data();
  if (!msg) return;

  let status = action;
  if (action === "reply") {
    const text = String(form.get("reply") ?? "").trim().slice(0, 5000);
    // Marked as replied only when the email provider accepts it.
    if (!text || !(await sendEmail(msg.email, `Re: ${msg.subject}`, text))) redirect("/admin/messages?failed=1");
    status = "replied";
  }
  await ref.update({ status, updatedAt: FieldValue.serverTimestamp() });
  await db().collection("activityLogs").add({ userId: admin.uid, action: "message.status", record: id, change: { from: msg.status, to: status }, createdAt: FieldValue.serverTimestamp() });
  revalidatePath("/admin/messages");
  redirect("/admin/messages");
}
