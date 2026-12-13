import { getLegal } from "@/services/site";
import { LegalPage } from "@/components/legal/legal-page";
import { pageHeroes } from "@/config/page-heroes";
import { termsSections } from "@/config/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Terms & Conditions", description: "Terms for using the Sultan Bahu Trust website and making donations.", path: "/terms" });

export default async function TermsPage() {
  return <LegalPage {...pageHeroes.terms} sections={await getLegal("terms", termsSections)} />;
}
