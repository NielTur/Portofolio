import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import type { LocalizedText, SocialPlatform } from '../../types/portfolio';
import './Footer.css';

interface FooterNavItem {
  id: string;
  href: string;
  label: LocalizedText;
}

const FOOTER_LINKS: FooterNavItem[] = [
  { id: 'hero', href: '#hero', label: { en: 'Hero', id: 'Beranda' } },
  { id: 'bio', href: '#bio', label: { en: 'Bio', id: 'Profil' } },
  { id: 'stack', href: '#stack', label: { en: 'Stack', id: 'Teknologi' } },
  { id: 'activity', href: '#activity', label: { en: 'Push Log', id: 'Aktivitas' } },
  { id: 'projects', href: '#projects', label: { en: 'Projects', id: 'Proyek' } },
  { id: 'certificates', href: '#certificates', label: { en: 'Certs', id: 'Sertifikat' } },
  { id: 'social', href: '#social', label: { en: 'Social', id: 'Sosmed' } },
];

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.24C22 6.58 17.52 2 12 2Z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.97 1.97 0 1 0 5.29 7.44 1.97 1.97 0 0 0 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.22 8.22C14.43 8.22 13.48 9.21 13.02 9.96V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.07 12.11 17.07 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M20.317 4.37a19.8 19.8 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2-2.74V9.4a6.34 6.34 0 1 0 5.45 6.27V8.73a8.26 8.26 0 0 0 4.77 1.52V6.8a4.9 4.9 0 0 1-1-.11Z" />
        </svg>
      );
    case 'email':
    default:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
  }
}

export function Footer() {
  const { locale, toggleLocale, pick } = useLanguage();
  const { hero, bio, socials } = portfolioConfig;
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="p3-footer">
      {/* Diagonal Persona 3 Graphic Slash Top Edge */}
      <div className="p3-footer__top-slash" aria-hidden="true">
        <div className="p3-footer__slash-cyan" />
        <div className="p3-footer__slash-cobalt" />
        <div className="p3-footer__slash-navy" />
      </div>

      {/* Subtle Giant Condensed Watermark */}
      <div className="p3-footer__watermark" aria-hidden="true">
        {hero.giantBackdropWord}
      </div>

      <div className="p3-footer__inner">
        <div className="p3-footer__grid">
          {/* Column 1: Identity & Status */}
          <div className="p3-footer__brand-col">
            <div className="p3-footer__brand-head">
              <span className="p3-footer__brand-bar" aria-hidden="true" />
              <div>
                <p className="p3-footer__codename">
                  {bio.codename} // {pick(bio.role)}
                </p>
                <h2 className="p3-footer__name">{bio.fullName}</h2>
              </div>
            </div>

            <p className="p3-footer__tagline">{pick(hero.cardDescription)}</p>

            <div className="p3-footer__meta-row">
              <span className="p3-footer__status">
                <span className="p3-footer__status-dot" aria-hidden="true" />
                {pick(bio.availability)}
              </span>

              <button
                type="button"
                className="p3-footer__lang-toggle"
                onClick={toggleLocale}
                aria-label={
                  locale === 'en'
                    ? 'Switch language to Indonesian'
                    : 'Ganti bahasa ke Bahasa Inggris'
                }
              >
                <span className={locale === 'en' ? 'is-active' : ''}>EN</span>
                <span>/</span>
                <span className={locale === 'id' ? 'is-active' : ''}>ID</span>
              </button>
            </div>
          </div>

          {/* Column 2: Quick Navigation to all 7 sections */}
          <nav
            className="p3-footer__nav-col"
            aria-label={locale === 'id' ? 'Navigasi Cepat Footer' : 'Footer Quick Navigation'}
          >
            <h3 className="p3-footer__heading">
              {locale === 'id' ? 'Menu Navigasi' : 'Command Menu'}
            </h3>
            <ul className="p3-footer__nav-list">
              {FOOTER_LINKS.map((item, idx) => (
                <li key={item.id}>
                  <a href={item.href} className="p3-footer__nav-link">
                    <span className="p3-footer__nav-index">
                      {String(idx).padStart(2, '0')}
                    </span>
                    <span className="p3-footer__nav-text">{pick(item.label)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Social Links Strip + Back to Top */}
          <div className="p3-footer__social-col">
            <h3 className="p3-footer__heading">
              {locale === 'id' ? 'Jejaring Sosial' : 'Social Links'}
            </h3>

            <div className="p3-footer__socials">
              {socials.map((item) => {
                const isEmail = item.platform === 'email' || item.url.startsWith('mailto:');
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noopener noreferrer'}
                    className="p3-footer__social-pill"
                    aria-label={`${item.name} (${item.handle})`}
                    title={`${item.name} — ${item.handle}`}
                  >
                    <SocialIcon platform={item.platform} />
                    <span className="p3-footer__social-name">{item.name}</span>
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              className="p3-footer__top-btn"
              onClick={handleBackToTop}
            >
              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true">
                <path
                  d="M8 13V3.5M4 7L8 3L12 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
              <span>{locale === 'id' ? 'Kembali ke Atas' : 'Back to Top'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="p3-footer__bottom">
          <p className="p3-footer__copyright">
            © {currentYear} {bio.fullName}.{' '}
            {locale === 'id' ? 'Seluruh hak cipta dilindungi.' : 'All rights reserved.'}
          </p>
          <p className="p3-footer__credit">
            {locale === 'id'
              ? 'Dirancang dengan Gaya Editorial Biru & Estetika Persona'
              : 'Crafted with Editorial Blue & Persona 3/5 Design Craft'}
          </p>
        </div>
      </div>
    </footer>
  );
}
