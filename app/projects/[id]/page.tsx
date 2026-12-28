import { notFound } from 'next/navigation';
import ProjectImage from '@/components/ProjectImage';
import AdminEditLink from '@/components/admin/AdminEditLink';
import ProjectLink from '@/components/motion/ProjectLink';
import { bentoGrid, tile, tileLabel } from '@/lib/bento';
import { getProject, getProjects } from '@/lib/projects';
import { getTech } from '@/lib/tech';

// Pre-built, and rebuilt right after an admin edit. The hourly refresh is a fallback.
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getProjects()).map((project) => ({ id: project._id }));
}

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  const hasOverview = Boolean(project.longDescription);
  const technologies: string[] = project.technologies ?? [];

  return (
    <article className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <div className={bentoGrid}>
        <header data-project={project._id} data-morph="tile" className={`${tile} sm:col-span-4`}>
          <div className="flex items-center justify-between gap-4">
            <ProjectLink
              projectId={project._id}
              href="/projects"
              className="text-sm text-muted hover:text-foreground"
            >
              ← Projects
            </ProjectLink>
            <AdminEditLink projectId={project._id} />
          </div>
          <h1
            data-morph="title"
            className="mt-6 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            {project.title}
          </h1>
          <p className="mt-2 max-w-xl leading-relaxed text-muted">{project.description}</p>
          {(project.githubUrl || project.liveUrl) && (
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-foreground px-4 py-2 font-medium text-background hover:opacity-90"
                >
                  Live demo ↗
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border bg-background px-4 py-2 text-foreground hover:border-foreground"
                >
                  Source code ↗
                </a>
              )}
            </div>
          )}
        </header>

        {project.imageUrl && (
          <ProjectImage
            src={project.imageUrl}
            alt={project.title}
            width={1200}
            height={750}
            frameClassName="glow overflow-hidden rounded-2xl border border-border bg-surface-2 sm:col-span-4"
            className="h-auto w-full object-cover"
          />
        )}

        {hasOverview && (
          <section className={`${tile} ${technologies.length > 0 ? 'sm:col-span-3' : 'sm:col-span-4'}`}>
            <p className={tileLabel}>Overview</p>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-foreground">
              {project.longDescription}
            </p>
          </section>
        )}

        {technologies.length > 0 && (
          <section className={`${tile} ${hasOverview ? '' : 'sm:col-span-4'}`}>
            <p className={tileLabel}>Built with</p>
            <ul
              className={`mt-4 ${hasOverview ? 'space-y-3' : 'flex flex-wrap gap-x-6 gap-y-3'}`}
            >
              {technologies.map((name) => {
                const tech = getTech(name);
                const Icon = tech?.icon;
                return (
                  <li key={name} className="flex items-center gap-2.5 text-sm text-foreground">
                    {Icon && <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />}
                    {tech?.label ?? name}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
