import { pageHeroes } from "@/config/page-heroes";
import { HeartHandshake } from "lucide-react";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { FilterForm } from "@/components/common/filter-form";
import { PageHero } from "@/components/common/page-hero";
import { AppealPrograms } from "@/components/causes/appeal-programs";
import { CauseCard } from "@/components/causes/cause-card";
import { CompletedRow, CoreCard, JumpNav, Tier, UrgentBanner } from "@/components/causes/cause-tiers";
import { appealPrograms } from "@/config/appeal-programs";
import { causeCategories } from "@/config/categories";
import { CategoryIcon } from "@/components/causes/category-icon";
import Link from "next/link";
import { cn, firstParam, oneOf } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { listCauses } from "@/services/content";

export const metadata = pageMetadata({
  title: "Causes",
  description: "Browse and support the causes Sultan Bahu Trust works on: education, healthcare, food, clean water, emergency relief and community development.",
  path: "/causes",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function CausesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const category = oneOf(firstParam(sp.category), causeCategories.map((c) => c.key));
  const status = oneOf(firstParam(sp.status), ["active", "completed"] as const);
  const featured = firstParam(sp.featured) === "1";
  const causes = await listCauses({ q, category, status, featured });
  const filtering = Boolean(q || category || status || featured);

  // Priority tiers (used when nothing is being searched or filtered). listCauses already puts featured causes first.
  const urgent = causes.filter((c) => c.status === "active" && c.category === "emergency");
  const core = causes.filter((c) => c.status === "active" && c.category !== "emergency");
  const completed = causes.filter((c) => c.status === "completed");

  const jump = [
    ...(urgent.length ? [{ href: "#act-now", label: "Act now", urgent: true }] : []),
    ...(core.length || causes.length === 0 ? [{ href: "#core", label: "Core programmes" }] : []),
    { href: "#appeals", label: "Ongoing appeals" },
    ...(completed.length ? [{ href: "#completed", label: "Completed" }] : []),
  ];

  return (
    <>
      <PageHero
        art="/images/hero/causes.webp"
        {...pageHeroes.causes}
        crumbs={[{ label: "Causes" }]}
      />
      <Container className="py-10 sm:py-12">
        {!filtering && <div className="mb-6"><JumpNav items={jump} /></div>}
        <FilterForm
          action="/causes"
          q={q}
          placeholder="Search causes…"
          selects={[
            { name: "category", label: "Category", allLabel: "All categories", value: category, options: causeCategories },
            { name: "status", label: "Status", allLabel: "Active & completed", value: status, options: [{ key: "active", label: "Active" }, { key: "completed", label: "Completed" }] },
            { name: "featured", label: "Highlights", allLabel: "All causes", value: featured ? "1" : undefined, options: [{ key: "1", label: "Featured only" }] },
          ]}
        />
        <nav aria-label="Cause categories" className="mt-4 flex flex-wrap gap-2">
          {causeCategories.map((c) => (
            <Link
              key={c.key}
              href={category === c.key ? "/causes" : `/causes?category=${c.key}`}
              aria-current={category === c.key ? "true" : undefined}
              className={cn("inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors", category === c.key ? "border-brand-900 bg-brand-900 text-white" : "border-line bg-white hover:border-gold-500/60 hover:bg-brand-50")}
            >
              <CategoryIcon category={c.key} className="size-4" />
              {c.label}
            </Link>
          ))}
        </nav>

        {filtering ? (
          <>
            <p className="mt-6 text-sm text-muted" role="status" aria-live="polite">
              {causes.length} {causes.length === 1 ? "cause" : "causes"} found
            </p>
            {causes.length === 0 ? (
              <div className="mt-4">
                <EmptyState icon={HeartHandshake} title="No causes match your filters" description="Try a different search term or clear the filters." />
              </div>
            ) : (
              <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {causes.map((c) => (
                  <li key={c.slug}>
                    <CauseCard cause={c} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <div className="mt-6 border-t border-line">
            {urgent.length > 0 && (
              <Tier id="act-now" title="Act now" text="Relief work that cannot wait. Gifts here go to people facing an emergency today." note={count(urgent.length, "active cause", "active causes")}>
                <div className="space-y-6">
                  {urgent.map((c) => <UrgentBanner key={c.slug} cause={c} />)}
                </div>
              </Tier>
            )}
            {core.length > 0 ? (
              <Tier id="core" title="Core programmes" text="The long-term work of the Trust, funded all year. Featured causes come first." note={count(core.length, "active cause", "active causes")}>
                <ul className="grid gap-5 xl:grid-cols-2">
                  {core.map((c) => (
                    <li key={c.slug}>
                      <CoreCard cause={c} />
                    </li>
                  ))}
                </ul>
              </Tier>
            ) : (
              causes.length === 0 && (
                <Tier id="core" title="Core programmes" text="The long-term work of the Trust, funded all year. Featured causes come first.">
                  <EmptyState icon={HeartHandshake} title="No causes yet" description="Published causes will appear here in tiers: Act now, Core programmes and Completed." />
                </Tier>
              )
            )}
            <Tier id="appeals" title="Ongoing appeals" text="Choose how you would like to help. Each gift is a single, clear action." note={count(appealPrograms.length, "appeal", "appeals")} last={completed.length === 0}>
              <AppealPrograms />
            </Tier>
            {completed.length > 0 && (
              <Tier id="completed" title="Completed" text="Work your gifts have already finished." last>
                <ul className="space-y-3">
                  {completed.map((c) => (
                    <li key={c.slug}>
                      <CompletedRow cause={c} />
                    </li>
                  ))}
                </ul>
              </Tier>
            )}
          </div>
        )}
      </Container>
    </>
  );
}
