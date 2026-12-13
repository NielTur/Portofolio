import { useEffect, useState, type CSSProperties } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RyoArtwork, RyoCardEmblem, RyoGhostSilhouette } from './RyoArtwork';
import './HeroRyo.css';

export function HeroRyo() {
  const { locale, pick } = useLanguage();
  const { hero } = portfolioConfig;

  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    setPortraitFailed(false);
  }, [hero.portraitImage]);

  const activePortraitSrc = !portraitFailed ? hero.portraitImage?.trim() || '' : '';
  const hasPhotoPortrait = Boolean(activePortraitSrc);

  const backdropWord = hero.giantBackdropWord.trim() || 'NIEL';
  const narrowCount = (backdropWord.match(/[IJL1!|]/gi) ?? []).length;
  const effectiveChars = Math.max(2.8, backdropWord.length - narrowCount * 0.28);
  const backdropStyle = {
    '--backdrop-chars': String(effectiveChars),
  } as CSSProperties;

  return (
    <section id="hero" className="hero-ryo" aria-label={hero.topLabel}>
      <div className="hero-ryo__canvas">
        {/* === TOP EDITORIAL STRIP (Ryo Yamada poster signature header) === */}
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
            <a href="#bio" className="hero-ryo__creator-pill">
              {hero.creatorHandle}
            </a>
          </div>
        </header>

        {/* === JAPANESE + BILINGUAL SUBTITLE ROW === */}
        <div className="hero-ryo__subtitle-row">
          <span className="hero-ryo__jp-tagline" lang="ja">
            {hero.japaneseTagline}
          </span>
          <span className="hero-ryo__subtitle-dash" aria-hidden="true" />
          <span className="hero-ryo__secondary-tagline">
            {pick(hero.secondaryTagline)}
          </span>
        </div>

        {/* === EDITORIAL POSTER CENTERPIECE === */}
        <div className="hero-ryo__stage">
          {/* Layer 1: Faint Ghosted Portrait Echo behind/left of giant typography */}
          <div className="hero-ryo__ghost-layer" aria-hidden="true">
            <div
              className={`hero-ryo__ghost ${hasPhotoPortrait ? 'hero-ryo__ghost--photo' : ''}`}
            >
              <RyoGhostSilhouette
                portraitImage={activePortraitSrc}
                onImageError={() => setPortraitFailed(true)}
              />
            </div>
          </div>

          {/* Layer 2: Massive Vertically Condensed Royal-Blue Display Typography */}
          <div className="hero-ryo__backdrop-wrap" aria-hidden="true">
            <span className="hero-ryo__giant-word" style={backdropStyle}>
              {backdropWord}
            </span>
          </div>

          {/* Layer 3: Foreground Portrait (uploaded transparent PNG or cel-shaded vector fallback) */}
          <div
            className={`hero-ryo__portrait-wrap ${hasPhotoPortrait ? 'hero-ryo__portrait-wrap--photo' : ''}`}
          >
            <RyoArtwork
              portraitImage={activePortraitSrc}
              alt={pick(hero.portraitAlt)}
              onImageError={() => setPortraitFailed(true)}
            />
          </div>

          {/* Layer 4: Floating Bottom-Left Dual Editorial Cards */}
          <div className="hero-ryo__cards">
            <div
              className="hero-ryo__card hero-ryo__card--icon"
              title={locale === 'id' ? 'Laptop / Workstation Developer' : 'Laptop / Developer Workstation'}
            >
              <RyoCardEmblem
                label={locale === 'id' ? 'Laptop / Workstation Developer' : 'Laptop / Developer Workstation'}
              />
            </div>

            <div className="hero-ryo__card hero-ryo__card--bio">
              <h1 className="hero-ryo__card-name">{hero.cardName}</h1>
              <p className="hero-ryo__card-desc">{pick(hero.cardDescription)}</p>
            </div>
          </div>
        </div>

        {/* === BOTTOM EDITORIAL HAIRLINE & PERSONA 3/5 ACTION RAIL === */}
        <div className="hero-ryo__action-rail">
          <div className="hero-ryo__scroll-meta">
            <span className="hero-ryo__issue-code">00 // EDITORIAL DOSSIER</span>
            <a href="#bio" className="hero-ryo__scroll-cue">
              <span>
                {locale === 'id' ? 'Gulir ke Persona Biru' : 'Enter Velvet Blue'}
              </span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                aria-hidden="true"
                className="hero-ryo__scroll-icon"
              >
                <path
                  d="M3.5 6L8 10.5L12.5 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </a>
          </div>

          <div className="hero-ryo__cta-group">
            <a href="#projects" className="hero-ryo__cta hero-ryo__cta--primary">
              <span className="hero-ryo__cta-text">{pick(hero.ctaPrimary)}</span>
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                <path
                  d="M3 8H12.5M9 4L13 8L9 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </a>
            <a href="#social" className="hero-ryo__cta hero-ryo__cta--secondary">
              <span className="hero-ryo__cta-text">{pick(hero.ctaSecondary)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* === DIAGONAL PERSONA 3/5 BLUE SLASH TRANSITION INTO #BIO === */}
      <div className="hero-ryo__transition" aria-hidden="true">
        <div className="hero-ryo__slash hero-ryo__slash--cyan" />
        <div className="hero-ryo__slash hero-ryo__slash--cobalt" />
        <div className="hero-ryo__slash hero-ryo__slash--navy" />
      </div>
    </section>
  );
}
