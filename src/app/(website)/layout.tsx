import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SampleNotice } from "@/components/layout/sample-notice";
import { siteConfig } from "@/config/site";

const organization = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url.replace(/\/$/, "")}/icon-512.png`,
  description: siteConfig.description,
};

/** Admin edits appear within a minute without redeploying. */
export const revalidate = 60;

export default function WebsiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <SampleNotice />
      <Header />
      <main id="main" className="min-h-[60dvh]">
        {children}
      </main>
      <Footer />
    </>
  );
}
