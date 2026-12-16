import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { RouteLink, useRouter } from '../../context/RouterContext';
import { assetUrl } from '../../utils/assets';
import { CloseIcon, DownloadIcon, MailIcon, MenuIcon, MoonIcon, SunIcon } from '../Icons/Icons';
import type { LocalizedText } from '../../types/portfolio';
import './Navbar.css';

interface NavSectionItem {
  id: string;
  code: string;
  label: LocalizedText;
}

const NAV_SECTIONS: NavSectionItem[] = [
  { id: 'hero', code: '01', label: { en: 'Home', id: 'Beranda' } },
  { id: 'about', code: '02', label: { en: 'About', id: 'Tentang' } },
  { id: 'skills', code: '03', label: { en: 'Skills', id: 'Keahlian' } },
  { id: 'projects', code: '04', label: { en: 'Projects', id: 'Proyek' } },
  { id: 'experience', code: '05', label: { en: 'Experience', id: 'Pengalaman' } },
  { id: 'certificates', code: '06', label: { en: 'Certificates', id: 'Sertifikat' } },
  { id: 'contact', code: '07', label: { en: 'Contact', id: 'Kontak' } },
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const DESKTOP_BREAKPOINT = 1180;

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function getSectionHref(sectionId: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}#${sectionId}`;
}

export function Navbar() {
  const { locale, toggleLocale, pick } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { pathname, navigateToSection } = useRouter();

  const [activeId, setActiveId] = useState<string>('hero');
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const burgerBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef<boolean>(false);

  const isDark = theme === 'dark';
  const isProjectRoute = pathname.startsWith('/projects');
  const isHomeRoute = pathname === '/' || pathname === '';

  // Keep active section & scrolled header synced across routes and scroll/resize events
  useEffect(() => {
    const syncNavigationState = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      if (isProjectRoute) {
        setActiveId('projects');
        return;
      }

      if (!isHomeRoute) {
        setActiveId('');
        return;
      }

      if (y < 90) {
        setActiveId('hero');
        return;
      }

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveId('contact');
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
    if (isHomeRoute && typeof IntersectionObserver !== 'undefined') {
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
  }, [isHomeRoute, isProjectRoute, pathname]);

  // Focus trap (Tab / Shift+Tab), Escape close, scroll lock, and focus restoration
  useEffect(() => {
    const drawerEl = drawerRef.current;
    if (!drawerOpen) {
      if (drawerEl) {
        drawerEl.setAttribute('inert', '');
      }
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        window.requestAnimationFrame(() => {
          if (window.innerWidth <= DESKTOP_BREAKPOINT) {
            burgerBtnRef.current?.focus({ preventScroll: true });
          }
        });
      }
      return;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Ensure `inert` is removed before focusing, then confirm focus across two frames
    if (drawerEl) {
      drawerEl.removeAttribute('inert');
      void drawerEl.offsetWidth;
    }

    const focusCloseIfNeeded = () => {
      const currentDrawer = drawerRef.current;
      const closeBtn = closeBtnRef.current;
      if (!currentDrawer || !closeBtn) return;
      currentDrawer.removeAttribute('inert');
      if (!currentDrawer.contains(document.activeElement)) {
        closeBtn.focus({ preventScroll: true });
      }
    };

    focusCloseIfNeeded();
    let frameOne = 0;
    let frameTwo = 0;
    frameOne = window.requestAnimationFrame(() => {
      focusCloseIfNeeded();
      frameTwo = window.requestAnimationFrame(() => {
        focusCloseIfNeeded();
      });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDrawerOpen(false);
        return;
      }

      if (event.key !== 'Tab') return;
      const drawerEl = drawerRef.current;
      if (!drawerEl) return;

      const focusables = Array.from(
        drawerEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null && !el.hasAttribute('disabled'));

      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !drawerEl.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !drawerEl.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameOne);
      window.cancelAnimationFrame(frameTwo);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  // Close drawer cleanly on resize into desktop layout or route change
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > DESKTOP_BREAKPOINT) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  const handleSectionClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      if (isModifiedClick(event)) return;
      event.preventDefault();
      wasOpenRef.current = false;
      setDrawerOpen(false);
      setActiveId(id);
      navigateToSection(id);
    },
    [navigateToSection]
  );

  const handleBrandClick = useCallback(() => {
    wasOpenRef.current = false;
    setDrawerOpen(false);
    setActiveId('hero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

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

  const { hero, cvUrl, cvFilename, cvUrlId, cvFilenameId } = portfolioConfig;
  const brandHandle = hero.creatorHandle.trim() || 'NIEL';
  const activeCvUrl = locale === 'id' && cvUrlId?.trim() ? cvUrlId.trim() : cvUrl?.trim() || '';
  const activeCvFilename =
    locale === 'id' && cvUrlId?.trim() && cvFilenameId?.trim() ? cvFilenameId.trim() : cvFilename;
  const resolvedCvHref = activeCvUrl ? assetUrl(activeCvUrl) : '';
  const cvLabel = pick(hero.ctaCv);
  const contactLabel = pick(hero.ctaSecondary);
  const desktopNavSections = NAV_SECTIONS.filter((item) => item.id !== 'contact');

  return (
    <>
      <header className={`p3-nav ${scrolled ? 'p3-nav--scrolled' : 'p3-nav--top'}`}>
        <div className="p3-nav__inner">
          {/* Brand Emblem */}
          <RouteLink to="/" className="p3-nav__brand" onClick={handleBrandClick}>
            <span className="p3-nav__brand-slash" aria-hidden="true" />
            <span className="p3-nav__brand-name">{brandHandle}</span>
            <span className="p3-nav__brand-tag">DEV</span>
          </RouteLink>

          {/* Desktop Navigation Links */}
          <nav
            className="p3-nav__links"
            aria-label={locale === 'id' ? 'Navigasi Utama' : 'Primary Navigation'}
          >
            {desktopNavSections.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={getSectionHref(item.id)}
                  className={`p3-nav__link ${isActive ? 'p3-nav__link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => handleSectionClick(event, item.id)}
                >
                  <span className="p3-nav__link-bg" aria-hidden="true" />
                  <span className="p3-nav__link-label">{pick(item.label)}</span>
                </a>
              );
            })}
          </nav>

          {/* Right Controls: Sticky CV & Contact CTAs + Theme + EN/ID + Burger */}
          <div className="p3-nav__controls">
            {resolvedCvHref && (
              <a
                href={resolvedCvHref}
                download={activeCvFilename}
                className="p3-nav__cta p3-nav__cta--cv"
                aria-label={cvLabel}
                title={cvLabel}
              >
                <span className="p3-nav__cta-inner">
                  <DownloadIcon size={14} />
                  <span className="p3-nav__cta-text">{cvLabel}</span>
                  <span className="p3-nav__cta-short" aria-hidden="true">CV</span>
                </span>
              </a>
            )}

            <a
              href={getSectionHref('contact')}
              className={`p3-nav__cta p3-nav__cta--contact${
                activeId === 'contact' ? ' p3-nav__cta--active' : ''
              }`}
              aria-current={activeId === 'contact' ? 'page' : undefined}
              aria-label={contactLabel}
              title={contactLabel}
              onClick={(event) => handleSectionClick(event, 'contact')}
            >
              <span className="p3-nav__cta-inner">
                <MailIcon size={14} className="p3-nav__cta-mail" />
                <span className="p3-nav__cta-text">{contactLabel}</span>
              </span>
            </a>

            <button
              type="button"
              className="p3-nav__theme-btn"
              onClick={toggleTheme}
              aria-pressed={isDark}
              aria-label={themeButtonLabel}
              title={themeButtonLabel}
            >
              {isDark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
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
              ref={burgerBtnRef}
              type="button"
              className={`p3-nav__burger ${drawerOpen ? 'p3-nav__burger--open' : ''}`}
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-controls="site-mobile-drawer"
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
              {drawerOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Navigation Drawer (Dialog with focus trap + inert) */}
      <div
        className={`p3-drawer-backdrop ${drawerOpen ? 'p3-drawer-backdrop--open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside
        ref={drawerRef}
        id="site-mobile-drawer"
        className={`p3-drawer ${drawerOpen ? 'p3-drawer--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={locale === 'id' ? 'Menu Navigasi Seluler' : 'Mobile Navigation Menu'}
        aria-hidden={!drawerOpen}
      >
        <div className="p3-drawer__bg-shaft" aria-hidden="true" />

        <div className="p3-drawer__header">
          <div className="p3-drawer__title-group">
            <span className="p3-drawer__kicker">
              {locale === 'id' ? 'NAVIGASI' : 'NAVIGATION'}
            </span>
            <span className="p3-drawer__brand">{brandHandle}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="p3-drawer__close"
            onClick={() => setDrawerOpen(false)}
            tabIndex={drawerOpen ? 0 : -1}
            aria-label={locale === 'id' ? 'Tutup menu' : 'Close menu'}
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <nav
          className="p3-drawer__nav"
          aria-label={locale === 'id' ? 'Tautan Halaman' : 'Page Sections'}
        >
          {NAV_SECTIONS.map((item, idx) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={getSectionHref(item.id)}
                className={`p3-drawer__link ${isActive ? 'p3-drawer__link--active' : ''}`}
                style={{ transitionDelay: drawerOpen ? `${idx * 30}ms` : '0ms' }}
                aria-current={isActive ? 'page' : undefined}
                tabIndex={drawerOpen ? 0 : -1}
                onClick={(event) => handleSectionClick(event, item.id)}
              >
                <span className="p3-drawer__link-slash" aria-hidden="true" />
                <span className="p3-drawer__link-code">{item.code}</span>
                <span className="p3-drawer__link-text">{pick(item.label)}</span>
              </a>
            );
          })}
        </nav>

        <div className="p3-drawer__footer">
          <div className="p3-drawer__ctas">
            {resolvedCvHref && (
              <a
                href={resolvedCvHref}
                download={activeCvFilename}
                className="p3-drawer__cta p3-drawer__cta--cv"
                tabIndex={drawerOpen ? 0 : -1}
              >
                <DownloadIcon size={15} />
                <span>{cvLabel}</span>
              </a>
            )}
            <a
              href={getSectionHref('contact')}
              className="p3-drawer__cta p3-drawer__cta--contact"
              tabIndex={drawerOpen ? 0 : -1}
              onClick={(event) => handleSectionClick(event, 'contact')}
            >
              <MailIcon size={15} />
              <span>{contactLabel}</span>
            </a>
          </div>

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
              {isDark ? <SunIcon size={14} /> : <MoonIcon size={14} />}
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
            <span>ESC</span> {locale === 'id' ? '// TUTUP MENU' : '// CLOSE MENU'}
          </p>
        </div>
      </aside>
    </>
  );
}
