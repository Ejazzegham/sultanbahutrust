/**
 * Tells Arabic apart from Urdu inside Arabic-script text, so each gets its own font:
 *   Arabic -> PDMS Saleem QuranFont,   Urdu -> Jameel Noori Nastaleeq.
 * Both languages share the same Unicode block, so a font cannot be chosen by character range alone.
 * Instead each word is classified by letters that only one language uses.
 */

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Letters used by Urdu but not by Arabic (ٹ ڈ ڑ ں ے ہ ھ گ چ پ ژ ک ی ۓ ۔ ۂ). */
const URDU_ONLY = /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06C2\u06D2\u06D3\u06D4\u06AF\u0686\u067E\u0698\u06A9\u06CC]/;
/** Letters used by Arabic but not by Urdu (ك ي ى ة ه أ إ), Quranic annotation marks, ﷲ. */
const ARABIC_ONLY = /[\u0643\u064A\u0649\u0629\u0647\u0623\u0625\u06D6-\u06ED\uFDF2]/;
/** Common Urdu words that have no Urdu-only letter, so they are not mistaken for Arabic next to a verse. */
const URDU_WORDS = new Set(["اور", "تو", "پر", "جو", "بن", "من", "لیے"]);
/** Short-vowel marks. Urdu occasionally uses one (اسمِ), so one alone proves nothing; two or more is Arabic. */
const MARKS = /[\u064B-\u0652\u0670]/g;

export type RunLang = "ar" | undefined;
export interface Run { text: string; lang: RunLang }

export const hasArabicScript = (s: string) => ARABIC_SCRIPT.test(s);

type Kind = "ar" | "ur" | "n";
function kindOf(word: string): Kind {
  const bare = word.replace(/[\u060C\u061B\u061F\u06D4.,:;!?"'()\[\]«»]/g, "");
  if (URDU_WORDS.has(bare) || URDU_ONLY.test(word)) return "ur";
  if (ARABIC_ONLY.test(word) || (word.match(MARKS)?.length ?? 0) >= 2) return "ar";
  return "n";
}

/** Gives every undecided word ("n") a language from the words around it. */
function resolve(kinds: Kind[]): void {
  let i = 0;
  while (i < kinds.length) {
    if (kinds[i] !== "n") { i++; continue; }
    let j = i;
    while (j + 1 < kinds.length && kinds[j + 1] === "n") j++;
    const left = i > 0 ? kinds[i - 1] : undefined;
    const right = j + 1 < kinds.length ? kinds[j + 1] : undefined;
    // Same on both sides, or only one side: follow it. Arabic meets Urdu: the undecided words
    // belong to the Arabic phrase (Urdu sentences announce a verse and resume with Urdu-only words).
    const pick: Kind = left && right ? (left === right ? left : "ar") : (left ?? right ?? "ur");
    for (let k = i; k <= j; k++) kinds[k] = pick;
    i = j + 1;
  }
}

/**
 * Splits text into runs. Only Arabic runs carry lang="ar"; Urdu and everything else is left as-is
 * (the page already defaults Arabic-script text to the Urdu font).
 */
export function splitRuns(text: string): Run[] {
  if (!hasArabicScript(text)) return [{ text, lang: undefined }];
  const parts = text.split(/(\s+)/);
  const isWord = (p: string) => p !== "" && !/^\s+$/.test(p) && hasArabicScript(p);
  const lang: RunLang[] = parts.map(() => undefined);

  // A stretch is a series of Arabic-script words joined only by spaces; Latin text or numbers end it.
  let i = 0;
  while (i < parts.length) {
    if (!isWord(parts[i]!)) { i++; continue; }
    const idx: number[] = [i];
    let j = i + 1;
    while (j + 1 < parts.length && /^\s+$/.test(parts[j]!) && isWord(parts[j + 1]!)) { idx.push(j + 1); j += 2; }
    const kinds = idx.map((k) => kindOf(parts[k]!));
    resolve(kinds);
    idx.forEach((k, n) => {
      if (kinds[n] === "ar") {
        lang[k] = "ar";
        // the space between two Arabic words stays inside the Arabic run
        if (n > 0 && kinds[n - 1] === "ar") lang[k - 1] = "ar";
      }
    });
    i = (idx[idx.length - 1] ?? i) + 1;
  }

  const runs: Run[] = [];
  parts.forEach((p, k) => {
    if (p === "") return;
    const last = runs[runs.length - 1];
    if (last && last.lang === lang[k]) last.text += p;
    else runs.push({ text: p, lang: lang[k] });
  });
  return runs;
}

/**
 * Direction and language for a block of admin-written text. Text whose first letter is in the Arabic script
 * is marked as Urdu so the Urdu sizes and line spacing in globals.css apply. (CSS :dir() cannot be relied
 * on for this: the build rewrites it into a :lang() match.)
 */
export function textDirection(text: string): { dir: "rtl"; lang: "ur" } | { dir: "auto" } {
  const first = text.match(/\p{L}/u)?.[0];
  return first && ARABIC_SCRIPT.test(first) ? { dir: "rtl", lang: "ur" } : { dir: "auto" };
}
