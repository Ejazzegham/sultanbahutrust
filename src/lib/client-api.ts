export type SubmitResult = { ok: true } | { ok: false; message: string };

export async function submitJson(url: string, values: unknown): Promise<SubmitResult> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    if (res.ok) return { ok: true };
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, message: data.error ?? "Something went wrong. Please try again." };
  } catch {
    return { ok: false, message: "Network error. Check your connection and try again." };
  }
}
