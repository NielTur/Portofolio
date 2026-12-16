import { useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import { ChevronDownIcon, ExternalLinkIcon, GitHubIcon } from '../Icons/Icons';
import type { SkillProficiency } from '../../types/portfolio';
import './TechStackSection.css';

const INITIAL_VISIBLE = 5;

interface ProficiencyMeta {
  tier: SkillProficiency;
  label: { en: string; id: string };
  description: { en: string; id: string };
  filledBars: number;
}

const PROFICIENCY_SCALE: readonly ProficiencyMeta[] = [
  {
    tier: 'practical',
    label: { en: 'Practical Experience', id: 'Pengalaman Praktis' },
    description: {
      en: 'Used to build and maintain core features in completed or active projects.',
      id: 'Digunakan untuk membangun dan merawat fitur utama di proyek selesai maupun aktif.',
    },
    filledBars: 3,
  },
  {
    tier: 'working',
    label: { en: 'Working Knowledge', id: 'Pemahaman Kerja' },
    description: {
      en: 'Comfortable implementing features, reading docs, and integrating into real apps.',
      id: 'Nyaman menulis fitur, membaca dokumentasi, dan mengintegrasikan ke aplikasi nyata.',
    },
    filledBars: 2,
  },
  {
    tier: 'familiar',
    label: { en: 'Familiar', id: 'Mengenal Dasar' },
    description: {
      en: 'Understand foundational concepts through coursework, study, and small exercises.',
      id: 'Memahami konsep dasar melalui perkuliahan, studi mandiri, dan latihan kecil.',
    },
    filledBars: 1,
  },
] as const;

const PROFICIENCY_MAP: Record<SkillProficiency, ProficiencyMeta> = {
  practical: PROFICIENCY_SCALE[0],
  working: PROFICIENCY_SCALE[1],
  familiar: PROFICIENCY_SCALE[2],
};

function TierBars({ filled, tier }: { filled: number; tier: SkillProficiency }) {
  return (
    <span className={`ts-bars ts-bars--${tier}`} aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span key={n} className={`ts-bar${n <= filled ? ' is-filled' : ''}`} />
      ))}
    </span>
  );
}

function SkillIcon({ iconKey }: { iconKey: string }) {
  const key = iconKey.trim().toLowerCase();

  switch (key) {
    case 'php':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="10" ry="6.2" stroke="currentColor" strokeWidth="1.7" />
          <path d="M5.4 14.4 6.3 9.6h1.9a1.45 1.45 0 0 1 0 2.9H5.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10.5 14.4 11.4 9.6M13.6 14.4l.9-4.8M11 12h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M15.7 14.4 16.6 9.6h1.9a1.45 1.45 0 0 1 0 2.9h-2.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'laravel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3.5 6.2 7 4.2l3.5 2v6.6l3.5 2v-4l3.5-2 3 1.7v4.1L14 18.4l-3.5 2-7-4V6.2Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <path d="M3.5 6.2 7 8.2l3.5-2M7 8.2v6.6l3.5 2M14 10.8l3.5 2 3-1.7M17.5 12.8v3.6M10.5 16.8l3.5-2" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'mysql':
    case 'sql':
    case 'database':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="10.5" cy="6" rx="6.5" ry="2.6" stroke="currentColor" strokeWidth="1.7" />
          <path d="M4 6v11.5C4 19 6.9 20.2 10.5 20.2S17 19 17 17.5V6" stroke="currentColor" strokeWidth="1.7" />
          <path d="M4 11.7c0 1.5 2.9 2.6 6.5 2.6s6.5-1.1 6.5-2.6" stroke="currentColor" strokeWidth="1.55" />
          <path d="M18.8 7.5c1.8 1.2 2.4 3.2 1.4 5.2-.5 1-.9 1.7-.4 2.8" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        </svg>
      );
    case 'javascript':
    case 'js':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10.4 9.8v5.7a2 2 0 0 1-2 2c-.9 0-1.5-.4-1.9-1.1" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
          <path d="M17.6 11.6c-.4-.8-1.1-1.2-2.1-1.2-1.2 0-2 .6-2 1.6 0 2.1 4.2 1.1 4.2 3.4 0 1.1-.9 1.8-2.2 1.8-1.2 0-2-.5-2.4-1.3" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
        </svg>
      );
    case 'html':
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 3.5h16l-1.5 14.6L12 20.5 5.5 18.1 4 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16 7.8H8.6l.4 3.6h6.4l-.6 4.1-2.8.9-2.8-.9-.2-1.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'dart':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6.2 6.2 14 3.5 20.5 10v7.8l-2.8 2.7H10L3.5 14V8.8l2.7-2.6Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M6.2 6.2h7.6l6.7 6.7M6.2 6.2l11.5 11.5M6.2 6.2v7.6l3.8 6.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M13.8 3 4.8 12l2.9 2.9L19.6 3h-5.8Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <path d="M13.8 11.1 9.2 15.7l4.6 4.8h5.8l-4.7-4.8 4.7-4.6h-5.8Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="7" cy="6" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17" cy="8" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="7" cy="18" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7 8.3v7.4M17 10.3c0 3.2-2.6 4.7-7.7 4.7H7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'github':
      return <GitHubIcon size={22} />;
    case 'vscode':
    case 'vs-code':
    case 'visual-studio-code':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M16.8 3.2 21 5.2v13.6l-4.2 2-7.8-7.2L4.9 17 3 15.8l3.7-3.8L3 8.2 4.9 7 9 10.4l7.8-7.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M16.8 8.3 12.1 12l4.7 3.7V8.3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'antigravity':
    case 'google-antigravity':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 3.2 5.4 19.2l3.1-1.3L12 9.4l3.5 8.5 3.1 1.3L12 3.2Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
          <ellipse cx="12" cy="14.5" rx="8.6" ry="3" stroke="currentColor" strokeWidth="1.45" transform="rotate(-14 12 14.5)" />
          <circle cx="12" cy="14.2" r="1.35" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5 21 12l-9 9.5L3 12 12 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="m9.5 9.8-2.2 2.2 2.2 2.2M14.5 9.8l2.2 2.2-2.2 2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function TechStackSection() {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.02,
    rootMargin: '0px 0px -20px 0px',
  });
  const [showAll, setShowAll] = useState(false);

  const allSkills = portfolioConfig.skills;
  const canExpand = allSkills.length > INITIAL_VISIBLE;
  const visibleSkills = showAll ? allSkills : allSkills.slice(0, INITIAL_VISIBLE);
  const hiddenCount = Math.max(0, allSkills.length - INITIAL_VISIBLE);

  const copy =
    locale === 'id'
      ? {
          badge: '03 // TECH STACK',
          heading: 'Teknologi Utama',
          jpTag: 'スキル',
          subtitle: 'Lima teknologi inti untuk backend & web; klik Lihat Semua untuk seluruh stack.',
          scaleTitle: 'SKALA KEMAMPUAN',
          scaleSub: 'Tingkatan kualitatif berdasarkan pengalaman langsung',
          usedIn: 'Digunakan di',
          showAll: `Lihat Semua (${allSkills.length})`,
          showFewer: 'Tampilkan Lebih Sedikit',
        }
      : {
          badge: '03 // TECH STACK',
          heading: 'Core Tech Stack',
          jpTag: 'スキル',
          subtitle: 'Five core technologies for backend & web; expand to view the full toolkit.',
          scaleTitle: 'PROFICIENCY SCALE',
          scaleSub: 'Qualitative tiers based on direct experience',
          usedIn: 'Used in',
          showAll: `View All (${allSkills.length})`,
          showFewer: 'Show Fewer',
        };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`ts-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="skills-heading"
    >
      <div className="ts-container">
        <header className="ts-header">
          <div className="ts-header-main">
            <div className="ts-badge-row">
              <span className="ts-section-badge">
                <span className="ts-section-badge-inner">{copy.badge}</span>
              </span>
              <span className="ts-jp-tag" lang="ja">
                {copy.jpTag}
              </span>
            </div>
            <h2 id="skills-heading" className="ts-title">
              {copy.heading}
              <span className="ts-title-slash" aria-hidden="true" />
            </h2>
          </div>
          <p className="ts-subtitle">{copy.subtitle}</p>
        </header>

        {/* Compact Qualitative Proficiency Scale */}
        <div className="ts-scale" aria-label={copy.scaleTitle}>
          <div className="ts-scale-head">
            <span className="ts-scale-title">{copy.scaleTitle}</span>
            <span className="ts-scale-sub">{copy.scaleSub}</span>
          </div>
          <div className="ts-scale-grid">
            {PROFICIENCY_SCALE.map((item) => (
              <div key={item.tier} className={`ts-scale-item ts-scale-item--${item.tier}`}>
                <div className="ts-scale-item-top">
                  <TierBars filled={item.filledBars} tier={item.tier} />
                  <span className="ts-scale-item-label">{pick(item.label)}</span>
                </div>
                <p className="ts-scale-item-desc">{pick(item.description)}</p>
              </div>
            ))}
          </div>
        </div>

        <ul className="ts-grid" aria-label={copy.heading}>
          {visibleSkills.map((skill, idx) => {
            const profMeta = skill.proficiency ? PROFICIENCY_MAP[skill.proficiency] : null;
            return (
              <li
                key={skill.id}
                className="ts-card"
                style={{ transitionDelay: `${Math.min(idx * 35, 180)}ms` }}
              >
                <div className="ts-card-top">
                  <span className="ts-card-icon">
                    <SkillIcon iconKey={skill.iconKey} />
                  </span>
                  <span className="ts-card-index" aria-hidden="true">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="ts-card-name">{skill.name}</h3>

                {profMeta && (
                  <span className={`ts-tier-pill ts-tier-pill--${profMeta.tier}`}>
                    <TierBars filled={profMeta.filledBars} tier={profMeta.tier} />
                    <span>{pick(profMeta.label)}</span>
                  </span>
                )}

                <p className="ts-card-summary">{pick(skill.summary)}</p>

                {skill.projects.length > 0 && (
                  <div className="ts-card-projects" aria-label={`${copy.usedIn} ${skill.name}`}>
                    {skill.projects.map((proj) => {
                      const isExternal = proj.external || /^https?:\/\//i.test(proj.to);
                      if (isExternal) {
                        return (
                          <a
                            key={`${skill.id}-${proj.label}`}
                            href={proj.to}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ts-project-chip"
                          >
                            <span>{proj.label}</span>
                            <ExternalLinkIcon size={10} />
                          </a>
                        );
                      }
                      return (
                        <RouteLink
                          key={`${skill.id}-${proj.label}`}
                          to={proj.to}
                          className="ts-project-chip"
                        >
                          <span>{proj.label}</span>
                        </RouteLink>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {canExpand && (
          <div className="ts-expand-bar">
            <span className="ts-expand-line" aria-hidden="true" />
            <button
              type="button"
              className="ts-expand-btn"
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
            >
              <span className="ts-expand-btn__inner">
                <span>{showAll ? copy.showFewer : copy.showAll}</span>
                {!showAll && <span className="ts-expand-badge">+{hiddenCount}</span>}
                <ChevronDownIcon
                  size={14}
                  className={`ts-expand-chevron${showAll ? ' is-expanded' : ''}`}
                />
              </span>
            </button>
            <span className="ts-expand-line" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
