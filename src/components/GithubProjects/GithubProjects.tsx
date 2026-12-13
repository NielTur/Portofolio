import { useEffect, useMemo, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import {
  fetchGithubProjects,
  isPlaceholderUsername,
  type GithubFetchResult,
} from '../../services/github';
import type { GithubProjectItem, Locale } from '../../types/portfolio';
import './GithubProjects.css';

export interface GithubProjectsProps {
  username: string;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Blade: '#f7523f',
  PHP: '#4f5d95',
  Dart: '#00b4ab',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#6e7681',
  'C#': '#178600',
  CSS: '#563d7c',
  HTML: '#e34c26',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  Ruby: '#701516',
  Shell: '#89e051',
  SCSS: '#c6538c',
  SQL: '#e38c00',
  Dockerfile: '#384d54',
};

function getLanguageColor(language: string | null): string {
  if (!language) return '#24e5ff';
  return LANGUAGE_COLORS[language] ?? '#24e5ff';
}

function getSafeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatCompactCount(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    return `${k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return String(count);
}

function formatUpdatedDate(iso: string, locale: Locale): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return parsed.toLocaleDateString();
  }
}

function getProjectsFallbackReason(
  reason: GithubFetchResult<GithubProjectItem>['reason'],
  username: string,
  locale: Locale,
): string {
  const displayUser = username.trim() || portfolioConfig.githubUsername;
  switch (reason) {
    case 'placeholder':
      return locale === 'id'
        ? 'Menampilkan repositori contoh. Masukkan username GitHub publik di bagian atas untuk memuat repo secara langsung.'
        : 'Showing sample repositories. Enter any public GitHub username above to load live repositories.';
    case 'rate-limit':
      return locale === 'id'
        ? `Batas permintaan GitHub API tercapai — menampilkan snapshot repositori lokal @${displayUser}.`
        : `GitHub API rate limit reached — showing local repository snapshot for @${displayUser}.`;
    case 'not-found':
      return locale === 'id'
        ? `Akun GitHub @${displayUser} tidak ditemukan — menampilkan snapshot repositori lokal.`
        : `GitHub user @${displayUser} was not found — showing local repository snapshot.`;
    case 'empty':
      return locale === 'id'
        ? `Belum ada repositori publik untuk @${displayUser} — menampilkan snapshot repositori lokal.`
        : `No public repositories found for @${displayUser} — showing local repository snapshot.`;
    case 'network-error':
    default:
      return locale === 'id'
        ? `Tidak dapat terhubung ke GitHub API untuk @${displayUser} — menampilkan snapshot repositori lokal.`
        : `Unable to reach GitHub API for @${displayUser} — showing local repository snapshot.`;
  }
}

export function GithubProjects({ username }: GithubProjectsProps) {
  const { locale, pick } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [result, setResult] =
    useState<GithubFetchResult<GithubProjectItem> | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<string>('ALL');

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setActiveLanguage('ALL');

    fetchGithubProjects(username, controller.signal)
      .then((data) => {
        if (cancelled || controller.signal.aborted) return;
        setResult(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setResult({
          items: portfolioConfig.fallbackGithubProjects,
          source: 'fallback',
          username,
          reason: 'network-error',
          fetchedAt: new Date().toISOString(),
        });
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username]);

  const projects = useMemo(() => result?.items ?? [], [result]);

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const project of projects) {
      if (project.language) {
        counts.set(project.language, (counts.get(project.language) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    );
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeLanguage === 'ALL') return projects;
    return projects.filter((p) => p.language === activeLanguage);
  }, [projects, activeLanguage]);

  const { featuredProjects, regularProjects } = useMemo(() => {
    const featured: GithubProjectItem[] = [];
    const regular: GithubProjectItem[] = [];
    for (const item of filteredProjects) {
      if (item.featured) {
        featured.push(item);
      } else {
        regular.push(item);
      }
    }
    return { featuredProjects: featured, regularProjects: regular };
  }, [filteredProjects]);

  const repoStats = useMemo(() => {
    let totalStars = 0;
    let totalForks = 0;
    for (const project of projects) {
      totalStars += project.stargazersCount;
      totalForks += project.forksCount;
    }
    return {
      totalRepos: projects.length,
      totalStars,
      totalForks,
      totalLanguages: languageCounts.length,
    };
  }, [projects, languageCounts]);

  const activeSource = result?.source ?? 'fallback';
  const activeDisplayUsername = result?.username || username;
  const trimmedUsername = activeDisplayUsername.trim();
  const safeProfileUrl =
    trimmedUsername && !isPlaceholderUsername(trimmedUsername)
      ? `https://github.com/${encodeURIComponent(trimmedUsername)}?tab=repositories`
      : null;

  const renderCard = (
    project: GithubProjectItem,
    index: number,
    isFeatured: boolean,
  ) => {
    const descriptionText = project.description
      ? pick(project.description).trim()
      : '';
    const repoHref = getSafeHttpUrl(project.htmlUrl);
    const demoHref = getSafeHttpUrl(project.homepage);
    const topics = Array.isArray(project.topics)
      ? project.topics.slice(0, 5)
      : [];
    const langColor = getLanguageColor(project.language);
    const missionCode = `MSN-${String(index + 1).padStart(2, '0')}`;

    return (
      <article
        key={String(project.id)}
        className={`gh-mission-card${
          isFeatured ? ' gh-mission-card--featured' : ''
        }`}
      >
        {isFeatured && (
          <>
            <div className="gh-mission-card__halftone" aria-hidden="true" />
            <div className="gh-mission-card__corner-slash" aria-hidden="true" />
          </>
        )}

        <div className="gh-mission-card__top">
          {isFeatured ? (
            <span className="gh-mission-rank gh-mission-rank--s">
              <span>
                ★{' '}
                {pick({
                  en: 'FEATURED // S-RANK',
                  id: 'UNGGULAN // S-RANK',
                })}
              </span>
            </span>
          ) : (
            <span className="gh-mission-rank gh-mission-rank--a">
              <span>{missionCode} // A-RANK</span>
            </span>
          )}

          {project.language && (
            <span className="gh-mission-lang">
              <span
                className="gh-mission-lang__dot"
                style={{ backgroundColor: langColor }}
                aria-hidden="true"
              />
              {project.language}
            </span>
          )}
        </div>

        <h3 className="gh-mission-card__name">
          {repoHref ? (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-mission-card__title-link"
            >
              {project.name}
            </a>
          ) : (
            project.name
          )}
        </h3>

        <p className="gh-mission-card__desc">
          {descriptionText ||
            pick({
              en: 'Open-source repository engineered for clean architecture and performance.',
              id: 'Repositori open-source yang dirancang untuk arsitektur bersih dan performa tinggi.',
            })}
        </p>

        {topics.length > 0 && (
          <ul
            className="gh-mission-topics"
            aria-label={pick({ en: 'Topics', id: 'Topik' })}
          >
            {topics.map((topic) => (
              <li key={topic} className="gh-mission-topic">
                #{topic}
              </li>
            ))}
          </ul>
        )}

        <div className="gh-mission-meta">
          <div className="gh-mission-counters">
            <span
              className="gh-mission-counter"
              title={pick({ en: 'Stars', id: 'Bintang' })}
            >
              <svg
                className="gh-mission-counter__icon"
                viewBox="0 0 16 16"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 1.4l1.95 4.02 4.44.62-3.22 3.1.78 4.42L8 11.44l-3.95 2.12.78-4.42-3.22-3.1 4.44-.62L8 1.4z" />
              </svg>
              {formatCompactCount(project.stargazersCount)}
            </span>

            <span
              className="gh-mission-counter"
              title={pick({ en: 'Forks', id: 'Fork' })}
            >
              <svg
                className="gh-mission-counter__icon"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="4.5"
                  cy="3.5"
                  r="1.65"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle
                  cx="11.5"
                  cy="3.5"
                  r="1.65"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle
                  cx="8"
                  cy="12.5"
                  r="1.65"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="M4.5 5.2v1.3c0 1.4 1.2 2.2 3.5 2.2s3.5-.8 3.5-2.2V5.2M8 8.7v2.1"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              {formatCompactCount(project.forksCount)}
            </span>
          </div>

          <time className="gh-mission-updated" dateTime={project.updatedAt}>
            {pick({ en: 'Updated', id: 'Diperbarui' })}{' '}
            {formatUpdatedDate(project.updatedAt, locale)}
          </time>
        </div>

        <div className="gh-mission-actions">
          {repoHref && (
            <a
              href={repoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-mission-btn gh-mission-btn--repo"
            >
              <span>
                <svg
                  className="gh-mission-btn__icon"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M8 1.3a6.7 6.7 0 00-2.12 13.06c.34.06.46-.14.46-.32v-1.15c-1.86.4-2.25-.9-2.25-.9-.3-.78-.75-.98-.75-.98-.6-.42.05-.41.05-.41.67.05 1.02.7 1.02.7.6 1.02 1.56.72 1.94.55.06-.43.24-.72.43-.89-1.49-.17-3.05-.75-3.05-3.32 0-.73.26-1.33.7-1.8-.07-.17-.3-.86.06-1.78 0 0 .56-.18 1.84.68a6.42 6.42 0 013.36 0c1.28-.86 1.84-.68 1.84-.68.36.92.13 1.61.06 1.78.44.47.7 1.07.7 1.8 0 2.58-1.56 3.15-3.06 3.31.24.21.46.62.46 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 008 1.3z"
                  />
                </svg>
                {pick({ en: 'View Repo', id: 'Lihat Repo' })}
              </span>
            </a>
          )}

          {demoHref && (
            <a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-mission-btn gh-mission-btn--demo"
            >
              <span>
                {pick({ en: 'Live Demo', id: 'Demo Langsung' })}
                <svg
                  className="gh-mission-btn__icon"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 11L11.5 4.5M11.5 4.5H6.5M11.5 4.5V9.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>
          )}
        </div>
      </article>
    );
  };

  return (
    <section
      id="projects"
      className="gh-projects"
      aria-labelledby="gh-projects-heading"
    >
      {/* Diagonal Persona Header Slash & Halftone Accents */}
      <div className="gh-projects__top-slash" aria-hidden="true" />
      <div className="gh-projects__halftone-corner" aria-hidden="true" />

      <div className="gh-projects__inner">
        <header className="gh-projects__header">
          <div className="gh-projects__title-wrap">
            <div className="gh-projects__kicker-row">
              <span className="gh-projects__index-tag">
                <span>04 // MISSIONS &amp; REPOSITORIES</span>
              </span>
              <span className="gh-projects__jp" lang="ja">
                プロジェクト・ミッション
              </span>
            </div>

            <h2 id="gh-projects-heading" className="gh-projects__title">
              {pick({
                en: 'GITHUB MISSIONS & REPOS',
                id: 'MISI & REPOSITORI GITHUB',
              })}
            </h2>

            <p className="gh-projects__subtitle">
              {pick({
                en: 'Selected engineering builds, open-source tooling, and interactive web applications synced directly from GitHub.',
                id: 'Karya rekayasa pilihan, perkakas open-source, dan aplikasi web interaktif yang tersinkronisasi langsung dari GitHub.',
              })}
            </p>
          </div>

          <div className="gh-projects__status-col">
            <div role="status" aria-live="polite">
              {loading ? (
                <span className="gh-proj-pill gh-proj-pill--loading">
                  <span className="gh-proj-pill__dot" aria-hidden="true" />
                  {pick({
                    en: 'LOADING REPOSITORIES...',
                    id: 'MEMUAT REPOSITORI...',
                  })}
                </span>
              ) : activeSource === 'live' ? (
                <span className="gh-proj-pill gh-proj-pill--live">
                  <span className="gh-proj-pill__dot" aria-hidden="true" />
                  {`LIVE GITHUB API · @${activeDisplayUsername}`}
                </span>
              ) : (
                <span className="gh-proj-pill gh-proj-pill--fallback">
                  <span className="gh-proj-pill__diamond" aria-hidden="true" />
                  {result?.reason === 'placeholder'
                    ? pick({
                        en: 'DEMO / FALLBACK REPOS',
                        id: 'REPO DEMO / FALLBACK',
                      })
                    : pick({
                        en: `FALLBACK SNAPSHOT · @${activeDisplayUsername}`,
                        id: `SNAPSHOT FALLBACK · @${activeDisplayUsername}`,
                      })}
                </span>
              )}
            </div>

            {safeProfileUrl && !loading && (
              <a
                href={safeProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gh-projects__profile-link"
              >
                {pick({
                  en: `Explore all @${activeDisplayUsername} repos ↗`,
                  id: `Jelajahi semua repo @${activeDisplayUsername} ↗`,
                })}
              </a>
            )}
          </div>
        </header>

        {/* Fallback Info Strip */}
        {!loading && activeSource === 'fallback' && (
          <div className="gh-projects__notice" role="note">
            <span className="gh-projects__notice-badge">INFO</span>
            <p className="gh-projects__notice-text">
              {getProjectsFallbackReason(result?.reason, username, locale)}
            </p>
          </div>
        )}

        {/* Skewed Persona Language Filter Bar */}
        {!loading && projects.length > 0 && (
          <div
            className="gh-lang-bar"
            role="tablist"
            aria-label={pick({
              en: 'Filter repositories by programming language',
              id: 'Filter repositori berdasarkan bahasa pemrograman',
            })}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeLanguage === 'ALL'}
              className={`gh-lang-tab${
                activeLanguage === 'ALL' ? ' gh-lang-tab--active' : ''
              }`}
              onClick={() => setActiveLanguage('ALL')}
            >
              <span className="gh-lang-tab__inner">
                {pick({ en: 'ALL', id: 'SEMUA' })}
                <span className="gh-lang-tab__count">{projects.length}</span>
              </span>
            </button>

            {languageCounts.map(([lang, count]) => (
              <button
                key={lang}
                type="button"
                role="tab"
                aria-selected={activeLanguage === lang}
                className={`gh-lang-tab${
                  activeLanguage === lang ? ' gh-lang-tab--active' : ''
                }`}
                onClick={() => setActiveLanguage(lang)}
              >
                <span className="gh-lang-tab__inner">
                  <span
                    className="gh-lang-tab__dot"
                    style={{ backgroundColor: getLanguageColor(lang) }}
                    aria-hidden="true"
                  />
                  {lang}
                  <span className="gh-lang-tab__count">{count}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Content Grid */}
        {loading ? (
          <div
            className="gh-projects__skeleton-grid"
            aria-label={pick({
              en: 'Loading repositories',
              id: 'Memuat repositori',
            })}
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="gh-proj-skeleton">
                <div className="gh-proj-skeleton__pill" />
                <div className="gh-proj-skeleton__title" />
                <div className="gh-proj-skeleton__text" />
                <div className="gh-proj-skeleton__text gh-proj-skeleton__text--short" />
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="gh-projects__empty">
            <p className="gh-projects__empty-text">
              {pick({
                en: 'No repositories match the selected language filter.',
                id: 'Tidak ada repositori yang cocok dengan filter bahasa yang dipilih.',
              })}
            </p>
            <button
              type="button"
              className="gh-projects__reset-filter"
              onClick={() => setActiveLanguage('ALL')}
            >
              {pick({ en: 'Show All Repositories', id: 'Tampilkan Semua Repo' })}
            </button>
          </div>
        ) : (
          <div className="gh-projects__grids">
            {featuredProjects.length > 0 && (
              <div className="gh-projects__featured-grid">
                {featuredProjects.map((project, idx) =>
                  renderCard(project, idx, true),
                )}
              </div>
            )}

            {regularProjects.length > 0 && (
              <div className="gh-projects__regular-grid">
                {regularProjects.map((project, idx) =>
                  renderCard(project, featuredProjects.length + idx, false),
                )}
              </div>
            )}
          </div>
        )}

        {/* Direct GitHub Repositories CTA Strip */}
        {!loading && safeProfileUrl && (
          <div className="gh-projects__cta-banner">
            <div className="gh-projects__cta-info">
              <div className="gh-projects__cta-stats">
                <span className="gh-projects__cta-stat">
                  <strong>{repoStats.totalRepos}</strong>{' '}
                  {pick({ en: 'Repos', id: 'Repo' })}
                </span>
                <span className="gh-projects__cta-sep" aria-hidden="true">
                  /
                </span>
                <span className="gh-projects__cta-stat">
                  <strong>{repoStats.totalLanguages}</strong>{' '}
                  {pick({ en: 'Languages', id: 'Bahasa' })}
                </span>
                <span className="gh-projects__cta-sep" aria-hidden="true">
                  /
                </span>
                <span className="gh-projects__cta-stat">
                  <strong>{formatCompactCount(repoStats.totalStars)}</strong>{' '}
                  {pick({ en: 'Stars', id: 'Bintang' })}
                </span>
              </div>
              <p className="gh-projects__cta-copy">
                {pick({
                  en: `Browse source code, commits, and full repository history directly on GitHub (@${activeDisplayUsername}).`,
                  id: `Telusuri kode sumber, riwayat komit, dan seluruh repositori langsung di GitHub (@${activeDisplayUsername}).`,
                })}
              </p>
            </div>

            <a
              href={safeProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gh-projects__cta-btn"
            >
              <span>
                <svg
                  className="gh-mission-btn__icon"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M8 1.3a6.7 6.7 0 00-2.12 13.06c.34.06.46-.14.46-.32v-1.15c-1.86.4-2.25-.9-2.25-.9-.3-.78-.75-.98-.75-.98-.6-.42.05-.41.05-.41.67.05 1.02.7 1.02.7.6 1.02 1.56.72 1.94.55.06-.43.24-.72.43-.89-1.49-.17-3.05-.75-3.05-3.32 0-.73.26-1.33.7-1.8-.07-.17-.3-.86.06-1.78 0 0 .56-.18 1.84.68a6.42 6.42 0 013.36 0c1.28-.86 1.84-.68 1.84-.68.36.92.13 1.61.06 1.78.44.47.7 1.07.7 1.8 0 2.58-1.56 3.15-3.06 3.31.24.21.46.62.46 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 008 1.3z"
                  />
                </svg>
                {pick({
                  en: `Open @${activeDisplayUsername} on GitHub ↗`,
                  id: `Buka Repo @${activeDisplayUsername} di GitHub ↗`,
                })}
              </span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
