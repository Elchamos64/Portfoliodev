import { GITHUB_USER } from '@/lib/site';

export interface ContributionCalendar {
  totalContributions: number;
  weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
}

const QUERY = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              contributionCount
              date
            }
          }
        }
      }
    }
  }
`;

/**
 * The last year of GitHub contributions, cached for an hour.
 * Returns null if GitHub is unavailable or the token is missing/expired, so the page still renders.
 */
export async function getContributionCalendar(): Promise<ContributionCalendar | null> {
  if (!process.env.GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN is not set, so the contribution graph is hidden.');
    return null;
  }

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: QUERY, variables: { login: GITHUB_USER } }),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

    const { data } = await res.json();
    return data?.user?.contributionsCollection?.contributionCalendar ?? null;
  } catch (error) {
    console.error('Error fetching GitHub contributions:', error);
    return null;
  }
}
