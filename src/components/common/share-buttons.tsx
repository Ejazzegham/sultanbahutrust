"use client";

import { useState } from "react";
import { Check, Link2, MessageCircle } from "lucide-react";
import { FacebookIcon, LinkedinIcon, XIcon } from "@/components/common/social-icons";
import { siteConfig } from "@/config/site";

const btn =
  "inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:bg-brand-50 [&_svg]:size-[1.1rem]";

export function ShareButtons({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${siteConfig.url}${path}`;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Share">
      <span className="mr-1 text-sm font-semibold">Share</span>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
        <FacebookIcon />
      </a>
      <a className={btn} href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
        <XIcon />
      </a>
      <a className={btn} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
        <LinkedinIcon />
      </a>
      <a className={btn} href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
        <MessageCircle />
      </a>
      <button type="button" onClick={copy} className={btn} aria-label={copied ? "Link copied" : "Copy link"}>
        {copied ? <Check /> : <Link2 />}
      </button>
      <span role="status" aria-live="polite" className="sr-only">{copied ? "Link copied to clipboard" : ""}</span>
    </div>
  );
}
