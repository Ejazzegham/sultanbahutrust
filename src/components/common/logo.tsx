import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label={`${siteConfig.name} — home`} className={cn("inline-flex shrink-0", className)}>
      <Image
        src="/logo/logo-horizontal-640w.png"
        alt={siteConfig.name}
        width={640}
        height={296}
        priority={priority}
        sizes="(min-width: 1024px) 120px, 100px"
        className="h-11 w-auto sm:h-12"
      />
    </Link>
  );
}
