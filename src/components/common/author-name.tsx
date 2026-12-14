import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

/**
 * Where an author's name should lead, or undefined when it should stay plain text.
 * 1) a link typed in the admin ("Author website link") wins; it must start with https://
 * 2) otherwise "Bahu Technology" opens the Trust's tech partner site (siteConfig.techPartner.url)
 */
export function authorHref(name: string, url?: string): string | undefined {
  if (url && /^https:\/\/\S+$/.test(url)) return url;
  if (/^\s*bahu\s*technology\s*$/i.test(name)) return siteConfig.techPartner.url;
  return undefined;
}

/** An author's name; a link that opens in a new tab when `authorHref` finds one. */
export function AuthorName({ name, url, className }: { name: string; url?: string; className?: string }) {
  const href = authorHref(name, url);
  if (!href) return <>{name}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title={`Visit ${name}`} className={cn("underline-offset-4 hover:underline focus-visible:underline", className)}>
      {name}
    </a>
  );
}
