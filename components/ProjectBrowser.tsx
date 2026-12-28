'use client';

import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { bentoGrid, tile } from '@/lib/bento';
import { animateChange } from '@/lib/motion';

export interface ProjectEntry {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  /** Rendered on the server, so the icon data never ships to the browser. */
  card: ReactNode;
}

interface Filter {
  tech: string;
  query: string;
}

function applyFilter(projects: ProjectEntry[], { tech, query }: Filter) {
  const q = query.trim().toLowerCase();
  return projects.filter(
    (project) =>
      (tech === 'all' || project.technologies.includes(tech)) &&
      (!q || project.title.toLowerCase().includes(q) || project.description.toLowerCase().includes(q))
  );
}

/** The projects grid with search and technology filters. */
export default function ProjectBrowser({ projects }: { projects: ProjectEntry[] }) {
  // What the controls show (updates instantly) and what the grid shows (may animate into place).
  const [filter, setFilter] = useState<Filter>({ tech: 'all', query: '' });
  const [applied, setApplied] = useState(filter);

  const allTechnologies = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.technologies))),
    [projects]
  );

  const filteredProjects = applyFilter(projects, applied);

  const changeFilter = (change: Partial<Filter>) => {
    const next = { ...filter, ...change };
    setFilter(next);
    const ids = (list: ProjectEntry[]) => list.map((project) => project.id).join();
    if (ids(applyFilter(projects, next)) === ids(applyFilter(projects, filter))) setApplied(next);
    else animateChange('filter', () => flushSync(() => setApplied(next)));
  };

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
          value={filter.query}
          onChange={(e) => changeFilter({ query: e.target.value })}
          className="mt-5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
        />

        {allTechnologies.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {['all', ...allTechnologies].map((tech) => (
              <button
                key={tech}
                onClick={() => changeFilter({ tech })}
                aria-pressed={filter.tech === tech}
                className={chipClass(filter.tech === tech)}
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
          style={{ '--card': `card-${project.id}` } as CSSProperties}
          className={`filter-card grid ${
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
