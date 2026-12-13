import { revalidatePath } from "next/cache";
import { FileText, ImageOff, Images, Save, Trash2 } from "lucide-react";
import { EmptyPanel, PageHeader, adminField } from "@/components/admin/kit";
import { CopyButton } from "@/components/common/copy-button";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { deleteObject } from "@/lib/media/r2";

export const metadata = { title: "Media library" };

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
    await deleteObject(item.key);
    await ref.delete();
  } else await ref.update({ alt: String(form.get("alt") ?? "").slice(0, 200) });
  await db().collection("activityLogs").add({ userId: admin.uid, action: `media.${action}`, record: id, change: item.key, createdAt: new Date() });
  revalidatePath("/admin/media");
}

export default async function Page() {
  await requireAdmin();
  const snap = await db().collection("media").orderBy("createdAt", "desc").limit(60).get();
  return (
    <div className="space-y-6">
      <PageHeader icon={Images} tone="sky" title="Media library" description={snap.empty ? "Photos and PDFs you upload appear here." : `${snap.size} most recent files. Add descriptions so images work for everyone, or remove files you no longer use.`} />
      {snap.empty && <EmptyPanel icon={ImageOff} title="No files yet">Upload from any content form and the file will be kept here.</EmptyPanel>}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {snap.docs.map((d) => {
          const isPdf = d.get("type") === "application/pdf";
          return (
            <article key={d.id} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white text-sm shadow-card">
              <div className="grid aspect-[16/10] place-items-center overflow-hidden bg-gradient-to-br from-sky-50 to-brand-100">
                {isPdf ? <FileText className="size-12 text-sky-600/60" aria-hidden /> : <img src={d.get("url")} alt={d.get("alt")} loading="lazy" className="size-full object-cover" />}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-center gap-2 rounded-xl bg-brand-50 py-1 pl-3 pr-1">
                  <a href={d.get("url")} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-brand-800 hover:underline" title={d.get("url")}>{d.get("url")}</a>
                  <CopyButton value={d.get("url")} label="file link" />
                </div>
                <form action={update} className="flex flex-1 flex-col gap-3">
                  <input type="hidden" name="id" value={d.id} />
                  <input name="alt" defaultValue={d.get("alt")} aria-label="Description" placeholder="Describe this file" className={adminField} />
                  <Button size="sm" name="action" value="alt" className="rounded-xl self-start"><Save aria-hidden /> Save description</Button>
                  <div className="mt-auto space-y-2 border-t border-line pt-3">
                    <label className="flex items-start gap-2.5 text-xs text-muted"><input type="checkbox" name="confirm" className="mt-0.5 size-4 accent-rose-600" /> Delete permanently. Pages using this file will lose it.</label>
                    <Button size="sm" variant="outline" name="action" value="delete" className="rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50"><Trash2 aria-hidden /> Delete file</Button>
                  </div>
                </form>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
