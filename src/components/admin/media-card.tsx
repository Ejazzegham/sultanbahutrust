import { CheckCircle2, FileText, Save, Trash2 } from "lucide-react";
import { adminField } from "@/components/admin/kit";
import { CopyButton } from "@/components/common/copy-button";
import { Button } from "@/components/ui/button";

export interface MediaItem { id: string; url: string; alt: string; type: string; key: string; uploaded: string; places: string[] }

/** One file in the media library, with a Used / Unused label. A file that is in use cannot be deleted. */
export function MediaCard({ item, action }: { item: MediaItem; action: (form: FormData) => void | Promise<void> }) {
  const used = item.places.length > 0;
  const isPdf = item.type === "application/pdf";
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white text-sm shadow-card">
      <div className="relative grid aspect-[16/10] place-items-center overflow-hidden bg-gradient-to-br from-sky-50 to-brand-100">
        {isPdf ? <FileText className="size-12 text-sky-600/60" aria-hidden /> : <img src={item.url} alt={item.alt} loading="lazy" className="size-full object-cover" />}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow ring-1 ring-inset ${used ? "bg-emerald-50 text-emerald-800 ring-emerald-600/30" : "bg-amber-50 text-amber-800 ring-amber-600/30"}`}
        >
          {used && <CheckCircle2 className="size-3.5" aria-hidden />} {used ? "Used" : "Unused"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="text-xs text-muted">
          {used ? (
            <>Used in: <span className="font-medium text-ink">{item.places.slice(0, 3).join(" · ")}{item.places.length > 3 ? ` · and ${item.places.length - 3} more` : ""}</span></>
          ) : (
            "Not used anywhere on the website. Safe to delete."
          )}
          {item.uploaded && <span className="block pt-0.5">Uploaded {item.uploaded}</span>}
        </p>
        <div className="flex items-center gap-2 rounded-xl bg-brand-50 py-1 pl-3 pr-1">
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-brand-800 hover:underline" title={item.url}>{item.url}</a>
          <CopyButton value={item.url} label="file link" />
        </div>
        <form action={action} className="flex flex-1 flex-col gap-3">
          <input type="hidden" name="id" value={item.id} />
          <input name="alt" defaultValue={item.alt} aria-label="Description" placeholder="Describe this file" className={adminField} />
          <Button size="sm" name="action" value="alt" className="self-start rounded-xl"><Save aria-hidden /> Save description</Button>
          <div className="mt-auto space-y-2 border-t border-line pt-3">
            {used ? (
              <p className="text-xs text-muted">This file is in use, so it cannot be deleted. Remove it from the place listed above first, then it can be deleted here.</p>
            ) : (
              <>
                <label className="flex items-start gap-2.5 text-xs text-muted"><input type="checkbox" name="confirm" className="mt-0.5 size-4 accent-rose-600" /> Delete permanently from the library and from Cloudflare storage.</label>
                <Button size="sm" variant="outline" name="action" value="delete" className="rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50"><Trash2 aria-hidden /> Delete file</Button>
              </>
            )}
          </div>
        </form>
      </div>
    </article>
  );
}
