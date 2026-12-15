import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, FolderKanban, Plus } from "lucide-react";
import { EmptyPanel, PageHeader, StatusBadge } from "@/components/admin/kit";
import { types } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/auth/session";
import { adIssueText, libraryAdIssueText } from "@/lib/ads";
import { adReport, libraryAdReport, listDocs } from "@/services/admin";

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  await requireAdmin();
  const { type } = await params;
  if (!Object.hasOwn(types, type) || types[type]!.docId) notFound();
  const items = await listDocs(types[type]!.collection);

  // Sidebar ads: for each ad, whether it shows on the home page and, if not, why.
  const isAds = type === "ads";
  const report = isAds ? await adReport(items) : null;
  const sidebarEnabled = report?.sidebarEnabled ?? true;
  const isLibraryAds = type === "libraryAds";
  const libraryIssues = isLibraryAds ? libraryAdReport(items) : null;
  const addNew = (
    <Link href={`/admin/content/${type}/new`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-800 px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgb(7_91_53/0.6)] transition-colors hover:bg-brand-900">
      <Plus className="size-4" aria-hidden /> Add new
    </Link>
  );
  return (
    <div className="space-y-6">
      <PageHeader icon={FolderKanban} tone="gold" title={types[type]!.label} description={`${items.length} ${items.length === 1 ? "item" : "items"}. Select one to edit it, or add a new one.`} actions={addNew} />
      {isAds && (
        <div className="space-y-3 rounded-3xl border border-line bg-white p-5 text-sm shadow-card">
          {!sidebarEnabled && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 font-medium text-rose-800">
              The project sidebar is switched off, so no ads show on the home page. Turn on “Show the project sidebar” in <Link href="/admin/content/settings/public" className="underline">Site settings</Link>.
            </p>
          )}
          <p className="text-muted">
            An ad shows on the home page when it is Published, its project is Published, and today is inside its Show from / Show until dates.
            Each card below says if it is showing, or why not. The home page refreshes about a minute after you save.
            Ads sit in the right column on computers and under the banner on phones and tablets, 3 at a time, and the next 3 appear every 10 seconds. Upload each ad picture at 445 × 1049 px (portrait). Appeals marked “Show in the homepage sidebar” join the same slot.
          </p>
        </div>
      )}
      {isLibraryAds && (
        <div className="rounded-3xl border border-line bg-white p-5 text-sm text-muted shadow-card">
          <p>
            Promo banners for things in the Library: apps, desktop software, books and links. They are <strong className="text-ink">not donation ads</strong> and do not depend on any project.
            Upload each banner at <strong className="text-ink">400 × 660 px</strong> (portrait). They appear in the right column of every project page (under the donation box, 400 px wide, each 660 px tall,
            the next set jumping in every 10 seconds when there are more than fit) and in the slider on the home page.
            A banner shows when it is Published, has an image and a link, and today is inside its Show from / Show until dates. Pages refresh about a minute after you save.
          </p>
        </div>
      )}
      {items.length === 0 && <EmptyPanel icon={FileText} title="Nothing here yet" action={addNew}>Create the first one and it will show up here.</EmptyPanel>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((d: Record<string, any>) => {
          const image = d.imageUrl || d.coverUrl;
          const section = types[type]!.fields.find((x) => x.name === "category")?.optionLabels?.[d.category];
          const meta = [section ?? d.category, d.status, d.year].filter(Boolean).join(" · ");
          return (
            <Link key={d.id} href={`/admin/content/${type}/${d.id}`} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow hover:shadow-lift">
              <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-brand-100 to-gold-100">
                {image ? (
                  <img src={image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <span className="grid size-full place-items-center text-brand-700/50"><FileText className="size-10" aria-hidden /></span>
                )}
                <span className="absolute right-3 top-3"><StatusBadge status={d.published ? "published" : "hidden"} /></span>
              </div>
              <div className="p-4 text-sm break-words">
                <p className="font-serif text-lg font-semibold leading-snug text-brand-950">{d.title || d.name || d.projectSlug || d.id}</p>
                {meta && <p className="mt-1 capitalize text-muted">{meta}</p>}
                {isLibraryAds && (() => {
                  const issue = libraryIssues?.get(d.id) ?? null;
                  return <p className="mt-2"><StatusBadge status={issue ? "pending" : "active"} tone={issue ? "amber" : "emerald"} label={issue ? `Not showing: ${libraryAdIssueText[issue]}` : "Showing on the website"} /></p>;
                })()}
                {isAds && (() => {
                  const issue = report?.issues.get(d.id) ?? null;
                  return <p className="mt-2"><StatusBadge status={issue ? "pending" : "active"} tone={issue ? "amber" : "emerald"} label={issue ? `Not showing: ${adIssueText[issue]}` : "Showing on the home page"} /></p>;
                })()}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
