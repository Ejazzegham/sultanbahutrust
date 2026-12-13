"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, UploadCloud } from "lucide-react";
import { adminArea, adminField } from "@/components/admin/kit";

export function Upload({ accept = "image/jpeg,image/png,image/webp", onDone }: { accept?: string; onDone: (url: string) => void }) {
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    const call = async (body: object) => {
      const res = await fetch("/api/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    };
    try {
      setState("busy");
      setStatus("Uploading…");
      const { key, uploadUrl } = await call({ type: file.type, size: file.size });
      const put = await fetch(uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      if (!put.ok) throw new Error("Cloudflare rejected the upload.");
      onDone((await call({ type: file.type, key, alt: file.name.replace(/\.\w+$/, "") })).url);
      setStatus("Uploaded.");
      setState("done");
    } catch (e) {
      setStatus((e as Error).message || "Upload failed.");
      setState("error");
    }
    input.value = "";
  }

  return (
    <span className="flex flex-wrap items-center gap-3 font-normal">
      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-brand-600/50 bg-brand-50 px-4 text-sm font-semibold text-brand-800 transition-colors focus-within:ring-2 focus-within:ring-brand-600/40 hover:bg-brand-100">
        <UploadCloud className="size-4" aria-hidden /> Choose file
        <input type="file" accept={accept} onChange={(e) => upload(e.currentTarget)} className="sr-only" />
      </label>
      <span role="status" className="inline-flex items-center gap-1.5 text-sm text-muted">
        {state === "busy" && <LoaderCircle className="size-4 animate-spin text-brand-600" aria-hidden />}
        {state === "done" && <CheckCircle2 className="size-4 text-emerald-600" aria-hidden />}
        {state === "error" && <CircleAlert className="size-4 text-rose-600" aria-hidden />}
        {status}
      </span>
    </span>
  );
}

export function MediaField({ name, label, initial = "", pdf, hint }: { name: string; label: string; initial?: string; pdf?: boolean; hint?: string }) {
  const [url, setUrl] = useState(initial);
  return (
    <div className="space-y-3 rounded-2xl bg-brand-50/70 p-4 text-sm ring-1 ring-line">
      <label className="block font-semibold text-brand-950">{label}
        <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={pdf ? "Upload a PDF or paste a link" : "Upload an image or paste a link"} className={`${adminField} mt-1.5 font-normal`} />
      </label>
      {hint && <span className="block text-xs font-normal text-muted">{hint}</span>}
      {url && !pdf && <img src={url} alt="Preview" className="max-h-44 rounded-2xl border border-line bg-white object-cover shadow-card" />}
      <Upload accept={pdf ? "application/pdf" : undefined} onDone={setUrl} />
    </div>
  );
}

export function GalleryField({ name, label, initial = "" }: { name: string; label: string; initial?: string }) {
  const [text, setText] = useState(initial);
  const thumbs = text.split("\n").map((l) => l.split("|")[0]!.trim()).filter((u) => u.startsWith("https://"));
  return (
    <div className="space-y-3 rounded-2xl bg-brand-50/70 p-4 text-sm ring-1 ring-line">
      <label className="block font-semibold text-brand-950">{label}
        <textarea name={name} rows={4} value={text} onChange={(e) => setText(e.target.value)} className={`${adminArea} mt-1.5 font-normal`} />
        <span className="mt-1 block text-xs font-normal text-muted">One per line: image link | description</span>
      </label>
      {thumbs.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Gallery preview">
          {thumbs.map((u, i) => <li key={`${u}-${i}`}><img src={u} alt="" loading="lazy" className="size-16 rounded-xl border border-line object-cover" /></li>)}
        </ul>
      )}
      <Upload onDone={(url) => setText((t) => `${t ? `${t}\n` : ""}${url} | Photo`)} />
    </div>
  );
}
