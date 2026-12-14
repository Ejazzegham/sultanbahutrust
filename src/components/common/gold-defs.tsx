/**
 * Shared SVG gradients for gold line icons. Rendered once in the root layout; globals.css points the stroke of
 * gold icons at them (`stroke: url(#gold-stroke)`). userSpaceOnUse keeps straight, flat icon lines visible.
 */
export function GoldDefs() {
  return (
    <svg aria-hidden focusable="false" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        <linearGradient id="gold-stroke" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0" stopColor="#b8934a" />
          <stop offset="0.5" stopColor="#f8ebbb" />
          <stop offset="1" stopColor="#c9a45c" />
        </linearGradient>
        <linearGradient id="gold-stroke-deep" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
          <stop offset="0" stopColor="#7a5c22" />
          <stop offset="0.5" stopColor="#b08a35" />
          <stop offset="1" stopColor="#8c6a2a" />
        </linearGradient>
      </defs>
    </svg>
  );
}
