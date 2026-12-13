import { ProjectCard } from "@/components/home/project-card";
import { SectionHeading } from "@/components/home/section-heading";
import type { ProjectCard as Project } from "@/types/content";

export function OngoingProjects({ projects }: { projects: Project[] }) {
  return (
    <section aria-labelledby="projects-title">
      <SectionHeading
        id="projects-title"
        eyebrow="Projects" title="Our Ongoing Projects"
        subtitle="Be a part of these life-changing projects."
        action={{ label: "View All Projects", href: "/projects" }}
      />
      {projects.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
          No ongoing projects at the moment. Please check back soon.
        </p>
      ) : (
        <ul className={projects.length === 1 ? "grid" : projects.length === 2 ? "grid gap-5 sm:grid-cols-2" : "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"}>
          {projects.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} featured={projects.length === 1} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
