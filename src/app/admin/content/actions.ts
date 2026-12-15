"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FieldValue } from "firebase-admin/firestore";
import { fromInput, types } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { fieldsFor } from "@/services/admin";

export type FormState = { error?: string; values?: Record<string, string>; attempt: number };

const log = (userId: string, action: string, record: string, change: unknown) =>
  db().collection("activityLogs").add({ userId, action, record, change, createdAt: FieldValue.serverTimestamp() });

/** `id` is null when creating. Server actions are public endpoints, so every one re-checks the role. */
export async function save(type: string, id: string | null, state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const config = Object.hasOwn(types, type) ? types[type] : undefined;
  if (!config) return state;
  const values = Object.fromEntries([...form].map(([k, v]) => [k, String(v)]));
  const fail = (error: string) => ({ error, values, attempt: state.attempt + 1 });
  const docId = config.docId ?? (id ?? (values.slug ?? "").trim());
  if (!/^[a-z0-9-]{2,80}$/.test(docId) || docId === "new") return fail("Web address: use 2–80 lowercase letters, numbers and hyphens.");

  // Only listed fields are written, so money totals such as `raised` cannot be edited here.
  const data: Record<string, any> = {};
  try {
    for (const field of await fieldsFor(type)) {
      let value = fromInput(field, values[field.name] ?? "");
      if ((type === "ads" || type === "libraryAds") && field.kind === "date") value = value ? new Date(`${value}T${field.name === "endAt" ? "23:59:59" : "00:00:00"}Z`) : null;
      // Stored as a timestamp so scheduling and security rules can compare it.
      if (type === "news" && field.name === "publishedAt") value = value ? new Date(`${value}T00:00:00Z`) : new Date();
      const [key, sub] = field.name.split(".") as [string, string?];
      if (sub) data[key] = { ...data[key], [sub]: value };
      else data[key] = value;
    }
  } catch (e) {
    return fail((e as Error).message);
  }

  const ref = db().collection(config.collection).doc(docId);
  const now = FieldValue.serverTimestamp();
  try {
    if (config.docId) await ref.set({ ...data, updatedAt: now }, { merge: true });
    else if (id) await ref.update({ ...data, updatedAt: now });
    else await ref.create({ ...data, slug: docId, raised: 0, deleted: false, createdAt: now, updatedAt: now });
  } catch (e) {
    return fail((e as { code?: number }).code === 6 ? "That web address is already used." : "Could not save. Please try again.");
  }
  await log(admin.uid, `${type}.${id || config.docId ? "update" : "create"}`, docId, Object.keys(data));
  revalidatePath("/", "layout");
  redirect(config.docId ? "/admin" : `/admin/content/${type}`);
}

export async function remove(type: string, id: string) {
  const admin = await requireAdmin();
  if (!Object.hasOwn(types, type) || types[type]!.docId) return;
  await db().collection(types[type]!.collection).doc(id).update({ deleted: true, published: false, updatedAt: FieldValue.serverTimestamp() });
  await log(admin.uid, `${type}.delete`, id, null);
  revalidatePath("/", "layout");
  redirect(`/admin/content/${type}`);
}
