import type { Metadata } from "next";
import { Archive, Inbox, Mail, MailOpen, Phone, Send } from "lucide-react";
import { Avatar, EmptyPanel, PageHeader, StatusBadge, Tabs, adminArea } from "@/components/admin/kit";
import { FormBanner } from "@/components/forms/form-banner";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { updateMessage } from "./actions";

export const metadata: Metadata = { title: "Contact messages", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ view?: string; failed?: string }> }) {
  await requireAdmin();
  const { view, failed } = await searchParams;
  const archived = view === "archived";
  const snap = await db().collection("contactMessages").orderBy("createdAt", "desc").limit(100).get();
  const items = snap.docs.filter((d) => (d.get("status") === "archived") === archived);
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Mail} tone="rose"
        title={archived ? "Archived messages" : "Contact messages"}
        description={archived ? "Conversations you have put away." : "Messages sent through the website contact form."}
        actions={<Tabs items={[{ href: "/admin/messages", label: "Inbox", active: !archived }, { href: "/admin/messages?view=archived", label: "Archived", active: archived }]} />}
      />
      {failed && <FormBanner kind="error">The reply was not sent. Check the message text and the email settings.</FormBanner>}
      {items.length === 0 && <EmptyPanel icon={archived ? Archive : Inbox} title={archived ? "Nothing archived" : "No messages"}>{archived ? "Archived messages are kept here." : "New messages from visitors will appear here."}</EmptyPanel>}
      <div className="space-y-4">
        {items.map((d) => (
          <article key={d.id} className="rounded-3xl border border-line bg-white p-5 text-sm shadow-card break-words">
            <div className="flex items-start gap-4">
              <Avatar name={String(d.get("name") ?? "?")} tone="rose" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 className="font-serif text-lg font-semibold text-brand-950">{d.get("subject")}</h2>
                  <StatusBadge status={String(d.get("status") ?? "new")} />
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                  <span className="font-semibold text-ink">{d.get("name")}</span>
                  <span className="inline-flex items-center gap-1"><Mail className="size-3.5" aria-hidden />{d.get("email")}</span>
                  {d.get("phone") && <span className="inline-flex items-center gap-1"><Phone className="size-3.5" aria-hidden />{d.get("phone")}</span>}
                </p>
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line rounded-2xl bg-brand-50 p-4 leading-relaxed text-ink">{d.get("message")}</p>
            <form action={updateMessage} className="mt-4 space-y-3">
              <input type="hidden" name="id" value={d.id} />
              <textarea name="reply" rows={3} aria-label="Reply" placeholder="Write a reply" className={adminArea} />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" name="action" value="reply" className="rounded-xl"><Send aria-hidden /> Send reply</Button>
                <Button size="sm" variant="outline" name="action" value="read" className="rounded-xl"><MailOpen aria-hidden /> Mark as read</Button>
                <Button size="sm" variant="outline" name="action" value="archived" className="rounded-xl"><Archive aria-hidden /> Archive</Button>
              </div>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
