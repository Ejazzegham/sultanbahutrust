"use client";

import { useEffect, useState } from "react";
import { type Area, listAreas } from "./areas";

const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";

export function AreaPicker() {
  const [country, setCountry] = useState("PK");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [provinces, setProvinces] = useState<Area[]>([]);
  const [districts, setDistricts] = useState<Area[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    let live = true;
    listAreas(country).then((r) => {
      if (!live) return;
      setProvinces(r.rows);
      setNote(r.failed && country.length === 2 ? "The location list could not be loaded. Check JAMAT_MEDIA_URL and the geo files in storage." : "");
    });
    return () => { live = false; };
  }, [country]);

  useEffect(() => {
    let live = true;
    if (province) listAreas(country, province).then((r) => live && setDistricts(r.rows));
    return () => { live = false; };
  }, [country, province]);

  const nameOf = districts.find((d) => d.id === district)?.name ?? "";
  return (
    <>
      <label className="font-medium">Country code<input name="countryId" value={country} maxLength={2} required className={input} onChange={(e) => { setCountry(e.target.value.toUpperCase()); setProvince(""); setDistrict(""); setProvinces([]); setDistricts([]); }} /></label>
      <label className="font-medium">Province
        <select name="provinceId" value={province} required className={input} onChange={(e) => { setProvince(e.target.value); setDistrict(""); setDistricts([]); }}>
          <option value="">Select province</option>{provinces.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </label>
      <label className="font-medium">District / city
        <select name="districtId" value={district} required disabled={!province} className={input} onChange={(e) => setDistrict(e.target.value)}>
          <option value="">Select district</option>{districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}<option value="manual">Not in the list</option>
        </select>
      </label>
      {district === "manual"
        ? <label className="font-medium">District name<input name="jurisdiction" required dir="auto" className={input} /></label>
        : <input type="hidden" name="jurisdiction" value={nameOf} />}
      {note && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{note}</p>}
    </>
  );
}
