"use server";

import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { levels } from "./levels";

/** Adds, renames, hides or shows a location. Locations are never deleted, because members point at them. */
export async function saveLocation(f: FormData) {
  const admin = await requireAdmin();
  const level = levels.find((l) => l.id === f.get("level")) ?? levels[0]!;
  const done = (msg: string): never => redirect(`/admin/jamat/locations?level=${level.id}&msg=${msg}`);
  if (admin.role !== "superadmin") done("forbidden");
  const text = (k: string) => String(f.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
  const id = text("id");
  const name = text("name");
  const what = text("what");
  if (id.includes("/") || (what !== "hide" && what !== "show" && !name)) done("invalid");
  const col = db().collection(level.id);
  const now = FieldValue.serverTimestamp();
  let record = id;
  if (what === "hide" || what === "show") await col.doc(id).update({ active: what === "show", updatedAt: now });
  else if (id) await col.doc(id).update({ name, updatedAt: now });
  else {
    const parent = text("parent") || text("parentId");
    if (level.parent && (!parent || parent.includes("/"))) done("invalid");
    record = (await col.add({ name, active: true, createdAt: now, ...(level.parent && { [level.parent]: parent }), ...(level.id === "localities" && { type: "village" }) })).id;
  }
  await db().collection("activityLogs").add({ userId: admin.uid, action: `jamat.location.${what || (id ? "rename" : "add")}`, record, createdAt: now });
  done("saved");
}
