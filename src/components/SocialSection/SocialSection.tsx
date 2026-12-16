import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  LinkedInIcon,
  MailIcon,
} from '../Icons/Icons';
import type { SocialLinkItem, SocialPlatform } from '../../types/portfolio';
import './SocialSection.css';

function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopyText(text));
  }
  return Promise.resolve(fallbackCopyText(text));
}

function fallbackCopyText(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'linkedin':
      return <LinkedInIcon size={20} />;
    case 'email':
    default:
      return <MailIcon size={20} />;
  }
}

function getCardHref(item: SocialLinkItem): { href: string; isExternal: boolean } {
  if (item.platform === 'email' || item.url.startsWith('mailto:')) {
    const href = item.url.startsWith('mailto:') ? item.url : `mailto:${item.url}`;
    return { href, isExternal: false };
  }
  return { href: item.url, isExternal: true };
}

export function SocialSection() {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.01,
    rootMargin: '0px 0px -20px 0px',
  });

  // Keep Contact focused on Email & LinkedIn (GitHub is already linked across Projects/Activity/Footer; Instagram stays subtle in Footer).
  const socials = useMemo(
    () =>
      portfolioConfig.socials.filter(
        (item) => item.platform !== 'instagram' && item.platform !== 'github',
      ),
    [],
  );

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback((key: string, value: string) => {
    void copyToClipboard(value).then((ok) => {
      if (!ok) return;
      setCopiedKey(key);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopiedKey(null);
        timerRef.current = null;
      }, 2200);
    });
  }, []);

  const t = {
    eyebrow: '07 // CONTACT',
    jpTag: '連絡先',
    heading:
      locale === 'id'
        ? 'Mari Terhubung & Berkarya Bersama.'
        : "Let's Connect & Build Together.",
    subtitle:
      locale === 'id'
        ? 'Terbuka untuk peluang magang, pengembangan backend, dan kolaborasi proyek.'
        : 'Open to software development internships, backend roles, and project collaborations.',
    openProfile: locale === 'id' ? 'Buka Profil' : 'Open Profile',
    sendEmail: locale === 'id' ? 'Kirim Email' : 'Send Email',
    copyBtn: locale === 'id' ? 'Salin' : 'Copy',
    copiedBtn: locale === 'id' ? 'Tersalin!' : 'Copied!',
    copiedAnnouncement:
      locale === 'id' ? 'Berhasil disalin ke papan klip.' : 'Copied to clipboard.',
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className={`social-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="contact-heading"
    >
      <div className="social-container">
        <header className="social-header">
          <div className="social-header-main">
            <div className="social-eyebrow-row">
              <span className="social-eyebrow-badge">
                <span>{t.eyebrow}</span>
              </span>
              <span className="social-jp-tag" lang="ja">
                {t.jpTag}
              </span>
            </div>
            <h2 id="contact-heading" className="social-heading">
              {t.heading}
              <span className="social-title-slash" aria-hidden="true" />
            </h2>
          </div>
          <p className="social-subtitle">{t.subtitle}</p>
        </header>

        <div className="sr-only" aria-live="polite" role="status">
          {copiedKey ? t.copiedAnnouncement : ''}
        </div>

        <div className="social-grid">
          {socials.map((item) => {
            const { href, isExternal } = getCardHref(item);
            const isCopied = copiedKey === item.id;
            const actionLabel =
              item.platform === 'email' ? t.sendEmail : t.openProfile;

            return (
              <article
                key={item.id}
                className={`social-card social-card--${item.platform}`}
              >
                <div className="social-card__top">
                  <span className="social-card__icon" aria-hidden="true">
                    <PlatformIcon platform={item.platform} />
                  </span>
                  <div className="social-card__ident">
                    <h3 className="social-card__name">{item.name}</h3>
                    <p className="social-card__handle">{item.handle}</p>
                  </div>
                </div>

                <p className="social-card__desc">{pick(item.description)}</p>

                <div className="social-card__actions">
                  <a
                    href={href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="social-btn social-btn--primary"
                  >
                    <span>{actionLabel}</span>
                    {isExternal && <ExternalLinkIcon size={12} />}
                  </a>

                  {item.copyValue && (
                    <button
                      type="button"
                      className={`social-btn social-btn--copy${isCopied ? ' is-copied' : ''}`}
                      onClick={() => handleCopy(item.id, item.copyValue!)}
                    >
                      {isCopied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                      <span>{isCopied ? t.copiedBtn : t.copyBtn}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
