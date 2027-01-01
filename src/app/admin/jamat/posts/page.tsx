import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/admin/kit";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { jamatDb, jamatReady } from "@/lib/jamat/db";
import { uploadsReady } from "@/lib/jamat/media";
import { changePost, savePost, setAppBuild, setLive } from "./actions";

export const metadata: Metadata = { title: "Jamat e Bahu posts and live", robots: { index: false } };

const messages: Record<string, string> = {
  saved: "Saved.", build: "Only a super admin can set this. Enter a whole number.", picture: "The pictures could not be uploaded. Check the files and the storage settings.", invalid: "Please fill in the title and text.", event: "An event needs a date and a location.", link: "Paste a YouTube link or a secure .m3u8 link.",
  media: "This post has pictures. Hide it here, or delete it in the app.", forbidden: "Only a super admin can delete, with the box ticked.",
};
const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm";
const card = "rounded-3xl border border-line bg-white p-5 text-sm shadow-card break-words";

function Fields({ title = "", caption = "", date = "", place = "", event = true }) {
  return (
    <>
      <label className="font-medium">Title<input name="title" defaultValue={title} required maxLength={150} dir="auto" className={input} /></label>
      <label className="font-medium">Text<textarea name="caption" defaultValue={caption} required maxLength={5000} rows={4} dir="auto" className={input} /></label>
      {event && <>
        <label className="font-medium">Event date<input type="date" name="date" defaultValue={date} className={input} /></label>
        <label className="font-medium">Event location<input name="place" defaultValue={place} maxLength={200} dir="auto" className={input} /></label>
      </>}
    </>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const user = await requireAdmin();
  const { msg = "" } = await searchParams;
  const header = <PageHeader icon={Newspaper} tone="emerald" title="Posts, events and live" description="Shared with the Jamat e Bahu app." />;
  if (!jamatReady) return <div className="space-y-6">{header}<p>The app database is not connected yet.</p></div>;

  const d = jamatDb();
  const [posts, events, liveDoc] = await Promise.all([
    d.collection("posts").orderBy("publishedAt", "desc").limit(50).get(),
    d.collection("events").limit(100).get(),
    d.collection("systemSettings").doc("live").get(),
  ]);
  const byId = new Map(events.docs.map((e) => [e.id, e.data()]));
  const live = liveDoc.data();

  return (
    <div className="space-y-5">
      {header}
      <Link href="/admin/jamat" className="inline-block text-sm font-semibold underline">Back to members</Link>
      {messages[msg] && <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">{messages[msg]}</p>}
      <section className={card}>
        <h2 className="font-semibold">{live?.active ? `Live now: ${live.title}` : "Not live"}</h2>
        <form action={setLive} className="mt-3 grid gap-3 sm:grid-cols-2">
          <input name="title" defaultValue="Live Mehfil" aria-label="Live title" maxLength={100} className={input} />
          <input name="link" placeholder="YouTube or .m3u8 link" aria-label="Live link" className={input} />
          <Button variant="emerald" name="what" value="start">{live?.active ? "Update live" : "Go live"}</Button>
          {live?.active && <Button variant="outline" name="what" value="end">End live</Button>}
        </form>
      </section>
      {user.role === "superadmin" && (
        <form action={setAppBuild} className={`${card} flex flex-wrap items-end gap-3`}>
          <label className="font-medium">Newest version code on Google Play<input name="build" type="number" min={1} required className={input} /></label>
          <Button variant="outline">Show update banner to older apps</Button>
        </form>
      )}
      <details className={card}>
        <summary className="cursor-pointer font-semibold">New post or event</summary>
        <form action={savePost} className="mt-4 grid gap-3">
          <label className="font-medium">Type<select name="type" className={input}><option value="text">Post</option><option value="event">Event (replaces the current event)</option></select></label>
          <Fields />
          <label className="font-medium">Pictures (up to 5, 4 MB together)<input type="file" name="pictures" multiple accept="image/jpeg,image/png,image/webp" disabled={!uploadsReady} className={input} /></label>
          <Button variant="emerald">Publish</Button>
        </form>
      </details>
      {posts.docs.map((p) => {
        const x = p.data();
        const e = byId.get(p.id);
        const date = e?.eventDate ? new Date(e.eventDate.toMillis() + 5 * 3600_000).toISOString().slice(0, 10) : "";
        return (
          <article key={p.id} className={card}>
            <p dir="auto" className="font-semibold">{x.title} <StatusBadge status={x.archived ? "hidden" : "published"} /></p>
            <p dir="auto" className="line-clamp-2 text-muted">{x.caption}</p>
            <details className="mt-3">
              <summary className="cursor-pointer font-medium">Manage</summary>
              <form action={savePost} className="mt-3 grid gap-3">
                <input type="hidden" name="id" value={p.id} /><input type="hidden" name="type" value={e ? "event" : "text"} />
                <Fields title={x.title} caption={x.caption} date={date} place={e?.eventLocation} event={Boolean(e)} />
                <Button variant="emerald">Save changes</Button>
              </form>
              <form action={changePost} className="mt-3 flex flex-wrap items-center gap-3">
                <input type="hidden" name="id" value={p.id} />
                <Button size="sm" variant="outline" name="what" value={x.archived ? "show" : "hide"}>{x.archived ? "Show" : "Hide"}</Button>
                {user.role === "superadmin" && <><label className="flex items-center gap-2"><input type="checkbox" name="confirm" /> Confirm</label><Button size="sm" variant="outline" name="what" value="delete">Delete</Button></>}
              </form>
            </details>
          </article>
        );
      })}
    </div>
  );
}
