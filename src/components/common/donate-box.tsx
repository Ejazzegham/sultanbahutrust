import { cn } from "@/lib/utils";

/**
 * Animated donation box drawn for Donate buttons (pure SVG + CSS, no image file).
 *
 * A gold coin drops into the slot; when it lands the box gives a small bounce, the heart glows and a sparkle
 * flashes. Colours are emerald box + gold trim, which read on green, white and cream buttons. On gold buttons
 * (`.gold-foil`, `.bg-gold-*`) globals.css switches the coin, rim, lid and sparkle to dark bronze/green so they stay visible.
 *
 * The viewBox is cropped tight around the resting box on purpose: the coin and sparkle sit outside it
 * (the svg overflows visibly), so the box itself is what the browser centres next to the label. That keeps
 * the box and the "Donate" text on the same centre line in every button.
 *
 * Its height is 42% of the button it sits in, so it fits every button size (sm, md, lg, the header tab and the
 * full-width links) without per-button settings. The inline style is deliberate: it beats the `[&_svg]:size-4`
 * rule in the Button component. Needs a button with a fixed height, which all Donate buttons have.
 * Styles for the motion are in globals.css under "Donate button"; reduced-motion visitors get a still box.
 */
export function DonateBox({ className }: { className?: string }) {
  return (
    <svg
      viewBox="2 13.2 28 20.6"
      aria-hidden
      focusable="false"
      className={cn("donate-box block shrink-0 self-center overflow-visible drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.22)]", className)}
      style={{ height: "42%", width: "auto", aspectRatio: "28 / 20.6" }}
    >
      {/* coin: starts above the box and sinks behind the lid */}
      <g className="donate-coin">
        <circle className="donate-coin-face" cx="16" cy="8" r="3.7" fill="#f1dc9c" stroke="#a8872f" strokeWidth="1.1" />
        <circle className="donate-coin-ring" cx="16" cy="8" r="1.9" fill="none" stroke="#c8a64b" strokeWidth="0.8" />
      </g>

      {/* box */}
      <g className="donate-body">
        <rect className="donate-rim" x="3" y="14" width="26" height="18.5" rx="4" fill="#0a6b3d" stroke="#e0c883" strokeWidth="1.8" />
        <path d="M6.5 20.5h5.2L8.6 30.4H6.5z" fill="#fff" opacity="0.16" />
        <rect className="donate-lid" x="3" y="14" width="26" height="5.6" rx="2.8" fill="#e0c883" />
        <rect x="10.2" y="15.8" width="11.6" height="2" rx="1" fill="#03281a" />
        <g className="donate-heart">
          <path d="M16 29.6 C9.6 25 9.6 19.8 12.8 19.8 C14.6 19.8 15.6 20.9 16 21.8 C16.4 20.9 17.4 19.8 19.2 19.8 C22.4 19.8 22.4 25 16 29.6Z" fill="#e0c883" transform="translate(0 1.6)" />
        </g>
      </g>

      {/* sparkle */}
      <path className="donate-spark" d="M28.6 6.2 29.4 8.6 31.8 9.4 29.4 10.2 28.6 12.6 27.8 10.2 25.4 9.4 27.8 8.6Z" fill="#f1dc9c" />
    </svg>
  );
}
