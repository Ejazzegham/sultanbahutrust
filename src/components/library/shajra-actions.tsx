"use client";

import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";

/** Toolbar above the Shajra: back to the Library, and the PDF. With no ready-made PDF it opens the print dialog (choose "Save as PDF"). */
export function ShajraActions({ pdfUrl }: { pdfUrl?: string }) {
  return (
    <div className="bar">
      <Link href="/library?section=books" className="back"><ArrowLeft aria-hidden /> Back to Library</Link>
      {pdfUrl ? (
        <a href={pdfUrl} className="get" download="Shajra-Mubarakah.pdf" target="_blank" rel="noopener noreferrer"><Download aria-hidden /> Download PDF</a>
      ) : (
        <button type="button" className="get" onClick={() => window.print()}><Printer aria-hidden /> Save as PDF</button>
      )}
    </div>
  );
}
