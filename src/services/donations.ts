import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import { isoDate, millis } from "@/services/firestore";

export type DonationStatus = "pending" | "processing" | "successful" | "failed" | "refunded";
export interface Donation {
  id: string; reference: string; donorId: string | null; name: string; email: string; phone: string;
  amount: number; currency: string; status: DonationStatus; targetPath: string | null; targetTitle: string;
  anonymous: boolean; date: string;
}

const allowed: Partial<Record<DonationStatus, DonationStatus[]>> = {
  pending: ["processing", "successful", "failed"],
  processing: ["successful", "failed"],
  successful: ["refunded"],
};

const toDonation = (d: FirebaseFirestore.DocumentSnapshot) =>
  ({ ...d.data(), id: d.id, date: isoDate(d.get("createdAt")) }) as Donation;

/** The only way a status changes: moves money totals and writes the audit trail in one transaction. */
export async function settleDonation(id: string, to: DonationStatus, by: string, paymentRef: string) {
  const ref = db().collection("donations").doc(id);
  return db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return null;
    const d = toDonation(snap);
    if (!allowed[d.status]?.includes(to)) return null; // repeat clicks and replayed webhooks do nothing
    const delta = to === "successful" ? d.amount : to === "refunded" ? -d.amount : 0;
    const target = delta && d.targetPath ? db().doc(d.targetPath) : null;
    const targetExists = target ? (await tx.get(target)).exists : false;
    const now = FieldValue.serverTimestamp();
    tx.update(ref, { status: to, paymentRef, updatedAt: now });
    if (target && targetExists) tx.update(target, { raised: FieldValue.increment(delta), updatedAt: now });
    tx.create(db().collection("paymentTransactions").doc(), { donationId: id, from: d.status, to, paymentRef, by, createdAt: now });
    tx.create(db().collection("activityLogs").doc(), { userId: by, action: "donation.status", record: id, change: { from: d.status, to, paymentRef }, createdAt: now });
    return { ...d, status: to };
  });
}

/** Own donations: by account, plus by email once verified (guest donations). */
export async function myDonations(user: { uid: string; email: string; verified: boolean }) {
  const col = db().collection("donations");
  const snaps = await Promise.all([
    col.where("donorId", "==", user.uid).get(),
    ...(user.verified ? [col.where("email", "==", user.email.toLowerCase()).get()] : []),
  ]);
  const docs = new Map(snaps.flatMap((s) => s.docs).map((d) => [d.id, d]));
  return [...docs.values()].sort((a, b) => millis(b.get("createdAt")) - millis(a.get("createdAt"))).map(toDonation);
}

export async function recentDonations() {
  const snap = await db().collection("donations").orderBy("createdAt", "desc").limit(500).get();
  return snap.docs.map(toDonation);
}
