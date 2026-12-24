import { NextResponse } from 'next/server';
import { ApiError, requireAdmin, route } from '@/lib/api';
import { GITHUB_USER } from '@/lib/site';

// GET public repos for the admin's "start from a GitHub repo" panel. The dashboard also calls this
// to check the connection, because a bad token otherwise just makes the home page heatmap vanish.
export const GET = route('load your GitHub repositories', async (request) => {
  await requireAdmin(request);
  if (!process.env.GITHUB_TOKEN) throw new ApiError(503, 'GITHUB_TOKEN is not set.');

  const response = await fetch(
    `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=30`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    },
  ).catch((error) => {
    console.error('Could not reach GitHub:', error);
    throw new ApiError(502, "GitHub can't be reached right now.");
  });

  if (response.status === 401) {
    throw new ApiError(502, 'GitHub rejected GITHUB_TOKEN. It has probably expired, so create a new one.');
  }
  if (!response.ok) throw new ApiError(502, `GitHub returned an error (${response.status}).`);
  return NextResponse.json({ repos: await response.json() });
});
