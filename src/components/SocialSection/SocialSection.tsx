import { useCallback, useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import {
  ArrowRightIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  GitHubIcon,
  InstagramIcon,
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

function PlatformIcon({
  platform,
  size = 22,
}: {
  platform: SocialPlatform;
  size?: number;
}) {
  switch (platform) {
    case 'github':
      return <GitHubIcon size={size} />;
    case 'linkedin':
      return <LinkedInIcon size={size} />;
    case 'instagram':
      return <InstagramIcon size={size} />;
    case 'email':
      return <MailIcon size={size} />;
  }
}

function getCardHref(item: SocialLinkItem): {
  href: string;
  isExternal: boolean;
} {
  if (item.platform === 'email' || item.url.startsWith('mailto:')) {
    const href = item.url.startsWith('mailto:')
      ? item.url
      : `mailto:${item.url}`;
    return { href, isExternal: false };
  }
  return { href: item.url, isExternal: true };
}

export function SocialSection() {
  const { locale, pick } = useLanguage();
  const { ref: revealRef, isVisible } = useReveal<HTMLDivElement>({
    threshold: 0.01,
    rootMargin: '0px 0px -24px 0px',
  });

  const socials = portfolioConfig.socials;
  const directEmail = portfolioConfig.email.trim();
  const hasEmail = directEmail.length > 0;
  const linkedinSocial = socials.find((item) => item.platform === 'linkedin');
  const githubSocial = socials.find((item) => item.platform === 'github');
  const hasCopyableSocial = socials.some((item) => Boolean(item.copyValue));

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

  const gridClassNames = [
    'social-grid',
    socials.length === 4 ? 'social-grid--four' : '',
    socials.length === 3 ? 'social-grid--three' : '',
    socials.length % 2 === 1 ? 'social-grid--tablet-orphan' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const availabilityText = pick(portfolioConfig.bio.availability);

  const t = {
    eyebrow: '06 // CONTACT',
    subTag: locale === 'id' ? 'SALURAN RESMI' : 'GET IN TOUCH',
    heading: locale === 'id' ? 'Kontak & Saluran' : 'Contact & Channels',
    subtitle:
      locale === 'id'
        ? 'Terhubung langsung untuk peluang magang, pengembangan backend, rekayasa perangkat lunak, atau kolaborasi proyek web dan mobile.'
        : 'Reach out directly for internship opportunities, backend engineering roles, or collaborative web and mobile software projects.',
    channelsCountLabel:
      locale === 'id' ? 'SALURAN AKTIF' : 'VERIFIED CHANNELS',
    openProfile: locale === 'id' ? 'Buka Profil' : 'Open Profile',
    sendEmail: locale === 'id' ? 'Kirim Email' : 'Send Email',
    copyBtn: locale === 'id' ? 'Salin' : 'Copy',
    copiedBtn: locale === 'id' ? 'Tersalin!' : 'Copied!',
    ctaEyebrow:
      locale === 'id'
        ? `KONTAK LANGSUNG // ${availabilityText.toUpperCase()}`
        : `DIRECT CONTACT // ${availabilityText.toUpperCase()}`,
    ctaHeading:
      locale === 'id'
        ? 'Mari Terhubung & Berkarya Bersama.'
        : "Let's Connect & Build Together.",
    ctaDesc: hasEmail
      ? locale === 'id'
        ? 'Kirim pesan langsung melalui email untuk diskusi peluang magang, peran backend, atau kolaborasi proyek.'
        : 'Send a direct message by email to discuss internships, backend development roles, or project collaborations.'
      : locale === 'id'
        ? 'Terbuka untuk peluang rekayasa perangkat lunak dan pengembangan backend. Hubungi langsung lewat LinkedIn atau telusuri repositori saya di GitHub.'
        : 'Open to software engineering and backend development opportunities. Reach out directly via LinkedIn or explore my repositories on GitHub.',
    ctaPrimary:
      locale === 'id' ? 'Kirim Email Langsung' : 'Send Direct Email',
    ctaCopy: locale === 'id' ? 'Salin Email' : 'Copy Email',
    ctaLinkedin:
      locale === 'id' ? 'Hubungi via LinkedIn' : 'Connect on LinkedIn',
    ctaGithub: locale === 'id' ? 'Lihat GitHub' : 'Explore GitHub',
    guideLabel: locale === 'id' ? 'STATUS // SIAP' : 'CHANNELS // READY',
    guideHint:
      hasEmail || hasCopyableSocial
        ? locale === 'id'
          ? 'Pilih saluran di atas untuk terhubung atau salin email dengan satu klik'
          : 'Select any channel above to connect or copy email with one click'
        : locale === 'id'
          ? 'Pilih saluran di atas untuk mengunjungi profil resmi'
          : 'Select any channel above to visit official profiles',
    copiedAnnouncement:
      locale === 'id'
        ? 'Berhasil disalin ke papan klip.'
        : 'Copied to clipboard.',
  };

  return (
    <section
      id="contact"
      className="social-section"
      aria-labelledby="contact-heading"
    >
      <div className="social-top-slash" aria-hidden="true" />

      <div className="social-backdrop" aria-hidden="true">
        <div className="social-caustics-glow" />
        <div className="social-ray social-ray--1" />
        <div className="social-ray social-ray--2" />
        <div className="social-ray social-ray--3" />
        <div className="social-halftone" />
        <span className="social-watermark">CONNECT</span>
      </div>

      <div
        ref={revealRef}
        className={`social-container social-reveal${isVisible ? ' is-visible' : ''}`}
      >
        <header className="social-header">
          <div className="social-header__left">
            <div className="social-eyebrow-row">
              <span className="social-eyebrow-badge">
                <span>{t.eyebrow}</span>
              </span>
              <span className="social-sub-tag">{t.subTag}</span>
            </div>

            <div className="social-heading-wrap">
              <h2 id="contact-heading" className="social-heading">
                {t.heading}
              </h2>
              <span className="social-heading-slash" aria-hidden="true" />
            </div>

            <p className="social-subtitle">{t.subtitle}</p>
          </div>

          <div className="social-status-badge">
            <div className="social-status-badge__inner">
              <span className="social-status-count">
                {String(socials.length).padStart(2, '0')}
              </span>
              <span className="social-status-label">
                {t.channelsCountLabel}
              </span>
            </div>
          </div>
        </header>

        <div className="social-sr-only" aria-live="polite" role="status">
          {copiedKey ? t.copiedAnnouncement : ''}
        </div>

        <div className={gridClassNames}>
          {socials.map((item) => {
            const { href, isExternal } = getCardHref(item);
            const isCopied = copiedKey === item.id;
            const actionLabel =
              item.platform === 'email' ? t.sendEmail : t.openProfile;
            const channelTag = pick(item.tag);
            const roleLabel = pick(item.roleLabel);

            return (
              <article
                key={item.id}
                className={`social-card social-card--${item.platform}`}
              >
                <div className="social-card__slash" aria-hidden="true" />

                <div className="social-card__top">
                  <span className="social-channel-tag">
                    <span>{channelTag}</span>
                  </span>
                  <span className="social-role-label">{roleLabel}</span>
                </div>

                <div className="social-card__content">
                  <div className="social-card__identity">
                    <div className="social-icon-frame" aria-hidden="true">
                      <span className="social-icon-frame__inner">
                        <PlatformIcon platform={item.platform} size={22} />
                      </span>
                    </div>
                    <h3 className="social-card__name">{item.name}</h3>
                  </div>

                  <p className="social-card__handle" title={item.handle}>
                    {item.handle}
                  </p>

                  <p className="social-card__desc">{pick(item.description)}</p>
                </div>

                <div className="social-card__actions">
                  <a
                    href={href}
                    className="social-action-link"
                    {...(isExternal
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                  >
                    <span className="social-action-link__inner">
                      <span>{actionLabel}</span>
                      {isExternal ? (
                        <ExternalLinkIcon size={14} />
                      ) : (
                        <ArrowRightIcon size={14} />
                      )}
                    </span>
                  </a>

                  {item.copyValue ? (
                    <button
                      type="button"
                      className={`social-copy-btn${isCopied ? ' is-copied' : ''}`}
                      onClick={() => {
                        if (item.copyValue) {
                          handleCopy(item.id, item.copyValue);
                        }
                      }}
                      aria-label={`${isCopied ? t.copiedBtn : t.copyBtn} ${item.name} (${item.copyValue})`}
                    >
                      <span className="social-copy-btn__inner">
                        {isCopied ? (
                          <CheckIcon size={14} />
                        ) : (
                          <CopyIcon size={14} />
                        )}
                        <span>{isCopied ? t.copiedBtn : t.copyBtn}</span>
                      </span>
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        <div className="social-cta-banner">
          <div className="social-cta-banner__stripe" aria-hidden="true" />
          <div className="social-cta-banner__content">
            <span className="social-cta-eyebrow">
              <span>{t.ctaEyebrow}</span>
            </span>
            <h3 className="social-cta-heading">{t.ctaHeading}</h3>
            <p className="social-cta-desc">{t.ctaDesc}</p>

            <div className="social-cta-email-chip">
              <span className="social-cta-email-dot" aria-hidden="true" />
              <code>
                {hasEmail
                  ? directEmail
                  : `${availabilityText} · ${portfolioConfig.bio.location}`}
              </code>
            </div>
          </div>

          <div className="social-cta-banner__actions">
            {hasEmail ? (
              <>
                <a
                  href={`mailto:${directEmail}`}
                  className="social-cta-btn social-cta-btn--primary"
                >
                  <span className="social-cta-btn__inner">
                    <MailIcon size={17} />
                    <span>{t.ctaPrimary}</span>
                  </span>
                </a>

                <button
                  type="button"
                  className={`social-cta-btn social-cta-btn--secondary${
                    copiedKey === '__direct_email__' ? ' is-copied' : ''
                  }`}
                  onClick={() => handleCopy('__direct_email__', directEmail)}
                >
                  <span className="social-cta-btn__inner">
                    {copiedKey === '__direct_email__' ? (
                      <CheckIcon size={15} />
                    ) : (
                      <CopyIcon size={15} />
                    )}
                    <span>
                      {copiedKey === '__direct_email__'
                        ? t.copiedBtn
                        : t.ctaCopy}
                    </span>
                  </span>
                </button>
              </>
            ) : (
              <>
                {linkedinSocial && (
                  <a
                    href={linkedinSocial.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-cta-btn social-cta-btn--primary"
                  >
                    <span className="social-cta-btn__inner">
                      <LinkedInIcon size={17} />
                      <span>{t.ctaLinkedin}</span>
                      <ExternalLinkIcon size={14} />
                    </span>
                  </a>
                )}

                {githubSocial && (
                  <a
                    href={githubSocial.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-cta-btn social-cta-btn--secondary"
                  >
                    <span className="social-cta-btn__inner">
                      <GitHubIcon size={17} />
                      <span>{t.ctaGithub}</span>
                      <ExternalLinkIcon size={14} />
                    </span>
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        <div className="social-guide-bar" aria-hidden="true">
          <span className="social-guide-bar__label">{t.guideLabel}</span>
          <span className="social-guide-bar__line" />
          <span className="social-guide-bar__hint">{t.guideHint}</span>
        </div>
      </div>
    </section>
  );
}
