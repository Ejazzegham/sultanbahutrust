"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { jamatDb } from "@/lib/jamat/db";

const done = (msg: string): never => {
  revalidatePath("/jamat-e-bahu");
  return redirect(`/admin/jamat/khalifas?msg=${msg}`);
};
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const docId = (f: FormData, k = "id") => {
  const id = text(f, k, 128);
  return id && !id.includes("/") ? id : done("invalid");
};
const log = (userId: string, action: string, record: string) =>
  db().collection("activityLogs").add({ userId, action, record, createdAt: FieldValue.serverTimestamp() });

export async function decideRequest(f: FormData) {
  const admin = await requireAdmin();
  const id = docId(f);
  const status = text(f, "status", 10);
  if (!["approved", "rejected"].includes(status)) done("invalid");
  await jamatDb().collection("khalifaAccounts").doc(id).update({ status, reviewedAt: FieldValue.serverTimestamp(), reviewedBy: admin.uid });
  await log(admin.uid, `jamat.access.${status}`, id);
  done("saved");
}

export async function saveKhalifa(f: FormData) {
  const admin = await requireAdmin();
  const data = { name: text(f, "name", 100), fatherName: text(f, "fatherName", 100), designation: text(f, "designation", 100), phone: text(f, "phone", 20).replace(/[\s-]/g, ""), address: text(f, "address", 300) };
  if (data.name.length < 2 || data.designation.length < 2 || !/^\+\d{8,15}$/.test(data.phone)) done("invalid");
  const khalifas = jamatDb().collection("khalifas");
  const now = FieldValue.serverTimestamp();
  let id: string;
  if (f.get("id")) {
    id = docId(f);
    await khalifas.doc(id).update({ ...data, updatedAt: now });
  } else {
    const countryId = text(f, "countryId", 2).toUpperCase();
    const [provinceId, districtId, tehsilId] = ["provinceId", "districtId", "tehsilId"].map((k) => text(f, k, 80));
    const [provinceName, districtName, tehsilName, localityName] = ["provinceName", "districtName", "tehsilName", "unionCouncil"].map((k) => text(f, k, 100));
    if (!/^[A-Z]{2}$/.test(countryId) || !provinceId || !provinceName || !districtId || !districtName) done("area");
    id = (await khalifas.add({
      ...data, countryId, provinceId, provinceName, districtId, districtName,
      ...(tehsilId && tehsilName && { tehsilId, tehsilName }),
      ...(localityName && { localityId: "manual", localityName }),
      // The app's directory groups by the smallest area given.
      leadershipLevel: localityName ? "locality" : tehsilName ? "tehsil" : "district",
      jurisdiction: [localityName, tehsilName, districtName, provinceName].filter(Boolean).join(", "),
      active: true, createdAt: now,
    })).id;
  }
  await log(admin.uid, "jamat.khalifa.save", id);
  done("saved");
}

export async function changeKhalifa(f: FormData) {
  const admin = await requireAdmin();
  const id = docId(f);
  const what = text(f, "what", 6);
  const ref = jamatDb().collection("khalifas").doc(id);
  if (what === "delete") {
    if (admin.role !== "superadmin") done("forbidden");
    if (f.get("confirm") !== "on") done("confirm");
    await ref.delete();
  } else await ref.update({ active: what === "show", updatedAt: FieldValue.serverTimestamp() });
  await log(admin.uid, `jamat.khalifa.${what}`, id);
  done("saved");
}
