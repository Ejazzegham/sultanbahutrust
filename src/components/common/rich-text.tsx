import { Fragment } from "react";
import { hasArabicScript, splitRuns } from "@/lib/script";

/**
 * Renders text so Arabic passages use the Arabic font (PDMS Saleem QuranFont) while Urdu keeps
 * Jameel Noori Nastaleeq and English is untouched. Plain text with no Arabic-script is returned as-is.
 */
export function RichText({ text }: { text: string }) {
  if (!text || !hasArabicScript(text)) return <>{text}</>;
  return (
    <>
      {splitRuns(text).map((r, i) =>
        r.lang ? <span key={i} lang={r.lang}>{r.text}</span> : <Fragment key={i}>{r.text}</Fragment>,
      )}
    </>
  );
}
