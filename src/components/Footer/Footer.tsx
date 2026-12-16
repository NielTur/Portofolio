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
      return <GitHubIcon size={15} />;
    case 'linkedin':
      return <LinkedInIcon size={15} />;
    case 'instagram':
      return <InstagramIcon size={15} />;
    case 'email':
    default:
      return <MailIcon size={15} />;
  }
}

export function Footer() {
  const { locale, toggleLocale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { bio, socials } = portfolioConfig;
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
      <div className="p3-footer__accent" aria-hidden="true" />

      <div className="p3-footer__inner">
        <div className="p3-footer__main">
          <div className="p3-footer__brand">
            <span className="p3-footer__bar" aria-hidden="true" />
            <span className="p3-footer__name">{bio.fullName}</span>
            <span className="p3-footer__sep" aria-hidden="true">·</span>
            <span className="p3-footer__role">
              {locale === 'id' ? 'Fokus Backend Development' : 'Backend Development'}
            </span>
          </div>

          <nav
            className="p3-footer__nav"
            aria-label={locale === 'id' ? 'Navigasi Footer' : 'Footer Navigation'}
          >
            {FOOTER_LINKS.map((item) => (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                className="p3-footer__nav-link"
                onClick={(event) => handleNavClick(event, item.id)}
              >
                {pick(item.label)}
              </a>
            ))}
          </nav>

          <div className="p3-footer__actions">
            <div className="p3-footer__socials">
              {socials.map((item) => {
                const isEmail = item.platform === 'email' || item.url.startsWith('mailto:');
                const isSubtle = item.platform === 'instagram';
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noopener noreferrer'}
                    className={`p3-footer__social-link${isSubtle ? ' p3-footer__social-link--subtle' : ''}`}
                    aria-label={`${item.name} (${item.handle})`}
                    title={`${item.name} — ${item.handle}`}
                  >
                    <SocialIcon platform={item.platform} />
                    {isSubtle && <span className="p3-footer__social-handle">{item.handle}</span>}
                  </a>
                );
              })}
            </div>

            <button
              type="button"
              className="p3-footer__top-btn"
              onClick={handleBackToTop}
              aria-label={locale === 'id' ? 'Kembali ke atas' : 'Back to top'}
              title={locale === 'id' ? 'Kembali ke atas' : 'Back to top'}
            >
              <ChevronDownIcon size={14} className="p3-footer__top-icon" />
            </button>
          </div>
        </div>

        <div className="p3-footer__bottom">
          <p className="p3-footer__copyright">
            © {currentYear} {bio.fullName}.{' '}
            {locale === 'id' ? 'Dibangun dengan React & TypeScript.' : 'Built with React & TypeScript.'}
          </p>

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
    </footer>
  );
}
