import Link from "next/link";
import { revalidatePath } from "next/cache";
import { ImageOff, Images, Ruler, Trash2 } from "lucide-react";
import { EmptyPanel, PageHeader, Panel } from "@/components/admin/kit";
import { MediaCard, type MediaItem } from "@/components/admin/media-card";
import { Button } from "@/components/ui/button";
import { types } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { deleteObject } from "@/lib/media/r2";
import { mediaUsage } from "@/lib/media/usage";
import { cn } from "@/lib/utils";

export const metadata = { title: "Media library" };

const PAGE_SIZE = 24;
const KEEP_NEW_MS = 60 * 60 * 1000; // "Delete all unused" skips files uploaded in the last hour, in case a form is still being filled in

const isRecent = (created?: Date) => (created?.getTime() ?? 0) >= Date.now() - KEEP_NEW_MS;

async function update(form: FormData) {
  "use server";
  const admin = await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  const ref = db().collection("media").doc(id);
  const item = (await ref.get()).data();
  if (!item) return;
  const action = String(form.get("action"));
  if (action === "delete") {
    if (form.get("confirm") !== "on") return;
    if ((await mediaUsage()).has(item.key)) return; // checked again here: a file in use is never deleted
    await deleteObject(item.key); // from Cloudflare storage first, then from the library
    await ref.delete();
  } else await ref.update({ alt: String(form.get("alt") ?? "").slice(0, 200) });
  await db().collection("activityLogs").add({ userId: admin.uid, action: `media.${action}`, record: id, change: item.key, createdAt: new Date() });
  revalidatePath("/admin/media");
}

/** Removes every file that no item on the website uses, from Cloudflare storage and from the library. */
async function deleteUnused(form: FormData) {
  "use server";
  const admin = await requireAdmin();
  if (form.get("confirm") !== "on") return;
  const [usage, snap] = await Promise.all([mediaUsage(), db().collection("media").get()]);
  const cutoff = Date.now() - KEEP_NEW_MS;
  const unused = snap.docs.filter((d) => !usage.has(String(d.get("key"))) && (d.get("createdAt")?.toMillis?.() ?? 0) < cutoff);
  let removed = 0;
  for (let i = 0; i < unused.length; i += 10) {
    await Promise.all(
      unused.slice(i, i + 10).map(async (d) => {
        try {
          await deleteObject(String(d.get("key")));
          await d.ref.delete();
          removed++;
        } catch (e) {
          console.error("media cleanup", d.id, e);
        }
      }),
    );
  }
  await db().collection("activityLogs").add({ userId: admin.uid, action: "media.deleteUnused", record: "media", change: `${removed} files`, createdAt: new Date() });
  revalidatePath("/admin/media");
}

const tabs = [
  { id: "all", label: "All" },
  { id: "used", label: "Used" },
  { id: "unused", label: "Unused" },
] as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ show?: string; page?: string }> }) {
  await requireAdmin();
  const { show: showParam, page: pageParam } = await searchParams;
  const show = tabs.some((t) => t.id === showParam) ? (showParam as (typeof tabs)[number]["id"]) : "all";

  const [snap, usage] = await Promise.all([db().collection("media").orderBy("createdAt", "desc").limit(3000).get(), mediaUsage()]);
  const all: (MediaItem & { fresh: boolean })[] = snap.docs.map((d) => {
    const created: Date | undefined = d.get("createdAt")?.toDate?.();
    return {
      id: d.id,
      url: String(d.get("url") ?? ""),
      alt: String(d.get("alt") ?? ""),
      type: String(d.get("type") ?? ""),
      key: String(d.get("key") ?? ""),
      uploaded: created ? created.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "",
      places: usage.get(String(d.get("key"))) ?? [],
      fresh: isRecent(created),
    };
  });
  const usedCount = all.filter((m) => m.places.length > 0).length;
  const unusedCount = all.length - usedCount;
  const removable = all.filter((m) => m.places.length === 0 && !m.fresh).length;
  const counts = { all: all.length, used: usedCount, unused: unusedCount };

  const shown = all.filter((m) => (show === "used" ? m.places.length > 0 : show === "unused" ? m.places.length === 0 : true));
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1));
  const slice = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const href = (s: string, p = 1) => `/admin/media?show=${s}${p > 1 ? `&page=${p}` : ""}`;

  // Every picture field with an exact size, straight from the forms, so this list can never go out of date.
  const sizes = Object.values(types).flatMap((t) => t.fields.filter((f) => f.size).map((f) => ({ where: t.label, field: f.label, size: f.size! })));

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Images}
        tone="sky"
        title="Media library"
        description={all.length === 0 ? "Photos and PDFs you upload appear here." : `All ${all.length} uploaded files. Each one is marked Used or Unused. Unused files can be deleted, and deleting also removes them from Cloudflare storage.`}
      />

      {all.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Show files" className="inline-flex rounded-full border border-line bg-white p-1 shadow-card">
            {tabs.map((t) => (
              <Link
                key={t.id}
                href={href(t.id)}
                role="tab"
                aria-selected={show === t.id}
                className={cn("rounded-full px-4 py-1.5 text-sm font-semibold transition-colors", show === t.id ? "bg-brand-900 text-gold-400 gold-text" : "text-muted hover:text-brand-900")}
              >
                {t.label} <span className="font-normal opacity-80">({counts[t.id]})</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {unusedCount > 0 && (
        <Panel className="border-amber-200" title="Clean up unused files" description={`${unusedCount} ${unusedCount === 1 ? "file is" : "files are"} not used anywhere on the website.`}>
          <form action={deleteUnused} className="space-y-3">
            <p className="text-sm text-muted">
              This deletes {removable} unused {removable === 1 ? "file" : "files"} for good, from the library and from Cloudflare storage.
              {unusedCount > removable && ` ${unusedCount - removable} uploaded in the last hour ${unusedCount - removable === 1 ? "is" : "are"} kept, in case you are still filling in a form.`} Files that are in use are never touched.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" name="confirm" required className="size-4 accent-rose-600" /> Yes, delete all unused files</label>
              <Button type="submit" variant="outline" disabled={removable === 0} className="rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50"><Trash2 aria-hidden /> Delete all unused ({removable})</Button>
            </div>
          </form>
        </Panel>
      )}

      <details className="rounded-3xl border border-line bg-white p-5 text-sm shadow-card">
        <summary className="flex cursor-pointer items-center gap-2 font-semibold text-brand-950"><Ruler className="size-4 text-gold-600 gold-text-deep" aria-hidden /> Exact picture sizes to upload</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[26rem] text-left">
            <thead className="text-xs uppercase tracking-wide text-muted"><tr><th className="py-2 pr-4 font-semibold">Where</th><th className="py-2 pr-4 font-semibold">Picture</th><th className="py-2 font-semibold">Size</th></tr></thead>
            <tbody className="divide-y divide-line">
              {sizes.map((s) => (
                <tr key={`${s.where}-${s.field}`}><td className="py-2 pr-4">{s.where}</td><td className="py-2 pr-4">{s.field}</td><td className="py-2 font-semibold text-brand-900">{s.size}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      {all.length === 0 && <EmptyPanel icon={ImageOff} title="No files yet">Upload from any content form and the file will be kept here.</EmptyPanel>}
      {all.length > 0 && shown.length === 0 && <EmptyPanel icon={ImageOff} title={show === "unused" ? "No unused files" : "No used files"}>{show === "unused" ? "Every file in the library is in use." : "None of the files are in use yet."}</EmptyPanel>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {slice.map((m) => <MediaCard key={m.id} item={m} action={update} />)}
      </div>

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-2 text-sm">
          {page > 1 && <Link href={href(show, page - 1)} className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-brand-900 hover:bg-brand-50">Previous</Link>}
          <span className="px-2 text-muted">Page {page} of {pages}</span>
          {page < pages && <Link href={href(show, page + 1)} className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-brand-900 hover:bg-brand-50">Next</Link>}
        </nav>
      )}
    </div>
  );
}
