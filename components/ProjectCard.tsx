import { Project } from '@/types';
import ProjectImage from '@/components/ProjectImage';
import TechIcons from '@/components/TechIcons';
import ProjectLink from '@/components/motion/ProjectLink';
import { tile } from '@/lib/bento';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article
      data-project={project._id}
      data-morph="tile"
      className={`${tile} group relative flex flex-col hover:border-foreground`}
    >
      {project.imageUrl && (
        <ProjectImage
          src={project.imageUrl}
          alt=""
          width={640}
          height={400}
          frameClassName="mb-5 aspect-[16/10] overflow-hidden rounded-xl bg-surface-2"
          className="h-full w-full object-cover"
        />
      )}
      <div className="flex items-start justify-between gap-4">
        <h2 data-morph="title" className="text-lg font-medium text-foreground">
          {/* Stretched link: makes the whole card clickable without nesting anchors */}
          <ProjectLink
            projectId={project._id}
            href={`/projects/${project._id}`}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-['']"
          >
            {project.title}
          </ProjectLink>
        </h2>
        <span
          className="nudge-up-right text-muted group-hover:text-foreground"
          aria-hidden="true"
        >
          ↗
        </span>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-muted">{project.description}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-6">
        {/* z-10 lifts the icons above the stretched link so their tooltips get hover */}
        <TechIcons names={project.technologies} className="relative z-10" />
        {(project.githubUrl || project.liveUrl) && (
          <div className="flex items-center gap-4 text-sm">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 text-muted hover:text-foreground"
              >
                Code ↗
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 text-muted hover:text-foreground"
              >
                Live ↗
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
