import type { ContentBlock } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

/** Renders admin-authored blocks as plain React text. No raw HTML is ever injected. */
export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-5 text-base leading-relaxed text-ink/90">
      {blocks.map((b, i) =>
        b.type === "heading" ? (
          <h2 key={i} dir="auto" className="pt-4 text-2xl font-semibold text-ink"><RichText text={b.text} /></h2>
        ) : b.type === "quote" ? (
          <blockquote key={i} dir="auto" className="border-l-4 border-gold-500 bg-brand-50 px-5 py-3 font-serif text-lg italic text-brand-900"><RichText text={b.text} /></blockquote>
        ) : (
          <p key={i} dir="auto"><RichText text={b.text} /></p>
        ),
      )}
    </div>
  );
}
