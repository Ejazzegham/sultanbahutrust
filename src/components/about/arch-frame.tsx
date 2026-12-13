import { cn } from "@/lib/utils";

/**
 * Pointed mihrab arch used to frame the founder portrait and the night-sky scene.
 * The same outline is used for the clip (normalised 0-1) and for the gold border (100 x 125 box).
 */
const ARCH = "M0 125 V54 C0 28 28 18 50 0 C72 18 100 28 100 54 V125 Z";
const ARCH_OUTER = "M-5 125 V53 C-5 25 24 14 50 -9 C76 14 105 25 105 53 V125";

/** Render once per page that uses ArchFrame. Holds the clip shape the frames refer to. */
export function ArchDefs() {
  return (
    <svg width="0" height="0" aria-hidden focusable="false" className="pointer-events-none absolute">
      <defs>
        <clipPath id="mihrab-clip" clipPathUnits="objectBoundingBox">
          <path d="M0 1 V0.432 C0 0.224 0.28 0.144 0.5 0 C0.72 0.144 1 0.224 1 0.432 V1 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

/** A 4:5 arch-shaped window with a double gold border. Children fill the arch. */
export function ArchFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative aspect-[4/5] w-full", className)}>
      <div className="absolute inset-0" style={{ clipPath: "url(#mihrab-clip)" }}>
        {children}
      </div>
      <svg viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <path d={ARCH_OUTER} fill="none" stroke="#c8a64b" strokeOpacity="0.5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <path d={ARCH} fill="none" stroke="#c8a64b" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
