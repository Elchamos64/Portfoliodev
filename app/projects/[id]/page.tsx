import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import dbConnect from '@/lib/mongodb';
import Project from '@/lib/models/Project';
import Section from '@/components/Section';
import AdminEditLink from '@/components/admin/AdminEditLink';

async function getProject(id: string) {
  try {
    await dbConnect();
    const project = await Project.findById(id).lean();
    if (!project) return null;
    return JSON.parse(JSON.stringify(project));
  } catch (error) {
    console.error('Error fetching project:', error);
    return null;
  }
}

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-5 sm:px-6">
      <header className="pt-16 pb-12 sm:pt-20">
        <div className="flex items-center justify-between gap-4">
          <Link href="/projects" className="text-sm text-muted hover:text-foreground">
            ← Projects
          </Link>
          <AdminEditLink projectId={project._id} />
        </div>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground">
          {project.title}
        </h1>
        <p className="mt-3 max-w-xl leading-relaxed text-muted">{project.description}</p>
        {(project.githubUrl || project.liveUrl) && (
          <div className="mt-6 flex items-center gap-3 text-sm">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-foreground px-4 py-2 font-medium text-background hover:opacity-90"
              >
                Live demo ↗
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-border px-4 py-2 text-foreground hover:border-foreground"
              >
                Source code ↗
              </a>
            )}
          </div>
        )}
      </header>

      {project.imageUrl && (
        <div className="mb-12 overflow-hidden rounded-md border border-border bg-surface-2">
          <Image
            src={project.imageUrl}
            alt={project.title}
            width={1200}
            height={750}
            className="h-auto w-full object-cover"
          />
        </div>
      )}

      <div className="space-y-12">
        {project.longDescription && (
          <Section title="Overview">
            <p className="whitespace-pre-line leading-relaxed text-foreground">
              {project.longDescription}
            </p>
          </Section>
        )}

        {project.technologies.length > 0 && (
          <Section title="Built with">
            <ul className="flex flex-wrap gap-2">
              {project.technologies.map((tech: string) => (
                <li
                  key={tech}
                  className="rounded-full border border-border px-3 py-1 text-sm text-foreground"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </article>
  );
}
