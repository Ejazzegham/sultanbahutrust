"use server";

import { requireAdmin } from "@/lib/auth/session";
import { jamatDb } from "@/lib/jamat/db";

export type Area = { id: string; name: string };

/** Provinces of a country, or districts of a province: the app's world list plus places added by admins. */
export async function listAreas(country: string, province?: string): Promise<{ rows: Area[]; failed: boolean }> {
  await requireAdmin();
  if (!/^[A-Z]{2}$/.test(country) || (province && !/^[\w-]{1,80}$/.test(province))) return { rows: [], failed: false };
  let rows: Area[] = [];
  let failed = false;
  try {
    const base = process.env.JAMAT_MEDIA_URL?.replace(/\/$/, "");
    const res = await fetch(`${base}/geo/${country}/${province ?? "provinces"}.json`, { next: { revalidate: 3600 } });
    if (res.ok) rows = ((await res.json()) as [string, string][]).map(([id, name]) => ({ id, name }));
    else failed = true;
  } catch {
    failed = true;
  }
  const added = await jamatDb().collection(province ? "districts" : "provinces").where(province ? "provinceId" : "countryId", "==", province ?? country).get();
  rows.push(...added.docs.filter((d) => d.data().active).map((d) => ({ id: d.id, name: String(d.data().name) })));
  return { rows: rows.sort((a, b) => a.name.localeCompare(b.name)), failed };
}
