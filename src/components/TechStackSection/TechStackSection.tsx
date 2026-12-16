import { useMemo, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import { ArrowRightIcon, ExternalLinkIcon, GitHubIcon } from '../Icons/Icons';
import type { SkillCategory, SkillItem, SkillProficiency } from '../../types/portfolio';
import './TechStackSection.css';

type FilterCategory = 'all' | SkillCategory;

interface CategoryMeta {
  id: FilterCategory;
  label: { en: string; id: string };
  subLabel: { en: string; id: string };
  watermark: string;
}

const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'all',
    label: { en: 'All Skills', id: 'Semua' },
    subLabel: { en: 'Complete Toolkit', id: 'Seluruh Stack' },
    watermark: 'SKILLS',
  },
  {
    id: 'languages',
    label: { en: 'Programming Languages', id: 'Bahasa Pemrograman' },
    subLabel: { en: 'Core Syntax & Logic', id: 'Sintaks & Logika Inti' },
    watermark: 'CODE',
  },
  {
    id: 'frameworks',
    label: { en: 'Frameworks', id: 'Framework' },
    subLabel: { en: 'Web & Cross-Platform', id: 'Web & Lintas Platform' },
    watermark: 'STACK',
  },
  {
    id: 'database',
    label: { en: 'Database Management', id: 'Manajemen Basis Data' },
    subLabel: { en: 'Schema & Queries', id: 'Skema & Kueri' },
    watermark: 'DATA',
  },
  {
    id: 'tools',
    label: { en: 'Development Tools', id: 'Perkakas Pengembangan' },
    subLabel: { en: 'Workflow & Editors', id: 'Alur Kerja & Editor' },
    watermark: 'TOOLS',
  },
] as const;

const CATEGORY_TAG_TEXT: Record<SkillCategory, { en: string; id: string }> = {
  languages: { en: 'Language', id: 'Bahasa' },
  frameworks: { en: 'Framework', id: 'Framework' },
  database: { en: 'Database', id: 'Basis Data' },
  tools: { en: 'Tool', id: 'Perkakas' },
};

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
      en: 'Comfortable implementing features, reading docs, and integrating into multi-file apps.',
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

function SkillIcon({ iconKey }: { iconKey: string }) {
  const key = iconKey.trim().toLowerCase();

  switch (key) {
    case 'laravel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3.5 6.2 7 4.2l3.5 2v6.6l3.5 2v-4l3.5-2 3 1.7v4.1L14 18.4l-3.5 2-7-4V6.2Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 6.2 7 8.2l3.5-2M7 8.2v6.6l3.5 2M14 10.8l3.5 2 3-1.7M17.5 12.8v3.6M10.5 16.8l3.5-2"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'php':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="10" ry="6.2" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M5.4 14.4 6.3 9.6h1.9a1.45 1.45 0 0 1 0 2.9H5.8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 14.4 11.4 9.6M13.6 14.4l.9-4.8M11 12h3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M15.7 14.4 16.6 9.6h1.9a1.45 1.45 0 0 1 0 2.9h-2.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'mysql':
    case 'sql':
    case 'database':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="10.5" cy="6" rx="6.5" ry="2.6" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M4 6v11.5C4 19 6.9 20.2 10.5 20.2S17 19 17 17.5V6"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M4 11.7c0 1.5 2.9 2.6 6.5 2.6s6.5-1.1 6.5-2.6"
            stroke="currentColor"
            strokeWidth="1.55"
          />
          <path
            d="M18.8 7.5c1.8 1.2 2.4 3.2 1.4 5.2-.5 1-.9 1.7-.4 2.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'javascript':
    case 'js':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M10.4 9.8v5.7a2 2 0 0 1-2 2c-.9 0-1.5-.4-1.9-1.1"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <path
            d="M17.6 11.6c-.4-.8-1.1-1.2-2.1-1.2-1.2 0-2 .6-2 1.6 0 2.1 4.2 1.1 4.2 3.4 0 1.1-.9 1.8-2.2 1.8-1.2 0-2-.5-2.4-1.3"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'html':
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 3.5h16l-1.5 14.6L12 20.5 5.5 18.1 4 3.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M16 7.8H8.6l.4 3.6h6.4l-.6 4.1-2.8.9-2.8-.9-.2-1.8"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'dart':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6.2 6.2 14 3.5 20.5 10v7.8l-2.8 2.7H10L3.5 14V8.8l2.7-2.6Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M6.2 6.2h7.6l6.7 6.7M6.2 6.2l11.5 11.5M6.2 6.2v7.6l3.8 6.7"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M13.8 3 4.8 12l2.9 2.9L19.6 3h-5.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M13.8 11.1 9.2 15.7l4.6 4.8h5.8l-4.7-4.8 4.7-4.6h-5.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'github':
      return <GitHubIcon size={22} />;

    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="7" cy="6" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17" cy="8" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="7" cy="18" r="2.3" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M7 8.3v7.4M17 10.3c0 3.2-2.6 4.7-7.7 4.7H7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'vscode':
    case 'vs-code':
    case 'visual-studio-code':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M16.8 3.2 21 5.2v13.6l-4.2 2-7.8-7.2L4.9 17 3 15.8l3.7-3.8L3 8.2 4.9 7 9 10.4l7.8-7.2Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16.8 8.3 12.1 12l4.7 3.7V8.3Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'antigravity':
    case 'google-antigravity':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.2 5.4 19.2l3.1-1.3L12 9.4l3.5 8.5 3.1 1.3L12 3.2Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <ellipse
            cx="12"
            cy="14.5"
            rx="8.6"
            ry="3"
            stroke="currentColor"
            strokeWidth="1.45"
            transform="rotate(-14 12 14.5)"
          />
          <circle cx="12" cy="14.2" r="1.35" fill="currentColor" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5 21 12l-9 9.5L3 12 12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="m9.5 9.8-2.2 2.2 2.2 2.2M14.5 9.8l2.2 2.2-2.2 2.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
  const { skills } = portfolioConfig;

  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      all: skills.length,
      languages: 0,
      frameworks: 0,
      database: 0,
      tools: 0,
    };
    for (const skill of skills) {
      counts[skill.category] += 1;
    }
    return counts;
  }, [skills]);

  const visibleCategories = useMemo(
    () =>
      CATEGORIES.filter((cat) =>
        cat.id === 'all' ? skills.length > 0 : categoryCounts[cat.id] > 0,
      ),
    [categoryCounts, skills.length],
  );

  const effectiveCategory: FilterCategory =
    activeCategory === 'all' || categoryCounts[activeCategory] > 0 ? activeCategory : 'all';

  const filteredSkills = useMemo<SkillItem[]>(() => {
    if (effectiveCategory === 'all') {
      return skills;
    }
    return skills.filter((skill) => skill.category === effectiveCategory);
  }, [effectiveCategory, skills]);

  const activeCategoryMeta =
    visibleCategories.find((cat) => cat.id === effectiveCategory) ??
    visibleCategories[0] ??
    CATEGORIES[0];

  const copy =
    locale === 'id'
      ? {
          badge: '02 // KEAHLIAN TEKNIS',
          heading: 'Keahlian Teknis & Perkakas',
          subtitle:
            'Bahasa pemrograman, framework, basis data, dan perkakas yang digunakan pada perkuliahan dan proyek nyata — dikelompokkan secara kualitatif tanpa persentase semu.',
          categoryRailLabel: 'KATEGORI',
          countSuffix: 'TEKNOLOGI',
          categoryGroupAria: 'Filter keahlian teknis berdasarkan kategori',
          legendTitle: 'Skala Kemampuan',
          legendNote: 'Tingkatan kualitatif berdasarkan pengalaman langsung',
          usedInLabel: 'Digunakan di',
          dailyWorkflow: 'Alur kerja harian',
          emptyMessage: 'Belum ada teknologi pada kategori ini.',
        }
      : {
          badge: '02 // TECHNICAL SKILLS',
          heading: 'Technical Skills & Tools',
          subtitle:
            'Core languages, frameworks, database technology, and development tools used across coursework and real projects — rated qualitatively without arbitrary percentages.',
          categoryRailLabel: 'CATEGORIES',
          countSuffix: 'SKILLS',
          categoryGroupAria: 'Filter technical skills by category',
          legendTitle: 'Proficiency Scale',
          legendNote: 'Qualitative tiers grounded in hands-on project usage',
          usedInLabel: 'Used in',
          dailyWorkflow: 'Daily workflow',
          emptyMessage: 'No skills listed in this category yet.',
        };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={`stack-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="skills-heading"
    >
      <div className="stack-bg-decor" aria-hidden="true">
        <div className="stack-bg-caustic" />
        <div className="stack-bg-halftone" />
        <div className="stack-bg-slash stack-bg-slash--primary" />
        <div className="stack-bg-slash stack-bg-slash--accent" />
        <span key={activeCategoryMeta.id} className="stack-watermark">
          {activeCategoryMeta.watermark}
        </span>
      </div>

      <div className="stack-container">
        <header className="stack-header">
          <div className="stack-header-main">
            <div className="stack-badge-row">
              <span className="stack-section-badge">
                <span className="stack-section-badge-inner">{copy.badge}</span>
              </span>
            </div>
            <h2 id="skills-heading" className="stack-title">
              {copy.heading}
              <span className="stack-title-slash" aria-hidden="true" />
            </h2>
            <p className="stack-subtitle">{copy.subtitle}</p>
          </div>

          <div className="stack-counter-chip" aria-live="polite">
            <span className="stack-counter-num">{filteredSkills.length}</span>
            <span className="stack-counter-sep">/</span>
            <span className="stack-counter-total">{skills.length}</span>
            <span className="stack-counter-label">{copy.countSuffix}</span>
          </div>
        </header>

        <div className="stack-workspace">
          {/* Left / Top Angled Category Filter Rail */}
          <aside className="stack-command-rail" aria-label={copy.categoryGroupAria}>
            <div className="stack-rail-head">
              <span className="stack-rail-label">{copy.categoryRailLabel}</span>
              <span className="stack-rail-count">{String(visibleCategories.length).padStart(2, '0')}</span>
            </div>

            <div className="stack-command-list" role="group" aria-label={copy.categoryGroupAria}>
              {visibleCategories.map((category, idx) => {
                const isActive = effectiveCategory === category.id;
                const count = categoryCounts[category.id];
                const indexLabel = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`stack-cmd-btn${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveCategory(category.id);
                      setSelectedSkillId(null);
                    }}
                  >
                    <span className="stack-cmd-slash-bg" aria-hidden="true" />
                    <span className="stack-cmd-sliver" aria-hidden="true" />
                    <span className="stack-cmd-content">
                      <span className="stack-cmd-index">{indexLabel}</span>
                      <span className="stack-cmd-text">
                        <span className="stack-cmd-name">{pick(category.label)}</span>
                        <span className="stack-cmd-sub">{pick(category.subLabel)}</span>
                      </span>
                      <span className="stack-cmd-count">{count}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="stack-rail-footer" aria-hidden="true">
              <span className="stack-rail-caption">{pick(activeCategoryMeta.subLabel)}</span>
              <span className="stack-rail-rule" />
            </div>
          </aside>

          {/* Right Column: Qualitative Proficiency Scale Legend + Skill Cards Grid */}
          <div className="stack-matrix-col">
            <div className="stack-legend" aria-label={copy.legendTitle}>
              <div className="stack-legend-head">
                <span className="stack-legend-title">{copy.legendTitle}</span>
                <span className="stack-legend-note">{copy.legendNote}</span>
              </div>

              <div className="stack-legend-grid">
                {PROFICIENCY_SCALE.map((entry) => (
                  <div
                    key={entry.tier}
                    className={`stack-legend-item stack-legend-item--${entry.tier}`}
                  >
                    <div className="stack-legend-top">
                      <span className={`stack-tier-dots stack-tier-dots--${entry.tier}`} aria-hidden="true">
                        {[1, 2, 3].map((step) => (
                          <span
                            key={step}
                            className={`stack-tier-dot${step <= entry.filledBars ? ' is-on' : ''}`}
                          />
                        ))}
                      </span>
                      <strong className="stack-legend-label">{pick(entry.label)}</strong>
                    </div>
                    <p className="stack-legend-desc">{pick(entry.description)}</p>
                  </div>
                ))}
              </div>
            </div>

            {filteredSkills.length === 0 ? (
              <div className="stack-empty">{copy.emptyMessage}</div>
            ) : (
              <div className="stack-grid">
                {filteredSkills.map((skill) => {
                  const prof = PROFICIENCY_MAP[skill.proficiency] ?? PROFICIENCY_SCALE[2];
                  const isSelected = selectedSkillId === skill.id;
                  const projectRefs = skill.projects ?? [];

                  return (
                    <article
                      key={skill.id}
                      className={`stack-card stack-card--${skill.proficiency}${
                        isSelected ? ' is-selected' : ''
                      }`}
                      onClick={(event) => {
                        const target = event.target as HTMLElement;
                        if (target.closest('a, button')) {
                          return;
                        }
                        setSelectedSkillId((prev) => (prev === skill.id ? null : skill.id));
                      }}
                    >
                      <span className="stack-card-top-slash" aria-hidden="true" />

                      <div className="stack-card-head">
                        <span className="stack-card-icon">
                          <SkillIcon iconKey={skill.iconKey} />
                        </span>
                        <div className="stack-card-title-group">
                          <h3 className="stack-card-name">{skill.name}</h3>
                          <span className="stack-card-cat">
                            {pick(CATEGORY_TAG_TEXT[skill.category])}
                          </span>
                        </div>
                      </div>

                      <div className="stack-card-prof-row">
                        <span className={`stack-prof-badge stack-prof-badge--${skill.proficiency}`}>
                          <span className="stack-tier-dots" aria-hidden="true">
                            {[1, 2, 3].map((step) => (
                              <span
                                key={step}
                                className={`stack-tier-dot${step <= prof.filledBars ? ' is-on' : ''}`}
                              />
                            ))}
                          </span>
                          <span>{pick(prof.label)}</span>
                        </span>
                      </div>

                      <p className="stack-card-summary">{pick(skill.summary)}</p>

                      <div className="stack-card-foot">
                        <span className="stack-projects-label">{copy.usedInLabel}</span>
                        {projectRefs.length > 0 ? (
                          <div className="stack-projects-list">
                            {projectRefs.map((ref) => {
                              const isExternal =
                                ref.external || /^https?:\/\//i.test(ref.to);
                              if (isExternal) {
                                return (
                                  <a
                                    key={`${skill.id}-${ref.label}`}
                                    href={ref.to}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="stack-project-chip"
                                  >
                                    <span>{ref.label}</span>
                                    <ExternalLinkIcon size={11} />
                                  </a>
                                );
                              }
                              return (
                                <RouteLink
                                  key={`${skill.id}-${ref.label}`}
                                  to={ref.to}
                                  className="stack-project-chip stack-project-chip--internal"
                                >
                                  <span>{ref.label}</span>
                                  <ArrowRightIcon size={12} />
                                </RouteLink>
                              );
                            })}
                          </div>
                        ) : (
                          <span className="stack-projects-empty">{copy.dailyWorkflow}</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
