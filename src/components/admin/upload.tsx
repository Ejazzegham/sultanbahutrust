"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, LoaderCircle, Ruler, UploadCloud } from "lucide-react";
import { adminArea, adminField } from "@/components/admin/kit";

/** "445 × 1049 px" → [445, 1049] */
const parseSize = (size?: string): [number, number] | null => {
  const m = size?.match(/(\d+)\s*[×x]\s*(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

const pixels = (file: File) =>
  new Promise<[number, number] | null>((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve([img.naturalWidth, img.naturalHeight]); };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });

/** The exact size to upload, shown wherever a picture can be uploaded. */
export function SizeBadge({ size, pdf }: { size?: string; pdf?: boolean }) {
  if (pdf) return <span className="inline-flex items-center gap-1.5 text-xs text-muted">PDF, up to 20 MB</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
      {size && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-2.5 py-1 font-semibold text-[#6b5516] ring-1 ring-gold-500/35">
          <Ruler className="size-3.5" aria-hidden /> Upload size: {size}
        </span>
      )}
      <span>JPG, PNG or WebP, up to 5 MB</span>
    </span>
  );
}

export function Upload({ accept = "image/jpeg,image/png,image/webp", onDone, size }: { accept?: string; onDone: (url: string) => void; size?: string }) {
  const [status, setStatus] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [check, setCheck] = useState<{ ok: boolean; text: string } | null>(null);

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    const call = async (body: object) => {
      const res = await fetch("/api/media", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      return data;
    };
    const want = parseSize(size);
    setCheck(null);
    if (want && file.type.startsWith("image/")) {
      const got = await pixels(file);
      if (got) {
        const same = Math.abs(got[0] / got[1] - want[0] / want[1]) <= want[0] / want[1] * 0.05;
        const big = got[0] >= want[0] * 0.9 && got[1] >= want[1] * 0.9;
        const label = `Your picture is ${got[0]} × ${got[1]} px.`;
        setCheck(same && big ? { ok: true, text: `${label} It matches the recommended ${size}.` } : { ok: false, text: `${label} Recommended: ${size}. It will still be uploaded and shown in full, but it may look soft or have empty space around it.` });
      }
    }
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
      {check && (
        <span role="status" className={`basis-full text-xs ${check.ok ? "text-emerald-700" : "text-amber-700"}`}>{check.text}</span>
      )}
    </span>
  );
}

export function MediaField({ name, label, initial = "", pdf, hint, size }: { name: string; label: string; initial?: string; pdf?: boolean; hint?: string; size?: string }) {
  const [url, setUrl] = useState(initial);
  return (
    <div className="space-y-3 rounded-2xl bg-brand-50/70 p-4 text-sm ring-1 ring-line">
      <label className="block font-semibold text-brand-950">{label}
        <input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={pdf ? "Upload a PDF or paste a link" : "Upload an image or paste a link"} className={`${adminField} mt-1.5 font-normal`} />
      </label>
      <SizeBadge size={size} pdf={pdf} />
      {hint && <span className="block text-xs font-normal text-muted">{hint}</span>}
      {url && !pdf && <img src={url} alt="Preview" className="max-h-44 rounded-2xl border border-line bg-white object-cover shadow-card" />}
      <Upload accept={pdf ? "application/pdf" : undefined} onDone={setUrl} size={size} />
    </div>
  );
}

export function GalleryField({ name, label, initial = "", size }: { name: string; label: string; initial?: string; size?: string }) {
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
      <SizeBadge size={size} />
      <Upload size={size} onDone={(url) => setText((t) => `${t ? `${t}\n` : ""}${url} | Photo`)} />
    </div>
  );
}
