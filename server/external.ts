import { createTtlCache } from './validators.ts';

const GITHUB_USERNAME = 'rishabh392004';
const LEETCODE_USERNAME = 'rishabhgupta39';

const GITHUB_EVENTS_URL = `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=10`;
const GITHUB_REPOS_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=8`;
const LEETCODE_GRAPHQL_URL = 'https://leetcode.com/graphql';

export interface GitHubActivityItem {
  id: string;
  type: string;
  repo: string;
  repoUrl: string;
  summary: string;
  createdAt: string;
}

export interface GitHubRepoItem {
  name: string;
  url: string;
  language: string | null;
  stars: number;
  pushedAt: string;
  description: string | null;
}

export interface GitHubPayload {
  username: string;
  profileUrl: string;
  cached: boolean;
  fetchedAt: string;
  events: GitHubActivityItem[];
  recentRepos: GitHubRepoItem[];
}

export interface LeetCodePayload {
  username: string;
  profileUrl: string;
  cached: boolean;
  fetchedAt: string;
  ranking: number | null;
  streak: number;
  totalActiveDays: number;
  totalSubmissions: number;
  solved: {
    all: number;
    easy: number;
    medium: number;
    hard: number;
  };
  totals: {
    all: number;
    easy: number;
    medium: number;
    hard: number;
  };
  badges: Array<{
    id: string;
    name: string;
    creationDate: string;
  }>;
  languages: Array<{
    name: string;
    solved: number;
  }>;
  topTopics: Array<{
    name: string;
    solved: number;
  }>;
  submissionCalendar: Record<string, number>;
  activeYears: number[];
}

const githubCache = createTtlCache<Omit<GitHubPayload, 'cached'>>(10 * 60 * 1000);
const leetcodeCache = createTtlCache<Omit<LeetCodePayload, 'cached'>>(15 * 60 * 1000);

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function summarizeGitHubEvent(ev: Record<string, unknown>): string {
  const type = String(ev.type ?? 'Event');
  const payload = (ev.payload as Record<string, unknown>) ?? {};
  switch (type) {
    case 'PushEvent': {
      const ref = typeof payload.ref === 'string' ? payload.ref.replace('refs/heads/', '') : 'main';
      const commits = Array.isArray(payload.commits) ? payload.commits.length : 0;
      if (commits > 0) {
        return `Pushed ${commits} commit${commits === 1 ? '' : 's'} to ${ref}`;
      }
      return `Pushed updates to ${ref}`;
    }
    case 'WatchEvent':
      return 'Starred repository';
    case 'CreateEvent': {
      const refType = typeof payload.ref_type === 'string' ? payload.ref_type : 'branch';
      return `Created ${refType}`;
    }
    case 'PullRequestEvent': {
      const action = typeof payload.action === 'string' ? payload.action : 'updated';
      return `${action.charAt(0).toUpperCase() + action.slice(1)} pull request`;
    }
    case 'IssuesEvent': {
      const action = typeof payload.action === 'string' ? payload.action : 'updated';
      return `${action.charAt(0).toUpperCase() + action.slice(1)} issue`;
    }
    case 'ForkEvent':
      return 'Forked repository';
    default:
      return type.replace(/Event$/, '');
  }
}

export async function getGitHubActivity(): Promise<GitHubPayload> {
  const cached = githubCache.get();
  if (cached?.fresh) {
    return { ...cached.value, cached: true };
  }

  try {
    const headers = {
      'User-Agent': 'rishabh-portfolio-api',
      // Optional token: raises GitHub's 60 requests/hour anonymous limit.
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      Accept: 'application/vnd.github+json',
    };

    const [eventsRes, reposRes] = await Promise.all([
      fetchWithTimeout(GITHUB_EVENTS_URL, { headers }),
      fetchWithTimeout(GITHUB_REPOS_URL, { headers }),
    ]);

    if (!eventsRes.ok && !reposRes.ok) {
      throw new Error(`GitHub API responded with ${eventsRes.status}/${reposRes.status}`);
    }

    const rawEvents: unknown[] = eventsRes.ok ? ((await eventsRes.json()) as unknown[]) : [];
    const rawRepos: unknown[] = reposRes.ok ? ((await reposRes.json()) as unknown[]) : [];

    const events: GitHubActivityItem[] = Array.isArray(rawEvents)
      ? rawEvents.slice(0, 8).map((item) => {
          const ev = item as Record<string, unknown>;
          const repoObj = (ev.repo as Record<string, unknown>) ?? {};
          const repoName = String(repoObj.name ?? `${GITHUB_USERNAME}`);
          return {
            id: String(ev.id ?? `${repoName}-${ev.created_at ?? ''}`),
            type: String(ev.type ?? 'Event'),
            repo: repoName,
            repoUrl: `https://github.com/${repoName}`,
            summary: summarizeGitHubEvent(ev),
            createdAt: String(ev.created_at ?? ''),
          };
        })
      : [];

    const recentRepos: GitHubRepoItem[] = Array.isArray(rawRepos)
      ? rawRepos
          .filter((item) => !(item as Record<string, unknown>).fork)
          .slice(0, 6)
          .map((item) => {
            const r = item as Record<string, unknown>;
            const name = String(r.name ?? '');
            return {
              name,
              url: `https://github.com/${GITHUB_USERNAME}/${name}`,
              language: typeof r.language === 'string' ? r.language : null,
              stars: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
              pushedAt: String(r.pushed_at ?? ''),
              description: typeof r.description === 'string' ? r.description : null,
            };
          })
      : [];

    const freshPayload: Omit<GitHubPayload, 'cached'> = {
      username: GITHUB_USERNAME,
      profileUrl: `https://github.com/${GITHUB_USERNAME}`,
      fetchedAt: new Date().toISOString(),
      events,
      recentRepos,
    };

    githubCache.set(freshPayload);
    return { ...freshPayload, cached: false };
  } catch (err) {
    if (cached) {
      return { ...cached.value, cached: true };
    }
    throw err;
  }
}

const LEETCODE_QUERY = `query getPortfolioLeetCode($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    username
    profile { ranking }
    submitStats {
      acSubmissionNum { difficulty count }
    }
    userCalendar {
      streak
      totalActiveDays
      activeYears
      submissionCalendar
    }
    badges {
      id
      displayName
      creationDate
    }
    languageProblemCount {
      languageName
      problemsSolved
    }
    tagProblemCounts {
      advanced { tagName problemsSolved }
      intermediate { tagName problemsSolved }
      fundamental { tagName problemsSolved }
    }
  }
}`;

export async function getLeetCodeStats(): Promise<LeetCodePayload> {
  const cached = leetcodeCache.get();
  if (cached?.fresh) {
    return { ...cached.value, cached: true };
  }

  try {
    const res = await fetchWithTimeout(LEETCODE_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Referer: `https://leetcode.com/u/${LEETCODE_USERNAME}/`,
        'User-Agent': 'Mozilla/5.0',
      },
      body: JSON.stringify({
        query: LEETCODE_QUERY,
        variables: { username: LEETCODE_USERNAME },
      }),
    });

    if (!res.ok) {
      throw new Error(`LeetCode GraphQL responded with ${res.status}`);
    }

    const body = (await res.json()) as {
      data?: {
        allQuestionsCount?: Array<{ difficulty: string; count: number }>;
        matchedUser?: {
          username: string;
          profile?: { ranking?: number };
          submitStats?: { acSubmissionNum?: Array<{ difficulty: string; count: number }> };
          userCalendar?: {
            streak?: number;
            totalActiveDays?: number;
            activeYears?: number[];
            submissionCalendar?: string;
          };
          badges?: Array<{ id: string; displayName: string; creationDate: string }>;
          languageProblemCount?: Array<{ languageName: string; problemsSolved: number }>;
          tagProblemCounts?: {
            advanced?: Array<{ tagName: string; problemsSolved: number }>;
            intermediate?: Array<{ tagName: string; problemsSolved: number }>;
            fundamental?: Array<{ tagName: string; problemsSolved: number }>;
          };
        };
      };
    };

    const user = body.data?.matchedUser;
    if (!user) {
      throw new Error('LeetCode profile not found');
    }

    const ac = user.submitStats?.acSubmissionNum ?? [];
    const totalsArr = body.data?.allQuestionsCount ?? [];
    const getCount = (arr: Array<{ difficulty: string; count: number }>, diff: string) =>
      arr.find((item) => item.difficulty === diff)?.count ?? 0;

    let submissionCalendar: Record<string, number> = {};
    let totalSubmissions = 0;
    if (user.userCalendar?.submissionCalendar) {
      try {
        const parsed = JSON.parse(user.userCalendar.submissionCalendar) as Record<string, unknown>;
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
            submissionCalendar[k] = v;
            totalSubmissions += v;
          }
        }
      } catch {
        submissionCalendar = {};
        totalSubmissions = 0;
      }
    }

    const allTags = [
      ...(user.tagProblemCounts?.fundamental ?? []),
      ...(user.tagProblemCounts?.intermediate ?? []),
      ...(user.tagProblemCounts?.advanced ?? []),
    ];

    const topTopics = allTags
      .map((t) => ({ name: t.tagName, solved: t.problemsSolved }))
      .sort((a, b) => b.solved - a.solved)
      .slice(0, 10);

    const languages = (user.languageProblemCount ?? [])
      .map((l) => ({ name: l.languageName, solved: l.problemsSolved }))
      .sort((a, b) => b.solved - a.solved);

    const freshPayload: Omit<LeetCodePayload, 'cached'> = {
      username: user.username,
      profileUrl: `https://leetcode.com/u/${user.username}/`,
      fetchedAt: new Date().toISOString(),
      ranking: typeof user.profile?.ranking === 'number' ? user.profile.ranking : null,
      streak: typeof user.userCalendar?.streak === 'number' ? user.userCalendar.streak : 0,
      totalActiveDays:
        typeof user.userCalendar?.totalActiveDays === 'number' ? user.userCalendar.totalActiveDays : 0,
      totalSubmissions,
      solved: {
        all: getCount(ac, 'All'),
        easy: getCount(ac, 'Easy'),
        medium: getCount(ac, 'Medium'),
        hard: getCount(ac, 'Hard'),
      },
      totals: {
        all: getCount(totalsArr, 'All'),
        easy: getCount(totalsArr, 'Easy'),
        medium: getCount(totalsArr, 'Medium'),
        hard: getCount(totalsArr, 'Hard'),
      },
      badges: (user.badges ?? []).map((b) => ({
        id: String(b.id),
        name: String(b.displayName),
        creationDate: String(b.creationDate ?? ''),
      })),
      languages,
      topTopics,
      submissionCalendar,
      activeYears: Array.isArray(user.userCalendar?.activeYears) ? user.userCalendar.activeYears : [],
    };

    leetcodeCache.set(freshPayload);
    return { ...freshPayload, cached: false };
  } catch (err) {
    if (cached) {
      return { ...cached.value, cached: true };
    }
    throw err;
  }
}
