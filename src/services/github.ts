import { portfolioConfig } from '../data/portfolio.config';
import type {
  GithubProjectItem,
  GithubPushActivityItem,
  GithubPushCommit,
} from '../types/portfolio';

export type DataSourceMode = 'live' | 'unavailable';

export type GithubUnavailableReason =
  | 'rate-limit'
  | 'not-found'
  | 'network-error'
  | 'empty';

export interface GithubFetchResult<T> {
  items: T[];
  source: DataSourceMode;
  username: string;
  reason?: GithubUnavailableReason;
  fetchedAt: string;
}

export interface GithubFetchOptions {
  signal?: AbortSignal;
  forceRefresh?: boolean;
}

interface CacheEntry<T> {
  expiresAt: number;
  result: GithubFetchResult<T>;
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const GITHUB_HEADERS: Record<string, string> = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};
const ZERO_SHA = /^0+$/;

const activityCache = new Map<string, CacheEntry<GithubPushActivityItem>>();
const projectsCache = new Map<string, CacheEntry<GithubProjectItem>>();

interface RawGithubEvent {
  id?: string | number;
  type?: string;
  created_at?: string;
  repo?: {
    name?: string;
  };
  payload?: {
    ref?: string;
    before?: string;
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

function mapHttpFailureReason(response: Response): GithubUnavailableReason {
  if (response.status === 404) return 'not-found';
  if (response.status === 429) return 'rate-limit';
  if (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0') {
    return 'rate-limit';
  }
  return 'network-error';
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  if (error instanceof Error && error.name === 'AbortError') return true;
  return false;
}

function resolveHomepageOverride(repoName: string): string | undefined {
  const overrides = portfolioConfig.repoHomepageOverrides;
  if (Object.prototype.hasOwnProperty.call(overrides, repoName)) {
    return normalizeHomepageUrl(overrides[repoName]);
  }
  const lower = repoName.toLowerCase();
  for (const [key, value] of Object.entries(overrides)) {
    if (key.toLowerCase() === lower) {
      return normalizeHomepageUrl(value);
    }
  }
  return undefined;
}

function buildExcludedRepoSet(): Set<string> {
  return new Set(portfolioConfig.excludedRepos.map((name) => name.trim().toLowerCase()));
}

export async function fetchGithubPushActivity(
  username: string,
  options?: GithubFetchOptions,
): Promise<GithubFetchResult<GithubPushActivityItem>> {
  const clean = username.trim() || portfolioConfig.githubUsername;
  const signal = options?.signal;
  const forceRefresh = Boolean(options?.forceRefresh);
  const cacheKey = clean.toLowerCase();

  if (!forceRefresh) {
    const cached = activityCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
  }

  const endpoint = `https://api.github.com/users/${encodeURIComponent(clean)}/events/public?per_page=30`;

  try {
    const response = await fetch(endpoint, {
      headers: GITHUB_HEADERS,
      signal,
    });

    if (!response.ok) {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: mapHttpFailureReason(response),
        fetchedAt: new Date().toISOString(),
      };
    }

    const rawEvents = (await response.json()) as unknown;
    const eventsList = Array.isArray(rawEvents) ? (rawEvents as RawGithubEvent[]) : [];

    // Sort strictly descending by created_at BEFORE slicing, as GitHub's events
    // feed can occasionally return adjacent events slightly out of order.
    const sortedPushEvents = eventsList
      .filter((event) => event.type === 'PushEvent' && Boolean(event.repo?.name) && Boolean(event.created_at))
      .sort((a, b) => {
        const timeA = Date.parse(a.created_at ?? '') || 0;
        const timeB = Date.parse(b.created_at ?? '') || 0;
        return timeB - timeA;
      });

    const pushItems: GithubPushActivityItem[] = sortedPushEvents.slice(0, 18).map((event, index) => {
      const repoName = event.repo?.name ?? `${clean}/repository`;
      const repoUrl = `https://github.com/${repoName}`;
      const rawRef = event.payload?.ref ?? 'refs/heads/main';
      const branch = rawRef.replace(/^refs\/heads\//, '') || 'main';
      const rawCommits = Array.isArray(event.payload?.commits) ? event.payload.commits : [];

      const commits: GithubPushCommit[] = rawCommits
        .filter((commit) => Boolean(commit.sha))
        .slice(0, 4)
        .map((commit) => {
          const fullSha = commit.sha ?? '';
          const firstLine = (commit.message ?? '').split('\n')[0].trim();
          return {
            sha: fullSha.slice(0, 7),
            message: firstLine || `Commit ${fullSha.slice(0, 7)}`,
            url: `${repoUrl}/commit/${fullSha}`,
          };
        });

      const beforeSha = event.payload?.before?.trim();
      const headSha = event.payload?.head?.trim();
      const compareUrl =
        beforeSha && headSha && !ZERO_SHA.test(beforeSha) && !ZERO_SHA.test(headSha) && beforeSha !== headSha
          ? `${repoUrl}/compare/${beforeSha}...${headSha}`
          : undefined;

      // Never fabricate a commit count when the public GitHub Events payload omits `size` and `commits`.
      const commitCount =
        typeof event.payload?.size === 'number'
          ? event.payload.size
          : rawCommits.length > 0
            ? rawCommits.length
            : null;

      return {
        id: String(event.id ?? `push-${index}-${event.created_at ?? ''}`),
        repoName,
        repoUrl,
        branch,
        createdAt: event.created_at ?? '',
        commitCount,
        compareUrl,
        commits,
      };
    });

    if (pushItems.length === 0) {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: 'empty',
        fetchedAt: new Date().toISOString(),
      };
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
      items: [],
      source: 'unavailable',
      username: clean,
      reason: 'network-error',
      fetchedAt: new Date().toISOString(),
    };
  }
}

export async function fetchGithubProjects(
  username: string,
  options?: GithubFetchOptions,
): Promise<GithubFetchResult<GithubProjectItem>> {
  const clean = username.trim() || portfolioConfig.githubUsername;
  const signal = options?.signal;
  const forceRefresh = Boolean(options?.forceRefresh);
  const cacheKey = clean.toLowerCase();

  if (!forceRefresh) {
    const cached = projectsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
  }

  const endpoint = `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=pushed&per_page=20`;

  try {
    const response = await fetch(endpoint, {
      headers: GITHUB_HEADERS,
      signal,
    });

    if (!response.ok) {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: mapHttpFailureReason(response),
        fetchedAt: new Date().toISOString(),
      };
    }

    const rawRepos = (await response.json()) as unknown;
    const reposList = Array.isArray(rawRepos) ? (rawRepos as RawGithubRepo[]) : [];
    const excluded = buildExcludedRepoSet();

    const filtered = reposList.filter(
      (repo) => !repo.fork && !excluded.has(repo.name.trim().toLowerCase()),
    );
    const chosen = (filtered.length > 0 ? filtered : reposList.filter((r) => !excluded.has(r.name.trim().toLowerCase())))
      .sort((a, b) => {
        const timeA = Date.parse(a.pushed_at ?? a.updated_at ?? '') || 0;
        const timeB = Date.parse(b.pushed_at ?? b.updated_at ?? '') || 0;
        return timeB - timeA;
      })
      .slice(0, 12);

    if (chosen.length === 0) {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: 'empty',
        fetchedAt: new Date().toISOString(),
      };
    }

    const mappedProjects: GithubProjectItem[] = chosen.map((repo) => ({
      id: repo.id,
      name: repo.name,
      description:
        repo.description?.trim() || {
          en: 'Public GitHub repository — inspect source code directly on GitHub.',
          id: 'Repositori GitHub publik — lihat kode sumber langsung di GitHub.',
        },
      htmlUrl: repo.html_url,
      homepage: resolveHomepageOverride(repo.name) ?? normalizeHomepageUrl(repo.homepage),
      language: repo.language ?? null,
      stargazersCount: repo.stargazers_count ?? 0,
      forksCount: repo.forks_count ?? 0,
      topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 6) : [],
      updatedAt: repo.updated_at,
      pushedAt: repo.pushed_at,
      featured: repo.name.trim().toLowerCase() === 'inapin',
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
      items: [],
      source: 'unavailable',
      username: clean,
      reason: 'network-error',
      fetchedAt: new Date().toISOString(),
    };
  }
}
