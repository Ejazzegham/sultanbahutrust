"use client";

import { useEffect, useState, type CSSProperties } from "react";

/** Ten short, powerful lines for the footer donation bar. Each has its own colour and stays on one line. */
type Line = { readonly text: string; readonly color: string };

const HOPE: Line = { text: "Give Hope, Change a Life", color: "#f5d776" };

const lines: readonly Line[] = [
  HOPE,
  { text: "Clean Water Saves Lives", color: "#5eead4" },
  { text: "Feed a Hungry Child Today", color: "#ff9a85" },
  { text: "Educate a Child, Light a Future", color: "#8ecbff" },
  { text: "Your Kindness Heals the Sick", color: "#c4f26b" },
  { text: "Small Gifts Make Big Miracles", color: "#f0abfc" },
  { text: "Be the Reason Someone Smiles", color: "#ffb454" },
  { text: "Every Gift Reaches Those in Need", color: "#c4b5fd" },
  { text: "Give Today, Heal Tomorrow", color: "#fff1d6" },
  { text: "Turn Your Love Into Action", color: "#ff7f9d" },
];

/** ~1.2 s jump-in + 3 s fully visible + 0.3 s exit. Keep in sync with the timings in globals.css (.dbar-*). */
const INTERVAL_MS = 4500;

/**
 * Rotating headline for the footer donation bar. A new sentence jumps in word by word every 4.5 seconds (each one stays fully visible for 3 s).
 * Decorative only (aria-hidden): the bar keeps a real, screen-reader-only heading beside it.
 * Styles live in globals.css under "Footer donation bar".
 */
export function DonationTicker() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % lines.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const { text, color } = lines[index] ?? HOPE;
  const vars = { "--c": color, "--n": text.length } as CSSProperties;

  return (
    <div className="dbar-slot" aria-hidden>
      <div key={index} className="dbar-line" style={vars}>
        {text.split(" ").map((word, k) => (
          <span key={k} className="dbar-w" style={{ "--w": k } as CSSProperties}>{word}</span>
        ))}
      </div>
      <span key={`bar-${index}`} className="dbar-bar" style={vars} />
    </div>
  );
}
