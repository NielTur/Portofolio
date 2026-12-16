import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import {
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  GitHubIcon,
  RefreshIcon,
} from '../Icons/Icons';
import {
  fetchGithubProjects,
  type GithubFetchResult,
} from '../../services/github';
import { assetUrl } from '../../utils/assets';
import type {
  CuratedProject,
  GithubProjectItem,
  Locale,
  ProjectScreenshotSlot,
} from '../../types/portfolio';
import { ProjectGalleryModal } from './ProjectGalleryModal';
import './GithubProjects.css';

export interface GithubProjectsProps {
  username?: string;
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
};

function getLanguageColor(language: string | null): string {
  if (!language) return '#00D9FF';
  return LANGUAGE_COLORS[language] ?? '#00D9FF';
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

function formatDate(iso: string | undefined, locale: Locale): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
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

function getUnavailableMessage(
  reason: GithubFetchResult<GithubProjectItem>['reason'],
  username: string,
  locale: Locale,
): string {
  switch (reason) {
    case 'rate-limit':
      return locale === 'id'
        ? `Batas permintaan GitHub API sementara tercapai untuk @${username}. Silakan coba lagi beberapa saat atau buka profil GitHub secara langsung.`
        : `GitHub API rate limit was temporarily reached for @${username}. Please retry shortly or browse the GitHub profile directly.`;
    case 'not-found':
      return locale === 'id'
        ? `Akun GitHub @${username} tidak ditemukan melalui GitHub API.`
        : `GitHub account @${username} could not be found via the GitHub API.`;
    case 'empty':
      return locale === 'id'
        ? `Belum ada repositori publik yang ditampilkan untuk @${username} saat ini.`
        : `No public repositories are currently returned for @${username}.`;
    case 'network-error':
    default:
      return locale === 'id'
        ? `Data repositori langsung dari GitHub untuk @${username} belum dapat dimuat (koneksi offline atau dibatasi). Tidak ada data palsu yang ditampilkan.`
        : `Live repository data from GitHub for @${username} could not be loaded (offline or restricted). No placeholder repository stats are shown.`;
  }
}

function StarIcon() {
  return (
    <svg
      className="gp-meta-icon"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M8 1.4l1.95 4.02 4.44.62-3.22 3.1.78 4.42L8 11.44l-3.95 2.12.78-4.42-3.22-3.1 4.44-.62L8 1.4z" />
    </svg>
  );
}

function ForkIcon() {
  return (
    <svg
      className="gp-meta-icon"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="4.5" cy="3.5" r="1.65" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11.5" cy="3.5" r="1.65" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="8" cy="12.5" r="1.65" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M4.5 5.2v1.3c0 1.4 1.2 2.2 3.5 2.2s3.5-.8 3.5-2.2V5.2M8 8.7v2.1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FramePlaceholderIcon() {
  return (
    <svg
      className="gp-placeholder__icon"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="5"
        y="9"
        width="38"
        height="30"
        rx="4"
        stroke="currentColor"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <path
        d="M5 17H43"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.65"
      />
      <circle cx="11" cy="13" r="1.3" fill="currentColor" />
      <circle cx="15.5" cy="13" r="1.3" fill="currentColor" />
      <circle cx="20" cy="13" r="1.3" fill="currentColor" />
      <path
        d="M17 31L22.5 25L27 29.5L30.5 26L34 31H17Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="29" cy="22.5" r="1.8" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

interface PreviewThumb {
  slot: ProjectScreenshotSlot;
  originalIndex: number;
}

function pickRepresentativeScreenshots(
  slots: ProjectScreenshotSlot[],
): PreviewThumb[] {
  const populated: PreviewThumb[] = [];
  slots.forEach((slot) => {
    if (slot.imageUrl?.trim()) {
      populated.push({ slot, originalIndex: populated.length });
    }
  });
  if (populated.length <= 4) return populated;

  const chosenIndices = new Set<number>();
  const seenRoles = new Set<string>();

  // First pass: one representative capture from each distinct role (e.g. Customer, Mitra, Admin)
  for (let i = 0; i < populated.length && chosenIndices.size < 4; i += 1) {
    const roleKey = populated[i].slot.role?.en.trim();
    if (roleKey && !seenRoles.has(roleKey)) {
      seenRoles.add(roleKey);
      chosenIndices.add(i);
    }
  }

  // Ensure at least one landscape capture is included when available
  if (chosenIndices.size < 4) {
    const landscapeIdx = populated.findIndex(
      (entry, i) =>
        entry.slot.orientation === 'landscape' && !chosenIndices.has(i),
    );
    if (landscapeIdx >= 0) {
      chosenIndices.add(landscapeIdx);
    }
  }

  // Fill remaining slots in original order
  for (let i = 0; i < populated.length && chosenIndices.size < 4; i += 1) {
    chosenIndices.add(i);
  }

  return Array.from(chosenIndices)
    .sort((a, b) => a - b)
    .map((i) => populated[i]);
}

function GalleryIcon() {
  return (
    <svg
      className="gp-meta-icon"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1.75"
        y="2.75"
        width="12.5"
        height="10.5"
        rx="1.8"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M3.75 10.75L6.5 7.8L8.8 10.1L10.4 8.5L12.25 10.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.2" cy="5.8" r="1" fill="currentColor" />
    </svg>
  );
}

export function GithubProjects({ username }: GithubProjectsProps) {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0,
    rootMargin: '0px',
  });

  const activeUsername = (username ?? portfolioConfig.githubUsername).trim();
  const inapin = portfolioConfig.inapinCaseStudy;

  const excludedSet = useMemo(
    () =>
      new Set(
        (portfolioConfig.excludedRepos ?? []).map((name) =>
          name.trim().toLowerCase(),
        ),
      ),
    [],
  );

  const otherProjects = useMemo(
    () =>
      portfolioConfig.otherProjects.filter(
        (proj) =>
          !excludedSet.has(proj.name.trim().toLowerCase()) &&
          !excludedSet.has(proj.id.trim().toLowerCase()),
      ),
    [excludedSet],
  );

  const featuredTechPills = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const group of inapin.stack) {
      for (const item of group.items) {
        if (!seen.has(item)) {
          seen.add(item);
          list.push(item);
        }
        if (list.length >= 8) return list;
      }
    }
    return list;
  }, [inapin.stack]);

  const [loading, setLoading] = useState(true);
  const [result, setResult] =
    useState<GithubFetchResult<GithubProjectItem> | null>(null);
  const [activeLanguage, setActiveLanguage] = useState<string>('ALL');
  const [refreshTick, setRefreshTick] = useState(0);
  const forceRefreshRef = useRef(false);
  const [galleryState, setGalleryState] = useState<{
    project: CuratedProject;
    initialIndex: number;
  } | null>(null);
  const galleryTriggerRef = useRef<HTMLElement | null>(null);

  const openProjectGallery = useCallback(
    (
      project: CuratedProject,
      initialIndex: number,
      triggerEl: HTMLElement | null,
    ) => {
      galleryTriggerRef.current = triggerEl;
      setGalleryState({ project, initialIndex });
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    setLoading(true);

    fetchGithubProjects(activeUsername, {
      signal: controller.signal,
      forceRefresh,
    })
      .then((data) => {
        if (cancelled || controller.signal.aborted) return;
        setResult(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setResult({
          items: [],
          source: 'unavailable',
          username: activeUsername,
          reason: 'network-error',
          fetchedAt: new Date().toISOString(),
        });
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeUsername, refreshTick]);

  const handleRefresh = useCallback(() => {
    forceRefreshRef.current = true;
    setRefreshTick((t) => t + 1);
  }, []);

  const liveRepos = useMemo(() => {
    if (!result || result.source !== 'live') return [];
    return result.items.filter(
      (repo) => !excludedSet.has(repo.name.trim().toLowerCase()),
    );
  }, [result, excludedSet]);

  const languageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const repo of liveRepos) {
      if (repo.language) {
        counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    );
  }, [liveRepos]);

  useEffect(() => {
    if (
      activeLanguage !== 'ALL' &&
      !languageCounts.some(([lang]) => lang === activeLanguage)
    ) {
      setActiveLanguage('ALL');
    }
  }, [activeLanguage, languageCounts]);

  const filteredRepos = useMemo(() => {
    if (activeLanguage === 'ALL') return liveRepos;
    return liveRepos.filter((repo) => repo.language === activeLanguage);
  }, [liveRepos, activeLanguage]);

  const reposProfileUrl = `https://github.com/${encodeURIComponent(activeUsername)}?tab=repositories`;
  const populatedInapinScreenshots = useMemo(
    () => inapin.screenshots.filter((slot) => Boolean(slot.imageUrl?.trim())),
    [inapin.screenshots],
  );
  const firstScreenshot = populatedInapinScreenshots[0] ?? inapin.screenshots[0];
  const isLive = result?.source === 'live' && liveRepos.length > 0;
  const isEmptyLive = result?.source === 'live' && liveRepos.length === 0;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`gp-section${isVisible ? ' gp-section--visible' : ''}`}
      aria-labelledby="gp-heading"
    >
      <div className="gp-section__slash" aria-hidden="true" />
      <div className="gp-section__grid-bg" aria-hidden="true" />

      <div className="gp-inner">
        {/* Section Header */}
        <header className="gp-header">
          <div className="gp-kicker-row">
            <span className="gp-index-tag">
              <span>
                {pick({
                  en: '03 // PROJECTS & REPOSITORIES',
                  id: '03 // PROYEK & REPOSITORI',
                })}
              </span>
            </span>
          </div>
          <h2 id="gp-heading" className="gp-title">
            {pick({
              en: 'FEATURED WORK & GITHUB',
              id: 'KARYA PILIHAN & GITHUB',
            })}
          </h2>
          <p className="gp-subtitle">
            {pick({
              en: 'In-depth backend case study, active software builds, and live public repositories fetched directly from GitHub.',
              id: 'Studi kasus backend mendalam, proyek perangkat lunak yang sedang berjalan, serta repositori publik langsung dari GitHub.',
            })}
          </p>
        </header>

        {/* 1. Featured Case Study — INAPIN */}
        <article
          className="gp-featured"
          aria-labelledby="gp-inapin-title"
        >
          <div className="gp-featured__accent" aria-hidden="true" />

          <div className="gp-featured__content">
            <div className="gp-featured__badges">
              <span className="gp-badge gp-badge--primary">
                {pick({
                  en: 'FEATURED CASE STUDY',
                  id: 'STUDI KASUS UNGGULAN',
                })}
              </span>
              <span className="gp-badge gp-badge--outline">
                {pick(inapin.category)}
              </span>
              <span className="gp-badge gp-badge--status">
                <span className="gp-badge__dot" aria-hidden="true" />
                {pick(inapin.status)}
              </span>
            </div>

            <h3 id="gp-inapin-title" className="gp-featured__title">
              {inapin.title}
            </h3>
            <p className="gp-featured__subtitle">{pick(inapin.subtitle)}</p>
            <p className="gp-featured__summary">{pick(inapin.summary)}</p>

            <dl className="gp-featured__facts">
              <div className="gp-fact">
                <dt>{pick({ en: 'Role', id: 'Peran' })}</dt>
                <dd>{pick(inapin.role)}</dd>
              </div>
              <div className="gp-fact">
                <dt>{pick({ en: 'Team', id: 'Tim' })}</dt>
                <dd>
                  {locale === 'id'
                    ? `${inapin.teamSize} anggota`
                    : `${inapin.teamSize} members`}
                </dd>
              </div>
              <div className="gp-fact">
                <dt>{pick({ en: 'Period', id: 'Periode' })}</dt>
                <dd>{pick(inapin.period)}</dd>
              </div>
            </dl>

            <ul
              className="gp-tech-list"
              aria-label={pick({ en: 'Verified technologies', id: 'Teknologi terverifikasi' })}
            >
              {featuredTechPills.map((tech) => (
                <li key={tech} className="gp-tech-pill">
                  {tech}
                </li>
              ))}
            </ul>

            <ul className="gp-featured__highlights">
              {inapin.features.slice(0, 4).map((feature) => (
                <li key={feature.title.en} className="gp-featured__highlight">
                  <CheckIcon className="gp-featured__check" size={16} />
                  <span>
                    <strong>{pick(feature.title)}</strong>{' '}
                    <span className="gp-featured__scope">
                      ({pick(feature.roleScope)})
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="gp-featured__actions">
              <RouteLink
                to="/projects/inapin"
                className="gp-btn gp-btn--primary"
              >
                <span>
                  {pick({ en: 'Read Case Study', id: 'Baca Studi Kasus' })}
                  <ArrowRightIcon size={16} />
                </span>
              </RouteLink>

              <a
                href={getSafeHttpUrl(inapin.repositoryUrl) ?? 'https://github.com/NielTur/Inapin'}
                target="_blank"
                rel="noopener noreferrer"
                className="gp-btn gp-btn--secondary"
              >
                <span>
                  <GitHubIcon size={16} />
                  {pick({ en: 'View on GitHub', id: 'Lihat di GitHub' })}
                  <ExternalLinkIcon size={14} />
                </span>
              </a>
            </div>
          </div>

          <div className="gp-featured__media">
            {firstScreenshot?.imageUrl ? (
              <RouteLink
                to="/projects/inapin"
                className="gp-featured__preview-link"
                aria-label={pick({
                  en: `Open INAPIN case study and view all ${populatedInapinScreenshots.length} genuine screenshots`,
                  id: `Buka studi kasus INAPIN dan lihat seluruh ${populatedInapinScreenshots.length} tangkapan layar asli`,
                })}
              >
                <figure className="gp-featured__figure">
                  <div className="gp-featured__chrome" aria-hidden="true">
                    <span className="gp-featured__dots">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span className="gp-featured__chrome-url">
                      inapin / beranda
                    </span>
                    <span className="gp-featured__count-pill">
                      {locale === 'id'
                        ? `${populatedInapinScreenshots.length} TANGKAPAN LAYAR ASLI`
                        : `${populatedInapinScreenshots.length} GENUINE CAPTURES`}
                    </span>
                  </div>
                  <div className="gp-featured__img-wrap">
                    <img
                      src={assetUrl(firstScreenshot.imageUrl)}
                      alt={pick(firstScreenshot.label)}
                      loading="lazy"
                      decoding="async"
                      className="gp-featured__img"
                    />
                  </div>
                  <figcaption className="gp-featured__caption">
                    <span className="gp-featured__caption-text">
                      <strong>{pick(firstScreenshot.label)}</strong> —{' '}
                      {pick(firstScreenshot.caption)}
                    </span>
                    <span className="gp-featured__caption-cta">
                      {pick({
                        en: 'Open case study',
                        id: 'Buka studi kasus',
                      })}
                      <ArrowRightIcon size={13} />
                    </span>
                  </figcaption>
                </figure>
              </RouteLink>
            ) : (
              <div
                className="gp-placeholder"
                role="img"
                aria-label={pick({
                  en: 'INAPIN preview placeholder — genuine screenshots pending upload',
                  id: 'Placeholder pratinjau INAPIN — tangkapan layar asli menyusul',
                })}
              >
                <div className="gp-placeholder__grid" aria-hidden="true" />
                <div className="gp-placeholder__body">
                  <span className="gp-placeholder__tag">
                    {pick({
                      en: 'PREVIEW PLACEHOLDER',
                      id: 'PLACEHOLDER PRATINJAU',
                    })}
                  </span>
                  <FramePlaceholderIcon />
                  <p className="gp-placeholder__heading">
                    {pick({
                      en: 'Screenshots Pending Upload',
                      id: 'Tangkapan Layar Menyusul',
                    })}
                  </p>
                  <p className="gp-placeholder__text">
                    {pick({
                      en: `No fabricated UI mockups are shown here. Genuine captures of the local Laravel app will be added across ${inapin.screenshots.length} dedicated preview slots in the case study.`,
                      id: `Tidak ada mockup UI palsu yang ditampilkan di sini. Tangkapan layar asli aplikasi Laravel lokal akan ditambahkan pada ${inapin.screenshots.length} slot pratinjau di halaman studi kasus.`,
                    })}
                  </p>
                </div>
              </div>
            )}

            {inapin.architectureStats.length > 0 && (
              <div className="gp-arch-strip">
                {inapin.architectureStats.slice(0, 4).map((stat) => (
                  <div key={stat.label.en} className="gp-arch-stat">
                    <span className="gp-arch-stat__value">{stat.value}</span>
                    <span className="gp-arch-stat__label">
                      {pick(stat.label)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* 2. Other Selected Projects */}
        {otherProjects.length > 0 && (
          <div className="gp-block">
            <div className="gp-block__head">
              <h3 className="gp-block__title">
                {pick({
                  en: 'Other Selected Projects',
                  id: 'Proyek Pilihan Lainnya',
                })}
              </h3>
              <p className="gp-block__note">
                {pick({
                  en: 'Curated overview with verified repository scope and current status.',
                  id: 'Ringkasan terkurasi dengan cakupan repositori dan status terkini yang terverifikasi.',
                })}
              </p>
            </div>

            <div className="gp-curated-grid">
              {otherProjects.map((project) => {
                const repoHref = getSafeHttpUrl(project.repositoryUrl);
                const isInapin =
                  project.id.toLowerCase() === 'inapin' ||
                  project.name.toLowerCase() === 'inapin';
                const isKlikBeres =
                  project.id.toLowerCase() === 'jasa-rumahan' ||
                  project.id.toLowerCase() === 'klikberes';
                const liveHref =
                  !isInapin && !isKlikBeres
                    ? getSafeHttpUrl(project.liveUrl)
                    : null;
                const statusLower = project.status.en.toLowerCase();
                const isLiveStatus =
                  statusLower === 'live' || statusLower.includes('deployed');
                const isCompletedStatus = statusLower.includes('completed');
                const statusBadgeClass = isLiveStatus
                  ? 'gp-badge--live'
                  : isCompletedStatus
                    ? 'gp-badge--status'
                    : 'gp-badge--wip';
                const populatedShots = (project.screenshots ?? []).filter(
                  (slot) => Boolean(slot.imageUrl?.trim()),
                );
                const previewThumbs = pickRepresentativeScreenshots(
                  project.screenshots ?? [],
                );
                const remainingCount = Math.max(
                  0,
                  populatedShots.length - previewThumbs.length,
                );

                return (
                  <article key={project.id} className="gp-curated-card">
                    <div className="gp-curated-card__top">
                      <span className="gp-badge gp-badge--outline">
                        {pick(project.category)}
                      </span>
                      <span className={`gp-badge ${statusBadgeClass}`}>
                        <span className="gp-badge__dot" aria-hidden="true" />
                        {pick(project.status)}
                      </span>
                    </div>

                    <h4 className="gp-curated-card__name">
                      {project.caseStudyRoute ? (
                        <RouteLink
                          to={project.caseStudyRoute}
                          className="gp-card-title-link"
                        >
                          {project.name}
                        </RouteLink>
                      ) : repoHref ? (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-card-title-link"
                        >
                          {project.name}
                        </a>
                      ) : (
                        project.name
                      )}
                    </h4>

                    <p className="gp-curated-card__desc">
                      {pick(project.description)}
                    </p>

                    {project.highlights.length > 0 && (
                      <ul className="gp-curated-card__list">
                        {project.highlights.map((hl) => (
                          <li key={hl.en}>{pick(hl)}</li>
                        ))}
                      </ul>
                    )}

                    <p className="gp-curated-card__contrib">
                      <strong>
                        {pick({ en: 'Note:', id: 'Catatan:' })}
                      </strong>{' '}
                      {pick(project.contribution)}
                    </p>

                    <ul className="gp-tech-list gp-tech-list--compact">
                      {project.technologies.map((tech) => (
                        <li key={tech} className="gp-tech-pill">
                          {tech}
                        </li>
                      ))}
                    </ul>

                    {previewThumbs.length > 0 && (
                      <div
                        className="gp-thumb-strip"
                        aria-label={pick({
                          en: `${project.name} screenshot previews`,
                          id: `Pratinjau tangkapan layar ${project.name}`,
                        })}
                      >
                        {previewThumbs.map(({ slot, originalIndex }, idx) => {
                          const isLastWithMore =
                            idx === previewThumbs.length - 1 &&
                            remainingCount > 0;
                          const isLandscape = slot.orientation === 'landscape';
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              className={`gp-thumb-tile ${
                                isLandscape
                                  ? 'gp-thumb-tile--landscape'
                                  : 'gp-thumb-tile--portrait'
                              }`}
                              onClick={(e) =>
                                openProjectGallery(
                                  project,
                                  originalIndex,
                                  e.currentTarget,
                                )
                              }
                              aria-label={
                                isLastWithMore
                                  ? pick({
                                      en: `Open ${project.name} gallery starting at ${slot.label.en} (+${remainingCount} more)`,
                                      id: `Buka galeri ${project.name} mulai dari ${slot.label.id} (+${remainingCount} lainnya)`,
                                    })
                                  : pick({
                                      en: `View ${project.name} screenshot: ${slot.label.en}`,
                                      id: `Lihat tangkapan layar ${project.name}: ${slot.label.id}`,
                                    })
                              }
                            >
                              {slot.imageUrl && (
                                <img
                                  src={assetUrl(slot.imageUrl)}
                                  alt={pick(slot.label)}
                                  loading="lazy"
                                  decoding="async"
                                  className="gp-thumb-tile__img"
                                />
                              )}
                              {isLastWithMore && (
                                <span
                                  className="gp-thumb-tile__more"
                                  aria-hidden="true"
                                >
                                  +{remainingCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="gp-card-actions">
                      {project.caseStudyRoute && (
                        <RouteLink
                          to={project.caseStudyRoute}
                          className="gp-btn gp-btn--primary gp-btn--sm"
                        >
                          <span>
                            {pick({ en: 'Case Study', id: 'Studi Kasus' })}
                            <ArrowRightIcon size={14} />
                          </span>
                        </RouteLink>
                      )}
                      {populatedShots.length > 0 && (
                        <button
                          type="button"
                          className={`gp-btn ${
                            project.caseStudyRoute
                              ? 'gp-btn--secondary'
                              : 'gp-btn--primary'
                          } gp-btn--sm`}
                          onClick={(e) =>
                            openProjectGallery(project, 0, e.currentTarget)
                          }
                        >
                          <span>
                            <GalleryIcon />
                            {locale === 'id'
                              ? `Lihat Screenshot (${populatedShots.length})`
                              : `View Screenshots (${populatedShots.length})`}
                          </span>
                        </button>
                      )}
                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-btn gp-btn--secondary gp-btn--sm"
                        >
                          <span>
                            <GitHubIcon size={15} />
                            {pick({ en: 'View Repo', id: 'Lihat Repo' })}
                          </span>
                        </a>
                      )}
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-btn gp-btn--primary gp-btn--sm"
                        >
                          <span>
                            {pick({ en: 'Live Site', id: 'Situs Aktif' })}
                            <ExternalLinkIcon size={14} />
                          </span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Live GitHub Repositories */}
        <div className="gp-block">
          <div className="gp-live-head">
            <div className="gp-live-head__left">
              <h3 className="gp-block__title">
                {pick({
                  en: 'Live GitHub Repositories',
                  id: 'Repositori GitHub Langsung',
                })}
              </h3>
              <span className="gp-live-head__handle">@{activeUsername}</span>
            </div>

            <div className="gp-live-head__controls">
              <div role="status" aria-live="polite">
                {loading ? (
                  <span className="gp-status-pill gp-status-pill--loading">
                    <span className="gp-status-pill__dot" aria-hidden="true" />
                    {pick({ en: 'SYNCING...', id: 'MENYINKRONKAN...' })}
                  </span>
                ) : isLive ? (
                  <span className="gp-status-pill gp-status-pill--live">
                    <span className="gp-status-pill__dot" aria-hidden="true" />
                    {`LIVE · ${liveRepos.length} ${locale === 'id' ? 'REPO' : liveRepos.length === 1 ? 'REPO' : 'REPOS'}`}
                  </span>
                ) : (
                  <span className="gp-status-pill gp-status-pill--unavailable">
                    <span className="gp-status-pill__dot" aria-hidden="true" />
                    {pick({
                      en: isEmptyLive ? 'NO REPOS' : 'UNAVAILABLE',
                      id: isEmptyLive ? 'TIDAK ADA REPO' : 'TIDAK TERSEDIA',
                    })}
                  </span>
                )}
              </div>

              <button
                type="button"
                className="gp-refresh-btn"
                onClick={handleRefresh}
                disabled={loading}
                aria-label={pick({
                  en: 'Refresh GitHub repositories',
                  id: 'Muat ulang repositori GitHub',
                })}
              >
                <RefreshIcon
                  className={loading ? 'gp-spin' : undefined}
                  size={15}
                />
                <span>{pick({ en: 'Refresh', id: 'Muat Ulang' })}</span>
              </button>
            </div>
          </div>

          {/* Language Filter Group (role="group" + aria-pressed) */}
          {!loading && isLive && languageCounts.length > 0 && (
            <div
              className="gp-lang-bar"
              role="group"
              aria-label={pick({
                en: 'Filter repositories by primary GitHub language',
                id: 'Filter repositori berdasarkan bahasa utama GitHub',
              })}
            >
              <button
                type="button"
                aria-pressed={activeLanguage === 'ALL'}
                className={`gp-lang-btn${
                  activeLanguage === 'ALL' ? ' gp-lang-btn--active' : ''
                }`}
                onClick={() => setActiveLanguage('ALL')}
              >
                <span className="gp-lang-btn__inner">
                  {pick({ en: 'All', id: 'Semua' })}
                  <span className="gp-lang-btn__count">{liveRepos.length}</span>
                </span>
              </button>

              {languageCounts.map(([lang, count]) => (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={activeLanguage === lang}
                  className={`gp-lang-btn${
                    activeLanguage === lang ? ' gp-lang-btn--active' : ''
                  }`}
                  onClick={() => setActiveLanguage(lang)}
                >
                  <span className="gp-lang-btn__inner">
                    <span
                      className="gp-lang-btn__dot"
                      style={{ backgroundColor: getLanguageColor(lang) }}
                      aria-hidden="true"
                    />
                    {lang}
                    <span className="gp-lang-btn__count">{count}</span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div
              className="gp-repo-grid"
              aria-label={pick({
                en: 'Loading live repositories',
                id: 'Memuat repositori langsung',
              })}
            >
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="gp-skeleton">
                  <div className="gp-skeleton__pill" />
                  <div className="gp-skeleton__title" />
                  <div className="gp-skeleton__line" />
                  <div className="gp-skeleton__line gp-skeleton__line--short" />
                </div>
              ))}
            </div>
          ) : !isLive ? (
            <div className="gp-unavailable" role="status">
              <p className="gp-unavailable__title">
                {pick({
                  en: 'Live Repository Feed Unavailable',
                  id: 'Daftar Repositori Langsung Tidak Tersedia',
                })}
              </p>
              <p className="gp-unavailable__text">
                {getUnavailableMessage(
                  isEmptyLive ? 'empty' : result?.reason,
                  activeUsername,
                  locale,
                )}
              </p>
              <div className="gp-unavailable__actions">
                <button
                  type="button"
                  className="gp-btn gp-btn--primary gp-btn--sm"
                  onClick={handleRefresh}
                >
                  <span>
                    <RefreshIcon size={14} />
                    {pick({ en: 'Retry', id: 'Coba Lagi' })}
                  </span>
                </button>
                <a
                  href={reposProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gp-btn gp-btn--secondary gp-btn--sm"
                >
                  <span>
                    <GitHubIcon size={15} />
                    {pick({
                      en: `Open @${activeUsername} on GitHub`,
                      id: `Buka @${activeUsername} di GitHub`,
                    })}
                    <ExternalLinkIcon size={14} />
                  </span>
                </a>
              </div>
            </div>
          ) : (
            <div className="gp-repo-grid">
              {filteredRepos.map((repo, idx) => {
                const repoHref = getSafeHttpUrl(repo.htmlUrl);
                const repoLower = repo.name.trim().toLowerCase();
                const isInapin = repoLower === 'inapin';
                const isKlikBeres = repoLower === 'jasa-rumahan';
                const overrideUrl =
                  portfolioConfig.repoHomepageOverrides?.[repo.name];
                const liveHref =
                  !isInapin && !isKlikBeres
                    ? getSafeHttpUrl(overrideUrl ?? repo.homepage)
                    : null;
                const descText = repo.description
                  ? pick(repo.description).trim()
                  : '';
                const dateLabel = formatDate(
                  repo.pushedAt ?? repo.updatedAt,
                  locale,
                );
                const topics = Array.isArray(repo.topics)
                  ? repo.topics.slice(0, 5)
                  : [];

                return (
                  <article key={String(repo.id)} className="gp-repo-card">
                    <div className="gp-repo-card__top">
                      <span className="gp-repo-code">
                        PRJ-{String(idx + 1).padStart(2, '0')}
                      </span>
                      {repo.language && (
                        <span className="gp-repo-lang">
                          <span
                            className="gp-lang-btn__dot"
                            style={{
                              backgroundColor: getLanguageColor(repo.language),
                            }}
                            aria-hidden="true"
                          />
                          {repo.language}
                        </span>
                      )}
                    </div>

                    <h4 className="gp-repo-card__name">
                      {repoHref ? (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-card-title-link"
                        >
                          {repo.name}
                        </a>
                      ) : (
                        repo.name
                      )}
                    </h4>

                    <p className="gp-repo-card__desc">
                      {descText ||
                        pick({
                          en: 'No repository description set on GitHub yet.',
                          id: 'Belum ada deskripsi repositori di GitHub.',
                        })}
                    </p>

                    {topics.length > 0 && (
                      <ul
                        className="gp-tech-list gp-tech-list--compact"
                        aria-label={pick({ en: 'Topics', id: 'Topik' })}
                      >
                        {topics.map((topic) => (
                          <li key={topic} className="gp-tech-pill">
                            #{topic}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="gp-repo-card__meta">
                      <div className="gp-repo-counters">
                        <span
                          className="gp-repo-counter"
                          title={pick({ en: 'Stars', id: 'Bintang' })}
                        >
                          <StarIcon />
                          {formatCompactCount(repo.stargazersCount)}
                        </span>
                        <span
                          className="gp-repo-counter"
                          title={pick({ en: 'Forks', id: 'Fork' })}
                        >
                          <ForkIcon />
                          {formatCompactCount(repo.forksCount)}
                        </span>
                      </div>

                      {dateLabel && (
                        <time
                          className="gp-repo-date"
                          dateTime={repo.pushedAt ?? repo.updatedAt}
                        >
                          {pick({ en: 'Pushed', id: 'Push' })} {dateLabel}
                        </time>
                      )}
                    </div>

                    <div className="gp-card-actions">
                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-btn gp-btn--secondary gp-btn--sm"
                        >
                          <span>
                            <GitHubIcon size={15} />
                            {pick({ en: 'View Repo', id: 'Lihat Repo' })}
                          </span>
                        </a>
                      )}
                      {isInapin && (
                        <RouteLink
                          to="/projects/inapin"
                          className="gp-btn gp-btn--primary gp-btn--sm"
                        >
                          <span>
                            {pick({ en: 'Case Study', id: 'Studi Kasus' })}
                            <ArrowRightIcon size={14} />
                          </span>
                        </RouteLink>
                      )}
                      {isKlikBeres && (
                        <RouteLink
                          to="/projects/klikberes"
                          className="gp-btn gp-btn--primary gp-btn--sm"
                        >
                          <span>
                            {pick({ en: 'Case Study', id: 'Studi Kasus' })}
                            <ArrowRightIcon size={14} />
                          </span>
                        </RouteLink>
                      )}
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="gp-btn gp-btn--primary gp-btn--sm"
                        >
                          <span>
                            {pick({ en: 'Live Site', id: 'Situs Aktif' })}
                            <ExternalLinkIcon size={14} />
                          </span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Direct GitHub Profile CTA Strip */}
          <div className="gp-cta-banner">
            <p className="gp-cta-banner__text">
              {pick({
                en: `Explore full source code, commit history, and repositories directly on GitHub (@${activeUsername}).`,
                id: `Telusuri kode sumber lengkap, riwayat komit, dan seluruh repositori langsung di GitHub (@${activeUsername}).`,
              })}
            </p>
            <a
              href={reposProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gp-btn gp-btn--cyan"
            >
              <span>
                <GitHubIcon size={16} />
                {pick({
                  en: `View All @${activeUsername} Repos`,
                  id: `Lihat Semua Repo @${activeUsername}`,
                })}
                <ExternalLinkIcon size={14} />
              </span>
            </a>
          </div>
        </div>
      </div>

      {galleryState && galleryState.project.screenshots && (
        <ProjectGalleryModal
          projectName={galleryState.project.name}
          screenshots={galleryState.project.screenshots}
          galleryNotice={galleryState.project.galleryNotice}
          initialIndex={galleryState.initialIndex}
          onClose={() => setGalleryState(null)}
          triggerRef={galleryTriggerRef}
        />
      )}
    </section>
  );
}
