"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/** Thin gold bar at the top of the window that fills as the article is read. */
export function ReadingProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.2 });
  if (reduce) return null;
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500" />;
}
