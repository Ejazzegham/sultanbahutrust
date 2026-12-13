import { pageHeroes } from "@/config/page-heroes";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, CalendarHeart, ClipboardCheck, HeartHandshake, Megaphone, Users } from "lucide-react";
import { Container } from "@/components/common/container";
import { PageHero } from "@/components/common/page-hero";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { adminReady } from "@/lib/firebase/admin";
import { VolunteerAds } from "@/components/volunteer/volunteer-ads";
import { volunteerAds } from "@/config/volunteer-ads";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Volunteer",
  description: "Register to volunteer with Sultan Bahu Trust and offer your time and skills to communities in need.",
  path: "/volunteer",
});

const steps = [
  { Icon: ClipboardCheck, title: "Apply", text: "Complete the short registration form." },
  { Icon: Users, title: "Review", text: "The team reviews your application. Status: pending." },
  { Icon: HeartHandshake, title: "Get involved", text: "Approved volunteers are contacted about opportunities." },
];

const ways = [
  { Icon: BookOpen, title: "Education & teaching", text: "Support classes, study circles and youth programmes." },
  { Icon: CalendarHeart, title: "Events & hospitality", text: "Help run community gatherings, festivals and open days." },
  { Icon: Megaphone, title: "Outreach & fundraising", text: "Spread the word and help raise support for Trust projects." },
  { Icon: Users, title: "Admin & skills", text: "Offer professional skills such as design, IT, translation or finance." },
];

const faqs = [
  { q: "What happens after I apply?", a: "Your application is saved as pending while the team reviews it. Approved volunteers are contacted about opportunities." },
  { q: "Can I check my application status?", a: "Yes. Sign in with the same email address, verify it, and open your account page." },
  { q: "What if I don’t have special skills?", a: "Tell us what you enjoy or can help with in the Skills box, and choose the areas that interest you." },
];
const card = "rounded-3xl border border-line bg-white shadow-card transition duration-300";

export default function VolunteerPage() {
  return (
    <>
      <PageHero art="/images/hero/volunteer.webp" {...pageHeroes.volunteer} crumbs={[{ label: "Volunteer" }]}>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="gold" size="lg"><a href="#apply">Apply now</a></Button>
          <Button asChild variant="glass" size="lg"><Link href="/login">Check my application</Link></Button>
        </div>
      </PageHero>
      <Container className="space-y-16 py-12 sm:py-16">
        <section aria-labelledby="ways-title" className="text-center">
          <h2 id="ways-title" className="text-3xl font-semibold text-brand-900 sm:text-4xl">Ways to get involved</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted">Volunteers are the backbone of the Trust’s community work. Whatever your time or skills, there is a place for you.</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ways.map(({ Icon, title, text }) => (
              <li key={title} className={`${card} p-6 text-left hover:-translate-y-1.5 hover:border-gold-500/60 hover:shadow-lift`}>
                <span className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 text-brand-950"><Icon className="size-6" aria-hidden /></span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-title" className="admin-hero relative isolate overflow-hidden rounded-3xl p-7 text-white shadow-lift sm:p-10">
          <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10" />
          <h2 id="how-title" className="text-3xl font-semibold">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(({ Icon, title, text }, i) => (
              <li key={title} className="border-t border-gold-500/50 pt-5">
                <p className="flex items-center gap-3 text-lg font-semibold text-gold-400"><Icon className="size-6" aria-hidden /> {i + 1}. {title}</p>
                <p className="mt-2 text-sm text-white/80">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <div id="apply" className="grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <section aria-labelledby="vol-form-title" className={`${card} border-t-4 border-t-gold-500 p-5 sm:p-9`}>
            <h2 id="vol-form-title" className="text-3xl font-semibold text-brand-900">Volunteer registration</h2>
            <p className="mt-2 text-sm text-muted">Fields marked * are required.</p>
            <div className="mt-6"><VolunteerForm connected={adminReady} /></div>
          </section>
          <aside aria-labelledby="faq-title" className="space-y-3 lg:self-start">
            <h2 id="faq-title" className="text-2xl font-semibold">Common questions</h2>
            {faqs.map((f) => (
              <details key={f.q} className={`${card} p-5 open:border-gold-500/60`}>
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-3 text-sm text-muted">{f.a}</p>
              </details>
            ))}
            {/* ads sit directly under the questions, both the same size */}
            <div className="pt-4"><VolunteerAds ads={volunteerAds} /></div>
          </aside>
        </div>
      </Container>
    </>
  );
}
