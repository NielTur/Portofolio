import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import { ArrowRightIcon, ExternalLinkIcon } from '../Icons/Icons';
import type { ExperienceType } from '../../types/portfolio';
import './ExperienceSection.css';

const TYPE_LABELS: Record<ExperienceType, { en: string; id: string }> = {
  organization: { en: 'Organization', id: 'Organisasi' },
  project: { en: 'Project Development', id: 'Pengembangan Proyek' },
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

  if (type === 'project') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13" />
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
          badge: '04 // PENGALAMAN',
          heading: 'Pengalaman & Aktivitas',
          jpTag: '経験',
          subtitle:
            'Rekam jejak kronologis peran organisasi kampus, pengembangan proyek perangkat lunak, serta praktik kerja lapangan bidang administrasi.',
          countLabel: 'RIWAYAT',
          responsibilitiesLabel: 'Tanggung Jawab Utama',
        }
      : {
          badge: '04 // EXPERIENCE',
          heading: 'Experience & Activities',
          jpTag: '経験',
          subtitle:
            'Chronological record of campus organization work, hands-on software project development, and administrative internship experience.',
          countLabel: 'ENTRIES',
          responsibilitiesLabel: 'Key Responsibilities',
        };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className={`exp-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="experience-heading"
    >
      <div className="exp-bg-decor" aria-hidden="true">
        <div className="exp-bg-glow" />
        <div className="exp-bg-grid" />
        <span className="exp-bg-slash" />
      </div>

      <div className="exp-container">
        <header className="exp-header">
          <div className="exp-header-main">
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
            <p className="exp-subtitle">{copy.subtitle}</p>
          </div>

          <div className="exp-count-chip" aria-hidden="true">
            <span className="exp-count-num">{String(experienceList.length).padStart(2, '0')}</span>
            <span className="exp-count-label">{copy.countLabel}</span>
          </div>
        </header>

        <ol className="exp-timeline">
          {experienceList.map((item, idx) => {
            const isExternalLink =
              item.link?.external ||
              Boolean(item.link?.to && /^https?:\/\//i.test(item.link.to));

            return (
              <li
                key={item.id}
                className={`exp-item exp-item--${item.type}${idx === 0 ? ' is-latest' : ''}`}
                style={{ transitionDelay: `${Math.min(idx * 90, 270)}ms` }}
              >
                <span className="exp-node" aria-hidden="true">
                  <ExperienceTypeIcon type={item.type} />
                </span>

                <article className="exp-card">
                  <div className="exp-card-top">
                    <div className="exp-card-badges">
                      <span className={`exp-type-badge exp-type-badge--${item.type}`}>
                        <span className="exp-type-badge-inner">{pick(TYPE_LABELS[item.type])}</span>
                      </span>
                      <span className="exp-period-pill">{pick(item.period)}</span>
                    </div>

                    {item.location && (
                      <span className="exp-location">
                        <svg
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
                        <span>{item.location}</span>
                      </span>
                    )}
                  </div>

                  <div className="exp-card-heading">
                    <h3 className="exp-role">{pick(item.role)}</h3>
                    <p className="exp-org">{item.organization}</p>
                  </div>

                  <p className="exp-summary">{pick(item.summary)}</p>

                  {item.responsibilities.length > 0 && (
                    <div className="exp-resp-block">
                      <h4 className="exp-resp-title">{copy.responsibilitiesLabel}</h4>
                      <ul className="exp-resp-list">
                        {item.responsibilities.map((bullet, bIdx) => (
                          <li key={`${item.id}-resp-${bIdx}`} className="exp-resp-item">
                            <span className="exp-resp-bullet" aria-hidden="true" />
                            <span>{pick(bullet)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {item.link && (
                    <div className="exp-card-footer">
                      {isExternalLink ? (
                        <a
                          href={item.link.to}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="exp-link"
                        >
                          <span>{pick(item.link.label)}</span>
                          <ExternalLinkIcon size={14} className="exp-link-icon" />
                        </a>
                      ) : (
                        <RouteLink to={item.link.to} className="exp-link">
                          <span>{pick(item.link.label)}</span>
                          <ArrowRightIcon size={15} className="exp-link-icon" />
                        </RouteLink>
                      )}
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
