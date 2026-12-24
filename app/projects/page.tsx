import ProjectBrowser from '@/components/ProjectBrowser';
import ProjectCard from '@/components/ProjectCard';
import { getProjects } from '@/lib/projects';

// Pre-built, and rebuilt right after an admin edit. The hourly refresh is a fallback.
export const revalidate = 3600;

export default async function Projects() {
  const projects = await getProjects();

  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <ProjectBrowser
        projects={projects.map((project) => ({
          id: project._id,
          title: project.title,
          description: project.description,
          technologies: project.technologies,
          card: <ProjectCard project={project} />,
        }))}
      />
    </div>
  );
}
