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

const CACHE_TTL_MS = 10 * 60 * 1000;
const STORAGE_PREFIX_ACTIVITY = 'niel-gh-activity-v2:';
const STORAGE_PREFIX_PROJECTS = 'niel-gh-projects-v2:';
const MAX_COMMIT_REPOS = 4;
const COMMITS_PER_REPO = 20;
const GITHUB_HEADERS: Record<string, string> = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
};

const activityCache = new Map<string, CacheEntry<GithubPushActivityItem>>();
const projectsCache = new Map<string, CacheEntry<GithubProjectItem>>();
const projectsInFlight = new Map<string, Promise<GithubFetchResult<GithubProjectItem>>>();

interface RawGithubCommitItem {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: { date?: string };
    committer?: { date?: string };
  };
}

function readSessionCache<T>(storageKey: string): GithubFetchResult<T> | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T> | null;
    if (!parsed || typeof parsed.expiresAt !== 'number' || parsed.expiresAt <= Date.now()) {
      window.sessionStorage.removeItem(storageKey);
      return null;
    }
    return parsed.result ?? null;
  } catch {
    return null;
  }
}

function writeSessionCache<T>(storageKey: string, entry: CacheEntry<T>): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(storageKey, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private-browsing restrictions.
  }
}

function toLocalDateKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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
  const storageKey = `${STORAGE_PREFIX_ACTIVITY}${cacheKey}`;

  if (!forceRefresh) {
    const cached = activityCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
    const stored = readSessionCache<GithubPushActivityItem>(storageKey);
    if (stored) {
      activityCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, result: stored });
      return stored;
    }
  }

  try {
    // Reuse the deduplicated public repos list (already sorted by pushed_at and respecting excludedRepos)
    // and fetch /commits per repo, because GitHub's /events/public endpoint frequently omits commit
    // messages/counts and can lag behind recent pushes.
    const reposResult = await fetchGithubProjects(clean, { forceRefresh });
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    if (reposResult.source !== 'live' || reposResult.items.length === 0) {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: reposResult.reason ?? 'empty',
        fetchedAt: new Date().toISOString(),
      };
    }

    const targetRepos = reposResult.items.slice(0, MAX_COMMIT_REPOS);
    const repoCommitResults = await Promise.allSettled(
      targetRepos.map(async (repo) => {
        const endpoint = `https://api.github.com/repos/${encodeURIComponent(clean)}/${encodeURIComponent(repo.name)}/commits?per_page=${COMMITS_PER_REPO}`;
        const response = await fetch(endpoint, { headers: GITHUB_HEADERS, signal });
        if (response.status === 409) {
          // Empty GitHub repository — skip cleanly.
          return { repo, commits: [] as RawGithubCommitItem[], rateLimited: false };
        }
        if (!response.ok) {
          return {
            repo,
            commits: [] as RawGithubCommitItem[],
            rateLimited: mapHttpFailureReason(response) === 'rate-limit',
            failed: true,
          };
        }
        const raw = (await response.json()) as unknown;
        return {
          repo,
          commits: Array.isArray(raw) ? (raw as RawGithubCommitItem[]) : [],
          rateLimited: false,
          failed: false,
        };
      }),
    );

    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    let rateLimitedCount = 0;
    let failedCount = 0;
    const grouped = new Map<
      string,
      {
        repoFullName: string;
        repoUrl: string;
        dateKey: string;
        latestIso: string;
        latestMs: number;
        commits: (GithubPushCommit & { _ms: number })[];
      }
    >();

    for (const outcome of repoCommitResults) {
      if (outcome.status === 'rejected') {
        if (isAbortError(outcome.reason, signal)) throw outcome.reason;
        failedCount += 1;
        continue;
      }
      const { repo, commits, rateLimited, failed } = outcome.value;
      if (rateLimited) rateLimitedCount += 1;
      if (failed) {
        failedCount += 1;
        continue;
      }

      const repoFullName = `${clean}/${repo.name}`;
      const repoUrl = repo.htmlUrl || `https://github.com/${repoFullName}`;

      for (const c of commits) {
        const fullSha = c.sha?.trim() ?? '';
        const iso = c.commit?.author?.date || c.commit?.committer?.date || '';
        const ms = Date.parse(iso);
        if (!fullSha || Number.isNaN(ms)) continue;

        const firstLine = (c.commit?.message ?? '').split('\n')[0].trim();
        const dateKey = toLocalDateKey(iso);
        const groupKey = `${dateKey}::${repoFullName.toLowerCase()}`;
        const commitEntry: GithubPushCommit & { _ms: number } = {
          sha: fullSha.slice(0, 7),
          message: firstLine || `Commit ${fullSha.slice(0, 7)}`,
          url: c.html_url || `${repoUrl}/commit/${fullSha}`,
          committedAt: iso,
          _ms: ms,
        };

        const existing = grouped.get(groupKey);
        if (existing) {
          existing.commits.push(commitEntry);
          if (ms > existing.latestMs) {
            existing.latestMs = ms;
            existing.latestIso = iso;
          }
        } else {
          grouped.set(groupKey, {
            repoFullName,
            repoUrl,
            dateKey,
            latestIso: iso,
            latestMs: ms,
            commits: [commitEntry],
          });
        }
      }
    }

    const pushItems: GithubPushActivityItem[] = Array.from(grouped.values())
      .sort((a, b) => b.latestMs - a.latestMs)
      .map((group) => {
        const sortedCommits = group.commits
          .sort((a, b) => b._ms - a._ms)
          .map((c) => ({
            sha: c.sha,
            message: c.message,
            url: c.url,
            committedAt: c.committedAt,
          }));
        return {
          id: `${group.dateKey}-${group.repoFullName}`,
          repoName: group.repoFullName,
          repoUrl: group.repoUrl,
          branch: '',
          createdAt: group.latestIso,
          commitCount: sortedCommits.length,
          commits: sortedCommits,
        };
      });

    if (pushItems.length === 0) {
      const allFailed = failedCount === targetRepos.length;
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: rateLimitedCount > 0 && allFailed ? 'rate-limit' : allFailed ? 'network-error' : 'empty',
        fetchedAt: new Date().toISOString(),
      };
    }

    const liveResult: GithubFetchResult<GithubPushActivityItem> = {
      items: pushItems,
      source: 'live',
      username: clean,
      fetchedAt: new Date().toISOString(),
    };
    const entry = { expiresAt: Date.now() + CACHE_TTL_MS, result: liveResult };
    activityCache.set(cacheKey, entry);
    writeSessionCache(storageKey, entry);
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
  const forceRefresh = Boolean(options?.forceRefresh);
  const cacheKey = clean.toLowerCase();
  const storageKey = `${STORAGE_PREFIX_PROJECTS}${cacheKey}`;

  if (!forceRefresh) {
    const cached = projectsCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.result;
    }
    const stored = readSessionCache<GithubProjectItem>(storageKey);
    if (stored) {
      projectsCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, result: stored });
      return stored;
    }
    const inflight = projectsInFlight.get(cacheKey);
    if (inflight) {
      return inflight;
    }
  }

  const endpoint = `https://api.github.com/users/${encodeURIComponent(clean)}/repos?sort=pushed&per_page=20`;

  const requestPromise = (async (): Promise<GithubFetchResult<GithubProjectItem>> => {
    try {
      const response = await fetch(endpoint, {
        headers: GITHUB_HEADERS,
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
    const entry = {
      expiresAt: Date.now() + CACHE_TTL_MS,
      result: liveResult,
    };
    projectsCache.set(cacheKey, entry);
    writeSessionCache(storageKey, entry);
    return liveResult;
    } catch {
      return {
        items: [],
        source: 'unavailable',
        username: clean,
        reason: 'network-error',
        fetchedAt: new Date().toISOString(),
      };
    } finally {
      projectsInFlight.delete(cacheKey);
    }
  })();

  projectsInFlight.set(cacheKey, requestPromise);
  return requestPromise;
}
