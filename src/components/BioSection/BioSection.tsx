import type { MouseEvent } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useRouter } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import { ArrowRightIcon } from '../Icons/Icons';
import './BioSection.css';

function FocusIcon({ id }: { id: string }) {
  const key = id.trim().toLowerCase();

  if (key.includes('back') || key.includes('server') || key.includes('api')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="6" rx="1.5" />
        <rect x="3" y="14" width="18" height="6" rx="1.5" />
        <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
      </svg>
    );
  }

  if (key.includes('data') || key.includes('db') || key.includes('sql')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
        <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
        <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
      </svg>
    );
  }

  if (key.includes('web') || key.includes('mobile') || key.includes('app')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4.5" width="13" height="10" rx="1.5" />
        <path d="M2 17.5h11" />
        <rect x="14.5" y="9" width="6.5" height="11" rx="1.2" />
        <path d="M17.75 17.5h.01" />
      </svg>
    );
  }

  if (key.includes('ai') || key.includes('workflow') || key.includes('auto')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
        <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5.5l-3 13" />
    </svg>
  );
}

export function BioSection() {
  const { locale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.02,
    rootMargin: '0px 0px -20px 0px',
  });
  const { bio } = portfolioConfig;

  const mottoText = bio.motto?.trim() ?? '';
  const coreFocusList = bio.coreFocus ?? [];
  const educationList = bio.education ?? [];

  const handleSectionLink = (sectionId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigateToSection(sectionId);
  };

  const copy =
    locale === 'id'
      ? {
          badge: '01 // PROFIL',
          heading: 'Tentang Saya',
          jpTag: 'プロフィール',
          handleLabel: 'PANGGILAN',
          statusTag: 'FOKUS BACKEND',
          mottoLabel: 'MOTTO',
          focusTitle: 'Area Fokus Utama',
          focusSub: 'KUALITATIF · TANPA SKOR SEMU',
          overviewTag: 'RINGKASAN //',
          personalIndex: '01',
          professionalIndex: '02',
          educationHeading: 'Pendidikan',
          educationTag: 'AKADEMIK',
          majorLabel: 'Jurusan',
          ctaProjects: 'Lihat Proyek',
          ctaContact: 'Hubungi Saya',
        }
      : {
          badge: '01 // PROFILE',
          heading: 'About Me',
          jpTag: 'プロフィール',
          handleLabel: 'HANDLE',
          statusTag: 'BACKEND FOCUS',
          mottoLabel: 'MOTTO',
          focusTitle: 'Core Focus Areas',
          focusSub: 'QUALITATIVE · HANDS-ON',
          overviewTag: 'OVERVIEW //',
          personalIndex: '01',
          professionalIndex: '02',
          educationHeading: 'Education',
          educationTag: 'ACADEMIC',
          majorLabel: 'Major',
          ctaProjects: 'Explore Projects',
          ctaContact: 'Contact',
        };

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`bio-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="about-heading"
    >
      <div className="bio-bg-decor" aria-hidden="true">
        <span className="bio-top-ribbon" />
        <span className="bio-shard bio-shard--one" />
        <span className="bio-shard bio-shard--two" />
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
            <h2 id="about-heading" className="bio-title">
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
          {/* Left Column: Profile & Qualitative Core Focus Panel */}
          <aside className="bio-profile-panel" aria-label={copy.focusTitle}>
            <div className="bio-profile-glow" aria-hidden="true" />
            <div className="bio-profile-halftone" aria-hidden="true" />
            <span className="bio-profile-watermark" aria-hidden="true">
              {bio.preferredName.toUpperCase()}
            </span>

            <div className="bio-profile-content">
              <div className="bio-identity-top">
                <div className="bio-handle-wrap">
                  <span className="bio-handle-marker" aria-hidden="true" />
                  <span className="bio-handle-chip">
                    <span className="bio-handle-prefix">{copy.handleLabel}</span>
                    <strong className="bio-handle-value">{bio.preferredName}</strong>
                  </span>
                </div>
                <span className="bio-status-tag">{copy.statusTag}</span>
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

              {/* Honest Highlights Strip */}
              {bio.highlights.length > 0 && (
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
              )}

              {/* Qualitative Core Focus Areas */}
              {coreFocusList.length > 0 && (
                <div className="bio-focus-block">
                  <div className="bio-focus-head">
                    <span className="bio-focus-title">{copy.focusTitle}</span>
                    <span className="bio-focus-sub">{copy.focusSub}</span>
                  </div>

                  <div className="bio-focus-list">
                    {coreFocusList.map((focus) => (
                      <div key={focus.id} className="bio-focus-card">
                        <span className="bio-focus-icon">
                          <FocusIcon id={focus.id} />
                        </span>
                        <div className="bio-focus-body">
                          <div className="bio-focus-row">
                            <h4 className="bio-focus-name">{pick(focus.title)}</h4>
                            <span className="bio-focus-tag">{pick(focus.tag)}</span>
                          </div>
                          <p className="bio-focus-desc">{pick(focus.description)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Motto Quote */}
              {mottoText && (
                <blockquote className="bio-motto-badge">
                  <span className="bio-motto-kicker">
                    <span className="bio-motto-slash" aria-hidden="true" />
                    {copy.mottoLabel}
                  </span>
                  <p className="bio-motto-text">“{mottoText}”</p>
                </blockquote>
              )}
            </div>
          </aside>

          {/* Right Column: Personal Identity, Professional Positioning & Education */}
          <article className="bio-editorial-panel">
            <div className="bio-editorial-slash-bar" aria-hidden="true" />
            <div className="bio-editorial-shards" aria-hidden="true">
              <span className="bio-editorial-crystal bio-editorial-crystal--a" />
              <span className="bio-editorial-crystal bio-editorial-crystal--b" />
            </div>

            <div className="bio-editorial-inner">
              <div className="bio-brief-tag">{copy.overviewTag}</div>

              <h3 className="bio-editorial-headline">{pick(bio.headline)}</h3>

              {/* Separated Personal vs Professional Narratives */}
              <div className="bio-narrative-grid">
                <section
                  className="bio-narrative-block bio-narrative-block--personal"
                  aria-labelledby="about-personal-heading"
                >
                  <div className="bio-narrative-head">
                    <span className="bio-narrative-num">{copy.personalIndex}</span>
                    <h4 id="about-personal-heading" className="bio-narrative-title">
                      {pick(bio.personalTitle)}
                    </h4>
                  </div>
                  <div className="bio-paragraphs">
                    {bio.personalParagraphs.map((paragraph, idx) => (
                      <p key={`personal-p-${idx}`} className="bio-paragraph">
                        {pick(paragraph)}
                      </p>
                    ))}
                  </div>
                </section>

                <section
                  className="bio-narrative-block bio-narrative-block--professional"
                  aria-labelledby="about-professional-heading"
                >
                  <div className="bio-narrative-head">
                    <span className="bio-narrative-num bio-narrative-num--pro">
                      {copy.professionalIndex}
                    </span>
                    <h4 id="about-professional-heading" className="bio-narrative-title">
                      {pick(bio.professionalTitle)}
                    </h4>
                  </div>
                  <div className="bio-paragraphs">
                    {bio.professionalParagraphs.map((paragraph, idx) => (
                      <p key={`pro-p-${idx}`} className="bio-paragraph">
                        {pick(paragraph)}
                      </p>
                    ))}
                  </div>
                </section>
              </div>

              {/* Education Block (UBSI + SMKN 1 Tarumajaya) */}
              {educationList.length > 0 && (
                <section className="bio-education" aria-labelledby="about-education-heading">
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
                      <h3 id="about-education-heading" className="bio-subblock-title">
                        {copy.educationHeading}
                      </h3>
                    </div>
                    <span className="bio-subblock-tag">{copy.educationTag}</span>
                  </div>

                  <ol className="bio-education-list">
                    {educationList.map((edu, idx) => (
                      <li
                        key={`${edu.institution}-${idx}`}
                        className={`bio-edu-card${idx === 0 ? ' is-current' : ''}`}
                      >
                        <div className="bio-edu-card-top">
                          <h4 className="bio-edu-institution">{edu.institution}</h4>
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
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Quick Jump Links */}
              <div className="bio-actions">
                <a
                  href="#projects"
                  className="bio-cta bio-cta--primary"
                  onClick={handleSectionLink('projects')}
                >
                  <span>{copy.ctaProjects}</span>
                  <ArrowRightIcon size={16} className="bio-cta-arrow" />
                </a>

                <a
                  href="#contact"
                  className="bio-cta bio-cta--secondary"
                  onClick={handleSectionLink('contact')}
                >
                  <span>{copy.ctaContact}</span>
                  <ArrowRightIcon size={16} className="bio-cta-arrow" />
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
