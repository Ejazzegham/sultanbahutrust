import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/common/container";
import { Logo } from "@/components/common/logo";
import { FacebookIcon, InstagramIcon, LinkedinIcon, XIcon, YoutubeIcon } from "@/components/common/social-icons";
import { Button } from "@/components/ui/button";
import { getSite } from "@/services/site";
import { footerNav, siteConfig } from "@/config/site";

const socials = [
  { key: "facebook", label: "Facebook", Icon: FacebookIcon },
  { key: "x", label: "X", Icon: XIcon },
  { key: "youtube", label: "YouTube", Icon: YoutubeIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedinIcon },
  { key: "instagram", label: "Instagram", Icon: InstagramIcon },
] as const;

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h3 className="font-serif text-lg font-semibold text-gold-400 after:mt-2 after:block after:h-0.5 after:w-8 after:bg-gold-500">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="inline-block text-sm text-white/75 transition-all hover:translate-x-1 hover:text-gold-400">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer() {
  const { contact, social } = await getSite();
  const activeSocials = socials.filter((s) => social[s.key]);
  const details = [
    { label: "Email us", value: contact.email, href: `mailto:${contact.email}`, Icon: Mail },
    { label: "Call us", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, Icon: Phone },
    { label: "Visit us", value: contact.address, href: undefined, Icon: MapPin },
  ].filter((d) => d.value);

  return (
    <footer className="relative isolate overflow-hidden bg-brand-950 text-white">
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-40" />
      <div aria-hidden className="mihrab-edge h-[22px] border-t-2 border-gold-500" />
      <Container className="pt-10">
        <div className="admin-hero flex flex-col items-start justify-between gap-5 rounded-3xl border border-gold-500/50 p-7 sm:p-9 md:flex-row md:items-center">
          <div>
            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">{siteConfig.tagline}</h2>
            <p className="mt-2 text-sm text-white/75">Support a cause or give your time to the community.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg" className="w-40"><Link href="/donate"><DonateBox /> Donate</Link></Button>
            <Button asChild variant="glass" size="lg" className="w-40"><Link href="/volunteer">Volunteer</Link></Button>
          </div>
        </div>
        {details.length > 0 && (
          <address className="mt-5 grid gap-4 not-italic md:grid-cols-3">
            {details.map(({ label, value, href, Icon }) => {
              const body = (
                <>
                  <span className="grid size-11 shrink-0 place-items-center rounded-b-md rounded-t-3xl bg-gradient-to-br from-gold-400 to-gold-600 text-brand-950"><Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block text-xs text-gold-400">{label}</span>
                    <span className="block break-words text-sm text-white/90">{value}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4";
              return href ? <a key={label} href={href} className={`${cls} transition-colors hover:border-gold-500`}>{body}</a> : <p key={label} className={cls}>{body}</p>;
            })}
          </address>
        )}
      </Container>
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="md:col-span-2 lg:col-span-1">
          <span className="grid h-20 w-40 place-items-center rounded-b-lg rounded-t-[2.5rem] bg-[#fbf7ea] ring-1 ring-gold-500"><Logo /></span>
          <p className="mt-4 max-w-xs text-sm text-white/70">{siteConfig.description}</p>
          {activeSocials.length > 0 && (
            <ul className="mt-5 flex gap-2">
              {activeSocials.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a
                    href={social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${siteConfig.name} on ${label}`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-gold-500 hover:bg-gold-500 hover:text-brand-950"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <LinkColumn title="Quick Links" links={footerNav.quickLinks} />
        <LinkColumn title="Our Causes" links={footerNav.causes} />
        <LinkColumn title="Support" links={footerNav.support} />
        <LinkColumn title="Legal" links={footerNav.legal} />
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-5 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved. Registered Charity Number: {siteConfig.charityNumber}
          </p>
          <p>
            Powered by{" "}
            <a
              href={siteConfig.techPartner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gold-400 underline-offset-4 hover:underline"
            >
              {siteConfig.techPartner.name}
            </a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
