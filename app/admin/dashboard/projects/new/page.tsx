'use client';

import { useState } from 'react';
import { FiGithub } from 'react-icons/fi';
import ProjectForm from '@/components/ProjectForm';
import { AdminHeader, LoadError } from '@/components/admin/ui';
import { errorMessage, request } from '@/lib/request';

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
}

function formatRepoName(name: string): string {
  return name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function NewProject() {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [showImport, setShowImport] = useState(false);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [repoError, setRepoError] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);

  const loadRepos = async () => {
    setLoadingRepos(true);
    setRepoError('');
    try {
      setRepos((await request<{ repos: GitHubRepo[] }>('/api/github')).repos);
    } catch (err) {
      setRepoError(errorMessage(err));
    } finally {
      setLoadingRepos(false);
    }
  };

  const toggleImport = () => {
    if (!showImport && repos.length === 0) loadRepos();
    setShowImport(!showImport);
  };

  const prefilledProject = selectedRepo
    ? {
        title: formatRepoName(selectedRepo.name),
        description: selectedRepo.description || '',
        technologies: selectedRepo.language ? [selectedRepo.language] : [],
        githubUrl: selectedRepo.html_url,
        liveUrl: selectedRepo.homepage || '',
        featured: false,
        order: 0,
      }
    : undefined;

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <AdminHeader title="New project" back={{ href: '/admin/dashboard', label: 'Dashboard' }} />

      <div className="glow [--fill:var(--background)] mb-8 rounded-2xl border border-border">
        <button
          type="button"
          onClick={toggleImport}
          aria-expanded={showImport}
          className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
        >
          <span className="flex items-center gap-3">
            <FiGithub className="h-5 w-5 text-muted" aria-hidden="true" />
            <span>
              <span className="block text-sm font-medium text-foreground">Start from a GitHub repo</span>
              <span className="block text-xs text-muted">
                {selectedRepo
                  ? `Filled in from ${formatRepoName(selectedRepo.name)}`
                  : 'Fills in the title, description, links and language.'}
              </span>
            </span>
          </span>
          <span className="text-sm text-muted">{showImport ? 'Close' : 'Choose'}</span>
        </button>

        {showImport && (
          <div className="border-t border-border p-2">
            {loadingRepos ? (
              <p className="p-3 text-sm text-muted">Loading repositories…</p>
            ) : repoError ? (
              <LoadError message={repoError} onRetry={loadRepos} />
            ) : repos.length === 0 ? (
              <p className="p-3 text-sm text-muted">No repositories found.</p>
            ) : (
              <ul className="max-h-72 overflow-y-auto">
                {repos.map((repo) => (
                  <li key={repo.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRepo(repo);
                        setShowImport(false);
                      }}
                      className="w-full rounded-md p-3 text-left hover:bg-surface-2"
                    >
                      <span className="flex items-center justify-between gap-4">
                        <span className="text-sm font-medium text-foreground">{formatRepoName(repo.name)}</span>
                        {repo.language && <span className="shrink-0 text-xs text-muted">{repo.language}</span>}
                      </span>
                      {repo.description && (
                        <span className="mt-0.5 line-clamp-1 block text-xs text-muted">{repo.description}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Re-mounts with a new key when a repo is picked so the form picks up the prefill. */}
      <ProjectForm key={selectedRepo?.id ?? 'empty'} project={prefilledProject} />
    </div>
  );
}
