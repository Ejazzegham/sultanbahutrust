"use server";

import { requireAdmin } from "@/lib/auth/session";
import { jamatDb } from "@/lib/jamat/db";

export type Area = { id: string; name: string };

/** Provinces of a country, districts of a province, or tehsils of a district: the app's world list plus places added by admins. */
export async function listAreas(country: string, province?: string, district?: string): Promise<{ rows: Area[]; failed: boolean }> {
  await requireAdmin();
  if (!/^[A-Z]{2}$/.test(country) || [province, district].some((id) => id && !/^[\w-]{1,80}$/.test(id))) return { rows: [], failed: false };
  let rows: Area[] = [];
  let failed = false;
  try {
    const base = process.env.JAMAT_MEDIA_URL?.replace(/\/$/, "");
    const res = await fetch(`${base}/geo/${country}/${province ?? "provinces"}.json`, { next: { revalidate: 3600 } });
    if (res.ok) {
      // A province file lists its districts, and each district lists its tehsils: [id, name, tehsils].
      let list = (await res.json()) as [string, string, [string, string][]?][];
      if (district) list = list.find(([id]) => id === district)?.[2] ?? [];
      rows = list.map(([id, name]) => ({ id, name }));
    } else failed = true;
  } catch {
    failed = true;
  }
  const [collection, key, parent] = district ? ["tehsils", "districtId", district] : province ? ["districts", "provinceId", province] : ["provinces", "countryId", country];
  const added = await jamatDb().collection(collection!).where(key!, "==", parent).get();
  rows.push(...added.docs.filter((d) => d.data().active).map((d) => ({ id: d.id, name: String(d.data().name) })));
  return { rows: rows.sort((a, b) => a.name.localeCompare(b.name)), failed };
}
