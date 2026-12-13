import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface Args {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
}

/** Per-page metadata: canonical URL, Open Graph and Twitter cards. */
export function pageMetadata({ title, description, path, image, type = "website", publishedTime, noindex }: Args): Metadata {
  const images = image ? [{ url: image }] : undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: { type, url: path, title, description, siteName: siteConfig.name, images, ...(publishedTime ? { publishedTime } : {}) },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}
