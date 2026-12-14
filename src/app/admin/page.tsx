import Link from "next/link";
import { AggregateField } from "firebase-admin/firestore";
import { Activity, ArrowUpRight, BadgeCheck, Clock, FolderKanban, HandCoins, HandHeart, HeartHandshake, Inbox, Library, Mail, Newspaper, Plus, Users, type LucideIcon } from "lucide-react";
import { Avatar, EmptyPanel, IconTile, Panel, StatusBadge, tones, type Tone } from "@/components/admin/kit";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/firebase/admin";
import { cn, formatMoney } from "@/lib/utils";
import { listDocs } from "@/services/admin";
import { recentDonations } from "@/services/donations";

export const metadata = { title: "Admin" };

export default async function Page() {
  const user = await requireAdmin();
  const col = (n: string) => db().collection(n);
  const count = async (q: FirebaseFirestore.Query) => (await q.count().get()).data().count;
  const [total, donors, volunteers, pending, projects, settings, donations, messages] = await Promise.all([
    col("donations").where("status", "==", "successful").aggregate({ sum: AggregateField.sum("amount") }).get(),
    count(col("users")), count(col("volunteers")), count(col("volunteerApplications").where("status", "==", "pending")),
    listDocs("projects"), col("siteSettings").doc("public").get(), recentDonations(),
    col("contactMessages").orderBy("createdAt", "desc").limit(5).get(),
  ]);
  const byStatus = (s: string) => projects.filter((p: Record<string, any>) => p.status === s).length;
  const awaiting = donations.filter((d) => d.status === "pending").length;
  const stats: { label: string; value: string | number; icon: LucideIcon; tone: Tone; href?: string }[] = [
    { label: "Registered users", value: donors, icon: Users, tone: "sky", href: "/admin/users" },
    { label: "Volunteers", value: volunteers, icon: HandHeart, tone: "violet", href: "/admin/volunteers" },
    { label: "Pending applications", value: pending, icon: Clock, tone: "amber", href: "/admin/volunteers" },
    { label: "Donations to review", value: awaiting, icon: HandCoins, tone: "indigo", href: "/admin/donations?status=pending" },
    { label: "Projects", value: projects.length, icon: FolderKanban, tone: "gold", href: "/admin/content/projects" },
    { label: "Ongoing projects", value: byStatus("in-progress"), icon: Activity, tone: "teal", href: "/admin/content/projects" },
    { label: "Completed projects", value: byStatus("completed"), icon: BadgeCheck, tone: "emerald", href: "/admin/content/projects" },
    { label: "Beneficiaries", value: settings.get("stats.beneficiaries") ?? 0, icon: HeartHandshake, tone: "rose", href: "/admin/content/settings/public" },
  ];
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  const successful = donations.filter((d) => d.status === "successful").length;

  return (
    <div className="space-y-7">
      <section className="admin-hero admin-rise relative overflow-hidden rounded-[2rem] p-6 text-white shadow-lift sm:p-8" style={{ "--i": 0 } as React.CSSProperties}>
        <div className="bg-lattice pointer-events-none absolute inset-0 opacity-50 mask-fade-radial" aria-hidden />
        <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <p className="text-sm text-white/70">{date}</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold sm:text-4xl">Welcome back</h1>
            <p className="mt-1 max-w-md text-sm text-white/75">Here is how the trust is doing right now. Signed in as {user.email}.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link href="/admin/content/projects/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-gold-500 px-5 text-sm font-semibold text-brand-950 shadow-[0_8px_24px_-8px_rgb(200_166_75/0.7)] transition-colors hover:bg-gold-400"><Plus className="size-4" aria-hidden /> New project</Link>
              <Link href="/admin/content/news/new" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-white/8 px-5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/16"><Newspaper className="size-4" aria-hidden /> Write news</Link>
              <Link href="/admin/content/library/new" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-white/8 px-5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/16"><Library className="size-4" aria-hidden /> Add to library</Link>
              <Link href="/admin/donations?status=pending" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-white/8 px-5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/16"><HandCoins className="size-4" aria-hidden /> Review donations</Link>
            </div>
          </div>
          <div className="rounded-3xl border border-white/15 bg-white/8 p-5 backdrop-blur">
            <p className="text-sm text-white/70">Total donations received</p>
            <p className="text-gold-shine mt-1 break-words font-serif text-4xl font-semibold sm:text-5xl">{formatMoney(total.data().sum ?? 0)}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/80">
              <span><strong className="text-white">{successful}</strong> successful</span>
              <span><strong className="text-white">{awaiting}</strong> awaiting review</span>
            </div>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => {
          const t = tones[s.tone];
          const body = (
            <>
              <div className="flex items-start justify-between">
                <IconTile icon={s.icon} tone={s.tone} />
                {s.href && <ArrowUpRight className="size-4 text-muted/50 transition-colors group-hover:text-brand-700" aria-hidden />}
              </div>
              <dd className="mt-4 break-words font-serif text-3xl font-semibold text-brand-950">{typeof s.value === "number" ? s.value.toLocaleString("en-US") : s.value}</dd>
              <dt className="mt-0.5 text-sm text-muted">{s.label}</dt>
            </>
          );
          const cls = cn("admin-rise group relative block overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-card transition-shadow", s.href && "hover:shadow-lift");
          return s.href ? (
            <Link key={s.label} href={s.href} className={cls} style={{ "--i": i + 1 } as React.CSSProperties}>
              <span className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", t.tile)} aria-hidden />
              <div>{body}</div>
            </Link>
          ) : (
            <div key={s.label} className={cls} style={{ "--i": i + 1 } as React.CSSProperties}><span className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", t.tile)} aria-hidden />{body}</div>
          );
        })}
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Recent donations" description="The latest five gifts received" action={<Link href="/admin/donations" className="text-sm font-semibold text-brand-700 hover:text-brand-900">View all</Link>} bodyClassName="p-0">
          {donations.length === 0 ? (
            <div className="p-5"><EmptyPanel icon={HandCoins} title="No donations yet">Gifts made on the website will appear here.</EmptyPanel></div>
          ) : (
            <ul className="divide-y divide-line">
              {donations.slice(0, 5).map((d) => (
                <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                  <Avatar name={d.name} tone="gold" className="size-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-brand-950">{d.name}</p>
                    <p className="truncate text-sm text-muted">{d.date} · {d.targetTitle}</p>
                  </div>
                  <p className="font-serif text-lg font-semibold text-brand-950">{formatMoney(d.amount, d.currency)}</p>
                  <StatusBadge status={d.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent messages" description="From the contact form" action={<Link href="/admin/messages" className="text-sm font-semibold text-brand-700 hover:text-brand-900">Open inbox</Link>} bodyClassName="p-0">
          {messages.empty ? (
            <div className="p-5"><EmptyPanel icon={Inbox} title="Inbox is clear">New messages will show up here.</EmptyPanel></div>
          ) : (
            <ul className="divide-y divide-line">
              {messages.docs.map((d) => (
                <li key={d.id}>
                  <Link href="/admin/messages" className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-brand-50">
                    <Avatar name={String(d.get("name") ?? "?")} tone="rose" className="size-10 text-sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-brand-950">{d.get("subject")}</span>
                      <span className="block truncate text-sm text-muted">{d.get("name")}</span>
                    </span>
                    <Mail className="size-4 shrink-0 text-muted/60" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
