'use client';

import { useState, useEffect, useMemo } from 'react';
import ProjectCard from '@/components/ProjectCard';
import PageHeader from '@/components/PageHeader';
import { Project } from '@/types';

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedTech, setSelectedTech] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/projects')
      .then((response) => (response.ok ? response.json() : []))
      .then(setProjects)
      .catch((error) => console.error('Error fetching projects:', error))
      .finally(() => setLoading(false));
  }, []);

  const allTechnologies = useMemo(
    () => Array.from(new Set(projects.flatMap((project) => project.technologies))),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter(
      (project) =>
        (selectedTech === 'all' || project.technologies.includes(selectedTech)) &&
        (!query ||
          project.title.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query))
    );
  }, [projects, selectedTech, searchQuery]);

  const chipClass = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${
      active
        ? 'border-foreground bg-foreground text-background'
        : 'border-border text-muted hover:border-foreground hover:text-foreground'
    }`;

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <PageHeader title="Projects">
        A selection of things I&apos;ve built.
      </PageHeader>

      <div className="mb-12 space-y-4">
        <input
          type="search"
          placeholder="Search projects"
          aria-label="Search projects"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
        />

        {allTechnologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTech('all')}
              aria-pressed={selectedTech === 'all'}
              className={chipClass(selectedTech === 'all')}
            >
              All
            </button>
            {allTechnologies.map((tech) => (
              <button
                key={tech}
                onClick={() => setSelectedTech(tech)}
                aria-pressed={selectedTech === tech}
                className={chipClass(selectedTech === tech)}
              >
                {tech}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading projects…</p>
      ) : filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">No projects found. Try adjusting your filters.</p>
      )}
    </div>
  );
}
