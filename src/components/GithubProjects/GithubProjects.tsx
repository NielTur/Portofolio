import { useCallback, useMemo, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import {
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  GitHubIcon,
} from '../Icons/Icons';
import { assetUrl } from '../../utils/assets';
import type {
  CuratedProject,
  ProjectScreenshotSlot,
} from '../../types/portfolio';
import { ProjectGalleryModal } from './ProjectGalleryModal';
import './GithubProjects.css';

export interface GithubProjectsProps {
  username?: string;
}

const INAPIN_PILLS = ['Laravel 10', 'PHP', 'MySQL', 'Midtrans Snap', 'Leaflet'];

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

  for (let i = 0; i < populated.length && chosenIndices.size < 4; i += 1) {
    const roleKey = populated[i].slot.role?.en.trim();
    if (roleKey && !seenRoles.has(roleKey)) {
      seenRoles.add(roleKey);
      chosenIndices.add(i);
    }
  }

  if (chosenIndices.size < 4) {
    const landscapeIdx = populated.findIndex(
      (entry, i) =>
        entry.slot.orientation === 'landscape' && !chosenIndices.has(i),
    );
    if (landscapeIdx >= 0) {
      chosenIndices.add(landscapeIdx);
    }
  }

  for (let i = 0; i < populated.length && chosenIndices.size < 4; i += 1) {
    chosenIndices.add(i);
  }

  return Array.from(chosenIndices)
    .sort((a, b) => a - b)
    .map((i) => populated[i]);
}

export function GithubProjects({ username }: GithubProjectsProps) {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0,
    rootMargin: '0px',
  });

  const activeUsername = (username ?? portfolioConfig.githubUsername).trim();
  const inapin = portfolioConfig.inapinCaseStudy;
  const klikBeresCase = portfolioConfig.klikBeresCaseStudy;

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

  const populatedInapinShots = useMemo(
    () => inapin.screenshots.filter((slot) => Boolean(slot.imageUrl?.trim())),
    [inapin.screenshots],
  );
  const firstInapinShot = populatedInapinShots[0] ?? null;
  const reposProfileUrl = `https://github.com/${encodeURIComponent(activeUsername)}?tab=repositories`;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className={`gp-section${isVisible ? ' gp-section--visible' : ''}`}
      aria-labelledby="gp-heading"
    >
      <div className="gp-inner">
        <header className="gp-header">
          <div className="gp-header-main">
            <div className="gp-kicker-row">
              <span className="gp-index-tag">
                <span>
                  {pick({
                    en: '04 // PROJECTS',
                    id: '04 // PROYEK',
                  })}
                </span>
              </span>
              <span className="gp-jp-tag" lang="ja">
                プロジェクト
              </span>
            </div>
            <h2 id="gp-heading" className="gp-title">
              {pick({
                en: 'FEATURED PROJECTS',
                id: 'PROYEK PILIHAN',
              })}
              <span className="gp-title-slash" aria-hidden="true" />
            </h2>
          </div>
          <p className="gp-subtitle">
            {pick({
              en: 'Two completed backend-focused applications with full case studies and verified screenshots.',
              id: 'Dua aplikasi selesai berfokus backend lengkap dengan studi kasus dan tangkapan layar asli.',
            })}
          </p>
        </header>

        <div className="gp-stack">
          {/* Featured Project 01 — INAPIN */}
          <article className="gp-featured" aria-labelledby="gp-inapin-title">
            <div className="gp-featured__accent" aria-hidden="true" />

            <div className="gp-featured__content">
              <div className="gp-featured__badges">
                <span className="gp-badge gp-badge--primary">
                  {pick({ en: '01 // MAIN PROJECT', id: '01 // PROYEK UTAMA' })}
                </span>
                <span className="gp-badge gp-badge--status">
                  <span className="gp-badge__dot" aria-hidden="true" />
                  {pick(inapin.status)}
                </span>
              </div>

              <h3 id="gp-inapin-title" className="gp-featured__title">
                <RouteLink to="/projects/inapin" className="gp-title-link">
                  {inapin.title}
                </RouteLink>
              </h3>
              <p className="gp-featured__subtitle">{pick(inapin.subtitle)}</p>
              <p className="gp-featured__summary">{pick(inapin.summary)}</p>

              <p className="gp-featured__role">
                {locale === 'id'
                  ? 'Pengembang Utama · Tim 4 orang (1 Dev Utama, 2 SQA, 1 Dokumentasi) · Kecuali UI Admin awal'
                  : 'Primary Developer · 4-member team (1 Main Dev, 2 SQA, 1 Docs) · Excl. initial Admin UI'}
              </p>

              <ul
                className="gp-tech-list"
                aria-label={pick({ en: 'Technologies used', id: 'Teknologi yang digunakan' })}
              >
                {INAPIN_PILLS.map((tech) => (
                  <li key={tech} className="gp-tech-pill">
                    {tech}
                  </li>
                ))}
              </ul>

              <ul className="gp-featured__highlights">
                {inapin.features.slice(0, 4).map((feature) => (
                  <li key={feature.title.en} className="gp-featured__highlight">
                    <CheckIcon className="gp-featured__check" size={14} />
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
                    {pick({ en: 'View Project Details', id: 'Lihat Detail Proyek' })}
                    <ArrowRightIcon size={15} />
                  </span>
                </RouteLink>

                <a
                  href={getSafeHttpUrl(inapin.repositoryUrl) ?? 'https://github.com/NielTur/Inapin'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gp-btn gp-btn--secondary"
                >
                  <span>
                    <GitHubIcon size={15} />
                    {pick({ en: 'View Source Code', id: 'Lihat Kode Sumber' })}
                    <ExternalLinkIcon size={13} />
                  </span>
                </a>
              </div>
            </div>

            <div className="gp-featured__media">
              {firstInapinShot?.imageUrl && (
                <RouteLink
                  to="/projects/inapin"
                  className="gp-featured__preview-link"
                  aria-label={pick({
                    en: `Open INAPIN case study and view all ${populatedInapinShots.length} screenshots`,
                    id: `Buka studi kasus INAPIN dan lihat ${populatedInapinShots.length} tangkapan layar`,
                  })}
                >
                  <figure className="gp-featured__figure">
                    <div className="gp-featured__chrome" aria-hidden="true">
                      <span className="gp-featured__dots">
                        <span />
                        <span />
                        <span />
                      </span>
                      <span className="gp-featured__chrome-url">inapin / landing</span>
                      <span className="gp-featured__count-pill">
                        {locale === 'id'
                          ? `${populatedInapinShots.length} gambar`
                          : `${populatedInapinShots.length} captures`}
                      </span>
                    </div>
                    <div className="gp-featured__img-wrap">
                      <img
                        src={assetUrl(firstInapinShot.imageUrl)}
                        alt={pick(firstInapinShot.label)}
                        loading="lazy"
                        decoding="async"
                        className="gp-featured__img"
                      />
                    </div>
                  </figure>
                </RouteLink>
              )}

              {inapin.architectureStats.length > 0 && (
                <div className="gp-arch-strip">
                  {inapin.architectureStats.slice(0, 4).map((stat) => (
                    <div key={stat.label.en} className="gp-arch-stat">
                      <span className="gp-arch-stat__value">{stat.value}</span>
                      <span className="gp-arch-stat__label">{pick(stat.label)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </article>

          {/* Featured Project 02 — KlikBeres (and any future curated entry) */}
          {otherProjects.map((project, idx) => {
            const repoHref = getSafeHttpUrl(project.repositoryUrl);
            const isKlikBeres =
              project.id.toLowerCase() === 'jasa-rumahan' ||
              project.id.toLowerCase() === 'klikberes';
            const statusLower = project.status.en.toLowerCase();
            const isCompleted = statusLower.includes('completed');
            const populatedShots = (project.screenshots ?? []).filter((slot) =>
              Boolean(slot.imageUrl?.trim()),
            );
            const previewThumbs = pickRepresentativeScreenshots(
              project.screenshots ?? [],
            );
            const remainingCount = Math.max(
              0,
              populatedShots.length - previewThumbs.length,
            );
            const stats = isKlikBeres
              ? klikBeresCase.architectureStats.slice(0, 4)
              : [];

            return (
              <article
                key={project.id}
                className="gp-featured"
                aria-labelledby={`gp-proj-${project.id}`}
              >
                <div className="gp-featured__accent gp-featured__accent--alt" aria-hidden="true" />

                <div className="gp-featured__content">
                  <div className="gp-featured__badges">
                    <span className="gp-badge gp-badge--primary">
                      {pick({
                        en: `${String(idx + 2).padStart(2, '0')} // FEATURED`,
                        id: `${String(idx + 2).padStart(2, '0')} // PILIHAN`,
                      })}
                    </span>
                    <span
                      className={`gp-badge ${isCompleted ? 'gp-badge--status' : 'gp-badge--wip'}`}
                    >
                      <span className="gp-badge__dot" aria-hidden="true" />
                      {pick(project.status)}
                    </span>
                  </div>

                  <h3 id={`gp-proj-${project.id}`} className="gp-featured__title">
                    {project.caseStudyRoute ? (
                      <RouteLink to={project.caseStudyRoute} className="gp-title-link">
                        {project.name}
                      </RouteLink>
                    ) : (
                      project.name
                    )}
                  </h3>
                  <p className="gp-featured__subtitle">{pick(project.category)}</p>
                  <p className="gp-featured__summary">{pick(project.description)}</p>
                  <p className="gp-featured__role">{pick(project.contribution)}</p>

                  <ul
                    className="gp-tech-list"
                    aria-label={pick({ en: 'Technologies used', id: 'Teknologi yang digunakan' })}
                  >
                    {project.technologies.map((tech) => (
                      <li key={tech} className="gp-tech-pill">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {project.highlights.length > 0 && (
                    <ul className="gp-featured__highlights">
                      {project.highlights.slice(0, 3).map((hl) => (
                        <li key={hl.en} className="gp-featured__highlight">
                          <CheckIcon className="gp-featured__check" size={14} />
                          <span>{pick(hl)}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="gp-featured__actions">
                    {project.caseStudyRoute && (
                      <RouteLink
                        to={project.caseStudyRoute}
                        className="gp-btn gp-btn--primary"
                      >
                        <span>
                          {pick({ en: 'View Project Details', id: 'Lihat Detail Proyek' })}
                          <ArrowRightIcon size={15} />
                        </span>
                      </RouteLink>
                    )}

                    {repoHref && (
                      <a
                        href={repoHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="gp-btn gp-btn--secondary"
                      >
                        <span>
                          <GitHubIcon size={15} />
                          {pick({ en: 'View Source Code', id: 'Lihat Kode Sumber' })}
                          <ExternalLinkIcon size={13} />
                        </span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="gp-featured__media">
                  {previewThumbs.length > 0 && (
                    <div className="gp-gallery-card">
                      <div className="gp-featured__chrome" aria-hidden="true">
                        <span className="gp-featured__dots">
                          <span />
                          <span />
                          <span />
                        </span>
                        <span className="gp-featured__chrome-url">
                          {project.id} / screens
                        </span>
                        <span className="gp-featured__count-pill">
                          {locale === 'id'
                            ? `${populatedShots.length} gambar · klik untuk buka`
                            : `${populatedShots.length} captures · click to view`}
                        </span>
                      </div>
                      <div
                        className="gp-thumb-strip"
                        aria-label={pick({
                          en: `${project.name} screenshot previews`,
                          id: `Pratinjau tangkapan layar ${project.name}`,
                        })}
                      >
                        {previewThumbs.map(({ slot, originalIndex }, tIdx) => {
                          const isLastWithMore =
                            tIdx === previewThumbs.length - 1 && remainingCount > 0;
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
                                openProjectGallery(project, originalIndex, e.currentTarget)
                              }
                              aria-label={
                                isLastWithMore
                                  ? pick({
                                      en: `Open ${project.name} gallery (+${remainingCount} more)`,
                                      id: `Buka galeri ${project.name} (+${remainingCount} lainnya)`,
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
                                <span className="gp-thumb-tile__more" aria-hidden="true">
                                  +{remainingCount}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {stats.length > 0 && (
                    <div className="gp-arch-strip">
                      {stats.map((stat) => (
                        <div key={stat.label.en} className="gp-arch-stat">
                          <span className="gp-arch-stat__value">{stat.value}</span>
                          <span className="gp-arch-stat__label">{pick(stat.label)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <p className="gp-more-link-row">
          <a
            href={reposProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gp-more-link"
          >
            <GitHubIcon size={15} />
            <span>
              {locale === 'id'
                ? `Lihat seluruh repositori publik di GitHub (@${activeUsername})`
                : `Explore all public repositories on GitHub (@${activeUsername})`}
            </span>
            <ExternalLinkIcon size={13} />
          </a>
        </p>
      </div>

      {galleryState && (
        <ProjectGalleryModal
          projectName={galleryState.project.name}
          screenshots={galleryState.project.screenshots ?? []}
          galleryNotice={galleryState.project.galleryNotice}
          initialIndex={galleryState.initialIndex}
          onClose={() => setGalleryState(null)}
          triggerRef={galleryTriggerRef}
        />
      )}
    </section>
  );
}
