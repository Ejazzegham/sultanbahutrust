"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";
import { settleDonation } from "@/services/donations";
import { formatMoney } from "@/lib/utils";

export async function updateDonation(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id") ?? "");
  const to = String(form.get("status"));
  const bankRef = String(form.get("bankRef") ?? "").trim().slice(0, 100);
  // A bank transaction reference is mandatory, so every change can be checked against the statement.
  if (!/^SBT-[\w-]+$/.test(id) || bankRef.length < 4 || (to !== "successful" && to !== "failed" && to !== "refunded")) return;
  const d = await settleDonation(id, to, admin.uid, bankRef);
  if (d?.status === "successful") {
    await sendEmail(d.email, "Donation receipt", `Thank you, ${d.name}.\nReceipt: ${d.reference}\nAmount: ${formatMoney(d.amount, d.currency)}\nFor: ${d.targetTitle}`);
  }
  revalidatePath("/admin/donations");
}
