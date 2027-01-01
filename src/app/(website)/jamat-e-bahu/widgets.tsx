"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from "adhan";
import { Button } from "@/components/ui/button";
import { register } from "./actions";

const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
export const card = "rounded-3xl border border-line bg-white p-5 shadow-card break-words";

const cities: Record<string, [number, number]> = {
  Faisalabad: [31.4504, 73.135], Lahore: [31.5204, 74.3587], Karachi: [24.8607, 67.0011], Islamabad: [33.6844, 73.0479],
  Multan: [30.1575, 71.5249], Jhang: [31.2698, 72.3181], Peshawar: [34.0151, 71.5249], Quetta: [30.1798, 66.975],
};

export function Prayer() {
  const [city, setCity] = useState("Faisalabad");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const every = setInterval(tick, 60_000);
    return () => { clearTimeout(first); clearInterval(every); };
  }, []);
  const params = CalculationMethod.Karachi();
  params.madhab = Madhab.Hanafi;
  const times = now && new PrayerTimes(new Coordinates(...cities[city]!), now, params);
  const clock = new Intl.DateTimeFormat("en-PK", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Karachi" });
  return (
    <section className={card}>
      <h2 className="font-serif text-xl font-semibold">Prayer times</h2>
      <p className="text-sm text-muted">{now && new Intl.DateTimeFormat("en-u-ca-islamic-civil", { day: "numeric", month: "long", year: "numeric" }).format(now)}</p>
      <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" className={`${input} my-3`}>{Object.keys(cities).map((c) => <option key={c}>{c}</option>)}</select>
      <dl className="space-y-1 text-sm">
        {(["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"] as const).map((k) => (
          <div key={k} className="flex justify-between"><dt className="capitalize">{k}</dt><dd className="font-semibold">{times ? clock.format(times[k]) : "--"}</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function Tasbeeh() {
  const [count, setCount] = useState(0);
  return (
    <section className={`${card} text-center`}>
      <h2 className="font-serif text-xl font-semibold">Tasbeeh</h2>
      <p className="my-4 text-5xl font-bold" aria-live="polite">{count}</p>
      <div className="flex justify-center gap-2">
        <Button variant="emerald" onClick={() => setCount(count + 1)}>Count</Button>
        <Button variant="outline" onClick={() => setCount(0)}>Reset</Button>
      </div>
    </section>
  );
}

export function RegisterForm() {
  const [message, action, busy] = useActionState(register, "");
  return (
    <section id="register" className={card}>
      <h2 className="font-serif text-xl font-semibold">Become a member</h2>
      {/* onSubmit keeps what was typed when the server reports a mistake */}
      <form onSubmit={(e) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); }} className="mt-4 grid gap-3 sm:grid-cols-2">
        {([["name", "Name"], ["fatherName", "Father's name"], ["phone", "Phone (+923001234567)"], ["occupation", "Occupation (optional)"], ["districtName", "District"], ["address", "Address"]] as const).map(([n, label]) => (
          <label key={n} className="text-sm font-medium">{label}<input name={n} required={n !== "occupation"} dir="auto" className={input} /></label>
        ))}
        <label className="text-sm font-medium">Country code<input name="countryId" defaultValue="PK" maxLength={2} required className={input} /></label>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="consent" required /> I agree that Jamat e Bahu may keep these details for membership.</label>
        <Button variant="emerald" disabled={busy} className="sm:col-span-2">{busy ? "Sending..." : "Register"}</Button>
      </form>
      {message && <p role="status" className="mt-3 text-sm font-semibold">{message}</p>}
    </section>
  );
}
