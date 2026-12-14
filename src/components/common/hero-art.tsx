"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Illustration for the right side of an inner-page hero.
 * It glides in when the banner appears, then keeps floating gently with a soft golden glow behind it.
 * Layout: below `lg` it sits faintly behind the text; from `lg` up it is shown in full beside the text.
 */
export function HeroArt({ src, className }: { src: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-y-0 right-0 w-[72%] py-5 opacity-30 sm:w-[60%] sm:opacity-40 lg:w-[54%] lg:py-6 lg:opacity-100", className)}>
      <motion.div
        className="relative size-full"
        initial={reduce ? false : { opacity: 0, x: 90, scale: 0.86 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 1.15, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="animate-glow absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.38),transparent_72%)] blur-2xl" />
        <div className="animate-float relative size-full">
          <Image
            src={src}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 54vw, 72vw"
            className="object-contain object-center drop-shadow-[0_26px_36px_rgb(0_0_0/0.38)]"
          />
        </div>
      </motion.div>
    </div>
  );
}
