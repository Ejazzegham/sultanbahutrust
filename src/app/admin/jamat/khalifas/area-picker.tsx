"use client";

import { useEffect, useState } from "react";
import { type Area, listAreas } from "./areas";

const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
const none: Area = { id: "", name: "" };

/** A list with "Not in the list". Under a hand-written parent there is no list, so only the text box is shown. */
function Level({ field, label, rows, value, onChange, typedOnly, required, disabled }: {
  field: "province" | "district" | "tehsil"; label: string; rows: Area[]; value: Area; onChange: (a: Area) => void;
  typedOnly?: boolean; required?: boolean; disabled?: boolean;
}) {
  const manual = typedOnly || value.id === "manual";
  const id = manual ? (value.name.trim() ? "manual" : "") : value.id;
  return (
    <div className="space-y-2">
      <input type="hidden" name={`${field}Id`} value={id} />
      {!typedOnly && (
        <label className="block font-medium">{label}
          <select value={value.id} required={required} disabled={disabled} className={input}
            onChange={(e) => onChange({ id: e.target.value, name: rows.find((r) => r.id === e.target.value)?.name ?? "" })}>
            <option value="">Select {label.toLowerCase()}</option>
            {rows.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            <option value="manual">Not in the list (write it)</option>
          </select>
        </label>
      )}
      {manual
        ? <label className="block font-medium">{label} name
            <input name={`${field}Name`} value={value.name} required={required} maxLength={100} dir="auto" className={input} onChange={(e) => onChange({ id: "manual", name: e.target.value })} />
          </label>
        : <input type="hidden" name={`${field}Name`} value={value.name} />}
    </div>
  );
}

export function AreaPicker() {
  const [country, setCountry] = useState("PK");
  const [province, setProvince] = useState(none);
  const [district, setDistrict] = useState(none);
  const [tehsil, setTehsil] = useState(none);
  const [provinces, setProvinces] = useState<Area[]>([]);
  const [districts, setDistricts] = useState<Area[]>([]);
  const [tehsils, setTehsils] = useState<Area[]>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    let live = true;
    listAreas(country).then((r) => {
      if (!live) return;
      setProvinces(r.rows);
      setNote(r.failed && country.length === 2 ? "The location list could not be loaded. Choose \"Not in the list\" to write the names. To fix the list, check JAMAT_MEDIA_URL and the geo files in storage." : "");
    });
    return () => { live = false; };
  }, [country]);

  useEffect(() => {
    let live = true;
    if (province.id && province.id !== "manual") listAreas(country, province.id).then((r) => live && setDistricts(r.rows));
    return () => { live = false; };
  }, [country, province.id]);

  useEffect(() => {
    let live = true;
    if (district.id && district.id !== "manual") listAreas(country, province.id, district.id).then((r) => live && setTehsils(r.rows));
    return () => { live = false; };
  }, [country, province.id, district.id]);

  // Typing a name must not clear the levels below; choosing a different entry must.
  const pickProvince = (a: Area) => { if (a.id !== province.id) { setDistrict(none); setTehsil(none); setDistricts([]); setTehsils([]); } setProvince(a); };
  const pickDistrict = (a: Area) => { if (a.id !== district.id) { setTehsil(none); setTehsils([]); } setDistrict(a); };
  const typedDistrict = province.id === "manual";
  const typedTehsil = typedDistrict || district.id === "manual";

  return (
    <>
      <label className="font-medium sm:col-span-2">Country code<input name="countryId" value={country} maxLength={2} required className={input} onChange={(e) => { setCountry(e.target.value.toUpperCase()); setProvinces([]); setDistricts([]); setTehsils([]); setProvince(none); setDistrict(none); setTehsil(none); }} /></label>
      <Level field="province" label="Province" rows={provinces} value={province} onChange={pickProvince} required />
      <Level field="district" label="District / city" rows={districts} value={district} onChange={pickDistrict} typedOnly={typedDistrict} disabled={!province.id} required />
      <Level field="tehsil" label="Tehsil" rows={tehsils} value={tehsil} onChange={setTehsil} typedOnly={typedTehsil} disabled={!district.id} />
      <label className="font-medium">Union council (optional)<input name="unionCouncil" maxLength={100} dir="auto" className={input} /></label>
      {note && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{note}</p>}
    </>
  );
}
