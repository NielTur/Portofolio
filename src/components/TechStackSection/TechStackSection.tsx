import { useMemo, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import type { SkillCategory, SkillItem } from '../../types/portfolio';
import './TechStackSection.css';

type FilterCategory = 'all' | SkillCategory;

interface CategoryMeta {
  id: FilterCategory;
  index: string;
  label: { en: string; id: string };
  subLabel: { en: string; id: string };
  jp: string;
  watermark: string;
}

const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'all',
    index: '01',
    label: { en: 'ALL', id: 'SEMUA' },
    subLabel: { en: 'Full Arsenal', id: 'Semua Keahlian' },
    jp: 'すべて',
    watermark: 'SKILL',
  },
  {
    id: 'frontend',
    index: '02',
    label: { en: 'FRONTEND', id: 'FRONTEND' },
    subLabel: { en: 'Interfaces & Web', id: 'Antarmuka & Web' },
    jp: 'フロント',
    watermark: 'FRONT',
  },
  {
    id: 'backend',
    index: '03',
    label: { en: 'BACKEND', id: 'BACKEND' },
    subLabel: { en: 'Services & Data', id: 'Layanan & Data' },
    jp: 'バックエンド',
    watermark: 'BACK',
  },
  {
    id: 'tools',
    index: '04',
    label: { en: 'TOOLS', id: 'ALAT & CLOUD' },
    subLabel: { en: 'DevOps & Cloud', id: 'DevOps & Cloud' },
    jp: 'ツール',
    watermark: 'TOOLS',
  },
  {
    id: 'design',
    index: '05',
    label: { en: 'DESIGN', id: 'UI & DESAIN' },
    subLabel: { en: 'Systems & Motion', id: 'Sistem & Gerak' },
    jp: 'デザイン',
    watermark: 'DESIGN',
  },
] as const;

const CATEGORY_TAG_TEXT: Record<SkillCategory, { en: string; id: string }> = {
  frontend: { en: 'FRONTEND', id: 'FRONTEND' },
  backend: { en: 'BACKEND', id: 'BACKEND' },
  tools: { en: 'TOOLS & CLOUD', id: 'ALAT & CLOUD' },
  design: { en: 'UI & DESIGN', id: 'UI & DESAIN' },
};

const MASTERY_SEGMENTS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

function SkillIcon({ iconKey }: { iconKey: string }) {
  const key = iconKey.trim().toLowerCase();

  switch (key) {
    case 'typescript':
    case 'ts':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M6.5 10.5h5M9 10.5v7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path
            d="M17.5 12c-.4-.9-1.2-1.4-2.3-1.4-1.3 0-2.2.7-2.2 1.7 0 2.3 4.6 1.2 4.6 3.6 0 1.1-1 1.8-2.4 1.8-1.3 0-2.2-.5-2.6-1.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'javascript':
    case 'js':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10.5 10v5.5a2 2 0 0 1-2 2c-.9 0-1.5-.4-1.9-1.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M17.5 11.7c-.4-.8-1.1-1.2-2.1-1.2-1.2 0-2 .6-2 1.6 0 2.1 4.2 1.1 4.2 3.4 0 1.1-.9 1.8-2.2 1.8-1.2 0-2-.5-2.4-1.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'react':
    case 'reactjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.6" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.6"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.6"
            transform="rotate(120 12 12)"
          />
        </svg>
      );

    case 'nextjs':
    case 'next':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 16V8.5l8 10.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 8.5v4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'vite':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20.5 4.2 12 20.5 3.5 4.2l8.5 2 8.5-2Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M14.2 3.5 9.8 11h3.1l-1.5 5.4 4.8-7.4h-3l1-5.5Z"
            fill="currentColor"
          />
        </svg>
      );

    case 'css':
    case 'css3':
    case 'tailwind':
    case 'tailwindcss':
    case 'scss':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 3.5h16l-1.6 14.5L12 20.5 5.6 18 4 3.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M8 8.5h8l-.5 4.2-3.5 1.3-3.5-1.3-.2-1.8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'html':
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m8 7-5 5 5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m16 7 5 5-5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m13.8 5-3.6 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'nodejs':
    case 'node':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9 15V9l6 6V9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'go':
    case 'golang':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M3 9h5M2 12h4.5M3.5 15h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M14.5 9.5a3.5 3.5 0 1 0 0 5h2.2v-2.2H14"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.2" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'python':
    case 'py':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3c-3 0-3.5 1.3-3.5 3v2h7v1.2H7c-2 0-3.5 1.4-3.5 3.8s1.2 3.8 3.2 3.8h1.8v-2.2c0-1.9 1.5-3.4 3.5-3.4h4c1.6 0 2.8-1.2 2.8-2.8V6c0-1.7-1.4-3-3.8-3H12Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M12 21c3 0 3.5-1.3 3.5-3v-2h-7v-1.2H17c2 0 3.5-1.4 3.5-3.8S19.3 7.2 17.3 7.2h-1.8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'rust':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'postgres':
    case 'postgresql':
    case 'sql':
    case 'database':
    case 'prisma':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7.5" ry="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4.5 6v12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" stroke="currentColor" strokeWidth="1.8" />
          <path d="M4.5 12c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'api':
    case 'graphql':
    case 'rest':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.2 19.6 7.6v8.8L12 20.8 4.4 16.4V7.6L12 3.2Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M12 3.2 19.6 16.4H4.4L12 3.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="12" cy="3.2" r="1.5" fill="currentColor" />
          <circle cx="19.6" cy="7.6" r="1.5" fill="currentColor" />
          <circle cx="19.6" cy="16.4" r="1.5" fill="currentColor" />
          <circle cx="12" cy="20.8" r="1.5" fill="currentColor" />
          <circle cx="4.4" cy="16.4" r="1.5" fill="currentColor" />
          <circle cx="4.4" cy="7.6" r="1.5" fill="currentColor" />
        </svg>
      );

    case 'docker':
    case 'container':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="3.5" height="3.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="8.2" y="10" width="3.5" height="3.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="12.4" y="10" width="3.5" height="3.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="8.2" y="6.2" width="3.5" height="3.2" stroke="currentColor" strokeWidth="1.5" />
          <rect x="12.4" y="6.2" width="3.5" height="3.2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M2.5 14h16.5c.8 0 1.8-.3 2.5-1 .2 3.6-2.4 7-8.2 7-5.6 0-10.8-2.3-10.8-6Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'git':
    case 'github':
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

    case 'cloud':
    case 'aws':
    case 'cloudflare':
    case 'gcp':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6.8 18.5h10.8a4.2 4.2 0 0 0 .9-8.3A5.8 5.8 0 0 0 7.2 8.7 4.4 4.4 0 0 0 6.8 18.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 15.5v-4.8m0 0-2 2m2-2 2 2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'figma':
    case 'design':
    case 'ui':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9.5 3.5H12v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 3.5h2.5a2.75 2.75 0 1 1 0 5.5H12V3.5Z" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9.5 9H12v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="14.75" cy="11.75" r="2.75" stroke="currentColor" strokeWidth="1.7" />
          <path d="M9.5 14.5H12v2.75a2.75 2.75 0 1 1-2.5-2.75Z" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );

    case 'motion':
    case 'framer':
    case 'animation':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 4h14l-5.2 6H19l-7 10v-6.5H5l5.4-5.5H5V4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'vercel':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 4 21 19.5H3L12 4Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      );

    case 'linux':
    case 'cli':
    case 'terminal':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
  const { skills } = portfolioConfig;

  const [activeCategory, setActiveCategory] = useState<FilterCategory>('all');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(skills[0]?.id ?? '');

  const categoryCounts = useMemo(() => {
    const counts: Record<FilterCategory, number> = {
      all: skills.length,
      frontend: 0,
      backend: 0,
      tools: 0,
      design: 0,
    };
    for (const skill of skills) {
      counts[skill.category] += 1;
    }
    return counts;
  }, [skills]);

  const filteredSkills = useMemo<SkillItem[]>(() => {
    if (activeCategory === 'all') {
      return skills;
    }
    return skills.filter((skill) => skill.category === activeCategory);
  }, [activeCategory, skills]);

  const equippedSkill = useMemo<SkillItem | undefined>(() => {
    if (filteredSkills.length === 0) {
      return undefined;
    }
    return filteredSkills.find((item) => item.id === selectedSkillId) ?? filteredSkills[0];
  }, [filteredSkills, selectedSkillId]);

  const activeCategoryMeta =
    CATEGORIES.find((cat) => cat.id === activeCategory) ?? CATEGORIES[0];

  const handleSelectCategory = (nextCategory: FilterCategory) => {
    setActiveCategory(nextCategory);
    const nextList =
      nextCategory === 'all'
        ? skills
        : skills.filter((skill) => skill.category === nextCategory);
    if (nextList.length > 0 && !nextList.some((item) => item.id === selectedSkillId)) {
      setSelectedSkillId(nextList[0].id);
    }
  };

  const copy =
    locale === 'id'
      ? {
          badge: '02 // SKILL & EQUIP',
          heading: 'Tech Stack & Keahlian',
          jpTag: 'スキル・装備',
          subtitle:
            'Pilih kategori perintah untuk menyaring teknologi, lalu klik kartu skill untuk melihat detail terpasang.',
          commandLabel: 'MENU PERINTAH',
          equippedTag: 'SKILL TERPASANG //',
          masteryLabel: 'PENGUASAAN',
          experienceLabel: 'PENGALAMAN',
          equippedBadge: 'TERPASANG',
          selectHint: 'Klik kartu untuk equip',
          emptyMessage: 'Belum ada skill pada kategori ini.',
          countSuffix: 'SKILL',
          categoryGroupAria: 'Filter kategori tech stack',
        }
      : {
          badge: '02 // SKILL & EQUIP',
          heading: 'Tech Stack & Skills',
          jpTag: 'スキル・装備',
          subtitle:
            'Filter equipped technologies via the Persona command rail, or select any skill card to inspect details.',
          commandLabel: 'COMMAND MENU',
          equippedTag: 'EQUIPPED SKILL //',
          masteryLabel: 'MASTERY',
          experienceLabel: 'EXPERIENCE',
          equippedBadge: 'EQUIPPED',
          selectHint: 'Select card to equip',
          emptyMessage: 'No skills listed in this category yet.',
          countSuffix: 'SKILLS',
          categoryGroupAria: 'Filter tech stack by category',
        };

  return (
    <section id="stack" className="stack-section" aria-labelledby="stack-heading">
      {/* Layered Persona 3 Reload underwater gradient + halftone + diagonal graphic slashes */}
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
              <span className="stack-jp-tag" lang="ja">
                {copy.jpTag}
              </span>
            </div>
            <h2 id="stack-heading" className="stack-title">
              {copy.heading}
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
          {/* Left / Top Persona 5 + Persona 3 Reload Skewed Command Selector */}
          <aside className="stack-command-rail" aria-label={copy.categoryGroupAria}>
            <div className="stack-rail-head">
              <span className="stack-rail-label">{copy.commandLabel}</span>
              <span className="stack-rail-jp" lang="ja">
                {activeCategoryMeta.jp}
              </span>
            </div>

            <div className="stack-command-list" role="group" aria-label={copy.categoryGroupAria}>
              {CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                const count = categoryCounts[category.id];
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`stack-cmd-btn${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => handleSelectCategory(category.id)}
                  >
                    <span className="stack-cmd-slash-bg" aria-hidden="true" />
                    <span className="stack-cmd-sliver" aria-hidden="true" />
                    <span className="stack-cmd-content">
                      <span className="stack-cmd-index">{category.index}</span>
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
              <span className="stack-rail-caption">
                {pick(activeCategoryMeta.subLabel)}
              </span>
              <span className="stack-rail-rule" />
            </div>
          </aside>

          {/* Right Column: Equipped Skill Detail Bar + High-Contrast Skill Cards Matrix */}
          <div className="stack-matrix-col">
            {equippedSkill && (
              <div className="stack-equipped-bar" aria-live="polite">
                <div className="stack-equipped-top">
                  <div className="stack-equipped-identity">
                    <div className="stack-equipped-icon">
                      <SkillIcon iconKey={equippedSkill.iconKey} />
                    </div>
                    <div className="stack-equipped-titles">
                      <div className="stack-equipped-kicker-row">
                        <span className="stack-equipped-kicker">{copy.equippedTag}</span>
                        <span className="stack-equipped-cat">
                          {pick(CATEGORY_TAG_TEXT[equippedSkill.category])}
                        </span>
                      </div>
                      <h3 className="stack-equipped-name">{equippedSkill.name}</h3>
                    </div>
                  </div>

                  <div className="stack-equipped-badges">
                    <span
                      className={`stack-rank-pill${
                        equippedSkill.rankLabel.toUpperCase().includes('MAX') ? ' is-max' : ''
                      }`}
                    >
                      {equippedSkill.rankLabel}
                    </span>
                    <span className="stack-years-pill">
                      <span className="stack-years-caption">{copy.experienceLabel}</span>
                      <strong>{equippedSkill.years}</strong>
                    </span>
                  </div>
                </div>

                <p className="stack-equipped-summary">{pick(equippedSkill.summary)}</p>

                <div className="stack-equipped-meter">
                  <div className="stack-equipped-meter-head">
                    <span className="stack-meter-label">{copy.masteryLabel}</span>
                    <span className="stack-meter-value">{equippedSkill.level}%</span>
                  </div>
                  <div className="stack-segments" aria-hidden="true">
                    {MASTERY_SEGMENTS.map((threshold) => {
                      const filled = equippedSkill.level >= threshold - 4;
                      return (
                        <span
                          key={threshold}
                          className={`stack-segment${filled ? ' is-filled' : ''}`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {filteredSkills.length === 0 ? (
              <div className="stack-empty">{copy.emptyMessage}</div>
            ) : (
              <div className="stack-grid">
                {filteredSkills.map((skill) => {
                  const isEquipped = equippedSkill?.id === skill.id;
                  const isMaxRank = skill.rankLabel.toUpperCase().includes('MAX');
                  const clampedLevel = Math.max(0, Math.min(100, skill.level));

                  return (
                    <button
                      key={skill.id}
                      type="button"
                      className={`stack-card${isEquipped ? ' is-equipped' : ''}`}
                      aria-pressed={isEquipped}
                      onClick={() => setSelectedSkillId(skill.id)}
                    >
                      <span className="stack-card-top-slash" aria-hidden="true" />

                      <div className="stack-card-topbar">
                        <span className="stack-card-cat">
                          {pick(CATEGORY_TAG_TEXT[skill.category])}
                        </span>
                        {isEquipped ? (
                          <span className="stack-card-equipped-ribbon">
                            {copy.equippedBadge}
                          </span>
                        ) : (
                          <span className="stack-card-select-hint">{copy.selectHint}</span>
                        )}
                      </div>

                      <div className="stack-card-head">
                        <span className="stack-card-icon">
                          <SkillIcon iconKey={skill.iconKey} />
                        </span>
                        <div className="stack-card-title-group">
                          <span className="stack-card-name">{skill.name}</span>
                        </div>
                        <span className={`stack-card-rank${isMaxRank ? ' is-max' : ''}`}>
                          {skill.rankLabel}
                        </span>
                      </div>

                      <p className="stack-card-summary">{pick(skill.summary)}</p>

                      <div className="stack-card-foot">
                        <div className="stack-card-meta">
                          <span className="stack-card-years">{skill.years}</span>
                          <span className="stack-card-level">{clampedLevel}%</span>
                        </div>
                        <span className="stack-card-bar" aria-hidden="true">
                          <span
                            className="stack-card-bar-fill"
                            style={{ width: `${clampedLevel}%` }}
                          />
                        </span>
                      </div>
                    </button>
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
