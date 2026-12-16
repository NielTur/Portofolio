import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useRouter } from '../../context/RouterContext';
import { assetUrl } from '../../utils/assets';
import { ArrowRightIcon, ChevronDownIcon, DownloadIcon } from '../Icons/Icons';
import { RyoArtwork, RyoCardEmblem, RyoGhostSilhouette } from './RyoArtwork';
import './HeroRyo.css';

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function HeroRyo() {
  const { locale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { hero, bio, cvUrl, cvFilename } = portfolioConfig;

  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    setPortraitFailed(false);
  }, [hero.portraitImage]);

  const activePortraitSrc = !portraitFailed ? hero.portraitImage?.trim() || '' : '';
  const hasPhotoPortrait = Boolean(activePortraitSrc);
  const resolvedCvHref = cvUrl?.trim() ? assetUrl(cvUrl.trim()) : '';

  const backdropWord = hero.giantBackdropWord.trim() || 'NIEL';
  const narrowCount = (backdropWord.match(/[IJL1!|]/gi) ?? []).length;
  const effectiveChars = Math.max(2.8, backdropWord.length - narrowCount * 0.28);
  const backdropStyle = {
    '--backdrop-chars': String(effectiveChars),
  } as CSSProperties;

  const handleSectionLink = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    navigateToSection(sectionId);
  };

  const emblemLabel =
    locale === 'id' ? 'Laptop / Workstation Developer' : 'Laptop / Developer Workstation';
  const cvUnavailableTitle =
    locale === 'id' ? 'CV PDF akan segera tersedia' : 'CV PDF coming soon';

  return (
    <section id="hero" className="hero-ryo" aria-labelledby="hero-heading">
      <div className="hero-ryo__canvas">
        {/* === TOP EDITORIAL MASTHEAD === */}
        <header className="hero-ryo__topbar">
          <div className="hero-ryo__brand">
            <span className="hero-ryo__blue-bar" aria-hidden="true" />
            <span className="hero-ryo__top-label">{hero.topLabel}</span>
          </div>

          <div className="hero-ryo__center-rules" aria-hidden="true">
            <span className="hero-ryo__rule hero-ryo__rule--short" />
            <span className="hero-ryo__rule hero-ryo__rule--long" />
          </div>

          <div className="hero-ryo__creator">
            <span className="hero-ryo__creator-prefix">{pick(hero.creatorBadgePrefix)}</span>
            <a
              href="#about"
              className="hero-ryo__creator-pill"
              onClick={(event) => handleSectionLink(event, 'about')}
            >
              {hero.creatorHandle}
            </a>
          </div>
        </header>

        {/* === RECRUITER-SCANNABLE IDENTITY & HEADLINE BLOCK === */}
        <div className="hero-ryo__intro-row">
          <div className="hero-ryo__eyebrow-row">
            <span className="hero-ryo__eyebrow-text">{pick(hero.eyebrowTagline)}</span>
            {hero.japaneseTagline && (
              <>
                <span className="hero-ryo__eyebrow-dash" aria-hidden="true" />
                <span className="hero-ryo__jp-tagline" lang="ja">
                  {hero.japaneseTagline}
                </span>
              </>
            )}
            <span className="hero-ryo__status-pill">
              <span className="hero-ryo__status-dot" aria-hidden="true" />
              {pick(bio.availability)}
            </span>
          </div>

          <h1 id="hero-heading" className="hero-ryo__title">
            <span className="hero-ryo__title-prefix" aria-hidden="true">
              {backdropWord} //
            </span>{' '}
            {bio.fullName}
          </h1>

          <p className="hero-ryo__headline">{pick(hero.secondaryTagline)}</p>
        </div>

        {/* === EDITORIAL POSTER CENTERPIECE === */}
        <div className="hero-ryo__stage">
          {/* Layer 1: Faint Ghosted Portrait Echo behind/left of oversized wordmark */}
          <div className="hero-ryo__ghost-layer" aria-hidden="true">
            <div className="hero-ryo__ghost hero-ryo__ghost--photo">
              <RyoGhostSilhouette
                portraitImage={activePortraitSrc}
                onImageError={() => setPortraitFailed(true)}
              />
            </div>
          </div>

          {/* Layer 2: Oversized Condensed Electric-Blue Display Wordmark */}
          <div className="hero-ryo__backdrop-wrap" aria-hidden="true">
            <span className="hero-ryo__giant-word" style={backdropStyle}>
              {backdropWord}
            </span>
          </div>

          {/* Layer 3: Foreground Portrait PNG (or compact geometric monogram fallback) */}
          <div
            className={`hero-ryo__portrait-wrap ${hasPhotoPortrait ? 'hero-ryo__portrait-wrap--photo' : 'hero-ryo__portrait-wrap--fallback'}`}
          >
            <RyoArtwork
              portraitImage={activePortraitSrc}
              alt={pick(hero.portraitAlt)}
              monogram={backdropWord}
              onImageError={() => setPortraitFailed(true)}
            />
          </div>

          {/* Layer 4: Floating Bottom-Left Dual Editorial Cards */}
          <div className="hero-ryo__cards">
            <div className="hero-ryo__card hero-ryo__card--icon" title={emblemLabel}>
              <RyoCardEmblem label={emblemLabel} />
            </div>

            <div className="hero-ryo__card hero-ryo__card--bio">
              <p className="hero-ryo__card-name">{hero.cardName}</p>
              <p className="hero-ryo__card-desc">{pick(hero.cardDescription)}</p>
            </div>
          </div>
        </div>

        {/* === BOTTOM EDITORIAL HAIRLINE & 3-CTA ACTION RAIL === */}
        <div className="hero-ryo__action-rail">
          <div className="hero-ryo__scroll-meta">
            <span className="hero-ryo__issue-code">00 // PORTFOLIO</span>
            <a
              href="#about"
              className="hero-ryo__scroll-cue"
              onClick={(event) => handleSectionLink(event, 'about')}
            >
              <span>{locale === 'id' ? 'Lihat Profil' : 'Explore Profile'}</span>
              <ChevronDownIcon size={14} className="hero-ryo__scroll-icon" />
            </a>
          </div>

          <div className="hero-ryo__cta-group">
            <a
              href="#projects"
              className="hero-ryo__cta hero-ryo__cta--primary"
              onClick={(event) => handleSectionLink(event, 'projects')}
            >
              <span className="hero-ryo__cta-text">{pick(hero.ctaPrimary)}</span>
              <ArrowRightIcon size={15} />
            </a>

            {resolvedCvHref ? (
              <a
                href={resolvedCvHref}
                download={cvFilename}
                className="hero-ryo__cta hero-ryo__cta--cv"
              >
                <DownloadIcon size={15} />
                <span className="hero-ryo__cta-text">{pick(hero.ctaCv)}</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                aria-disabled="true"
                title={cvUnavailableTitle}
                className="hero-ryo__cta hero-ryo__cta--cv hero-ryo__cta--disabled"
              >
                <DownloadIcon size={15} />
                <span className="hero-ryo__cta-text">{pick(hero.ctaCvUnavailable)}</span>
              </button>
            )}

            <a
              href="#contact"
              className="hero-ryo__cta hero-ryo__cta--secondary"
              onClick={(event) => handleSectionLink(event, 'contact')}
            >
              <span className="hero-ryo__cta-text">{pick(hero.ctaSecondary)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* === DIAGONAL GRAPHIC SLASH TRANSITION INTO #ABOUT === */}
      <div className="hero-ryo__transition" aria-hidden="true">
        <div className="hero-ryo__slash hero-ryo__slash--cyan" />
        <div className="hero-ryo__slash hero-ryo__slash--blue" />
        <div className="hero-ryo__slash hero-ryo__slash--base" />
      </div>
    </section>
  );
}
