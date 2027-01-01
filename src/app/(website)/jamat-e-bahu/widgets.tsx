"use client";

import { startTransition, useActionState } from "react";
import { Button } from "@/components/ui/button";
import { register } from "./actions";

const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
export const card = "rounded-3xl border border-line bg-white p-5 shadow-card break-words";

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
