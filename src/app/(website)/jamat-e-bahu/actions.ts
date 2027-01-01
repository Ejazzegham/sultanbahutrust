"use server";

import { createHash, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import { jamatDb, jamatReady } from "@/lib/jamat/db";

/** At most 5 tries per hour from one address, to stop spam. */
async function allowed() {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = createHash("sha256").update(`${ip}|${Math.floor(Date.now() / 3600_000)}`).digest("hex");
  const ref = db().collection("rateLimits").doc(`jamat-${key}`);
  return db().runTransaction(async (t) => {
    const count = Number((await t.get(ref)).data()?.count ?? 0);
    if (count >= 5) return false;
    t.set(ref, { count: count + 1 });
    return true;
  });
}

export async function register(_: string, f: FormData): Promise<string> {
  const text = (k: string, max: number) => String(f.get(k) ?? "").normalize("NFC").replace(/\s+/g, " ").trim().slice(0, max);
  const m = { name: text("name", 100), fatherName: text("fatherName", 100), phone: text("phone", 20).replace(/[\s-]/g, ""), address: text("address", 300), occupation: text("occupation", 100) };
  const countryId = text("countryId", 2).toUpperCase();
  const districtName = text("districtName", 100);
  if (f.get("website")) return "Thank you."; // hidden field that only bots fill
  if (!jamatReady) return "Registration is not available yet.";
  if (m.name.length < 2 || m.fatherName.length < 2 || m.address.length < 5 || !/^\+[1-9]\d{7,14}$/.test(m.phone) || !/^[A-Z]{2}$/.test(countryId) || districtName.length < 2 || f.get("consent") !== "on")
    return "Please check your details. Phone format: +923001234567.";
  try {
    if (!(await allowed())) return "Too many attempts. Please try again later.";
    const memberId = "JB-" + Array.from({ length: 10 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[randomInt(31)]).join("");
    const now = FieldValue.serverTimestamp();
    await jamatDb().collection("members").doc(m.phone.slice(1)).create({
      ...m, normalizedPhone: m.phone.slice(1), memberId, countryId, countryName: new Intl.DisplayNames(["en"], { type: "region" }).of(countryId) ?? countryId,
      provinceId: "", districtId: "manual", districtName, districtKey: "m-" + districtName.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""),
      tehsilId: "", localityId: "", registrationStatus: "pending", registeredAt: now, createdAt: now, updatedAt: now,
    });
    return `Registered. Your member ID is ${memberId}. An admin will review it.`;
  } catch (e) {
    return (e as { code?: number }).code === 6 ? "This phone number is already registered." : "Something went wrong. Please try again.";
  }
}
