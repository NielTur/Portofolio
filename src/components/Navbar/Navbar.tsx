import { useEffect, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import type { LocalizedText } from '../../types/portfolio';
import './Navbar.css';

function ThemeIcon({ isDark }: { isDark: boolean }) {
  if (isDark) {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <line x1="12" y1="2.5" x2="12" y2="5" />
        <line x1="12" y1="19" x2="12" y2="21.5" />
        <line x1="4.93" y1="4.93" x2="6.7" y2="6.7" />
        <line x1="17.3" y1="17.3" x2="19.07" y2="19.07" />
        <line x1="2.5" y1="12" x2="5" y2="12" />
        <line x1="19" y1="12" x2="21.5" y2="12" />
        <line x1="4.93" y1="19.07" x2="6.7" y2="17.3" />
        <line x1="17.3" y1="6.7" x2="19.07" y2="4.93" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z" />
    </svg>
  );
}

interface NavSectionItem {
  id: string;
  href: string;
  code: string;
  label: LocalizedText;
}

const NAV_SECTIONS: NavSectionItem[] = [
  { id: 'hero', href: '#hero', code: '00', label: { en: 'Hero', id: 'Beranda' } },
  { id: 'bio', href: '#bio', code: '01', label: { en: 'Bio', id: 'Profil' } },
  { id: 'stack', href: '#stack', code: '02', label: { en: 'Stack', id: 'Teknologi' } },
  { id: 'activity', href: '#activity', code: '03', label: { en: 'Push Log', id: 'Aktivitas' } },
  { id: 'projects', href: '#projects', code: '04', label: { en: 'Projects', id: 'Proyek' } },
  { id: 'certificates', href: '#certificates', code: '05', label: { en: 'Certs', id: 'Sertifikat' } },
  { id: 'social', href: '#social', code: '06', label: { en: 'Social', id: 'Sosmed' } },
];

export function Navbar() {
  const { locale, toggleLocale, pick } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [activeId, setActiveId] = useState<string>('hero');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const isDark = theme === 'dark';

  // Deterministic scroll-position & resize tracking (plus IntersectionObserver layout-shift sync)
  useEffect(() => {
    const syncNavigationState = () => {
      const y = window.scrollY;
      setScrolled(y > 48);

      if (y < 90) {
        setActiveId('hero');
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveId('social');
        return;
      }

      let currentSection = 'hero';
      for (const section of NAV_SECTIONS) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 140) {
          currentSection = section.id;
        }
      }
      setActiveId(currentSection);
    };

    syncNavigationState();
    window.addEventListener('scroll', syncNavigationState, { passive: true });
    window.addEventListener('resize', syncNavigationState, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const sectionElements = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
        (el): el is HTMLElement => el !== null
      );
      if (sectionElements.length > 0) {
        observer = new IntersectionObserver(syncNavigationState, { threshold: 0 });
        sectionElements.forEach((el) => observer?.observe(el));
      }
    }

    return () => {
      window.removeEventListener('scroll', syncNavigationState);
      window.removeEventListener('resize', syncNavigationState);
      observer?.disconnect();
    };
  }, []);

  // Keyboard Escape handler & scroll lock when mobile command drawer is open
  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  // Close drawer cleanly when viewport resizes to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 960) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLinkClick = (id: string) => {
    setActiveId(id);
    setDrawerOpen(false);
  };

  const langButtonLabel =
    locale === 'en'
      ? 'Switch language to Indonesian'
      : 'Ganti bahasa ke Bahasa Inggris';

  const themeButtonLabel = isDark
    ? locale === 'id'
      ? 'Ganti ke Mode Terang'
      : 'Switch to Light Mode'
    : locale === 'id'
      ? 'Ganti ke Mode Gelap'
      : 'Switch to Dark Mode';

  return (
    <>
      <header
        className={`p3-nav ${scrolled ? 'p3-nav--scrolled' : 'p3-nav--editorial'}`}
      >
        <div className="p3-nav__inner">
          {/* Brand Emblem */}
          <a
            href="#hero"
            className="p3-nav__brand"
            onClick={() => handleLinkClick('hero')}
          >
            <span className="p3-nav__brand-slash" aria-hidden="true" />
            <span className="p3-nav__brand-name">
              {portfolioConfig.hero.creatorHandle}
            </span>
            <span className="p3-nav__brand-tag">P3R</span>
          </a>

          {/* Desktop Persona Command Links */}
          <nav
            className="p3-nav__links"
            aria-label={locale === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
          >
            {NAV_SECTIONS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`p3-nav__link ${isActive ? 'p3-nav__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleLinkClick(item.id)}
                >
                  <span className="p3-nav__link-bg" aria-hidden="true" />
                  <span className="p3-nav__link-label">{pick(item.label)}</span>
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Theme Toggle + EN/ID Toggle + Mobile Hamburger */}
          <div className="p3-nav__controls">
            <button
              type="button"
              className="p3-nav__theme-btn"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={themeButtonLabel}
              title={themeButtonLabel}
            >
              <ThemeIcon isDark={isDark} />
            </button>

            <button
              type="button"
              className="p3-nav__lang-btn"
              onClick={toggleLocale}
              aria-label={langButtonLabel}
              title={langButtonLabel}
            >
              <span
                className={`p3-nav__lang-seg ${locale === 'en' ? 'p3-nav__lang-seg--active' : ''}`}
              >
                EN
              </span>
              <span className="p3-nav__lang-sep" aria-hidden="true">
                /
              </span>
              <span
                className={`p3-nav__lang-seg ${locale === 'id' ? 'p3-nav__lang-seg--active' : ''}`}
              >
                ID
              </span>
            </button>

            <button
              type="button"
              className={`p3-nav__burger ${drawerOpen ? 'p3-nav__burger--open' : ''}`}
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-controls="p3-mobile-drawer"
              aria-label={
                drawerOpen
                  ? locale === 'id'
                    ? 'Tutup menu navigasi'
                    : 'Close navigation menu'
                  : locale === 'id'
                    ? 'Buka menu navigasi'
                    : 'Open navigation menu'
              }
            >
              <span className="p3-nav__burger-bar" />
              <span className="p3-nav__burger-bar" />
              <span className="p3-nav__burger-bar" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Persona 3 Reload Diagonal Command Slide-Out Drawer */}
      <div
        className={`p3-drawer-backdrop ${drawerOpen ? 'p3-drawer-backdrop--open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="p3-mobile-drawer"
        className={`p3-drawer ${drawerOpen ? 'p3-drawer--open' : ''}`}
        aria-label={locale === 'id' ? 'Menu Navigasi Seluler' : 'Mobile Command Menu'}
        aria-hidden={!drawerOpen}
      >
        <div className="p3-drawer__bg-shaft" aria-hidden="true" />

        <div className="p3-drawer__header">
          <div className="p3-drawer__title-group">
            <span className="p3-drawer__kicker">COMMAND MENU</span>
            <span className="p3-drawer__brand">{portfolioConfig.hero.creatorHandle}</span>
          </div>

          <button
            type="button"
            className="p3-drawer__close"
            onClick={() => setDrawerOpen(false)}
            aria-label={locale === 'id' ? 'Tutup menu' : 'Close menu'}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
              <path
                d="M6 6L18 18M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="square"
              />
            </svg>
          </button>
        </div>

        <nav className="p3-drawer__nav">
          {NAV_SECTIONS.map((item, idx) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`p3-drawer__link ${isActive ? 'p3-drawer__link--active' : ''}`}
                style={{ transitionDelay: drawerOpen ? `${idx * 35}ms` : '0ms' }}
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => handleLinkClick(item.id)}
              >
                <span className="p3-drawer__link-slash" aria-hidden="true" />
                <span className="p3-drawer__link-code">{item.code}</span>
                <span className="p3-drawer__link-text">{pick(item.label)}</span>
              </a>
            );
          })}
        </nav>

        <div className="p3-drawer__footer">
          <button
            type="button"
            className="p3-drawer__theme-btn"
            onClick={toggleTheme}
            tabIndex={drawerOpen ? 0 : -1}
            aria-pressed={isDark}
            aria-label={themeButtonLabel}
          >
            <span>{locale === 'id' ? 'TEMA' : 'THEME'}</span>
            <span className="p3-drawer__theme-pill">
              <ThemeIcon isDark={isDark} />
              <span>
                {isDark
                  ? locale === 'id'
                    ? 'GELAP'
                    : 'DARK'
                  : locale === 'id'
                    ? 'TERANG'
                    : 'LIGHT'}
              </span>
            </span>
          </button>

          <button
            type="button"
            className="p3-drawer__lang-btn"
            onClick={toggleLocale}
            tabIndex={drawerOpen ? 0 : -1}
            aria-label={langButtonLabel}
          >
            <span>{locale === 'id' ? 'BAHASA' : 'LANGUAGE'}</span>
            <span className="p3-drawer__lang-pill">
              <span className={locale === 'en' ? 'is-active' : ''}>EN</span>
              <span>/</span>
              <span className={locale === 'id' ? 'is-active' : ''}>ID</span>
            </span>
          </button>

          <p className="p3-drawer__hint">
            <span>ESC</span> {locale === 'id' ? '// TUTUP MENU' : '// CLOSE COMMAND'}
          </p>
        </div>
      </aside>
    </>
  );
}
