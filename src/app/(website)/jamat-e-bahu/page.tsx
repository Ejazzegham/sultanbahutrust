import type { Metadata } from "next";
import { Container } from "@/components/common/container";
import { PageHero } from "@/components/common/page-hero";
import { jamatDb, jamatReady } from "@/lib/jamat/db";
import { card, Prayer, RegisterForm, Tasbeeh } from "./widgets";

export const metadata: Metadata = { title: "Jamat e Bahu", description: "News, events, live mehfil, prayer times and membership of Jamat e Bahu." };
export const revalidate = 60;

async function load() {
  if (!jamatReady) return null;
  const d = jamatDb();
  try {
    const [posts, events, live, khalifas] = await Promise.all([
      d.collection("posts").orderBy("publishedAt", "desc").limit(30).get(),
      d.collection("events").where("status", "==", "active").limit(10).get(),
      d.collection("systemSettings").doc("live").get(),
      d.collection("khalifas").where("active", "==", true).limit(200).get(),
    ]);
    const shown = posts.docs.map((p) => ({ id: p.id, ...p.data() }) as Record<string, any>).filter((p) => p.published && !p.archived);
    const ids = new Set(shown.map((p) => p.id));
    return {
      posts: shown.slice(0, 12),
      events: events.docs.filter((e) => e.data().isPrimary && ids.has(e.id)).map((e) => ({ id: e.id, ...e.data() }) as Record<string, any>),
      live: live.data(),
      khalifas: khalifas.docs.map((k) => ({ id: k.id, ...k.data() }) as Record<string, any>),
    };
  } catch {
    return null;
  }
}

export default async function Page() {
  const data = await load();
  const live = data?.live?.active ? data.live : null;
  return (
    <>
      <PageHero title="Jamat e Bahu" description="News, events, live mehfil and membership." crumbs={[{ label: "Home", href: "/" }, { label: "Jamat e Bahu" }]} />
      <Container className="space-y-8 py-10">
        {!data && <p className={card}>Updates are not available right now.</p>}
        {live && (
          <section className={card}>
            <h2 dir="auto" className="mb-3 font-serif text-xl font-semibold">Live now: {live.title}</h2>
            {live.kind === "youtube"
              ? <iframe src={`https://www.youtube-nocookie.com/embed/${live.videoId}`} title={live.title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="aspect-video w-full rounded-2xl" />
              : <a href={live.url} className="font-semibold underline">Open the live stream</a>}
          </section>
        )}
        {data?.events.map((e) => (
          <section key={e.id} className={`${card} border-l-4 border-l-gold-500`}>
            <h2 dir="auto" className="font-serif text-xl font-semibold">{e.title}</h2>
            <p className="text-sm font-semibold">{new Intl.DateTimeFormat("en-PK", { dateStyle: "full", timeZone: "Asia/Karachi" }).format(e.eventDate.toDate())} · {e.eventLocation}</p>
          </section>
        ))}
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold">Latest posts</h2>
            {!data?.posts.length && <p className="text-muted">No posts yet.</p>}
            {data?.posts.map((p) => (
              <article key={p.id} className={card}>
                <h3 dir="auto" className="font-serif text-lg font-semibold">{p.title}</h3>
                <p dir="auto" className="whitespace-pre-line text-sm">{p.caption}</p>
                {(p.media as { type: string; url: string }[] | undefined)?.filter((m) => m.type === "image").map((m) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={m.url} src={m.url} alt="" loading="lazy" className="mt-3 w-full rounded-2xl" />
                ))}
              </article>
            ))}
          </div>
          <aside className="space-y-6"><Prayer /><Tasbeeh /></aside>
        </div>
        {!!data?.khalifas.length && (
          <section>
            <h2 className="mb-4 font-serif text-2xl font-semibold">Khalifa directory</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.khalifas.map((k) => (
                <article key={k.id} className={card}>
                  <h3 dir="auto" className="font-semibold">{k.name}</h3>
                  <p className="text-sm text-muted">{[k.designation, k.jurisdiction].filter(Boolean).join(" · ")}</p>
                  <a href={`tel:${k.phone}`} className="text-sm font-semibold underline">{k.phone}</a>
                </article>
              ))}
            </div>
          </section>
        )}
        <RegisterForm />
      </Container>
    </>
  );
}
