import { Download, Eye } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { Button } from "@/components/ui/button";
import { reportCategories, labelFor } from "@/config/categories";
import { reportStyle } from "@/config/report-style";
import { cn } from "@/lib/utils";
import type { AnnualReport } from "@/types/content";

export function ReportCard({ report }: { report: AnnualReport }) {
  const st = reportStyle[report.category];
  const { Icon } = st;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className={cn("relative isolate aspect-[16/10] overflow-hidden bg-gradient-to-br", st.grad)}>
        {report.coverUrl ? (
          <MediaImage src={report.coverUrl} alt={`Cover of ${report.title}`} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" className="transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <>
            <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-80 [filter:brightness(2)]" />
            <Icon aria-hidden className="absolute -bottom-6 -right-4 size-40 text-white/15" />
            <span aria-hidden className="absolute bottom-3 left-5 font-serif text-6xl font-semibold leading-none text-white/90">{report.year}</span>
          </>
        )}
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow">
          <Icon className={cn("size-3.5", st.text)} aria-hidden /> {labelFor(reportCategories, report.category)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className={cn("text-sm font-semibold", st.text)}>{report.year}</p>
        <h3 className="text-xl font-semibold leading-snug">{report.title}</h3>
        <p className="text-sm text-muted">{report.description}</p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <Button asChild variant="outline" size="sm"><a href={report.pdfUrl} target="_blank" rel="noopener noreferrer"><Eye /> Preview</a></Button>
          <Button asChild size="sm"><a href={report.pdfUrl} download><Download /> Download</a></Button>
        </div>
      </div>
    </article>
  );
}
