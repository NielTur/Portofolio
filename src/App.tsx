import { lazy, Suspense, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { RouteLink, RouterProvider, useRouter } from './context/RouterContext';
import { ThemeProvider } from './context/ThemeContext';
import { portfolioConfig } from './data/portfolio.config';
import { Navbar } from './components/Navbar/Navbar';
import { HeroRyo } from './components/HeroRyo/HeroRyo';
import { BioSection } from './components/BioSection/BioSection';
import { TechStackSection } from './components/TechStackSection/TechStackSection';
import { GithubProjects } from './components/GithubProjects/GithubProjects';
import { GithubActivity } from './components/GithubActivity/GithubActivity';
import { ExperienceSection } from './components/ExperienceSection/ExperienceSection';
import { CertificatesSection } from './components/CertificatesSection/CertificatesSection';
import { SocialSection } from './components/SocialSection/SocialSection';
import { Footer } from './components/Footer/Footer';

const InapinCaseStudyPage = lazy(
  () => import('./pages/InapinCaseStudy/InapinCaseStudyPage'),
);

const KlikBeresCaseStudyPage = lazy(
  () => import('./pages/KlikBeresCaseStudy/KlikBeresCaseStudyPage'),
);

// Dev-only local Admin panel — Vite statically strips this chunk from `dist/` during `vite build`.
const AdminPage = import.meta.env.DEV
  ? lazy(() => import('./pages/Admin/AdminPage'))
  : null;

function setMetaTag(selector: string, attribute: string, value: string): void {
  const el = document.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (el) {
    el.setAttribute(attribute, value);
  }
}

function RouteLoadingSkeleton({ label }: { label: string }) {
  return (
    <section className="route-skeleton" role="status" aria-live="polite" aria-label={label}>
      <div className="p-container route-skeleton__inner">
        <span className="sr-only">{label}</span>
        <div className="route-skeleton__bar route-skeleton__bar--eyebrow" />
        <div className="route-skeleton__bar route-skeleton__bar--title" />
        <div className="route-skeleton__bar route-skeleton__bar--subtitle" />
        <div className="route-skeleton__bar route-skeleton__bar--subtitle-short" />
        <div className="route-skeleton__stats">
          <div className="route-skeleton__card route-skeleton__card--stat" />
          <div className="route-skeleton__card route-skeleton__card--stat" />
          <div className="route-skeleton__card route-skeleton__card--stat" />
          <div className="route-skeleton__card route-skeleton__card--stat" />
        </div>
        <div className="route-skeleton__grid">
          <div className="route-skeleton__card route-skeleton__card--body" />
          <div className="route-skeleton__card route-skeleton__card--body" />
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <>
      <HeroRyo />
      <BioSection />
      <TechStackSection />
      <GithubProjects username={portfolioConfig.githubUsername} />
      <GithubActivity />
      <ExperienceSection />
      <CertificatesSection />
      <SocialSection />
    </>
  );
}

function NotFoundPage() {
  const { locale } = useLanguage();
  return (
    <section className="route-not-found" aria-labelledby="not-found-heading">
      <p className="p-badge-skew">
        <span>{locale === 'id' ? 'Halaman Tidak Ditemukan' : 'Page Not Found'}</span>
      </p>
      <h1 id="not-found-heading" className="route-not-found__code">
        404
      </h1>
      <p className="route-not-found__text">
        {locale === 'id'
          ? 'Rute yang Anda buka tidak tersedia. Kembali ke beranda untuk melihat portofolio Dhaniel Faturahman.'
          : 'The route you requested does not exist. Return home to explore Dhaniel Faturahman’s portfolio.'}
      </p>
      <RouteLink to="/" className="p-btn-skew">
        <span>{locale === 'id' ? 'Kembali ke Beranda' : 'Back to Home'}</span>
      </RouteLink>
    </section>
  );
}

function PortfolioShell() {
  const { locale } = useLanguage();
  const { pathname } = useRouter();
  const normalizedPath = pathname.toLowerCase();
  const isHome = normalizedPath === '/';
  const isInapin = normalizedPath === '/projects/inapin';
  const isKlikBeres = normalizedPath === '/projects/klikberes';
  const isAdmin = Boolean(AdminPage) && normalizedPath === '/admin';

  useEffect(() => {
    const curtain = document.getElementById('app-boot-curtain');
    if (!curtain) return;

    let raf1 = 0;
    let raf2 = 0;
    let fallbackTimer = 0;
    let removed = false;

    const removeCurtain = () => {
      if (removed) return;
      removed = true;
      window.clearTimeout(fallbackTimer);
      curtain.removeEventListener('transitionend', handleTransitionEnd);
      curtain.remove();
    };

    const handleTransitionEnd = (event: TransitionEvent) => {
      if (event.target === curtain) {
        removeCurtain();
      }
    };

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      removeCurtain();
      return;
    }

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        curtain.addEventListener('transitionend', handleTransitionEnd);
        curtain.classList.add('is-leaving');
        fallbackTimer = window.setTimeout(removeCurtain, 550);
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(fallbackTimer);
      curtain.removeEventListener('transitionend', handleTransitionEnd);
    };
  }, []);

  useEffect(() => {
    const baseUrl = portfolioConfig.siteUrl.replace(/\/+$/, '');
    const title = isAdmin
      ? 'Local Admin | Dhaniel Faturahman'
      : isInapin
      ? 'INAPIN Case Study | Dhaniel Faturahman'
      : isKlikBeres
        ? 'KlikBeres Case Study | Dhaniel Faturahman'
        : isHome
          ? portfolioConfig.siteTitle
          : '404 | Dhaniel Faturahman';

    const description = isInapin
      ? 'Technical case study of INAPIN — a multi-role Laravel 10 and MySQL villa reservation web platform with Midtrans Snap integration, built by Dhaniel Faturahman.'
      : isKlikBeres
        ? 'Technical case study of KlikBeres (jasa-rumahan) — a Laravel 10 and Flutter home-services marketplace monorepo with pay-first Midtrans Snap checkout, sequential Mitra matching, and Web Admin analytics.'
        : portfolioConfig.siteDescription;

    const canonicalUrl = isInapin
      ? `${baseUrl}/projects/inapin`
      : isKlikBeres
        ? `${baseUrl}/projects/klikberes`
        : `${baseUrl}/`;

    document.title = title;
    setMetaTag('meta[name="description"]', 'content', description);
    setMetaTag('meta[property="og:title"]', 'content', title);
    setMetaTag('meta[property="og:description"]', 'content', description);
    setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', title);
    setMetaTag('meta[name="twitter:description"]', 'content', description);
    setMetaTag('link[rel="canonical"]', 'href', canonicalUrl);
  }, [isHome, isInapin, isKlikBeres, isAdmin]);

  if (isAdmin && AdminPage) {
    return (
      <Suspense fallback={<RouteLoadingSkeleton label="Memuat panel admin lokal…" />}>
        <AdminPage />
      </Suspense>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
      </a>
      <Navbar />
      <main id="main-content">
        <div key={normalizedPath} className="route-stage">
          {isHome ? (
            <HomePage />
          ) : isInapin ? (
            <Suspense
              fallback={
                <RouteLoadingSkeleton
                  label={
                    locale === 'id' ? 'Memuat studi kasus INAPIN…' : 'Loading INAPIN case study…'
                  }
                />
              }
            >
              <InapinCaseStudyPage />
            </Suspense>
          ) : isKlikBeres ? (
            <Suspense
              fallback={
                <RouteLoadingSkeleton
                  label={
                    locale === 'id'
                      ? 'Memuat studi kasus KlikBeres…'
                      : 'Loading KlikBeres case study…'
                  }
                />
              }
            >
              <KlikBeresCaseStudyPage />
            </Suspense>
          ) : (
            <NotFoundPage />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <RouterProvider>
          <PortfolioShell />
        </RouterProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
