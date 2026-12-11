import { ProjectShowcase } from "@/components/home/ProjectShowcase";
import { getAllProjects } from "@/lib/projects";

export function ProjectGrid() {
  const projects = getAllProjects();

  return (
    <section id="projects" className="band-to-canvas scroll-mt-20 pt-10 pb-16 md:pt-12 md:pb-20">
      <ProjectShowcase projects={projects} />
    </section>
  );
}
