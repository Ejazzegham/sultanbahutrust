import { Container } from "@/components/common/container";
import { PageHero } from "@/components/common/page-hero";
import { FormBanner } from "@/components/forms/form-banner";
import { legalLastUpdated, type LegalSection } from "@/config/legal";

export function LegalPage({ title, eyebrow, description, sections }: { title: string; eyebrow?: string; description: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} crumbs={[{ label: title }]} />
      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-5xl space-y-8">
          <FormBanner kind="info">
            <p className="font-semibold">Draft — pending legal review</p>
            <p className="mt-1">This text is a starting point and has not been reviewed by a legal professional. It does not claim compliance with any specific law.</p>
          </FormBanner>
          <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
            <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-sm font-semibold">On this page</p>
              <ol className="mt-3 space-y-1 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}><a href={`#${s.id}`} className="block rounded-lg px-3 py-1.5 text-muted hover:bg-brand-50 hover:text-brand-800">{i + 1}. {s.title}</a></li>
                ))}
              </ol>
            </nav>
            <div className="space-y-8">
              <p className="text-sm text-muted">Last updated: {legalLastUpdated}</p>
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28">
                  <h2 id={`${s.id}-h`} className="text-2xl font-semibold">{i + 1}. {s.title}</h2>
                  <div className="mt-3 space-y-3 leading-relaxed text-ink/90">{s.body.map((p, j) => <p key={j}>{p}</p>)}</div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
