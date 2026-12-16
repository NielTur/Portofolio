import type { MouseEvent } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useRouter } from '../../context/RouterContext';
import {
  ChevronDownIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
} from '../Icons/Icons';
import type { LocalizedText, SocialPlatform } from '../../types/portfolio';
import './Footer.css';

interface FooterNavItem {
  id: string;
  label: LocalizedText;
}

const FOOTER_LINKS: FooterNavItem[] = [
  { id: 'hero', label: { en: 'Home', id: 'Beranda' } },
  { id: 'about', label: { en: 'About', id: 'Tentang' } },
  { id: 'skills', label: { en: 'Skills', id: 'Keahlian' } },
  { id: 'projects', label: { en: 'Projects', id: 'Proyek' } },
  { id: 'experience', label: { en: 'Experience', id: 'Pengalaman' } },
  { id: 'certificates', label: { en: 'Certificates', id: 'Sertifikat' } },
  { id: 'contact', label: { en: 'Contact', id: 'Kontak' } },
];

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function getSectionHref(sectionId: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}#${sectionId}`;
}

function SocialIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'github':
      return <GitHubIcon size={17} />;
    case 'linkedin':
      return <LinkedInIcon size={17} />;
    case 'instagram':
      return <InstagramIcon size={17} />;
    case 'email':
    default:
      return <MailIcon size={17} />;
  }
}

export function Footer() {
  const { locale, toggleLocale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { hero, bio, socials } = portfolioConfig;
  const currentYear = new Date().getFullYear();

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    navigateToSection(sectionId);
  };

  return (
    <footer className="p3-footer">
      {/* Diagonal Graphic Slash Top Edge */}
      <div className="p3-footer__top-slash" aria-hidden="true">
        <div className="p3-footer__slash-cyan" />
        <div className="p3-footer__slash-blue" />
        <div className="p3-footer__slash-base" />
      </div>

      {/* Subtle Oversized Condensed Watermark */}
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
                  {bio.preferredName} // {pick(bio.role)}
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
              {locale === 'id' ? 'Navigasi' : 'Navigation'}
            </h3>
            <ul className="p3-footer__nav-list">
              {FOOTER_LINKS.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={getSectionHref(item.id)}
                    className="p3-footer__nav-link"
                    onClick={(event) => handleNavClick(event, item.id)}
                  >
                    <span className="p3-footer__nav-index">
                      {String(idx).padStart(2, '0')}
                    </span>
                    <span className="p3-footer__nav-text">{pick(item.label)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Verified Social Channels + Back to Top */}
          <div className="p3-footer__social-col">
            <h3 className="p3-footer__heading">
              {locale === 'id' ? 'Kontak & Profil' : 'Connect'}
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
              <ChevronDownIcon size={15} className="p3-footer__top-icon" />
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
              ? 'Dibangun dengan React, TypeScript & Vite'
              : 'Built with React, TypeScript & Vite'}
          </p>
        </div>
      </div>
    </footer>
  );
}
