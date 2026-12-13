import { cn } from "@/lib/utils";

/** Eight-point-star rosette that draws itself on load. Pure SVG + CSS, no JavaScript. */
export function Rosette({ className, spin = true }: { className?: string; spin?: boolean }) {
  const delay = (i: number) => ({ animationDelay: `${0.2 + i * 0.22}s` });
  return (
    <svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" strokeWidth={0.55} aria-hidden className={cn("rosette", spin && "animate-spin-slow", className)}>
      <circle r="97" pathLength={1} className="draw" style={delay(0)} />
      <circle r="90" pathLength={1} className="draw" style={delay(1)} />
      <polygon points="-64,-64 64,-64 64,64 -64,64" pathLength={1} className="draw" style={delay(2)} />
      <polygon points="-64,-64 64,-64 64,64 -64,64" transform="rotate(45)" pathLength={1} className="draw" style={delay(3)} />
      {Array.from({ length: 8 }, (_, k) => (
        <circle key={k} r="23" transform={`rotate(${k * 45}) translate(0 -46)`} pathLength={1} className="draw" style={delay(4 + k * 0.3)} />
      ))}
      <circle r="46" pathLength={1} className="draw" style={delay(7)} />
      <circle r="14" pathLength={1} className="draw" style={delay(8)} />
    </svg>
  );
}
