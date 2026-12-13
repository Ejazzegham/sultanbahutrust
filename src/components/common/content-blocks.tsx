import { textDirection } from "@/lib/script";
import type { ContentBlock } from "@/types/content";
import { InlineText } from "@/components/common/inline-text";

const HEADING = /^#{1,6}\s+/;
const BULLET = /^[*•-]\s+/;

type Piece = ContentBlock | { type: "list"; items: string[] };

/** Text pasted from chat apps or documents often carries "### " headings and "* " bullets; show them properly. */
function tidy(blocks: ContentBlock[]): Piece[] {
  const out: Piece[] = [];
  for (const b of blocks) {
    if (b.type === "paragraph" && HEADING.test(b.text)) out.push({ type: "heading", text: b.text.replace(HEADING, "") });
    else if (b.type === "paragraph" && BULLET.test(b.text)) {
      const item = b.text.replace(BULLET, "");
      const last = out.at(-1);
      if (last?.type === "list") last.items.push(item);
      else out.push({ type: "list", items: [item] });
    } else out.push(b);
  }
  return out;
}

/** Renders admin-authored blocks as plain React text. No raw HTML is ever injected. */
export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-5 text-lg leading-8 text-ink/90">
      {tidy(blocks).map((b, i) =>
        b.type === "list" ? (
          <ul key={i} className="space-y-3">
            {b.items.map((item, j) => (
              <li key={j} {...textDirection(item)} className="read-body ms-6 list-disc marker:text-gold-600"><InlineText text={item} /></li>
            ))}
          </ul>
        ) : b.type === "heading" ? (
          <h2 key={i} {...textDirection(b.text)} className="read-heading pt-4 text-2xl font-semibold text-ink"><InlineText text={b.text} /></h2>
        ) : b.type === "quote" ? (
          <blockquote key={i} {...textDirection(b.text)} className="read-body border-s-4 border-gold-500 bg-brand-50 px-5 py-3 font-serif italic text-brand-900"><InlineText text={b.text} /></blockquote>
        ) : (
          <p key={i} {...textDirection(b.text)} className="read-body"><InlineText text={b.text} /></p>
        ),
      )}
    </div>
  );
}
