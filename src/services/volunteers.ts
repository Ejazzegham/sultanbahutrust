import "server-only";
import { db } from "@/lib/firebase/admin";
import { isoDate } from "@/services/firestore";

const col = () => db().collection("volunteerApplications");

/** By account id, plus by email once that email is verified (covers applications sent while signed out). */
export async function myApplications(user: { uid: string; email: string; verified: boolean }) {
  const snaps = await Promise.all([
    col().where("uid", "==", user.uid).get(),
    ...(user.verified ? [col().where("email", "==", user.email.toLowerCase()).get()] : []),
  ]);
  const docs = new Map(snaps.flatMap((s) => s.docs).map((d) => [d.id, d]));
  return [...docs.values()].map((d) => ({ id: d.id, status: String(d.get("status")), date: isoDate(d.get("createdAt")) }));
}

export async function recentApplications() {
  const snap = await col().orderBy("createdAt", "desc").limit(100).get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as { fullName: string; email: string; phone: string; city: string; skills: string; status: string }) }));
}
