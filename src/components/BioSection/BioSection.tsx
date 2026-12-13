import { useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import type { PersonaStat } from '../../types/portfolio';
import './BioSection.css';

const RADAR_CX = 220;
const RADAR_CY = 172;
const RADAR_RADIUS = 90;
const RADAR_LABEL_RADIUS = 114;
const RADAR_RINGS = [20, 40, 60, 80, 100] as const;

interface RadarVertex {
  stat: PersonaStat;
  angle: number;
  cos: number;
  sin: number;
  outerX: number;
  outerY: number;
  dataX: number;
  dataY: number;
  labelX: number;
  labelY: number;
  textAnchor: 'start' | 'middle' | 'end';
}

function splitRadarLabel(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= 13) {
    return [trimmed];
  }
  const slashIdx = trimmed.indexOf('/');
  if (slashIdx > 1 && slashIdx < trimmed.length - 1) {
    return [trimmed.slice(0, slashIdx + 1).trim(), trimmed.slice(slashIdx + 1).trim()];
  }
  const words = trimmed.split(/\s+/);
  if (words.length <= 1) {
    return [trimmed];
  }
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function buildRadarVertices(stats: PersonaStat[]): RadarVertex[] {
  const count = Math.max(stats.length, 3);
  return stats.map((stat, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const clampedValue = Math.max(10, Math.min(100, stat.value));
    const dataR = (clampedValue / 100) * RADAR_RADIUS;

    let textAnchor: 'start' | 'middle' | 'end' = 'middle';
    let labelX = RADAR_CX + RADAR_LABEL_RADIUS * cos;
    let labelY = RADAR_CY + RADAR_LABEL_RADIUS * sin;

    if (Math.abs(cos) < 0.22) {
      textAnchor = 'middle';
      labelY += sin < 0 ? -12 : 14;
    } else if (cos > 0) {
      textAnchor = 'start';
      labelX += 4;
      labelY += sin > 0.4 ? 6 : 0;
    } else {
      textAnchor = 'end';
      labelX -= 4;
      labelY += sin > 0.4 ? 6 : 0;
    }

    return {
      stat,
      angle,
      cos,
      sin,
      outerX: RADAR_CX + RADAR_RADIUS * cos,
      outerY: RADAR_CY + RADAR_RADIUS * sin,
      dataX: RADAR_CX + dataR * cos,
      dataY: RADAR_CY + dataR * sin,
      labelX,
      labelY,
      textAnchor,
    };
  });
}

function buildRingPolygonPoints(count: number, percent: number): string {
  const r = (percent / 100) * RADAR_RADIUS;
  const pts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const x = RADAR_CX + r * Math.cos(angle);
    const y = RADAR_CY + r * Math.sin(angle);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function isGithubOrgPath(value: string): boolean {
  return /^github\.com\/[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)?$/i.test(value.trim());
}

export function BioSection() {
  const { locale, pick } = useLanguage();
  const { bio, githubUsername } = portfolioConfig;
  const [activeStatKey, setActiveStatKey] = useState<string | null>(null);

  const stats = bio.personaStats;
  const vertices = buildRadarVertices(stats);
  const dataPolygonPoints = vertices
    .map((v) => `${v.dataX.toFixed(1)},${v.dataY.toFixed(1)}`)
    .join(' ');
  const highestRank = stats.reduce((max, item) => Math.max(max, item.rank), 0);

  const cleanUsername = githubUsername.trim();
  const githubProfileUrl = cleanUsername
    ? `https://github.com/${encodeURIComponent(cleanUsername)}`
    : '';
  const educationList = bio.education ?? [];
  const mottoText = bio.motto?.trim() ?? '';

  const copy =
    locale === 'id'
      ? {
          badge: '01 // STATUS',
          heading: 'Profil Developer',
          jpTag: 'ステータス',
          codenameLabel: 'KODE NAMA',
          mottoLabel: 'MOTTO',
          statsTitle: 'Statistik Persona',
          statsJp: '人間パラメータ',
          statsHint: 'Sorot atau klik parameter untuk inspeksi',
          radarAria: 'Diagram radar statistik Persona 5 sumbu',
          profileBrief: 'TENTANG SAYA //',
          educationHeading: 'Pendidikan',
          educationJp: '学歴',
          majorLabel: 'Jurusan',
          journeyHeading: 'Pengalaman',
          journeyJp: '経験',
          githubProfileLabel: 'Lihat GitHub',
          ctaProjects: 'Lihat Proyek',
          ctaSocial: 'Tautan Sosmed',
          rankPrefix: 'RANK',
        }
      : {
          badge: '01 // STATUS',
          heading: 'Developer Profile',
          jpTag: 'ステータス',
          codenameLabel: 'CODENAME',
          mottoLabel: 'MOTTO',
          statsTitle: 'Persona Parameters',
          statsJp: '人間パラメータ',
          statsHint: 'Hover or select a stat to inspect',
          radarAria: 'Five-axis Persona social stats radar chart',
          profileBrief: 'ABOUT ME //',
          educationHeading: 'Education',
          educationJp: '学歴',
          majorLabel: 'Major',
          journeyHeading: 'Experience',
          journeyJp: '経験',
          githubProfileLabel: 'View GitHub',
          ctaProjects: 'Explore Projects',
          ctaSocial: 'Social Links',
          rankPrefix: 'RANK',
        };

  return (
    <section id="bio" className="bio-section" aria-labelledby="bio-heading">
      <div className="bio-bg-decor" aria-hidden="true">
        <span className="bio-shard bio-shard--one" />
        <span className="bio-shard bio-shard--two" />
        <span className="bio-shard bio-shard--three" />
        <span className="bio-top-ribbon" />
      </div>

      <div className="bio-container">
        <header className="bio-header">
          <div className="bio-header-main">
            <div className="bio-badge-row">
              <span className="bio-section-badge">
                <span className="bio-section-badge-inner">{copy.badge}</span>
              </span>
              <span className="bio-jp-tag" lang="ja">
                {copy.jpTag}
              </span>
            </div>
            <h2 id="bio-heading" className="bio-title">
              {copy.heading}
              <span className="bio-title-slash" aria-hidden="true" />
            </h2>
          </div>

          <div className="bio-availability-pill" role="status">
            <span className="bio-availability-dot" aria-hidden="true" />
            <span className="bio-availability-text">{pick(bio.availability)}</span>
          </div>
        </header>

        <div className="bio-split">
          {/* Left Column: Deep Cobalt / Electric Blue Persona 3 Reload Status Monolith */}
          <aside className="bio-status-panel" aria-label={copy.statsTitle}>
            <div className="bio-status-caustic" aria-hidden="true" />
            <div className="bio-status-halftone" aria-hidden="true" />
            <span className="bio-status-watermark" aria-hidden="true">
              {bio.codename}
            </span>

            <div className="bio-status-content">
              <div className="bio-identity-top">
                <div className="bio-codename-wrap">
                  <span className="bio-codename-triangle" aria-hidden="true" />
                  <span className="bio-codename-chip">
                    <span className="bio-codename-prefix">{copy.codenameLabel}</span>
                    <strong className="bio-codename-value">{bio.codename}</strong>
                  </span>
                </div>
                <span className="bio-sync-tag" aria-hidden="true">
                  P3 // SYNC
                </span>
              </div>

              <div className="bio-identity-body">
                <h3 className="bio-fullname">{bio.fullName}</h3>
                <p className="bio-role">{pick(bio.role)}</p>
                <p className="bio-location">
                  <svg
                    className="bio-location-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                    <circle cx="12" cy="10" r="2.4" />
                  </svg>
                  <span>{bio.location}</span>
                </p>
              </div>

              {/* Persona Quote Motto Badge */}
              {mottoText && (
                <blockquote className="bio-motto-badge">
                  <span className="bio-motto-kicker">
                    <span className="bio-motto-kicker-slash" aria-hidden="true" />
                    {copy.mottoLabel}
                  </span>
                  <p className="bio-motto-text">“{mottoText}”</p>
                </blockquote>
              )}

              {/* Persona Social Stats Radar Card */}
              <div className="bio-radar-frame">
                <div className="bio-radar-header">
                  <div>
                    <span className="bio-radar-title">{copy.statsTitle}</span>
                    <span className="bio-radar-hint">{copy.statsHint}</span>
                  </div>
                  <span className="bio-radar-jp" lang="ja">
                    {copy.statsJp}
                  </span>
                </div>

                <div className="bio-radar-svg-wrap">
                  <svg
                    className="bio-radar-svg"
                    viewBox="0 0 440 340"
                    role="img"
                    aria-label={copy.radarAria}
                  >
                    <title>{copy.radarAria}</title>
                    <defs>
                      <radialGradient id="bio-radar-ambient" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#24e5ff" stopOpacity="0.32" />
                        <stop offset="65%" stopColor="#00b8ff" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="#040d26" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="bio-radar-fill" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#24e5ff" stopOpacity="0.56" />
                        <stop offset="55%" stopColor="#00b8ff" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#3b62ff" stopOpacity="0.48" />
                      </linearGradient>
                      <filter id="bio-radar-glow" x="-25%" y="-25%" width="150%" height="150%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    <circle
                      cx={RADAR_CX}
                      cy={RADAR_CY}
                      r={RADAR_RADIUS + 20}
                      fill="url(#bio-radar-ambient)"
                    />

                    {RADAR_RINGS.map((ring) => (
                      <polygon
                        key={ring}
                        points={buildRingPolygonPoints(Math.max(stats.length, 3), ring)}
                        className={
                          ring === 100
                            ? 'bio-radar-ring bio-radar-ring--outer'
                            : ring === 60
                              ? 'bio-radar-ring bio-radar-ring--dashed'
                              : 'bio-radar-ring'
                        }
                      />
                    ))}

                    {vertices.map((vertex) => {
                      const isActive = activeStatKey === vertex.stat.key;
                      return (
                        <line
                          key={`spoke-${vertex.stat.key}`}
                          x1={RADAR_CX}
                          y1={RADAR_CY}
                          x2={vertex.outerX}
                          y2={vertex.outerY}
                          className={`bio-radar-spoke${isActive ? ' is-active' : ''}`}
                        />
                      );
                    })}

                    <polygon
                      points={dataPolygonPoints}
                      fill="url(#bio-radar-fill)"
                      stroke="#24e5ff"
                      strokeWidth="2.4"
                      strokeLinejoin="round"
                      filter="url(#bio-radar-glow)"
                      className="bio-radar-polygon"
                    />

                    <polygon
                      points={`${RADAR_CX},${RADAR_CY - 6} ${RADAR_CX + 6},${RADAR_CY} ${RADAR_CX},${RADAR_CY + 6} ${RADAR_CX - 6},${RADAR_CY}`}
                      className="bio-radar-center"
                    />

                    {vertices.map((vertex) => {
                      const isActive = activeStatKey === vertex.stat.key;
                      const isPeak = vertex.stat.rank === highestRank && highestRank > 0;
                      const labelLines = splitRadarLabel(pick(vertex.stat.label));
                      const rankOffsetY = labelLines.length > 1 ? 26 : 14;

                      return (
                        <g
                          key={vertex.stat.key}
                          className={`bio-radar-node${isActive ? ' is-active' : ''}`}
                          onMouseEnter={() => setActiveStatKey(vertex.stat.key)}
                          onMouseLeave={() => setActiveStatKey(null)}
                          onClick={() =>
                            setActiveStatKey((prev) =>
                              prev === vertex.stat.key ? null : vertex.stat.key,
                            )
                          }
                        >
                          {isActive && (
                            <circle
                              cx={vertex.dataX}
                              cy={vertex.dataY}
                              r="12"
                              className="bio-radar-pulse-ring"
                            />
                          )}
                          <circle
                            cx={vertex.dataX}
                            cy={vertex.dataY}
                            r={isActive ? 6 : 4.5}
                            className={`bio-radar-dot${isPeak ? ' is-peak' : ''}`}
                          />
                          <circle
                            cx={vertex.dataX}
                            cy={vertex.dataY}
                            r="16"
                            fill="transparent"
                            className="bio-radar-hit"
                          />

                          <text
                            x={vertex.labelX}
                            y={vertex.labelY - (labelLines.length > 1 ? 6 : 0)}
                            textAnchor={vertex.textAnchor}
                            className={`bio-radar-axis-label${isActive ? ' is-active' : ''}`}
                          >
                            {labelLines.map((line, idx) => (
                              <tspan
                                key={`${vertex.stat.key}-line-${idx}`}
                                x={vertex.labelX}
                                dy={idx === 0 ? '0' : '1.15em'}
                              >
                                {line}
                              </tspan>
                            ))}
                          </text>

                          <text
                            x={vertex.labelX}
                            y={vertex.labelY + rankOffsetY}
                            textAnchor={vertex.textAnchor}
                            className={`bio-radar-rank-label${isPeak ? ' is-peak' : ''}${isActive ? ' is-active' : ''}`}
                          >
                            {`${copy.rankPrefix} ${vertex.stat.rank}`}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="bio-stat-bars">
                  {stats.map((stat) => {
                    const isActive = activeStatKey === stat.key;
                    const clamped = Math.max(0, Math.min(100, stat.value));
                    return (
                      <button
                        key={stat.key}
                        type="button"
                        className={`bio-stat-row${isActive ? ' is-active' : ''}`}
                        aria-pressed={isActive}
                        onMouseEnter={() => setActiveStatKey(stat.key)}
                        onMouseLeave={() => setActiveStatKey(null)}
                        onFocus={() => setActiveStatKey(stat.key)}
                        onBlur={() => setActiveStatKey(null)}
                        onClick={() =>
                          setActiveStatKey((prev) => (prev === stat.key ? null : stat.key))
                        }
                      >
                        <span className="bio-stat-row-top">
                          <span className="bio-stat-name">{pick(stat.label)}</span>
                          <span className="bio-stat-meta">
                            <span className="bio-stat-rank">
                              {copy.rankPrefix} {stat.rank}
                            </span>
                            <span className="bio-stat-val">{clamped}%</span>
                          </span>
                        </span>
                        <span className="bio-stat-track" aria-hidden="true">
                          <span
                            className="bio-stat-fill"
                            style={{ width: `${clamped}%` }}
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Highlights Strip */}
              <dl
                className={`bio-highlights${
                  bio.highlights.length === 4 ? ' bio-highlights--four' : ''
                }`}
              >
                {bio.highlights.map((item, idx) => (
                  <div key={`${item.value}-${idx}`} className="bio-highlight-card">
                    <dd className="bio-highlight-value">{item.value}</dd>
                    <dt className="bio-highlight-label">{pick(item.label)}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {/* Right Column: Crisp White Editorial Persona Card with Education + Experience */}
          <article className="bio-editorial-panel">
            <div className="bio-editorial-slash-bar" aria-hidden="true" />
            <div className="bio-editorial-shards" aria-hidden="true">
              <span className="bio-editorial-crystal bio-editorial-crystal--a" />
              <span className="bio-editorial-crystal bio-editorial-crystal--b" />
            </div>

            <div className="bio-editorial-inner">
              <div className="bio-brief-tag">{copy.profileBrief}</div>

              <h3 className="bio-editorial-headline">{pick(bio.headline)}</h3>

              <div className="bio-paragraphs">
                {bio.paragraphs.map((paragraph, idx) => (
                  <p key={`bio-p-${idx}`} className="bio-paragraph">
                    {pick(paragraph)}
                  </p>
                ))}
              </div>

              {/* Dedicated Pendidikan / Education Block */}
              {educationList.length > 0 && (
                <div className="bio-education" aria-labelledby="bio-education-heading">
                  <div className="bio-subblock-head">
                    <div className="bio-subblock-title-wrap">
                      <span className="bio-subblock-icon" aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M22 10 12 5 2 10l10 5 10-5Z" />
                          <path d="M6 12v5c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-5" />
                        </svg>
                      </span>
                      <h4 id="bio-education-heading" className="bio-subblock-title">
                        {copy.educationHeading}
                      </h4>
                    </div>
                    <span className="bio-subblock-jp" lang="ja">
                      {copy.educationJp}
                    </span>
                  </div>

                  <div className="bio-education-list">
                    {educationList.map((edu, idx) => (
                      <div key={`${edu.institution}-${idx}`} className="bio-edu-card">
                        <div className="bio-edu-card-top">
                          <h5 className="bio-edu-institution">{edu.institution}</h5>
                          <span className="bio-edu-period">{pick(edu.period)}</span>
                        </div>

                        <div className="bio-edu-meta">
                          <span className="bio-edu-degree">{pick(edu.degree)}</span>
                          <span className="bio-edu-major">
                            <span className="bio-edu-major-label">{copy.majorLabel}:</span>{' '}
                            {pick(edu.major)}
                          </span>
                        </div>

                        <p className="bio-edu-summary">{pick(edu.summary)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clearly Separated Pengalaman / Experience Block */}
              <div className="bio-journey" aria-labelledby="bio-experience-heading">
                <div className="bio-subblock-head">
                  <div className="bio-subblock-title-wrap">
                    <span className="bio-subblock-icon bio-subblock-icon--exp" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="7" width="18" height="13" rx="2" />
                        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M3 13h18" />
                      </svg>
                    </span>
                    <h4 id="bio-experience-heading" className="bio-subblock-title">
                      {copy.journeyHeading}
                    </h4>
                    <span className="bio-subblock-jp" lang="ja">
                      {copy.journeyJp}
                    </span>
                  </div>

                  {githubProfileUrl && (
                    <a
                      href={githubProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bio-github-chip"
                      aria-label={`${copy.githubProfileLabel} (${cleanUsername})`}
                    >
                      <svg
                        className="bio-github-chip-icon"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
                      </svg>
                      <span>github.com/{cleanUsername}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>

                <ol className="bio-journey-list">
                  {bio.journey.map((entry, idx) => {
                    const orgIsGithub = isGithubOrgPath(entry.org);
                    return (
                      <li
                        key={`${entry.period}-${entry.org}-${idx}`}
                        className={`bio-journey-item${idx === 0 ? ' is-current' : ''}`}
                      >
                        <span className="bio-journey-marker" aria-hidden="true" />
                        <div className="bio-journey-card">
                          <div className="bio-journey-meta">
                            <span className="bio-journey-period">{entry.period}</span>
                            {orgIsGithub ? (
                              <a
                                href={`https://${entry.org.trim()}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bio-journey-org bio-journey-org--link"
                              >
                                {entry.org} ↗
                              </a>
                            ) : (
                              <span className="bio-journey-org">{entry.org}</span>
                            )}
                          </div>
                          <h5 className="bio-journey-role">{pick(entry.role)}</h5>
                          <p className="bio-journey-summary">{pick(entry.summary)}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Quick Jump Links */}
              <div className="bio-actions">
                <a href="#projects" className="bio-cta bio-cta--primary">
                  <span className="bio-cta-label">{copy.ctaProjects}</span>
                  <svg
                    className="bio-cta-arrow"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 5 7 7-7 7" />
                  </svg>
                </a>

                <a href="#social" className="bio-cta bio-cta--secondary">
                  <span className="bio-cta-label">{copy.ctaSocial}</span>
                  <svg
                    className="bio-cta-arrow"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 5 7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
