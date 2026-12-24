'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { bentoGrid, tile } from '@/lib/bento';

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  /** Rendered on the server, so the icon data never ships to the browser. */
  card: ReactNode;
}

/** The projects grid with search and technology filters. */
export default function ProjectBrowser({ projects }: { projects: ProjectEntry[] }) {
  const [selectedTech, setSelectedTech] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allTechnologies = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.technologies))),
    [projects]
  );

  const query = searchQuery.trim().toLowerCase();
  const filteredProjects = projects.filter(
    (project) =>
      (selectedTech === 'all' || project.technologies.includes(selectedTech)) &&
      (!query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query))
  );

  const chipClass = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      active
        ? 'border-foreground bg-foreground text-background'
        : 'border-border bg-background text-muted hover:border-foreground hover:text-foreground'
    }`;

  return (
    <div className={bentoGrid}>
      <section className={`${tile} sm:col-span-4`}>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Projects
        </h1>
        <p className="mt-2 leading-relaxed text-muted">A selection of things I&apos;ve built.</p>

        <input
          type="search"
          placeholder="Search projects"
          aria-label="Search projects"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="mt-5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
        />

        {allTechnologies.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {['all', ...allTechnologies].map((tech) => (
              <button
                key={tech}
                onClick={() => setSelectedTech(tech)}
                aria-pressed={selectedTech === tech}
                className={chipClass(selectedTech === tech)}
              >
                {tech === 'all' ? 'All' : tech}
              </button>
            ))}
          </div>
        )}
      </section>

      {filteredProjects.map((project, i) => (
        // An odd one out spans the full row, like on the home page.
        <div
          key={project.id}
          className={`grid ${
            filteredProjects.length % 2 === 1 && i === filteredProjects.length - 1
              ? 'sm:col-span-4'
              : 'sm:col-span-2'
          }`}
        >
          {project.card}
        </div>
      ))}

      {filteredProjects.length === 0 && (
        <p className={`${tile} text-sm text-muted sm:col-span-4`}>
          No projects found. Try adjusting your filters.
        </p>
      )}
    </div>
  );
}
