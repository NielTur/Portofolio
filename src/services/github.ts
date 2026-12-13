import { portfolioConfig } from '../data/portfolio.config';
import type {
  GithubProjectItem,
  GithubPushActivityItem,
  GithubPushCommit,
} from '../types/portfolio';

export type DataSourceMode = 'live' | 'fallback';

export type GithubFallbackReason =
  | 'placeholder'
  | 'rate-limit'
  | 'not-found'
  | 'network-error'
  | 'empty';

export interface GithubFetchResult<T> {
  items: T[];
  source: DataSourceMode;
  username: string;
  reason?: GithubFallbackReason;
  fetchedAt: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  result: GithubFetchResult<T>;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const activityCache = new Map<string, CacheEntry<GithubPushActivityItem>>();
const projectsCache = new Map<string, CacheEntry<GithubProjectItem>>();

const PLACEHOLDER_USERNAMES = new Set([
  '',
  'your-github-username',
  'your_github_username',
  'your-username',
  'github-username',
  'username',
  'placeholder',
  'demo',
  'example',
  'changeme',
]);

export function isPlaceholderUsername(username: string): boolean {
  const normalized = username.trim().toLowerCase();
  return PLACEHOLDER_USERNAMES.has(normalized);
}

interface RawGithubEvent {
  id?: string | number;
  type?: string;
  created_at?: string;
  repo?: {
    name?: string;
  };
  payload?: {
    ref?: string;
    head?: string;
    size?: number;
    commits?: Array<{
      sha?: string;
      message?: string;
    }>;
  };
}

interface RawGithubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage?: string | null;
  language: string | null;
  stargazers_count?: number;
  forks_count?: number;
  topics?: string[];
  updated_at?: string;
  pushed_at?: string;
  fork?: boolean;
  archived?: boolean;
}

function normalizeHomepageUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function mapHttpFailureReason(status: number): GithubFallbackReason {
  if (status === 404) return 'not-found';
  if (status === 403 || status === 429) return 'rate-limit';
  return 'network-error';
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  if (error instanceof Error && error.name === 'AbortError') return true;
  return false;
}

export async function fetchGithubPushActivity(
  username: string,
  signal?: AbortSignal,
): Promise<GithubFetchResult<GithubPushActivityItem>> {
  const clean = username.trim();
  const nowIso = new Date().toISOString();

  if (isPlaceholderUsername(clean)) {
    return {
      items: portfolioConfig.fallbackGithubActivity,
      source: 'fallback',
      username: clean || portfolioConfig.githubUsername,
      reason: 'placeholder',
      fetchedAt: nowIso,
    };
  }

  const cacheKey = clean.toLowerCase();
  const cached = activityCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const endpoint = `https://api.github.com/users/${encodeURIComponent(clean)}/events/public?per_page=30`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });

    if (!response.ok) {
      const reason = mapHttpFailureReason(response.status);
      const fallbackResult: GithubFetchResult<GithubPushActivityItem> = {
        items: portfolioConfig.fallbackGithubActivity,
        source: 'fallback',
        username: clean,
        reason,
        fetchedAt: new Date().toISOString(),
      };
      if (reason === 'not-found' || reason === 'rate-limit') {
        activityCache.set(cacheKey, {
          expiresAt: Date.now() + 60_000,
          result: fallbackResult,
        });
      }
      return fallbackResult;
    }

    const rawEvents = (await response.json()) as unknown;
    const eventsList = Array.isArray(rawEvents) ? (rawEvents as RawGithubEvent[]) : [];

    const pushItems: GithubPushActivityItem[] = eventsList
      .filter((event) => event.type === 'PushEvent' && event.repo?.name)
      .map((event, index) => {
        const repoName = event.repo?.name ?? `${clean}/repository`;
        const repoUrl = `https://github.com/${repoName}`;
        const rawRef = event.payload?.ref ?? 'refs/heads/main';
        const branch = rawRef.replace(/^refs\/heads\//, '') || 'main';
        const rawCommits = Array.isArray(event.payload?.commits) ? event.payload.commits : [];

        const commits: GithubPushCommit[] = rawCommits
          .filter((c) => Boolean(c.sha))
          .slice(0, 4)
          .map((c) => {
            const fullSha = c.sha ?? '';
            const firstLine = (c.message ?? 'Update repository').split('\n')[0].trim();
            return {
              sha: fullSha.slice(0, 7),
              message: firstLine || 'Update repository',
              url: `${repoUrl}/commit/${fullSha}`,
            };
          });

        if (commits.length === 0 && event.payload?.head) {
          const headSha = event.payload.head;
          commits.push({
            sha: headSha.slice(0, 7),
            message: `Pushed updates to ${branch}`,
            url: `${repoUrl}/commit/${headSha}`,
          });
        }

        const commitCount = Math.max(event.payload?.size ?? 0, commits.length, 1);

        return {
          id: String(event.id ?? `push-${index}-${Date.now()}`),
          repoName,
          repoUrl,
          branch,
          createdAt: event.created_at ?? new Date().toISOString(),
          commitCount,
          commits,
        };
      })
      .slice(0, 12);

    if (pushItems.length === 0) {
      const emptyResult: GithubFetchResult<GithubPushActivityItem> = {
        items: portfolioConfig.fallbackGithubActivity,
        source: 'fallback',
        username: clean,
        reason: 'empty',
        fetchedAt: new Date().toISOString(),
      };
      activityCache.set(cacheKey, {
        expiresAt: Date.now() + 90_000,
        result: emptyResult,
      });
      return emptyResult;
    }

    const liveResult: GithubFetchResult<GithubPushActivityItem> = {
      items: pushItems,
      source: 'live',
      username: clean,
      fetchedAt: new Date().toISOString(),
    };
    activityCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      result: liveResult,
    });
    return liveResult;
  } catch (error) {
    if (isAbortError(error, signal)) {
      throw error;
    }
    return {
      items: portfolioConfig.fallbackGithubActivity,
      source: 'fallback',
      username: clean,
      reason: 'network-error',
      fetchedAt: new Date().toISOString(),
    };
  }
}

export async function fetchGithubProjects(
  username: string,
  signal?: AbortSignal,
): Promise<GithubFetchResult<GithubProjectItem>> {
  const clean = username.trim();
  const nowIso = new Date().toISOString();

  if (isPlaceholderUsername(clean)) {
    return {
      items: portfolioConfig.fallbackGithubProjects,
      source: 'fallback',
      username: clean || portfolioConfig.githubUsername,
      reason: 'placeholder',
      fetchedAt: nowIso,
    };
  }

  const cacheKey = clean.toLowerCase();
  const cached = projectsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const endpoint = `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=12`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });

    if (!response.ok) {
      const reason = mapHttpFailureReason(response.status);
      const fallbackResult: GithubFetchResult<GithubProjectItem> = {
        items: portfolioConfig.fallbackGithubProjects,
        source: 'fallback',
        username: clean,
        reason,
        fetchedAt: new Date().toISOString(),
      };
      if (reason === 'not-found' || reason === 'rate-limit') {
        projectsCache.set(cacheKey, {
          expiresAt: Date.now() + 60_000,
          result: fallbackResult,
        });
      }
      return fallbackResult;
    }

    const rawRepos = (await response.json()) as unknown;
    const reposList = Array.isArray(rawRepos) ? (rawRepos as RawGithubRepo[]) : [];

    const nonForkRepos = reposList.filter((repo) => !repo.fork);
    const chosenRepos = (nonForkRepos.length > 0 ? nonForkRepos : reposList).slice(0, 9);

    if (chosenRepos.length === 0) {
      const emptyResult: GithubFetchResult<GithubProjectItem> = {
        items: portfolioConfig.fallbackGithubProjects,
        source: 'fallback',
        username: clean,
        reason: 'empty',
        fetchedAt: new Date().toISOString(),
      };
      projectsCache.set(cacheKey, {
        expiresAt: Date.now() + 90_000,
        result: emptyResult,
      });
      return emptyResult;
    }

    const topFeaturedIds = new Set(
      [...chosenRepos]
        .sort((a, b) => {
          const starDiff = (b.stargazers_count ?? 0) - (a.stargazers_count ?? 0);
          if (starDiff !== 0) return starDiff;
          return (
            new Date(b.updated_at ?? b.pushed_at ?? 0).getTime() -
            new Date(a.updated_at ?? a.pushed_at ?? 0).getTime()
          );
        })
        .slice(0, 2)
        .map((repo) => repo.id),
    );

    const mappedProjects: GithubProjectItem[] = chosenRepos.map((repo) => ({
      id: repo.id,
      name: repo.name,
      description:
        repo.description?.trim() ||
        {
          en: 'Public GitHub repository with source code and documentation.',
          id: 'Repositori GitHub publik berisi kode sumber dan dokumentasi.',
        },
      htmlUrl: repo.html_url,
      homepage: normalizeHomepageUrl(repo.homepage),
      language: repo.language ?? null,
      stargazersCount: repo.stargazers_count ?? 0,
      forksCount: repo.forks_count ?? 0,
      topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 5) : [],
      updatedAt: repo.updated_at ?? repo.pushed_at ?? new Date().toISOString(),
      featured: topFeaturedIds.has(repo.id),
    }));

    const liveResult: GithubFetchResult<GithubProjectItem> = {
      items: mappedProjects,
      source: 'live',
      username: clean,
      fetchedAt: new Date().toISOString(),
    };
    projectsCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      result: liveResult,
    });
    return liveResult;
  } catch (error) {
    if (isAbortError(error, signal)) {
      throw error;
    }
    return {
      items: portfolioConfig.fallbackGithubProjects,
      source: 'fallback',
      username: clean,
      reason: 'network-error',
      fetchedAt: new Date().toISOString(),
    };
  }
}
