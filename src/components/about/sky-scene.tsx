import { cn } from "@/lib/utils";

/** [x, y, radius, delay(s)] in the 400 x 500 scene. */
const stars: [number, number, number, number][] = [
  [34, 58, 1.3, 0], [78, 28, 1, 1.2], [118, 74, 1.6, 2.1], [160, 36, 1, 0.6], [206, 62, 1.2, 1.8], [248, 24, 1.5, 2.6],
  [352, 52, 1, 0.9], [374, 118, 1.4, 1.5], [24, 128, 1, 2.4], [62, 168, 1.5, 0.3], [140, 132, 1, 1.1], [190, 112, 1.3, 2.9],
  [236, 146, 1, 0.5], [330, 170, 1.2, 1.9], [378, 200, 1, 2.2], [98, 214, 1.1, 1.4], [18, 236, 1.3, 2.7], [292, 222, 1, 0.8],
  [214, 196, 1.2, 3.1], [52, 96, 0.9, 2], [320, 22, 1, 3.4], [168, 176, 0.9, 0.2], [262, 98, 1, 1.6], [384, 262, 1, 1],
];

/** [x, y, dx drift, duration(s), delay(s), size] for the lights that rise like lanterns. */
const lanterns: [number, number, number, number, number, number][] = [
  [84, 330, 10, 15, 0, 2.6], [128, 346, -8, 19, 4, 2], [232, 340, 12, 17, 8, 2.8], [292, 352, -10, 21, 2, 2.2],
  [176, 336, 6, 23, 11, 1.8], [330, 340, 9, 18, 6, 2.4], [48, 350, -6, 20, 13, 2],
];

/** Pointed-arch window, bottom centre (cx, yb). */
const win = (cx: number, yb: number, w = 7, h = 15) =>
  `M${cx - w / 2} ${yb}V${yb - h + w * 0.7}Q${cx - w / 2} ${yb - h + w * 0.25} ${cx} ${yb - h}Q${cx + w / 2} ${yb - h + w * 0.25} ${cx + w / 2} ${yb - h + w * 0.7}V${yb}Z`;

function Minaret({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 8} y={104} width={16} height={96} />
      <rect x={x - 14} y={100} width={28} height={5} rx={1} />
      <rect x={x - 5.5} y={64} width={11} height={38} />
      <rect x={x - 9} y={60} width={18} height={4} rx={1} />
      <path d={`M${x - 7.5} 60Q${x} 54 ${x} 33Q${x} 54 ${x + 7.5} 60Z`} />
      <rect x={x - 0.7} y={22} width={1.4} height={12} />
      <circle cx={x} cy={21} r={2.1} />
      <path className="sky-window" fill="#f1dc9c" d={win(x, 150, 5, 11)} />
      <path className="sky-window" fill="#f1dc9c" d={win(x, 186, 5, 11)} style={{ animationDelay: "1.6s" }} />
    </g>
  );
}

/**
 * A calm night scene for the "Rooted in Birmingham" section: a crescent moon with a soft halo, gently twinkling stars,
 * small golden lights drifting upward like lanterns, and the silhouette of a mosque with two minarets.
 * Pure SVG + CSS. Motion is slow and quiet, and switches off for visitors who prefer reduced motion.
 * Fill its parent (the parent decides the shape); the scene is cropped to fit.
 */
export function SkyScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false" className={cn("size-full", className)}>
      <defs>
        <linearGradient id="sky-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#010d08" />
          <stop offset="0.45" stopColor="#03251a" />
          <stop offset="0.78" stopColor="#0a5a37" />
          <stop offset="1" stopColor="#1b8a55" />
        </linearGradient>
        <radialGradient id="sky-moon-glow">
          <stop offset="0" stopColor="#f1dc9c" stopOpacity="0.5" />
          <stop offset="0.45" stopColor="#e0c883" stopOpacity="0.14" />
          <stop offset="1" stopColor="#e0c883" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sky-horizon" cx="0.5" cy="1" r="0.75">
          <stop offset="0" stopColor="#f1dc9c" stopOpacity="0.55" />
          <stop offset="0.4" stopColor="#c8a64b" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c8a64b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sky-lantern">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="1" />
          <stop offset="0.3" stopColor="#f1dc9c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e0c883" stopOpacity="0" />
        </radialGradient>
        <mask id="sky-crescent">
          <rect width="400" height="500" fill="#000" />
          <circle cx="296" cy="112" r="36" fill="#fff" />
          <circle cx="311" cy="102" r="32" fill="#000" />
        </mask>
        <linearGradient id="sky-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#021a10" />
          <stop offset="1" stopColor="#010f09" />
        </linearGradient>
      </defs>

      <rect width="400" height="500" fill="url(#sky-bg)" />

      {/* moon halo + crescent */}
      <circle className="sky-halo" cx="296" cy="112" r="120" fill="url(#sky-moon-glow)" />
      <circle cx="296" cy="112" r="36" fill="#f6e7b0" mask="url(#sky-crescent)" />

      {stars.map(([x, y, r, d], i) => (
        <circle key={i} className="sky-star" cx={x} cy={y} r={r} fill="#fff6d6" style={{ animationDelay: `${d}s` }} />
      ))}

      <ellipse cx="200" cy="500" rx="300" ry="190" fill="url(#sky-horizon)" />

      {lanterns.map(([x, y, dx, dur, delay, size], i) => (
        <g key={i} className="sky-lantern" style={{ ["--dx" as string]: `${dx}px`, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
          <circle cx={x} cy={y} r={size * 4.5} fill="url(#sky-lantern)" />
          <circle cx={x} cy={y} r={size * 0.7} fill="#fff6d6" />
        </g>
      ))}

      {/* skyline: mosque with two minarets */}
      <g transform="translate(0 300)">
        <g fill="url(#sky-ground)">
          <Minaret x={58} />
          <Minaret x={342} />
          <rect x={0} y={178} width={400} height={22} />
          <rect x={92} y={166} width={216} height={34} />
          <path d="M104 166A20 22 0 0 1 144 166Z" />
          <path d="M256 166A20 22 0 0 1 296 166Z" />
          <rect x={123.3} y={132} width={1.4} height={12} />
          <rect x={275.3} y={132} width={1.4} height={12} />
          <rect x={150} y={128} width={100} height={72} />
          <rect x={162} y={102} width={76} height={28} />
          <path d="M162 102A38 36 0 0 1 238 102Z" />
          <rect x={199.3} y={52} width={1.4} height={18} />
          <circle cx={200} cy={50} r={2.6} />
          <path d="M200 40 202.1 47 200 52 197.9 47Z" />
        </g>
        <g fill="#f1dc9c">
          <path className="sky-window" d={win(176, 196, 9, 20)} />
          <path className="sky-window" d={win(200, 196, 11, 26)} style={{ animationDelay: "0.8s" }} />
          <path className="sky-window" d={win(224, 196, 9, 20)} style={{ animationDelay: "2.2s" }} />
          <path className="sky-window" d={win(112, 196, 7, 14)} style={{ animationDelay: "1.4s" }} />
          <path className="sky-window" d={win(132, 196, 7, 14)} style={{ animationDelay: "2.8s" }} />
          <path className="sky-window" d={win(268, 196, 7, 14)} style={{ animationDelay: "0.4s" }} />
          <path className="sky-window" d={win(288, 196, 7, 14)} style={{ animationDelay: "1.9s" }} />
          <path className="sky-window" d={win(200, 128, 6, 12)} style={{ animationDelay: "1s" }} />
        </g>
      </g>
    </svg>
  );
}

/** Soft halo, crescent and a few stars for the right side of a page banner (the "nur" ornament). */
export function HeroNur() {
  return (
    <>
      <div aria-hidden className="absolute -right-6 top-1/2 -z-10 size-[34rem] -translate-y-1/2">
        <div className="animate-glow absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.26),transparent_72%)]" />
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full opacity-[0.22]" fill="none">
          <defs>
            <mask id="nur-crescent">
              <rect width="200" height="200" fill="#000" />
              <circle cx="100" cy="100" r="62" fill="#fff" />
              <circle cx="128" cy="84" r="55" fill="#000" />
            </mask>
          </defs>
          <circle cx="100" cy="100" r="62" fill="#e0c883" mask="url(#nur-crescent)" />
        </svg>
      </div>
      {stars.slice(0, 14).map(([x, y, r, d], i) => (
        <span
          key={i}
          aria-hidden
          className="sky-star-html absolute -z-10 rounded-full bg-gold-400"
          style={{ left: `${44 + (x / 400) * 54}%`, top: `${6 + (y / 500) * 80}%`, width: r * 2.6, height: r * 2.6, animationDelay: `${d}s` }}
        />
      ))}
    </>
  );
}
