"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { HOO_H, HOO_W, startHoo } from "./hoo-engine";

/**
 * The emerald "Hoo" scene that fills the mihrab on the About page: pulsing emerald light with
 * 3D gold calligraphy that catches the pointer. Fills its parent (the parent decides the shape).
 */
export function HooCard({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    return startHoo(canvas, "/images/about/hoo-mask.jpg");
  }, []);

  return (
    <canvas
      ref={ref}
      width={HOO_W}
      height={HOO_H}
      role="img"
      aria-label="Gold calligraphy of “Hoo” glowing on an emerald background"
      className={cn("block size-full bg-[radial-gradient(circle_at_50%_55%,#0f7a43,#084827_40%,#02180c)] object-cover", className)}
    />
  );
}
