import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import type { ExperienceType } from '../../types/portfolio';
import './ExperienceSection.css';

const TYPE_LABELS: Record<ExperienceType, { en: string; id: string }> = {
  organization: { en: 'Organization', id: 'Organisasi' },
  project: { en: 'Project', id: 'Proyek' },
  internship: { en: 'Internship', id: 'Magang' },
};

function ExperienceTypeIcon({ type }: { type: ExperienceType }) {
  if (type === 'organization') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="3.5" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M3 13h18" />
    </svg>
  );
}

export function ExperienceSection() {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.02,
    rootMargin: '0px 0px -20px 0px',
  });
  const experienceList = portfolioConfig.experience ?? [];

  const copy =
    locale === 'id'
      ? {
          badge: '05 // PENGALAMAN',
          heading: 'Pengalaman & Organisasi',
          jpTag: '経験',
        }
      : {
          badge: '05 // EXPERIENCE',
          heading: 'Experience',
          jpTag: '経験',
        };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`exp-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="experience-heading"
    >
      <div className="exp-container">
        <header className="exp-header">
          <div className="exp-badge-row">
            <span className="exp-section-badge">
              <span className="exp-section-badge-inner">{copy.badge}</span>
            </span>
            <span className="exp-jp-tag" lang="ja">
              {copy.jpTag}
            </span>
          </div>
          <h2 id="experience-heading" className="exp-title">
            {copy.heading}
            <span className="exp-title-slash" aria-hidden="true" />
          </h2>
        </header>

        <ol className="exp-grid">
          {experienceList.map((item, idx) => (
            <li
              key={item.id}
              className={`exp-card exp-card--${item.type}`}
              style={{ transitionDelay: `${idx * 60}ms` }}
            >
              <div className="exp-card-top">
                <div className="exp-card-badges">
                  <span className="exp-node" aria-hidden="true">
                    <ExperienceTypeIcon type={item.type} />
                  </span>
                  <span className={`exp-type-badge exp-type-badge--${item.type}`}>
                    {pick(TYPE_LABELS[item.type])}
                  </span>
                </div>
                <span className="exp-period">{pick(item.period)}</span>
              </div>

              <h3 className="exp-role">{pick(item.role)}</h3>
              <p className="exp-org">{item.organization}</p>

              {item.responsibilities.length > 0 && (
                <ul className="exp-resp-list">
                  {item.responsibilities.map((bullet, bIdx) => (
                    <li key={`${item.id}-resp-${bIdx}`} className="exp-resp-item">
                      <span className="exp-resp-bullet" aria-hidden="true" />
                      <span>{pick(bullet)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
