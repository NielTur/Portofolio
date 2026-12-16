import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import { assetUrl } from '../../utils/assets';
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  CopyIcon,
  ExternalLinkIcon,
} from '../Icons/Icons';
import type {
  CertificateCategory,
  CertificateItem,
  LocalizedText,
} from '../../types/portfolio';
import './CertificatesSection.css';

const INITIAL_VISIBLE = 4;

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const CATEGORY_LABELS: Record<CertificateCategory, LocalizedText> = {
  ai: { en: 'AI & LLM', id: 'AI & LLM' },
  backend: { en: 'Database & SQL', id: 'Basis Data & SQL' },
  hki: { en: 'Copyright (HKI)', id: 'HKI / Hak Cipta' },
  security: { en: 'IT & Security', id: 'IT & Keamanan' },
  seminar: { en: 'Seminar', id: 'Seminar' },
};

const CATEGORY_CODES: Record<CertificateCategory, string> = {
  ai: 'AI',
  backend: 'DB',
  hki: 'HKI',
  security: 'SEC',
  seminar: 'SEM',
};

function cleanUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isImageDocumentUrl(url: string | null): boolean {
  if (!url) return false;
  return /\.(png|jpe?g|webp)(\?.*)?$/i.test(url);
}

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

function CategoryGlyph({ category }: { category: CertificateCategory }) {
  switch (category) {
    case 'backend':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7.5" ry="2.6" />
          <path d="M4.5 6v12c0 1.44 3.36 2.6 7.5 2.6s7.5-1.16 7.5-2.6V6" />
          <path d="M4.5 12c0 1.44 3.36 2.6 7.5 2.6s7.5-1.16 7.5-2.6" />
        </svg>
      );
    case 'hki':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M12 3 19.5 6v6c0 4.6-3.2 8-7.5 9.5C7.7 20 4.5 16.6 4.5 12V6L12 3Z" />
          <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
          <path d="M8 10.5V7.5a4 4 0 1 1 8 0v3" />
        </svg>
      );
    case 'ai':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3" strokeLinecap="round" />
          <polygon points="12,7 17,12 12,17 7,12" strokeLinejoin="round" />
        </svg>
      );
  }
}

function DocumentIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 2.5h5.5L12.5 5.5v8H4v-11Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9.5 2.5v3h3M6 8.5h4M6 11h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 1.8 13.4 3.9v4.2c0 3.3-2.2 5.7-5.4 6.7-3.2-1-5.4-3.4-5.4-6.7V3.9L8 1.8Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="m5.5 8.1 1.7 1.7 3.4-3.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}

export function CertificatesSection() {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.01,
    rootMargin: '0px 0px -20px 0px',
  });

  const certificates = portfolioConfig.certificates;
  const [showAll, setShowAll] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [copiedCredId, setCopiedCredId] = useState(false);

  const canExpand = certificates.length > INITIAL_VISIBLE;
  const visibleCerts = showAll ? certificates : certificates.slice(0, INITIAL_VISIBLE);
  const hiddenCount = Math.max(0, certificates.length - INITIAL_VISIBLE);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    setSelectedCert(null);
    setCopiedCredId(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    window.requestAnimationFrame(() => {
      triggerBtnRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const openModal = useCallback(
    (cert: CertificateItem, triggerEl: HTMLButtonElement | null) => {
      triggerBtnRef.current = triggerEl;
      setCopiedCredId(false);
      setSelectedCert(cert);
    },
    [],
  );

  useEffect(() => {
    if (!selectedCert) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusFrame = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key !== 'Tab') return;
      const modalEl = modalRef.current;
      if (!modalEl) return;

      const focusables = Array.from(
        modalEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (el) =>
          !el.hasAttribute('disabled') &&
          el.getAttribute('aria-hidden') !== 'true' &&
          (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0),
      );

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !modalEl.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !modalEl.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [selectedCert, closeModal]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyCredentialId = useCallback((credentialId: string) => {
    void copyToClipboard(credentialId).then((ok) => {
      if (!ok) return;
      setCopiedCredId(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedCredId(false);
        copyTimerRef.current = null;
      }, 2200);
    });
  }, []);

  const selectedVerifyUrl = selectedCert ? cleanUrl(selectedCert.credentialUrl) : null;
  const selectedRawDocUrl = selectedCert ? cleanUrl(selectedCert.documentUrl) : null;
  const selectedDocHref = selectedRawDocUrl ? assetUrl(selectedRawDocUrl) : null;
  const selectedIsImage = isImageDocumentUrl(selectedRawDocUrl);
  const selectedIsOfficialRecordOnly = Boolean(
    selectedCert && !selectedVerifyUrl && !selectedRawDocUrl,
  );

  const t = {
    eyebrow: '06 // CERTIFICATIONS',
    jpTag: '資格',
    heading: locale === 'id' ? 'Sertifikasi & Kredensial' : 'Certifications',
    subtitle:
      locale === 'id'
        ? 'Empat kredensial teknis utama ditampilkan awal; klik Lihat Semua untuk seluruh arsip terverifikasi.'
        : 'Four core technical credentials shown first; expand to inspect the full verified archive.',
    viewPdf: locale === 'id' ? 'Lihat PDF' : 'View PDF',
    viewCert: locale === 'id' ? 'Lihat Sertifikat' : 'View Certificate',
    verifyCredly: locale === 'id' ? 'Verifikasi' : 'Verify',
    detailsBtn: locale === 'id' ? 'Detail' : 'Details',
    showAll:
      locale === 'id'
        ? `Lihat Semua (${certificates.length})`
        : `View All (${certificates.length})`,
    showFewer:
      locale === 'id' ? 'Tampilkan Lebih Sedikit' : 'Show Fewer',
    officialDjkiChip:
      locale === 'id' ? 'Tercatat Resmi · DJKI' : 'Officially Registered · DJKI',
    officialDjkiModalNote:
      locale === 'id'
        ? 'Tercatat resmi pada pangkalan data DJKI Kementerian Hukum RI. Dokumen PDF asli disimpan secara privat untuk menjaga privasi data alamat para pencipta.'
        : 'Officially registered with DJKI (Ministry of Law of the Republic of Indonesia). The raw PDF is intentionally kept private to protect co-creators’ residential address data.',
    closeBtn: locale === 'id' ? 'Tutup modal' : 'Close dialog',
    closeActionBtn: locale === 'id' ? 'Tutup' : 'Close',
    modalTag: locale === 'id' ? 'DETAIL KREDENSIAL' : 'CREDENTIAL DETAILS',
    issuerLabel: locale === 'id' ? 'Penerbit' : 'Issuer',
    dateLabel: locale === 'id' ? 'Tanggal Terbit' : 'Issued',
    categoryLabel: locale === 'id' ? 'Kategori' : 'Category',
    credIdLabel: locale === 'id' ? 'ID Kredensial' : 'Credential ID',
    copyIdBtn: locale === 'id' ? 'Salin ID' : 'Copy ID',
    copiedBtn: locale === 'id' ? 'Tersalin!' : 'Copied!',
  };

  if (certificates.length === 0) return null;

  return (
    <section
      id="certificates"
      ref={sectionRef}
      className={`certs-section${isVisible ? ' is-revealed' : ''}`}
      aria-labelledby="certs-heading"
    >
      <div className="certs-container">
        <header className="certs-header">
          <div className="certs-header-main">
            <div className="certs-eyebrow-row">
              <span className="certs-eyebrow-badge">
                <span>{t.eyebrow}</span>
              </span>
              <span className="certs-jp-tag" lang="ja">
                {t.jpTag}
              </span>
            </div>
            <h2 id="certs-heading" className="certs-heading">
              {t.heading}
              <span className="certs-title-slash" aria-hidden="true" />
            </h2>
          </div>
          <p className="certs-subtitle">{t.subtitle}</p>
        </header>

        <div className="certs-grid">
          {visibleCerts.map((cert) => {
            const verifyUrl = cleanUrl(cert.credentialUrl);
            const rawDocUrl = cleanUrl(cert.documentUrl);
            const docHref = rawDocUrl ? assetUrl(rawDocUrl) : null;
            const isImageDoc = isImageDocumentUrl(rawDocUrl);
            const isOfficialOnly = !verifyUrl && !docHref;

            return (
              <article
                key={cert.id}
                className={`cert-card cert-card--${cert.category}`}
              >
                <div className="cert-card__top">
                  <div className="cert-card__cat-wrap">
                    <span className="cert-card__icon" aria-hidden="true">
                      <CategoryGlyph category={cert.category} />
                    </span>
                    <span className="cert-card__cat-tag">
                      {CATEGORY_CODES[cert.category]} · {pick(CATEGORY_LABELS[cert.category])}
                    </span>
                  </div>
                  <span className="cert-card__date">{cert.issueDate}</span>
                </div>

                <h3 className="cert-card__title">{pick(cert.title)}</h3>
                <p className="cert-card__issuer">{cert.issuer}</p>

                <div className="cert-card__footer">
                  <div className="cert-card__meta">
                    <code className="cert-card__cred-id">ID: {cert.credentialId}</code>
                    {isOfficialOnly && (
                      <span className="cert-card__official-chip">
                        <ShieldCheckIcon />
                        <span>{t.officialDjkiChip}</span>
                      </span>
                    )}
                  </div>

                  <div className="cert-card__actions">
                    {docHref && (
                      <a
                        href={docHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-btn cert-btn--primary"
                      >
                        <DocumentIcon />
                        <span>{isImageDoc ? t.viewCert : t.viewPdf}</span>
                        <ExternalLinkIcon size={12} />
                      </a>
                    )}

                    {verifyUrl && (
                      <a
                        href={verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-btn cert-btn--accent"
                      >
                        <span>{t.verifyCredly}</span>
                        <ExternalLinkIcon size={12} />
                      </a>
                    )}

                    <button
                      type="button"
                      className={`cert-btn ${isOfficialOnly ? 'cert-btn--primary' : 'cert-btn--outline'}`}
                      onClick={(e) => openModal(cert, e.currentTarget)}
                    >
                      <span>{t.detailsBtn}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {canExpand && (
          <div className="certs-expand-bar">
            <span className="certs-expand-line" aria-hidden="true" />
            <button
              type="button"
              className="certs-expand-btn"
              aria-expanded={showAll}
              onClick={() => setShowAll((prev) => !prev)}
            >
              <span className="certs-expand-btn__inner">
                <span>{showAll ? t.showFewer : t.showAll}</span>
                {!showAll && <span className="certs-expand-badge">+{hiddenCount}</span>}
                <ChevronDownIcon
                  size={14}
                  className={`certs-expand-chevron${showAll ? ' is-expanded' : ''}`}
                />
              </span>
            </button>
            <span className="certs-expand-line" aria-hidden="true" />
          </div>
        )}
      </div>

      {selectedCert &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="cert-modal-backdrop"
            role="presentation"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <div
              ref={modalRef}
              className="cert-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
            >
              <div className="cert-modal__header">
                <div className="cert-modal__heading-group">
                  <span className="cert-modal__kicker">{t.modalTag}</span>
                  <h3 id="cert-modal-title" className="cert-modal__title">
                    {pick(selectedCert.title)}
                  </h3>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="cert-modal__close"
                  onClick={closeModal}
                  aria-label={t.closeBtn}
                >
                  <CloseIcon size={16} />
                </button>
              </div>

              <div className="cert-modal__body">
                <p className="cert-modal__desc">{pick(selectedCert.description)}</p>

                {selectedIsOfficialRecordOnly && (
                  <div className="cert-modal__official-banner" role="note">
                    <div className="cert-modal__official-chip">
                      <ShieldCheckIcon />
                      <span>{t.officialDjkiChip}</span>
                    </div>
                    <p className="cert-modal__official-note">{t.officialDjkiModalNote}</p>
                  </div>
                )}

                {selectedDocHref && selectedIsImage && (
                  <figure className="cert-modal__preview">
                    <img
                      src={selectedDocHref}
                      alt={pick(selectedCert.title)}
                      className="cert-modal__preview-img"
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                )}

                <dl className="cert-modal__meta-grid">
                  <div className="cert-modal__meta-item">
                    <dt>{t.issuerLabel}</dt>
                    <dd>{selectedCert.issuer}</dd>
                  </div>
                  <div className="cert-modal__meta-item">
                    <dt>{t.dateLabel}</dt>
                    <dd>{selectedCert.issueDate}</dd>
                  </div>
                  <div className="cert-modal__meta-item">
                    <dt>{t.categoryLabel}</dt>
                    <dd>{pick(CATEGORY_LABELS[selectedCert.category])}</dd>
                  </div>
                  <div className="cert-modal__meta-item cert-modal__meta-item--full">
                    <dt>{t.credIdLabel}</dt>
                    <dd className="cert-modal__cred-dd">
                      <code>{selectedCert.credentialId}</code>
                      <button
                        type="button"
                        className={`cert-modal__copy-btn${copiedCredId ? ' is-copied' : ''}`}
                        onClick={() => handleCopyCredentialId(selectedCert.credentialId)}
                      >
                        {copiedCredId ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                        <span>{copiedCredId ? t.copiedBtn : t.copyIdBtn}</span>
                      </button>
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="cert-modal__footer">
                {selectedVerifyUrl && (
                  <a
                    href={selectedVerifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-btn cert-btn--accent"
                  >
                    <span>{t.verifyCredly}</span>
                    <ExternalLinkIcon size={12} />
                  </a>
                )}

                {selectedDocHref && (
                  <a
                    href={selectedDocHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-btn cert-btn--primary"
                  >
                    <DocumentIcon />
                    <span>{selectedIsImage ? t.viewCert : t.viewPdf}</span>
                    <ExternalLinkIcon size={12} />
                  </a>
                )}

                <button
                  type="button"
                  className="cert-btn cert-btn--outline"
                  onClick={closeModal}
                >
                  <span>{t.closeActionBtn}</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
