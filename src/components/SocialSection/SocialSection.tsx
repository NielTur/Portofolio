import { useCallback, useEffect, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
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

function getRankFilledPips(rank: string): { filled: number; isMax: boolean } {
  const upper = rank.toUpperCase();
  if (upper.includes('MAX')) {
    return { filled: 5, isMax: true };
  }
  const match = upper.match(/\d+/);
  if (!match) {
    return { filled: 4, isMax: false };
  }
  const parsed = Number.parseInt(match[0], 10);
  if (Number.isNaN(parsed)) {
    return { filled: 4, isMax: false };
  }
  const scaled = parsed > 5 ? Math.round(parsed / 2) : parsed;
  return { filled: Math.max(1, Math.min(5, scaled)), isMax: parsed >= 10 };
}

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.46-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.64-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.27 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.22C22 6.58 17.52 2 12 2Z" />
        </svg>
      );

    case 'linkedin':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M5.2 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9.3h3.6V20.5H3.4V9.3Zm5.8 0h3.45v1.53h.05c.48-.91 1.66-1.87 3.41-1.87 3.65 0 4.32 2.4 4.32 5.52v6.02h-3.6v-5.34c0-1.27-.02-2.91-1.77-2.91-1.78 0-2.05 1.39-2.05 2.82v5.43h-3.6V9.3Z" />
        </svg>
      );

    case 'instagram':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="3.2"
            y="3.2"
            width="17.6"
            height="17.6"
            rx="5"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <circle
            cx="12"
            cy="12"
            r="4.1"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <circle cx="17.3" cy="6.7" r="1.25" fill="currentColor" />
        </svg>
      );

    case 'x':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M18.244 3h3.308l-7.227 8.26L22.8 21h-6.65l-5.21-6.817L4.97 21H1.66l7.73-8.835L1.2 3h6.82l4.71 6.231L18.244 3Zm-1.16 16.17h1.833L7.084 4.73H5.117l11.967 14.44Z" />
        </svg>
      );

    case 'discord':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M19.54 5.33A16.4 16.4 0 0 0 15.48 4c-.18.32-.38.75-.52 1.09a15.2 15.2 0 0 0-5.92 0C8.9 4.75 8.7 4.32 8.52 4a16.36 16.36 0 0 0-4.06 1.33C1.89 9.21 1.2 13 1.54 16.73a16.56 16.56 0 0 0 4.98 2.53c.4-.55.76-1.14 1.07-1.76-.59-.22-1.15-.5-1.68-.82.14-.1.28-.21.41-.32 3.24 1.52 6.76 1.52 9.96 0 .13.11.27.22.41.32-.53.32-1.09.6-1.68.82.31.62.67 1.21 1.07 1.76a16.5 16.5 0 0 0 4.98-2.53c.41-4.32-.7-8.07-2.52-11.4ZM8.68 14.43c-.98 0-1.79-.91-1.79-2.03s.79-2.03 1.79-2.03c1.01 0 1.81.92 1.79 2.03 0 1.12-.79 2.03-1.79 2.03Zm6.64 0c-.98 0-1.79-.91-1.79-2.03s.79-2.03 1.79-2.03c1.01 0 1.81.92 1.79 2.03 0 1.12-.78 2.03-1.79 2.03Z" />
        </svg>
      );

    case 'youtube':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95C2 8.91 2 12 2 12s0 3.09.42 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95C22 15.09 22 12 22 12s0-3.09-.42-4.81ZM10 15.14V8.86L15.4 12 10 15.14Z" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-2-2.74V9.41a6.35 6.35 0 1 0 5.45 6.26V8.69a8.26 8.26 0 0 0 4.77 1.52V6.79a4.85 4.85 0 0 1-1-.1Z" />
        </svg>
      );

    case 'email':
      return (
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <rect
            x="2.5"
            y="4.5"
            width="19"
            height="15"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="2.1"
          />
          <path
            d="m3.5 6 8.5 6.8L20.5 6"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 12L12 4M12 4H6M12 4V10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="5.5"
        y="5.5"
        width="8"
        height="8"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M10.5 5.5V3H3V10.5H5.5"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3 8.5L6.5 12L13.5 4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
    </svg>
  );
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
    socials.length === 3 ? 'social-grid--three' : '',
    socials.length % 3 === 1 ? 'social-grid--desktop-orphan' : '',
    socials.length % 2 === 1 ? 'social-grid--tablet-orphan' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const t = {
    eyebrow: '06 // SOCIAL LINKS',
    jpTag: 'コミュニティ',
    heading:
      locale === 'id' ? 'Sosial Media & Kontak' : 'Connect & Social Media',
    subtitle:
      locale === 'id'
        ? 'Terhubung langsung untuk peluang software engineering, pengembangan backend, atau kolaborasi proyek web & mobile.'
        : 'Establish a direct Social Link for software engineering opportunities, backend work, or web & mobile collaborations.',
    commuStatus: locale === 'id' ? 'KONEKSI AKTIF' : 'LINKS ACTIVE',
    openProfile: locale === 'id' ? 'Buka Profil' : 'Open Link',
    sendEmail: locale === 'id' ? 'Kirim Email' : 'Send Email',
    copyBtn: locale === 'id' ? 'Salin' : 'Copy',
    copiedBtn: locale === 'id' ? 'Tersalin!' : 'Copied!',
    ctaEyebrow: hasEmail
      ? locale === 'id'
        ? 'KONTAK LANGSUNG // DIRECT LINK'
        : 'DIRECT TRANSMISSION // EMAIL'
      : locale === 'id'
        ? 'TERHUBUNG LANGSUNG // TERBUKA UNTUK BEKERJA'
        : 'DIRECT CONNECT // OPEN TO WORK',
    ctaHeading: hasEmail
      ? locale === 'id'
        ? 'Punya Ide Proyek atau Peluang Kolaborasi?'
        : 'Ready to Build Something Unforgettable?'
      : locale === 'id'
        ? 'Mari Terhubung & Berkolaborasi'
        : "Let's Connect & Build Together",
    ctaDesc: hasEmail
      ? locale === 'id'
        ? 'Kirim pesan langsung ke kotak masuk saya — biasanya dibalas dalam 24 jam.'
        : 'Drop a direct message straight to my inbox — typically replies within 24 hours.'
      : locale === 'id'
        ? 'Terbuka untuk peluang software engineering, pengembangan backend, maupun kolaborasi proyek. Hubungi langsung lewat LinkedIn atau telusuri repositori saya di GitHub.'
        : 'Open to software engineering roles, backend development, and project collaborations. Reach out directly via LinkedIn or explore my repositories on GitHub.',
    ctaPrimary:
      locale === 'id' ? 'Kirim Email Langsung' : 'Send Direct Email',
    ctaCopy: locale === 'id' ? 'Salin Alamat Email' : 'Copy Email',
    ctaLinkedin:
      locale === 'id' ? 'Hubungi via LinkedIn' : 'Connect on LinkedIn',
    ctaGithub: locale === 'id' ? 'Lihat GitHub' : 'Explore GitHub',
    commandGuide:
      hasEmail || hasCopyableSocial
        ? locale === 'id'
          ? 'Pilih tautan sosial untuk terhubung atau salin kontak dengan satu klik'
          : 'Select any Social Link to connect or one-click copy direct handles'
        : locale === 'id'
          ? 'Pilih tautan Sosial Media di atas untuk terhubung langsung ke profil resmi'
          : 'Select any Social Link above to connect directly with official profiles',
    copiedAnnouncement:
      locale === 'id'
        ? 'Berhasil disalin ke papan klip.'
        : 'Copied to clipboard.',
  };

  return (
    <section
      id="social"
      className="social-section"
      aria-labelledby="social-heading"
    >
      {/* Top Diagonal Persona Slash Divider */}
      <div className="social-top-slash" aria-hidden="true" />

      {/* Persona 3 Reload Underwater Backdrop Layer */}
      <div className="social-backdrop" aria-hidden="true">
        <div className="social-caustics-glow" />
        <svg
          className="social-caustics-svg"
          viewBox="0 0 900 300"
          preserveAspectRatio="none"
        >
          <path
            d="M280 0 C370 52, 460 12, 560 44 C660 76, 760 20, 900 58 L900 0 Z"
            fill="rgba(36, 229, 255, 0.24)"
          />
          <path
            d="M430 0 C520 74, 610 42, 710 88 C790 124, 845 78, 900 112 L900 0 Z"
            fill="rgba(255, 255, 255, 0.14)"
          />
          <ellipse
            cx="710"
            cy="56"
            rx="115"
            ry="16"
            fill="rgba(244, 248, 255, 0.16)"
            transform="rotate(-8 710 56)"
          />
          <ellipse
            cx="565"
            cy="96"
            rx="78"
            ry="10"
            fill="rgba(36, 229, 255, 0.18)"
            transform="rotate(-11 565 96)"
          />
        </svg>
        <div className="social-ray social-ray--1" />
        <div className="social-ray social-ray--2" />
        <div className="social-ray social-ray--3" />
        <div className="social-halftone" />
        <span className="social-watermark">SOCIAL LINK</span>
      </div>

      <div className="social-container">
        {/* Bold Persona SOCIAL LINK Header */}
        <header className="social-header">
          <div className="social-header__left">
            <div className="social-eyebrow-row">
              <span className="social-eyebrow-badge">
                <span>{t.eyebrow}</span>
              </span>
              <span className="social-jp-badge" lang="ja">
                {t.jpTag}
              </span>
            </div>

            <div className="social-heading-wrap">
              <h2 id="social-heading" className="social-heading">
                {t.heading}
              </h2>
              <span className="social-heading-slash" aria-hidden="true" />
            </div>

            <p className="social-subtitle">{t.subtitle}</p>
          </div>

          <div className="social-commu-badge">
            <div className="social-commu-badge__inner">
              <div className="social-commu-stars" aria-hidden="true">
                <span>★</span>
                <span>★</span>
                <span>★</span>
              </div>
              <span className="social-commu-count">
                {String(socials.length).padStart(2, '0')}
              </span>
              <span className="social-commu-label">{t.commuStatus}</span>
            </div>
          </div>
        </header>

        {/* Screen-reader clipboard feedback region */}
        <div className="social-sr-only" aria-live="polite" role="status">
          {copiedKey ? t.copiedAnnouncement : ''}
        </div>

        {/* Persona Social Link Cards Grid */}
        <div className={gridClassNames}>
          {socials.map((item) => {
            const { href, isExternal } = getCardHref(item);
            const { filled, isMax } = getRankFilledPips(item.rank);
            const isCopied = copiedKey === item.id;
            const actionLabel =
              item.platform === 'email' ? t.sendEmail : t.openProfile;

            return (
              <article
                key={item.id}
                className={`social-card social-card--${item.platform}`}
              >
                <div className="social-card__slash" aria-hidden="true" />

                {/* Top Skewed Arcana Tag + Rank Badge */}
                <div className="social-card__top">
                  <span className="social-arcana-tag">
                    <span className="social-arcana-tag__inner">
                      <span className="social-arcana-diamond" aria-hidden="true">
                        ◆
                      </span>
                      <span>{item.arcana}</span>
                    </span>
                  </span>

                  <div className="social-rank-block">
                    <span
                      className={`social-rank-badge${isMax ? ' is-max' : ''}`}
                    >
                      <span>{item.rank}</span>
                    </span>
                    <div
                      className="social-rank-pips"
                      aria-hidden="true"
                    >
                      {[0, 1, 2, 3, 4].map((pipIndex) => (
                        <span
                          key={pipIndex}
                          className={`social-rank-pip${
                            pipIndex < filled ? ' is-filled' : ''
                          }${isMax ? ' is-max' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Main Identity & Description */}
                <div className="social-card__content">
                  <div className="social-card__identity">
                    <div className="social-icon-frame" aria-hidden="true">
                      <span className="social-icon-frame__inner">
                        <PlatformIcon platform={item.platform} />
                      </span>
                    </div>

                    <div className="social-card__titles">
                      <h3 className="social-card__name">{item.name}</h3>
                      <p className="social-card__handle">{item.handle}</p>
                    </div>
                  </div>

                  <p className="social-card__desc">{pick(item.description)}</p>
                </div>

                {/* Direct Open Link + Optional One-Click Copy */}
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
                      <ArrowUpRightIcon />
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
                        {isCopied ? <CheckIcon /> : <CopyIcon />}
                        <span>{isCopied ? t.copiedBtn : t.copyBtn}</span>
                      </span>
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        {/* Prominent Persona Direct Contact / Direct-Connect CTA Banner */}
        <div className="social-cta-banner">
          <div className="social-cta-banner__stripe" aria-hidden="true" />
          <div className="social-cta-banner__content">
            <span className="social-cta-eyebrow">
              <span>{t.ctaEyebrow}</span>
            </span>
            <h3 className="social-cta-heading">{t.ctaHeading}</h3>
            <p className="social-cta-desc">{t.ctaDesc}</p>

            {hasEmail ? (
              <div className="social-cta-email-chip">
                <span className="social-cta-email-dot" aria-hidden="true" />
                <code>{directEmail}</code>
              </div>
            ) : (
              <div className="social-cta-email-chip">
                <span className="social-cta-email-dot" aria-hidden="true" />
                <code>
                  {pick(portfolioConfig.bio.availability)} ·{' '}
                  {portfolioConfig.bio.location}
                </code>
              </div>
            )}
          </div>

          <div className="social-cta-banner__actions">
            {hasEmail ? (
              <>
                <a
                  href={`mailto:${directEmail}`}
                  className="social-cta-btn social-cta-btn--primary"
                >
                  <span className="social-cta-btn__inner">
                    <PlatformIcon platform="email" />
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
                      <CheckIcon />
                    ) : (
                      <CopyIcon />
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
                      <PlatformIcon platform="linkedin" />
                      <span>{t.ctaLinkedin}</span>
                      <ArrowUpRightIcon />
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
                      <PlatformIcon platform="github" />
                      <span>{t.ctaGithub}</span>
                      <ArrowUpRightIcon />
                    </span>
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        {/* Subtle P3R Bottom Command Bar Guide */}
        <div className="social-command-bar" aria-hidden="true">
          <span className="social-command-bar__label">COMMAND // GUIDE</span>
          <span className="social-command-bar__line" />
          <span className="social-command-bar__hint">{t.commandGuide}</span>
        </div>
      </div>
    </section>
  );
}
