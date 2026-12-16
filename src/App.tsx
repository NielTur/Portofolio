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

function setMetaTag(selector: string, attribute: string, value: string): void {
  const el = document.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (el) {
    el.setAttribute(attribute, value);
  }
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

  useEffect(() => {
    const baseUrl = portfolioConfig.siteUrl.replace(/\/+$/, '');
    const title = isInapin
      ? 'INAPIN Case Study | Dhaniel Faturahman'
      : isHome
        ? portfolioConfig.siteTitle
        : '404 | Dhaniel Faturahman';

    const description = isInapin
      ? 'Technical case study of INAPIN — a multi-role Laravel 10 and MySQL villa reservation web platform with Midtrans Snap integration, built by Dhaniel Faturahman.'
      : portfolioConfig.siteDescription;

    const canonicalUrl = isInapin ? `${baseUrl}/projects/inapin` : `${baseUrl}/`;

    document.title = title;
    setMetaTag('meta[name="description"]', 'content', description);
    setMetaTag('meta[property="og:title"]', 'content', title);
    setMetaTag('meta[property="og:description"]', 'content', description);
    setMetaTag('meta[property="og:url"]', 'content', canonicalUrl);
    setMetaTag('meta[name="twitter:title"]', 'content', title);
    setMetaTag('meta[name="twitter:description"]', 'content', description);
    setMetaTag('link[rel="canonical"]', 'href', canonicalUrl);
  }, [isHome, isInapin]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
      </a>
      <Navbar />
      <main id="main-content">
        {isHome ? (
          <HomePage />
        ) : isInapin ? (
          <Suspense
            fallback={
              <div className="route-fallback" role="status" aria-live="polite">
                {locale === 'id' ? 'Memuat studi kasus INAPIN…' : 'Loading INAPIN case study…'}
              </div>
            }
          >
            <InapinCaseStudyPage />
          </Suspense>
        ) : (
          <NotFoundPage />
        )}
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
