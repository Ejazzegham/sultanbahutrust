import { pageHeroes } from "@/config/page-heroes";
import { getSite } from "@/services/site";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/common/container";
import { Reveal, Stagger, StaggerItem } from "@/components/common/motion";
import { Rosette } from "@/components/common/rosette";
import { ContactFaq } from "@/components/contact/contact-faq";
import { PageHero } from "@/components/common/page-hero";
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon, YoutubeIcon } from "@/components/common/social-icons";
import { ContactForm } from "@/components/forms/contact-form";
import { siteConfig } from "@/config/site";
import { adminReady } from "@/lib/firebase/admin";
import { pageMetadata } from "@/lib/seo";
import { listFaqs } from "@/services/content";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Get in touch with Sultan Bahu Trust. Send a message, find our details and read answers to common questions.",
  path: "/contact",
});

const socials = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "x", label: "X", Icon: XIcon },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
] as const;

export default async function ContactPage() {
  const faqs = await listFaqs();
  const { contact, social } = await getSite();
  const { email, phone, address } = contact;
  const items = [
    address && { Icon: MapPin, label: "Address", value: address, href: undefined as string | undefined },
    phone && { Icon: Phone, label: "Phone", value: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` },
    email && { Icon: Mail, label: "Email", value: email, href: `mailto:${email}` },
  ].filter(Boolean) as { Icon: typeof Mail; label: string; value: string; href?: string }[];
  const activeSocials = socials.filter((s) => social[s.key]);

  const quick = items.filter((i) => i.href);

  return (
    <>
      <PageHero art="/images/hero/contact.webp" {...pageHeroes.contact} crumbs={[{ label: "Contact" }]}>
        {quick.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {quick.map(({ Icon, label, href }) => (
              <a key={label} href={href} className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-white/20">
                <Icon className="size-4 text-gold-400 transition-transform group-hover:scale-110" aria-hidden />
                {label === "Phone" ? "Call us" : "Email us"}
              </a>
            ))}
          </div>
        )}
      </PageHero>

      <Container className="py-12 sm:py-16">
        <Reveal>
          <div className="grid overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
            <aside aria-label="Contact details" className="relative isolate overflow-hidden bg-brand-950 p-7 text-white sm:p-10">
              <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(28rem_20rem_at_0%_0%,rgb(19_139_80/0.4),transparent_65%)]" />
              <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-70" />
              <Rosette className="pointer-events-none absolute -bottom-28 -right-28 -z-10 size-80 text-gold-500/25" />

              <p className="inline-flex items-center gap-3 text-sm font-semibold tracking-wide text-gold-400">
                <span aria-hidden className="h-px w-8 bg-gold-500" />
                Get in touch
              </p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">Contact information</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">Reach the Trust directly, or use the form and we will reply by email.</p>

              {items.length === 0 ? (
                <p className="mt-8 rounded-2xl border border-dashed border-gold-500/40 bg-white/5 p-5 text-sm text-white/75">
                  The Trust&rsquo;s address, phone and email will be published here once provided. Meanwhile, please use the form.
                </p>
              ) : (
                <Stagger as="ul" className="mt-8 space-y-3">
                  {items.map(({ Icon, label, value, href }) => {
                    const inner = (
                      <>
                        <span className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-500 text-brand-950 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                          <Icon className="size-5" aria-hidden />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold uppercase tracking-wider text-gold-400">{label}</span>
                          <span className="mt-0.5 block break-words text-sm text-white/90">{value}</span>
                        </span>
                        {href && <ArrowUpRight className="size-4 shrink-0 text-white/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-400" aria-hidden />}
                      </>
                    );
                    const card = "group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-gold-500/50 hover:bg-white/10";
                    return (
                      <StaggerItem as="li" key={label}>
                        {href ? <a href={href} className={card}>{inner}</a> : <div className={card}>{inner}</div>}
                      </StaggerItem>
                    );
                  })}
                </Stagger>
              )}

              {activeSocials.length > 0 && (
                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="text-sm font-semibold">Follow us</p>
                  <Stagger as="ul" gap={0.07} delay={0.2} className="mt-3 flex flex-wrap gap-2.5">
                    {activeSocials.map(({ key, label, Icon }) => (
                      <StaggerItem as="li" key={key}>
                        <a href={social[key]} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:bg-gold-500 hover:text-brand-950">
                          <Icon className="size-[1.1rem]" />
                        </a>
                      </StaggerItem>
                    ))}
                  </Stagger>
                </div>
              )}
            </aside>

            <section aria-labelledby="contact-form-title" className="p-6 sm:p-10 lg:p-12">
              <h2 id="contact-form-title" className="text-3xl font-semibold">Send a message</h2>
              <p className="mt-2 text-sm text-muted">Fields marked with * are required.</p>
              <div className="mt-7"><ContactForm connected={adminReady} /></div>
            </section>
          </div>
        </Reveal>

        <Reveal>
          <section aria-labelledby="map-title" className="mt-16">
            <div className="flex items-end gap-4">
              <h2 id="map-title" className="text-3xl font-semibold">Find us</h2>
              <span aria-hidden className="mb-2 h-px flex-1 bg-gradient-to-r from-gold-500/60 to-transparent" />
            </div>
            {siteConfig.mapEmbedUrl ? (
              <div className="mt-5 aspect-[16/9] overflow-hidden rounded-[2rem] border border-line p-2 shadow-lift sm:aspect-[21/9]">
                <iframe title="Map showing the Trust's location" src={siteConfig.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="size-full rounded-3xl border-0" allowFullScreen />
              </div>
            ) : (
              <p className="mt-5 rounded-3xl border border-dashed border-brand-600/30 bg-brand-50 p-8 text-sm text-muted">The map will appear here once the Trust&rsquo;s location is configured.</p>
            )}
          </section>
        </Reveal>

        <Reveal>
          <section aria-labelledby="faq-title" className="mt-16 max-w-3xl">
            <div className="flex items-end gap-4">
              <h2 id="faq-title" className="text-3xl font-semibold">Frequently asked questions</h2>
            </div>
            <div className="mt-5"><ContactFaq items={faqs} /></div>
          </section>
        </Reveal>
      </Container>
    </>
  );
}
