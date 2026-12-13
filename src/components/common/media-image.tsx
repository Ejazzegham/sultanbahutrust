import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaImageProps {
  src?: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Hide the placeholder glyph (used for large backdrops). */
  quiet?: boolean;
}

/**
 * Single entry point for every content image.
 * Phase 7 swaps the URL builder here to Cloudflare Images/R2 variants.
 * Until an image is uploaded it renders a clearly-neutral placeholder instead of a broken image.
 */
export function MediaImage({ src, alt, sizes, priority, className, quiet }: MediaImageProps) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={`${alt} (image not uploaded yet)`}
        className={cn(
          "absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-gold-100 text-brand-700/50",
          className,
        )}
      >
        {!quiet && <ImageIcon className="size-8" aria-hidden />}
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
}
