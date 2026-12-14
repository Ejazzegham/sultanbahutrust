import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import {
  ChevronRight,
  Compass,
  Droplets,
  FileText,
  GraduationCap,
  HandHeart,
  HeartHandshake,
  Home,
  Info,
  Landmark,
  Mail,
  MapPin,
  Newspaper,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserRound,
  Users,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/common/container";
import { Logo } from "@/components/common/logo";
import { DonationTicker } from "@/components/layout/donation-ticker";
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

/** Icons beside each footer link, matched by label. Anything unmatched falls back to a small arrow. */
const linkIcons: Record<string, LucideIcon> = {
  Home,
  "About Us": Info,
  Causes: HeartHandshake,
  Projects: Landmark,
  "News & Articles": Newspaper,
  "Education & Empowerment": GraduationCap,
  "Healthcare Support": Stethoscope,
  "Clean Water": Droplets,
  "Food & Nutrition": Wheat,
  Donate: HandHeart,
  Volunteer: Users,
  "Donor Login": UserRound,
  "Privacy Policy": ShieldCheck,
  "Terms & Conditions": FileText,
  Contact: Mail,
};

function LinkColumn({ title, TitleIcon, links }: { title: string; TitleIcon: LucideIcon; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-gold-400 gold-text md:text-lg">
        <TitleIcon className="size-4 shrink-0 md:size-[1.15rem]" aria-hidden />
        {title}
      </h3>
      <span aria-hidden className="mt-2 block h-0.5 w-8 bg-gold-500" />
      <ul className="mt-3 space-y-0.5 md:mt-4 md:space-y-3">
        {links.map((l) => {
          const Icon = linkIcons[l.label] ?? ChevronRight;
          return (
            <li key={l.href + l.label}>
              <Link href={l.href} className="group inline-flex items-start gap-2 py-1.5 text-[0.84rem] leading-snug text-white/75 transition-all hover:translate-x-1 hover:text-gold-400 hover:gold-text md:py-0 md:text-sm">
                <Icon className="mt-0.5 size-3.5 shrink-0 text-gold-500/80 transition-colors group-hover:text-gold-400 group-hover:gold-text md:mt-[0.2rem]" aria-hidden />
                {l.label}
              </Link>
            </li>
          );
        })}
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
      <div aria-hidden className="gold-foil h-px w-full" />
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-20 md:opacity-40" />
      <Container className="pt-10">
        <div className="admin-hero flex flex-col items-start justify-between gap-5 rounded-3xl border border-gold-500/50 p-5 sm:p-9 md:flex-row md:items-center">
          <div className="w-full min-w-0 md:flex-1">
            <h2 className="sr-only">{siteConfig.tagline}</h2>
            <DonationTicker />
            <p className="mt-1.5 text-sm text-white/75">Support a cause or give your time to the community.</p>
          </div>
          <div className="grid w-full grid-cols-2 gap-3 md:flex md:w-auto md:shrink-0 md:flex-wrap">
            <Button asChild variant="gold" size="lg" className="w-full px-4 md:w-40"><Link href="/donate"><DonateBox /> Donate</Link></Button>
            <Button asChild variant="glass" size="lg" className="w-full px-4 md:w-40"><Link href="/volunteer">Volunteer</Link></Button>
          </div>
        </div>
        {details.length > 0 && (
          <address className="mt-4 grid gap-2.5 not-italic md:mt-5 md:grid-cols-3 md:gap-4">
            {details.map(({ label, value, href, Icon }) => {
              const body = (
                <>
                  <span className="grid size-10 shrink-0 place-items-center md:size-11 rounded-b-md rounded-t-3xl gold-foil text-brand-950"><Icon className="size-5" aria-hidden /></span>
                  <span className="min-w-0">
                    <span className="block text-xs text-gold-400 gold-text">{label}</span>
                    <span className="block break-words text-sm text-white/90">{value}</span>
                  </span>
                </>
              );
              const cls = "flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3 md:gap-4 md:p-4";
              return href ? <a key={label} href={href} className={`${cls} transition-colors hover:border-gold-500`}>{body}</a> : <p key={label} className={cls}>{body}</p>;
            })}
          </address>
        )}
      </Container>
      <Container className="grid grid-cols-2 gap-x-6 gap-y-8 py-9 md:gap-10 md:py-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="col-span-2 lg:col-span-1">
          <span className="grid h-12 w-[6.75rem] place-items-center rounded-full bg-[#fbf7ea] ring-1 ring-gold-500 lg:h-[3.25rem] lg:w-[7.5rem] [&_img]:h-9 lg:[&_img]:h-10"><Logo /></span>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70 md:max-w-xs">{siteConfig.description}</p>
          {activeSocials.length > 0 && (
            <ul className="mt-4 flex gap-2 md:mt-5">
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

        <LinkColumn title="Quick Links" TitleIcon={Compass} links={footerNav.quickLinks} />
        <LinkColumn title="Our Causes" TitleIcon={HeartHandshake} links={footerNav.causes} />
        <LinkColumn title="Support" TitleIcon={HandHeart} links={footerNav.support} />
        <LinkColumn title="Legal" TitleIcon={ShieldCheck} links={footerNav.legal} />
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-1.5 py-4 text-center text-xs leading-relaxed text-white/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:py-5 sm:text-left sm:text-sm">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved. Registered Charity Number: {siteConfig.charityNumber}
          </p>
          <p>
            Powered by{" "}
            <a
              href={siteConfig.techPartner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gold-400 gold-text underline-offset-4 hover:underline"
            >
              {siteConfig.techPartner.name}
            </a>
          </p>
        </Container>
      </div>
    </footer>
  );
}
