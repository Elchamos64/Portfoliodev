import Link from 'next/link';
import Image from 'next/image';
import { Project } from '@/types';
import TechIcons from '@/components/TechIcons';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="group relative flex flex-col">
      {project.imageUrl && (
        <div className="mb-4 aspect-[16/10] overflow-hidden rounded-md border border-border bg-surface-2">
          <Image
            src={project.imageUrl}
            alt=""
            width={640}
            height={400}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <h3 className="font-medium text-foreground">
        {/* Stretched link: makes the whole card clickable without nesting anchors */}
        <Link
          href={`/projects/${project._id}`}
          className="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{project.description}</p>
      {/* z-10 lifts the icons above the stretched link so their tooltips get hover */}
      <TechIcons names={project.technologies} className="relative z-10 mt-4 self-start" />
      {(project.githubUrl || project.liveUrl) && (
        <div className="mt-3 flex items-center gap-4 text-sm">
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
    </article>
  );
}
