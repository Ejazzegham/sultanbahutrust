import { Fragment } from "react";
import { RichText } from "@/components/common/rich-text";

/** Shows **bold** as bold. Output is plain React text, so no HTML can be injected. */
export function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? <strong key={i} className="font-bold"><RichText text={part} /></strong> : <Fragment key={i}><RichText text={part} /></Fragment>,
      )}
    </>
  );
}
