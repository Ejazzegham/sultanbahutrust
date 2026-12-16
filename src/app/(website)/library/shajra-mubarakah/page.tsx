import { notFound } from "next/navigation";
import { ShajraActions } from "@/components/library/shajra-actions";
import { ShajraDocument } from "@/components/library/shajra-document";
import { SHAJRA_PATH } from "@/config/shajra";
import { pageMetadata } from "@/lib/seo";
import { getShajra } from "@/services/shajra";

export async function generateMetadata() {
  const s = await getShajra();
  return pageMetadata({ title: s.title, description: "Shajra Mubarakah Tareeqat Aaliya Sarwari Qadri: read it online or download the PDF.", path: SHAJRA_PATH });
}

export default async function ShajraPage() {
  const shajra = await getShajra();
  if (!shajra.published) notFound();
  return <ShajraDocument shajra={shajra} toolbar={<ShajraActions pdfUrl={shajra.pdfUrl} />} />;
}
