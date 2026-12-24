import { NextResponse } from 'next/server';

const USERNAME = 'Elchamos64';

export async function GET() {
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const fetchOpts: RequestInit = {
    headers,
    next: { revalidate: 300 },
  };

  try {
    const reposRes = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=30`,
      fetchOpts
    );

    if (!reposRes.ok) {
      return NextResponse.json(
        { error: 'Failed to fetch GitHub data' },
        { status: 502 }
      );
    }

    return NextResponse.json({ repos: await reposRes.json() });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
