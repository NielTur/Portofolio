import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import './BioSection.css';

export function BioSection() {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.02,
    rootMargin: '0px 0px -20px 0px',
  });
  const { bio } = portfolioConfig;

  const paragraphs =
    bio.professionalParagraphs.length > 0
      ? bio.professionalParagraphs
      : bio.personalParagraphs;
  const mottoText = bio.motto?.trim() ?? '';

  const copy =
    locale === 'id'
      ? {
          badge: '02 // TENTANG',
          heading: 'Tentang Saya',
          jpTag: 'プロフィール',
          educationHeading: 'Pendidikan',
        }
      : {
          badge: '02 // ABOUT',
          heading: 'About Me',
          jpTag: 'プロフィール',
          educationHeading: 'Education',
        };

  return (
    <section
      id="about"
      ref={sectionRef}
      className={`bio-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="about-heading"
    >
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
            <span>{pick(bio.availability)}</span>
          </div>
        </header>

        <div className="bio-grid">
          <article className="bio-summary-card">
            <div className="bio-summary-bar" aria-hidden="true" />
            <h3 className="bio-headline">{pick(bio.headline)}</h3>

            <div className="bio-paragraphs">
              {paragraphs.map((paragraph, idx) => (
                <p key={`bio-p-${idx}`} className="bio-paragraph">
                  {pick(paragraph)}
                </p>
              ))}
            </div>

            {mottoText && (
              <p className="bio-motto">
                <span className="bio-motto-slash" aria-hidden="true" />
                <span>“{mottoText}”</span>
              </p>
            )}
          </article>

          <aside className="bio-edu-panel" aria-labelledby="about-edu-heading">
            <h3 id="about-edu-heading" className="bio-edu-heading">
              {copy.educationHeading}
            </h3>

            <ol className="bio-edu-list">
              {bio.education.map((edu, idx) => (
                <li
                  key={`${edu.institution}-${idx}`}
                  className={`bio-edu-card${idx === 0 ? ' is-current' : ''}`}
                >
                  <div className="bio-edu-top">
                    <span className="bio-edu-degree">{pick(edu.degree)}</span>
                    <span className="bio-edu-period">{pick(edu.period)}</span>
                  </div>
                  <h4 className="bio-edu-institution">{edu.institution}</h4>
                  <p className="bio-edu-major">{pick(edu.major)}</p>
                  <p className="bio-edu-summary">{pick(edu.summary)}</p>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </section>
  );
}
