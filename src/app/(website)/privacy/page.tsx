import { getLegal } from "@/services/site";
import { LegalPage } from "@/components/legal/legal-page";
import { privacySections } from "@/config/legal";
import { pageHeroes } from "@/config/page-heroes";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How Sultan Bahu Trust collects, uses and protects personal information.", path: "/privacy" });

export default async function PrivacyPage() {
  return <LegalPage {...pageHeroes.privacy} sections={await getLegal("privacy", privacySections)} />;
}
