"use server";

import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { jamatDb } from "@/lib/jamat/db";

const done = (msg: string): never => redirect(`/admin/jamat?msg=${msg}`);
const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").normalize("NFC").replace(/\s+/g, " ").trim().slice(0, max);
const validId = (id: string) => /^\d{8,15}$/.test(id);
const log = (userId: string, action: string, record: string) =>
  db().collection("activityLogs").add({ userId, action, record, createdAt: FieldValue.serverTimestamp() });

function details(f: FormData) {
  const m = {
    name: text(f, "name", 100), fatherName: text(f, "fatherName", 100), phone: text(f, "phone", 20).replace(/[\s-]/g, ""),
    address: text(f, "address", 300), occupation: text(f, "occupation", 100), gender: text(f, "gender", 6),
  };
  const ok = m.name.length > 1 && m.fatherName.length > 1 && m.address.length > 4 && /^\+[1-9]\d{7,14}$/.test(m.phone) && ["male", "female"].includes(m.gender);
  return ok ? { ...m, normalizedPhone: m.phone.slice(1) } : done("invalid");
}

// Area: one used by an approved Khalifa, or a district typed by hand (same format as the app). null = not given.
async function areaFrom(f: FormData) {
  const khalifa = text(f, "area", 128);
  if (khalifa && !khalifa.includes("/")) {
    const k = (await jamatDb().collection("khalifaAccounts").doc(khalifa).get()).data();
    if (k?.status !== "approved") return null;
    return { countryId: k.countryId, countryName: k.countryName, provinceId: k.provinceId ?? "", districtId: k.districtId, districtName: k.districtName, districtKey: k.districtKey } as Record<string, string>;
  }
  const countryId = text(f, "countryId", 2).toUpperCase();
  const districtName = text(f, "districtName", 100);
  if (!/^[A-Z]{2}$/.test(countryId) || districtName.length < 2) return null;
  return {
    countryId, countryName: new Intl.DisplayNames(["en"], { type: "region" }).of(countryId) ?? countryId, provinceId: "", districtId: "manual", districtName,
    districtKey: "m-" + districtName.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""),
  } as Record<string, string>;
}

export async function addMember(f: FormData) {
  const admin = await requireAdmin();
  const m = details(f);
  const area = (await areaFrom(f)) ?? done("invalid");
  const memberId = "JB-" + Array.from({ length: 10 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[randomInt(31)]).join("");
  const now = FieldValue.serverTimestamp();
  try {
    await jamatDb().collection("members").doc(m.normalizedPhone).create({
      ...m, ...area, tehsilId: "", localityId: "", memberId, registrationStatus: "approved",
      approvedAt: now, approvedBy: admin.uid, addedBy: admin.uid, addedByRole: "admin", registeredAt: now, createdAt: now, updatedAt: now,
    });
  } catch (e) {
    if ((e as { code?: number }).code === 6) done("duplicate");
    throw e;
  }
  await log(admin.uid, "jamat.member.add", memberId);
  done("added");
}

export async function updateMember(f: FormData) {
  const admin = await requireAdmin();
  const id = text(f, "id", 20);
  if (!validId(id)) done("invalid");
  const m = details(f);
  const members = jamatDb().collection("members");
  const moved = Boolean(text(f, "area", 128) || text(f, "districtName", 100));
  const area = moved ? ((await areaFrom(f)) ?? done("invalid")) : null;
  // A new phone number moves the record, because the phone number is its key.
  const result = await jamatDb().runTransaction(async (t) => {
    const old = (await t.get(members.doc(id))).data();
    if (!old) return "missing";
    const data: Record<string, unknown> = { ...old, ...m, ...(area && { ...area, provinceName: "", tehsilId: "", tehsilName: "", localityId: "", localityName: "" }), updatedAt: FieldValue.serverTimestamp() };
    if (m.normalizedPhone === id) t.set(members.doc(id), data);
    else {
      if ((await t.get(members.doc(m.normalizedPhone))).exists) return "duplicate";
      t.create(members.doc(m.normalizedPhone), data);
      t.delete(members.doc(id));
    }
    return "updated";
  });
  if (result === "updated") await log(admin.uid, "jamat.member.update", id.slice(-4));
  done(result);
}

export async function setMemberStatus(f: FormData) {
  const admin = await requireAdmin();
  const id = text(f, "id", 20);
  const status = text(f, "status", 10);
  if (!validId(id) || !["approved", "rejected"].includes(status)) done("invalid");
  const now = FieldValue.serverTimestamp();
  await jamatDb().collection("members").doc(id).update({ registrationStatus: status, approvedAt: now, approvedBy: admin.uid, updatedAt: now });
  await log(admin.uid, `jamat.member.${status}`, id.slice(-4));
  done("updated");
}

export async function deleteMember(f: FormData) {
  const admin = await requireAdmin();
  if (admin.role !== "superadmin") done("forbidden");
  const id = text(f, "id", 20);
  if (!validId(id) || f.get("confirm") !== "on") done("invalid");
  await jamatDb().collection("members").doc(id).delete();
  await log(admin.uid, "jamat.member.delete", id.slice(-4));
  done("deleted");
}
