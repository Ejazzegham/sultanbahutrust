import { notFound } from "next/navigation";
import { Pencil, Plus, Settings, Trash2 } from "lucide-react";
import { Editor } from "@/components/admin/editor";
import { PageHeader, Panel } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { shajraDefaults } from "@/config/shajra";
import { toInput, types } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { fieldsFor, mediaLibrary } from "@/services/admin";
import { remove, save } from "../../actions";

export default async function Page({ params }: { params: Promise<{ type: string; id: string }> }) {
  await requireAdmin();
  const { type, id } = await params;
  if (!Object.hasOwn(types, type)) notFound();
  const fixed = types[type]!.docId;
  const isSettings = !!fixed;
  const isNew = id === "new" && !isSettings;
  const snap = isNew ? null : await db().collection(types[type]!.collection).doc(fixed ?? id).get();
  const data = snap?.data() ?? (type === "shajra" ? { title: shajraDefaults.title, couplets: shajraDefaults.couplets.map(([a, b]) => ({ a, b })) } : {});
  if (!isNew && !isSettings && (!snap?.exists || data.deleted)) notFound();

  const fields = await fieldsFor(type);
  const library = type === "projects" ? await mediaLibrary() : [];
  const initial = Object.fromEntries(fields.map((x) => [x.name, toInput(x, data)]));
  if (type === "shajra" && data.published === undefined) Object.assign(initial, { published: "on" });
  if (type === "settings" && data.sidebarEnabled === undefined) Object.assign(initial, { sidebarEnabled: "on" });
  const label = types[type]!.label;
  return (
    <div className="space-y-6">
      <PageHeader
        icon={isNew ? Plus : isSettings ? Settings : Pencil} tone={isSettings ? "slate" : "gold"}
        back={isSettings ? { href: "/admin", label: "Back to overview" } : { href: `/admin/content/${type}`, label: `Back to ${label.toLowerCase()}` }}
        title={isSettings ? label : isNew ? `Add to ${label.toLowerCase()}` : String(data.title || data.name || data.projectSlug || `Edit ${label.toLowerCase()}`)}
        description={isSettings ? "Changes appear on the live website as soon as you save." : isNew ? "Fill in the details, then save. You can edit it any time." : `Editing an entry in ${label.toLowerCase()}. Changes go live when you save.`}
      />
      <Editor fields={fields} initial={initial} isNew={isNew} library={library} action={save.bind(null, type, isNew || isSettings ? null : id)} />
      {!isNew && !isSettings && (
        <Panel className="border-rose-200" title="Remove from the website" description="This takes the item off the public site.">
          <form action={remove.bind(null, type, id)} className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2.5 text-sm"><input type="checkbox" required className="size-4 accent-rose-600" /> Yes, remove this from the website</label>
            <Button type="submit" variant="outline" className="rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50"><Trash2 aria-hidden /> Delete</Button>
          </form>
        </Panel>
      )}
    </div>
  );
}
