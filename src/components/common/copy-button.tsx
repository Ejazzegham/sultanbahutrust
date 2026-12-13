"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this", value);
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-white text-brand-800 transition hover:border-brand-600/40 hover:bg-brand-50 [&_svg]:size-3.5", copied && "border-brand-600 bg-brand-700 text-white hover:bg-brand-700", className)}
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span role="status" aria-live="polite" className="sr-only">{copied ? `${label} copied` : ""}</span>
    </button>
  );
}
