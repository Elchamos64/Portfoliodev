'use client';

import { useEffect, useState } from 'react';
import { FiStar, FiGitBranch } from 'react-icons/fi';
import GitHubContributionGraph from '@/components/GitHubContributionGraph';
import PageHeader from '@/components/PageHeader';
import { GITHUB_URL, GITHUB_USER } from '@/lib/site';

interface Repo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

interface CommitResult {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { date: string };
  };
  repository: {
    name: string;
    html_url: string;
  };
}

type Tab = 'repos' | 'commits';

const TABS: { id: Tab; label: string }[] = [
  { id: 'repos', label: 'Repositories' },
  { id: 'commits', label: 'Commits' },
];

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function ActivityPage() {
  const [tab, setTab] = useState<Tab>('repos');
  const [repos, setRepos] = useState<Repo[]>([]);
  const [commits, setCommits] = useState<CommitResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch('/api/github')
      .then((res) => {
        if (!res.ok) throw new Error('fetch failed');
        return res.json();
      })
      .then((data) => {
        setRepos(data.repos);
        setCommits(data.commits);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-6">
      <PageHeader title="Activity">
        Public repositories and commits from the last 60 days on GitHub as{' '}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
        >
          {GITHUB_USER}
        </a>
        .
      </PageHeader>

      <div className="overflow-x-auto rounded-md border border-border p-4 sm:p-5">
        <div className="min-w-[640px] sm:min-w-0">
          <GitHubContributionGraph />
        </div>
      </div>

      <div role="tablist" className="mt-12 flex gap-6 border-b border-border text-sm">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b pb-3 ${
              tab === id
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <p className="py-8 text-sm text-muted">Loading GitHub activity…</p>}

      {error && (
        <p className="py-8 text-sm text-muted">
          Couldn&apos;t load GitHub data right now. Please try again later.
        </p>
      )}

      {!loading && !error && tab === 'repos' && (
        <ul className="divide-y divide-border">
          {repos.length === 0 && (
            <li className="py-8 text-sm text-muted">No recently updated repositories.</li>
          )}
          {repos.map((repo) => (
            <li key={repo.id}>
              <a href={repo.html_url} target="_blank" rel="noopener noreferrer" className="group block py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="break-all font-medium text-foreground underline-offset-4 group-hover:underline">
                    {repo.name}
                  </h2>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(repo.updated_at)}</span>
                </div>
                {repo.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{repo.description}</p>
                )}
                <div className="mt-2 flex items-center gap-4 text-xs text-muted">
                  {repo.language && <span>{repo.language}</span>}
                  <span className="flex items-center gap-1">
                    <FiStar className="h-3 w-3" aria-hidden="true" />
                    {repo.stargazers_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiGitBranch className="h-3 w-3" aria-hidden="true" />
                    {repo.forks_count}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && tab === 'commits' && (
        <ul className="divide-y divide-border">
          {commits.length === 0 && (
            <li className="py-8 text-sm text-muted">No commits found in the last 60 days.</li>
          )}
          {commits.map((c) => (
            <li key={c.sha}>
              <a href={c.html_url} target="_blank" rel="noopener noreferrer" className="group flex items-baseline gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm text-foreground underline-offset-4 group-hover:underline">
                    {c.commit.message.split('\n')[0]}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {c.repository.name} · <span className="font-mono">{c.sha.slice(0, 7)}</span>
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted">{timeAgo(c.commit.author.date)}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
