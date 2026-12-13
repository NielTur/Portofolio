import { useEffect, useState } from 'react';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { portfolioConfig } from './data/portfolio.config';
import { Navbar } from './components/Navbar/Navbar';
import { HeroRyo } from './components/HeroRyo/HeroRyo';
import { BioSection } from './components/BioSection/BioSection';
import { TechStackSection } from './components/TechStackSection/TechStackSection';
import { GithubActivity } from './components/GithubActivity/GithubActivity';
import { GithubProjects } from './components/GithubProjects/GithubProjects';
import { CertificatesSection } from './components/CertificatesSection/CertificatesSection';
import { SocialSection } from './components/SocialSection/SocialSection';
import { Footer } from './components/Footer/Footer';

function PortfolioShell() {
  const { locale } = useLanguage();
  const [activeGithubUsername, setActiveGithubUsername] = useState<string>(
    portfolioConfig.githubUsername,
  );

  useEffect(() => {
    document.title = portfolioConfig.siteTitle;
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        {locale === 'id' ? 'Lewati ke konten utama' : 'Skip to main content'}
      </a>
      <Navbar />
      <main id="main-content">
        <HeroRyo />
        <BioSection />
        <TechStackSection />
        <GithubActivity
          username={activeGithubUsername}
          onUsernameChange={setActiveGithubUsername}
        />
        <GithubProjects username={activeGithubUsername} />
        <CertificatesSection />
        <SocialSection />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioShell />
      </LanguageProvider>
    </ThemeProvider>
  );
}
