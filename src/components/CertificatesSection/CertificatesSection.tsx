import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import type {
  CertificateCategory,
  CertificateItem,
  LocalizedText,
} from '../../types/portfolio';
import './CertificatesSection.css';

type FilterValue = 'all' | CertificateCategory;

const INITIAL_VISIBLE_ALL = 6;

const CATEGORY_ORDER: CertificateCategory[] = [
  'ai',
  'backend',
  'hki',
  'security',
  'seminar',
];

const CATEGORY_LABELS: Record<FilterValue, LocalizedText> = {
  all: { en: 'ALL', id: 'SEMUA' },
  ai: { en: 'AI & LLM', id: 'AI & LLM' },
  backend: { en: 'BACKEND & DB', id: 'BACKEND & DB' },
  hki: { en: 'COPYRIGHT (HKI)', id: 'HKI / HAK CIPTA' },
  security: { en: 'IT & SECURITY', id: 'IT & KEAMANAN' },
  seminar: { en: 'SEMINARS & RESEARCH', id: 'SEMINAR & RISET' },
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

function CategorySealIcon({ category }: { category: CertificateCategory }) {
  return (
    <svg
      className="cert-seal-svg"
      viewBox="0 0 56 56"
      width="56"
      height="56"
      aria-hidden="true"
      focusable="false"
    >
      {/* Persona-style faceted outer medal burst */}
      <polygon
        points="28,2 34,9 43,7 45,16 53,21 49,29 53,37 45,42 43,51 34,49 28,55 22,49 13,51 11,42 3,37 7,29 3,21 11,16 13,7 22,9"
        className="cert-seal-outer"
      />
      <polygon
        points="28,7 48,18 48,38 28,49 8,38 8,18"
        className="cert-seal-inner"
      />
      <polygon
        points="28,10 45,19.5 45,36.5 28,46 11,36.5 11,19.5"
        className="cert-seal-ring"
      />
      {category === 'ai' && (
        <g className="cert-seal-glyph">
          <path d="M28 16.5v4.2M28 35.3v4.2M16.5 28h4.2M35.3 28h4.2" />
          <polygon points="28,20.8 34.4,28 28,35.2 21.6,28" />
          <circle cx="28" cy="28" r="2.1" fill="#24e5ff" stroke="none" />
        </g>
      )}
      {category === 'backend' && (
        <g className="cert-seal-glyph">
          <ellipse cx="28" cy="20.5" rx="9.5" ry="3.2" />
          <path d="M18.5 20.5v7.2c0 1.8 4.25 3.2 9.5 3.2s9.5-1.4 9.5-3.2v-7.2" />
          <path d="M18.5 27.7v7.2c0 1.8 4.25 3.2 9.5 3.2s9.5-1.4 9.5-3.2v-7.2" />
          <circle cx="22.5" cy="24.5" r="1.15" fill="#24e5ff" stroke="none" />
          <circle cx="22.5" cy="31.8" r="1.15" fill="#24e5ff" stroke="none" />
        </g>
      )}
      {category === 'hki' && (
        <g className="cert-seal-glyph">
          {/* Prestigious heraldic copyright shield + crown/seal star */}
          <path d="M28 16.5 37.5 20v7.5c0 5.8-4 10-9.5 11.8-5.5-1.8-9.5-6-9.5-11.8V20L28 16.5Z" />
          <path d="M24.2 22.8h7.6M28 22.8v10.2" />
          <polygon
            points="28,24.8 29.4,27.5 32.3,27.9 30.1,29.9 30.7,32.7 28,31.3 25.3,32.7 25.9,29.9 23.7,27.9 26.6,27.5"
            fill="#fbbf24"
            stroke="none"
          />
        </g>
      )}
      {category === 'security' && (
        <g className="cert-seal-glyph">
          <path d="M28 17.5 37 21v7c0 5.4-3.7 9.4-9 11-5.3-1.6-9-5.6-9-11v-7l9-3.5Z" />
          <path d="m24.5 28 2.4 2.4 4.8-5" />
        </g>
      )}
      {category === 'seminar' && (
        <g className="cert-seal-glyph">
          {/* Academic research scroll / seminar podium crest */}
          <path d="M18 22.5 28 17.5l10 5-10 5-10-5Z" />
          <path d="M21.5 25.2v6.6c0 1.8 3 3.4 6.5 3.4s6.5-1.6 6.5-3.4v-6.6" />
          <path d="M38 22.5v7.5" />
          <circle cx="38" cy="31.4" r="1.4" fill="#24e5ff" stroke="none" />
        </g>
      )}
    </svg>
  );
}

function ComingSoonSealIcon() {
  return (
    <svg
      className="certs-coming-soon__svg"
      viewBox="0 0 88 88"
      width="88"
      height="88"
      aria-hidden="true"
      focusable="false"
    >
      <polygon
        points="44,3 53,13 67,10 70,24 83,31 77,44 83,57 70,64 67,78 53,75 44,85 35,75 21,78 18,64 5,57 11,44 5,31 18,24 21,10 35,13"
        className="certs-coming-soon__seal-outer"
      />
      <polygon
        points="44,11 73,27.5 73,60.5 44,77 15,60.5 15,27.5"
        className="certs-coming-soon__seal-inner"
      />
      <polygon
        points="44,16 68,29.5 68,58.5 44,72 20,58.5 20,29.5"
        className="certs-coming-soon__seal-ring"
      />
      <path
        d="M34 30h20M34 58h20M36 30v4c0 4.5 8 7 8 10s-8 5.5-8 10v4M52 30v4c0 4.5-8 7-8 10s8 5.5 8 10v4"
        className="certs-coming-soon__seal-glyph"
      />
      <circle cx="44" cy="44" r="2.2" fill="#24e5ff" />
    </svg>
  );
}

function ArrowRightIcon() {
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
        d="M3 8H13M13 8L9 4M13 8L9 12"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="square"
      />
    </svg>
  );
}

function ExternalLinkIcon() {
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
        d="M6.5 3.5H3.5V12.5H12.5V9.5M9.5 2.5H13.5V6.5M13.5 2.5L7.5 8.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

function DocumentIcon() {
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
        d="M4 2.5h5.5L12.5 5.5v8H4v-11Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="miter"
      />
      <path
        d="M9.5 2.5v3h3M6 8.5h4M6 11h3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

function ShieldCheckIcon() {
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
        d="M8 1.8 13.4 3.9v4.2c0 3.3-2.2 5.7-5.4 6.7-3.2-1-5.4-3.4-5.4-6.7V3.9L8 1.8Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="m5.5 8.1 1.7 1.7 3.4-3.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="square"
      />
    </svg>
  );
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={`certs-expand-chevron${expanded ? ' is-expanded' : ''}`}
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.5 6L8 10.5L12.5 6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
      />
    </svg>
  );
}

function InspectIcon() {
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
        d="M1.5 8C3 4.8 5.3 3.5 8 3.5C10.7 3.5 13 4.8 14.5 8C13 11.2 10.7 12.5 8 12.5C5.3 12.5 3 11.2 1.5 8Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <circle cx="8" cy="8" r="2.2" fill="currentColor" />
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
        strokeWidth="1.6"
      />
      <path
        d="M10.5 5.5V3H3V10.5H5.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function CertificatesSection() {
  const { locale, pick } = useLanguage();
  const certificates = portfolioConfig.certificates;
  const hasCertificates = certificates.length > 0;
  const linkedinSocial = useMemo(
    () =>
      portfolioConfig.socials.find((item) => item.platform === 'linkedin') ??
      null,
    [],
  );

  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [showAllInAll, setShowAllInAll] = useState<boolean>(false);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(
    null,
  );
  const [copiedCredId, setCopiedCredId] = useState<boolean>(false);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const availableCategories = useMemo<FilterValue[]>(() => {
    const present = new Set<CertificateCategory>(
      certificates.map((cert) => cert.category),
    );
    const ordered = CATEGORY_ORDER.filter((cat) => present.has(cat));
    return ['all', ...ordered];
  }, [certificates]);

  const categoryCounts = useMemo<Record<FilterValue, number>>(() => {
    const counts: Record<FilterValue, number> = {
      all: certificates.length,
      ai: 0,
      backend: 0,
      hki: 0,
      security: 0,
      seminar: 0,
    };
    for (const cert of certificates) {
      counts[cert.category] = (counts[cert.category] ?? 0) + 1;
    }
    return counts;
  }, [certificates]);

  const filteredCerts = useMemo(() => {
    if (activeFilter === 'all') return certificates;
    return certificates.filter((cert) => cert.category === activeFilter);
  }, [certificates, activeFilter]);

  const canExpandAll =
    activeFilter === 'all' && filteredCerts.length > INITIAL_VISIBLE_ALL;

  const visibleCerts = useMemo(() => {
    if (canExpandAll && !showAllInAll) {
      return filteredCerts.slice(0, INITIAL_VISIBLE_ALL);
    }
    return filteredCerts;
  }, [canExpandAll, showAllInAll, filteredCerts]);

  const remainingHiddenCount = Math.max(
    0,
    filteredCerts.length - INITIAL_VISIBLE_ALL,
  );

  const handleSelectFilter = useCallback((cat: FilterValue) => {
    setActiveFilter(cat);
  }, []);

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

  const selectedVerifyUrl = selectedCert
    ? cleanUrl(selectedCert.credentialUrl)
    : null;
  const selectedDocUrl = selectedCert
    ? cleanUrl(selectedCert.documentUrl)
    : null;
  const selectedHasImagePreview = isImageDocumentUrl(selectedDocUrl);
  const selectedIsOfficialRecordOnly = Boolean(
    selectedCert && !selectedVerifyUrl && !selectedDocUrl,
  );

  const t = {
    eyebrow: '05 // CERTIFICATES',
    jpTag: '資格・認定',
    heading:
      locale === 'id'
        ? 'Sertifikat & Kredensial'
        : 'Certificates & Credentials',
    subtitle: hasCertificates
      ? locale === 'id'
        ? 'Kredensial terverifikasi lintas AI & LLM, sistem basis data, hak cipta perangkat lunak (HKI), keamanan IT, serta riset dan seminar.'
        : 'Verified credentials spanning AI & LLMs, database systems, software copyright (HKI), IT security, and academic seminars & research.'
      : locale === 'id'
        ? 'Daftar sertifikat dan kredensial terverifikasi sedang dirapikan agar hanya dokumentasi resmi yang tampil di sini.'
        : 'Verified credentials and certifications are currently being curated so only authentic documentation appears here.',
    verifiedLabel: locale === 'id' ? 'TERVERIFIKASI' : 'VERIFIED',
    soonStatCode: locale === 'id' ? 'SEGERA' : 'SOON',
    soonStatLabel: locale === 'id' ? 'DISIAPKAN' : 'UPDATING',
    comingSoonRibbon:
      locale === 'id' ? 'STATUS // SEDANG DISIAPKAN' : 'STATUS // ARCHIVE SYNC',
    comingSoonBadge:
      locale === 'id'
        ? 'SEGERA HADIR // DALAM PENYIAPAN'
        : 'COMING SOON // IN PROGRESS',
    comingSoonTitle:
      locale === 'id'
        ? 'Sertifikat Sedang Disiapkan'
        : 'Certificates Coming Soon',
    comingSoonDesc:
      locale === 'id'
        ? 'Sertifikat resmi dan bukti kompetensi teknis sedang didata untuk ditambahkan ke bagian ini. Sementara itu, Anda dapat menelusuri proyek kode aktif di bagian Proyek atau terhubung melalui LinkedIn.'
        : 'Official certifications and verified technical credentials are currently being compiled for this section. In the meantime, explore live repositories in Projects or connect directly on LinkedIn.',
    comingSoonProjectsCta: locale === 'id' ? 'Lihat Proyek' : 'Explore Projects',
    comingSoonLinkedinCta:
      locale === 'id' ? 'Buka LinkedIn' : 'Visit LinkedIn',
    comingSoonNote:
      locale === 'id'
        ? 'SIAP OTOMATIS // Filter kategori, kartu kredensial, dan modal detail aktif begitu data sertifikat ditambahkan.'
        : 'AUTO-READY // Category filters, credential cards, and inspection modal activate automatically once certificates are added.',
    filterAria:
      locale === 'id'
        ? 'Filter kategori sertifikat'
        : 'Filter certificates by category',
    showingPrefix: locale === 'id' ? 'Menampilkan' : 'Showing',
    showingOf: locale === 'id' ? 'dari' : 'of',
    showingSuffix: locale === 'id' ? 'sertifikat' : 'certificates',
    inspectBtn: locale === 'id' ? 'Lihat Detail' : 'Inspect Details',
    verifyShortBtn: locale === 'id' ? 'Verifikasi' : 'Verify Online',
    verifyFullBtn:
      locale === 'id' ? 'Verifikasi Online' : 'Verify Online',
    viewDocBtn: locale === 'id' ? 'Lihat Sertifikat' : 'View Certificate',
    officialDjkiChip:
      locale === 'id'
        ? 'Tercatat Resmi · DJKI Kemenkum RI'
        : 'Officially Registered · DJKI',
    officialDjkiModalNote:
      locale === 'id'
        ? 'Tercatat resmi pada pangkalan data DJKI Kementerian Hukum RI. Dokumen PDF asli disimpan secara privat untuk menjaga privasi data alamat para pencipta.'
        : 'Officially registered with DJKI (Ministry of Law of the Republic of Indonesia). The raw PDF is intentionally kept private to protect co-creators’ residential address data.',
    previewHeading:
      locale === 'id' ? 'Pratinjau Sertifikat' : 'Certificate Preview',
    openFullImage:
      locale === 'id' ? 'Buka Ukuran Penuh' : 'Open Full Size',
    expandAllBtn:
      locale === 'id'
        ? `Tampilkan Semua ${filteredCerts.length} Sertifikat`
        : `Show All ${filteredCerts.length} Certificates`,
    collapseBtn:
      locale === 'id' ? 'Tampilkan Lebih Sedikit' : 'Show Fewer',
    closeBtn: locale === 'id' ? 'Tutup' : 'Close',
    emptyText:
      locale === 'id'
        ? 'Belum ada sertifikat pada kategori ini.'
        : 'No certificates found in this category.',
    modalTag:
      locale === 'id'
        ? 'DETAIL KREDENSIAL // 資格詳細'
        : 'CREDENTIAL DOSSIER // 資格詳細',
    issuerLabel: locale === 'id' ? 'Penerbit' : 'Issuer',
    dateLabel: locale === 'id' ? 'Tanggal Terbit' : 'Issued',
    categoryLabel: locale === 'id' ? 'Kategori' : 'Category',
    credIdLabel: locale === 'id' ? 'ID Kredensial' : 'Credential ID',
    skillsLabel:
      locale === 'id' ? 'Kompetensi Terverifikasi' : 'Verified Competencies',
    copyIdBtn: locale === 'id' ? 'Salin ID' : 'Copy ID',
    copiedBtn: locale === 'id' ? 'Tersalin!' : 'Copied!',
  };

  return (
    <section
      id="certificates"
      className="certs-section"
      aria-labelledby="certs-heading"
    >
      {/* Decorative P3R white-canvas ice crystal shards & halftone layer */}
      <div className="certs-bg-decor" aria-hidden="true">
        <div className="certs-halftone-strip" />
        <svg
          className="certs-shards-svg"
          viewBox="0 0 1200 420"
          preserveAspectRatio="none"
        >
          <polygon
            points="960,24 1045,60 995,118"
            className="certs-shard certs-shard--soft"
          />
          <polygon
            points="1080,82 1165,42 1142,148"
            className="certs-shard certs-shard--mid"
          />
          <polygon
            points="1028,150 1072,132 1058,195"
            className="certs-shard certs-shard--bright"
          />
          <polygon
            points="64,295 148,262 110,360"
            className="certs-shard certs-shard--soft"
          />
          <polygon
            points="162,334 205,310 190,378"
            className="certs-shard certs-shard--bright"
          />
        </svg>
        <span className="certs-watermark">CREDENTIALS</span>
      </div>

      <div className="certs-container">
        {/* Sharp Diagonal Persona 3 Reload Header Banner */}
        <header className="certs-header-banner">
          <div className="certs-header-slash" aria-hidden="true" />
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
            </h2>
            <p className="certs-subtitle">{t.subtitle}</p>
          </div>

          <div
            className="certs-header-stat"
            aria-label={
              hasCertificates
                ? `${certificates.length} ${t.verifiedLabel}`
                : `${t.soonStatCode} ${t.soonStatLabel}`
            }
          >
            <div
              className={`certs-stat-card${!hasCertificates ? ' certs-stat-card--soon' : ''}`}
            >
              <span className="certs-stat-tri" aria-hidden="true" />
              <span className="certs-stat-number">
                {hasCertificates
                  ? String(certificates.length).padStart(2, '0')
                  : t.soonStatCode}
              </span>
              <span className="certs-stat-label">
                {hasCertificates ? t.verifiedLabel : t.soonStatLabel}
              </span>
            </div>
          </div>
        </header>

        {!hasCertificates ? (
          /* Sleek Persona 3 Reload Empty / Coming Soon Card */
          <div
            className="certs-coming-soon"
            role="region"
            aria-label={t.comingSoonTitle}
          >
            <div className="certs-coming-soon__top">
              <div className="certs-coming-soon__ribbon">
                <span className="cert-card__index">05</span>
                <span className="cert-card__issuer-name">
                  {t.comingSoonRibbon}
                </span>
              </div>
              <span className="certs-coming-soon__jp" lang="ja">
                準備中
              </span>
            </div>

            <div className="certs-coming-soon__body">
              <div className="certs-coming-soon__emblem" aria-hidden="true">
                <ComingSoonSealIcon />
              </div>

              <div className="certs-coming-soon__content">
                <span className="certs-coming-soon__badge">
                  <span>{t.comingSoonBadge}</span>
                </span>
                <h3 className="certs-coming-soon__title">
                  {t.comingSoonTitle}
                </h3>
                <p className="certs-coming-soon__desc">{t.comingSoonDesc}</p>

                <div className="certs-coming-soon__actions">
                  <a href="#projects" className="cert-btn cert-btn--primary">
                    <span className="cert-btn__inner">
                      <span>{t.comingSoonProjectsCta}</span>
                      <ArrowRightIcon />
                    </span>
                  </a>

                  {linkedinSocial && (
                    <a
                      href={linkedinSocial.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cert-btn cert-btn--outline"
                    >
                      <span className="cert-btn__inner">
                        <span>{t.comingSoonLinkedinCta}</span>
                        <ExternalLinkIcon />
                      </span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="certs-coming-soon__footer">
              <span className="certs-coming-soon__dot" aria-hidden="true" />
              <span>{t.comingSoonNote}</span>
            </div>
          </div>
        ) : (
          <>
            {/* Category Filter Command Rail */}
            <div className="certs-toolbar">
              <div
                className="certs-filter-group"
                role="group"
                aria-label={t.filterAria}
              >
                {availableCategories.map((cat) => {
                  const isActive = activeFilter === cat;
                  const label = pick(CATEGORY_LABELS[cat]);
                  const count = categoryCounts[cat] ?? 0;

                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`certs-filter-pill${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => handleSelectFilter(cat)}
                    >
                      <span className="certs-filter-pill__inner">
                        <span className="certs-filter-pill__label">
                          {label}
                        </span>
                        <span className="certs-filter-pill__count">
                          {count}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="certs-results-readout" aria-live="polite">
                {t.showingPrefix} <strong>{visibleCerts.length}</strong>{' '}
                {t.showingOf} <strong>{certificates.length}</strong>{' '}
                {t.showingSuffix}
              </p>
            </div>

            {/* High-Contrast Credential Cards Grid */}
            {visibleCerts.length === 0 ? (
              <div className="certs-empty" role="status">
                <p>{t.emptyText}</p>
              </div>
            ) : (
              <>
                <div className="certs-grid">
                  {visibleCerts.map((cert, index) => {
                    const verifyUrl = cleanUrl(cert.credentialUrl);
                    const docUrl = cleanUrl(cert.documentUrl);
                    const hasBothLinks = Boolean(verifyUrl && docUrl);
                    const isOfficialOnly = !verifyUrl && !docUrl;

                    const actionsClassName = hasBothLinks
                      ? 'cert-card__actions cert-card__actions--triple'
                      : isOfficialOnly
                        ? 'cert-card__actions cert-card__actions--single'
                        : 'cert-card__actions';

                    return (
                      <article
                        key={cert.id}
                        className={`cert-card cert-card--${cert.category}`}
                      >
                        {/* Top Angled Issuer Ribbon + Date + SVG Seal */}
                        <div className="cert-card__top">
                          <div className="cert-card__ribbon-wrap">
                            <div className="cert-card__issuer-ribbon">
                              <span className="cert-card__index">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span className="cert-card__issuer-name">
                                {cert.issuer}
                              </span>
                            </div>
                            <div className="cert-card__meta-chips">
                              <span className="cert-card__date">
                                {cert.issueDate}
                              </span>
                              <span className="cert-card__cat-tag">
                                {CATEGORY_CODES[cert.category]} //{' '}
                                {pick(CATEGORY_LABELS[cert.category])}
                              </span>
                            </div>
                          </div>

                          <div className="cert-card__seal" aria-hidden="true">
                            <CategorySealIcon category={cert.category} />
                          </div>
                        </div>

                        {/* Title & Summary */}
                        <div className="cert-card__body">
                          <h3 className="cert-card__title">
                            {pick(cert.title)}
                          </h3>
                          <p className="cert-card__desc">
                            {pick(cert.description)}
                          </p>

                          {/* Skill Tags */}
                          {cert.skills.length > 0 && (
                            <ul
                              className="cert-card__skills"
                              aria-label={t.skillsLabel}
                            >
                              {cert.skills.map((skill) => (
                                <li
                                  key={skill}
                                  className="cert-card__skill-chip"
                                >
                                  {skill}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* Monospace Credential ID + Verified Status / Action Footer */}
                        <div className="cert-card__footer">
                          <div className="cert-card__cred-row">
                            <span className="cert-card__cred-prefix">ID</span>
                            <code className="cert-card__cred-id">
                              {cert.credentialId}
                            </code>
                          </div>

                          {isOfficialOnly && (
                            <div className="cert-card__official-chip">
                              <ShieldCheckIcon />
                              <span>{t.officialDjkiChip}</span>
                            </div>
                          )}

                          <div className={actionsClassName}>
                            <button
                              type="button"
                              className="cert-btn cert-btn--primary"
                              onClick={(e) => openModal(cert, e.currentTarget)}
                            >
                              <span className="cert-btn__inner">
                                <InspectIcon />
                                <span>{t.inspectBtn}</span>
                              </span>
                            </button>

                            {verifyUrl && (
                              <a
                                href={verifyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cert-btn cert-btn--accent"
                              >
                                <span className="cert-btn__inner">
                                  <span>{t.verifyShortBtn}</span>
                                  <ExternalLinkIcon />
                                </span>
                              </a>
                            )}

                            {docUrl && (
                              <a
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cert-btn cert-btn--outline"
                              >
                                <span className="cert-btn__inner">
                                  <DocumentIcon />
                                  <span>{t.viewDocBtn}</span>
                                  <ExternalLinkIcon />
                                </span>
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Persona Expand / Collapse Control for ALL view (> 6 certs) */}
                {canExpandAll && (
                  <div className="certs-expand-bar">
                    <span className="certs-expand-line" aria-hidden="true" />
                    <button
                      type="button"
                      className="certs-expand-btn"
                      aria-expanded={showAllInAll}
                      onClick={() => setShowAllInAll((prev) => !prev)}
                    >
                      <span className="certs-expand-btn__inner">
                        <span>
                          {showAllInAll ? t.collapseBtn : t.expandAllBtn}
                        </span>
                        {!showAllInAll && (
                          <span className="certs-expand-btn__badge">
                            +{remainingHiddenCount}
                          </span>
                        )}
                        <ChevronIcon expanded={showAllInAll} />
                      </span>
                    </button>
                    <span className="certs-expand-line" aria-hidden="true" />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Accessible Persona 3 Reload Credential Inspection Modal (portaled to body above fixed nav) */}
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
              className={`cert-modal cert-modal--${selectedCert.category}`}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
            >
              <div className="cert-modal__header">
                <div className="cert-modal__header-left">
                  <div className="cert-modal__seal" aria-hidden="true">
                    <CategorySealIcon category={selectedCert.category} />
                  </div>
                  <div>
                    <span className="cert-modal__kicker">{t.modalTag}</span>
                    <h3 id="cert-modal-title" className="cert-modal__title">
                      {pick(selectedCert.title)}
                    </h3>
                  </div>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="cert-modal__close"
                  onClick={closeModal}
                  aria-label={t.closeBtn}
                >
                  <span className="cert-modal__close-key">ESC</span>
                  <span aria-hidden="true">×</span>
                </button>
              </div>

              <div className="cert-modal__body">
                <p className="cert-modal__desc">
                  {pick(selectedCert.description)}
                </p>

                {selectedIsOfficialRecordOnly && (
                  <div className="cert-modal__official-banner">
                    <div className="cert-modal__official-chip">
                      <ShieldCheckIcon />
                      <span>{t.officialDjkiChip}</span>
                    </div>
                    <p className="cert-modal__official-note">
                      {t.officialDjkiModalNote}
                    </p>
                  </div>
                )}

                {selectedDocUrl && selectedHasImagePreview && (
                  <figure className="cert-modal__preview">
                    <div className="cert-modal__preview-bar">
                      <span className="cert-modal__preview-label">
                        {t.previewHeading}
                      </span>
                      <a
                        href={selectedDocUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-modal__preview-link"
                      >
                        <span>{t.openFullImage}</span>
                        <ExternalLinkIcon />
                      </a>
                    </div>
                    <div className="cert-modal__preview-frame">
                      <img
                        src={selectedDocUrl}
                        alt={pick(selectedCert.title)}
                        className="cert-modal__preview-img"
                        loading="eager"
                      />
                    </div>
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
                        onClick={() =>
                          handleCopyCredentialId(selectedCert.credentialId)
                        }
                      >
                        {copiedCredId ? <CheckIcon /> : <CopyIcon />}
                        <span>{copiedCredId ? t.copiedBtn : t.copyIdBtn}</span>
                      </button>
                    </dd>
                  </div>
                </dl>

                {selectedCert.skills.length > 0 && (
                  <div className="cert-modal__skills-block">
                    <span className="cert-modal__skills-heading">
                      {t.skillsLabel}
                    </span>
                    <ul className="cert-card__skills">
                      {selectedCert.skills.map((skill) => (
                        <li key={skill} className="cert-card__skill-chip">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="cert-modal__footer">
                {selectedVerifyUrl && (
                  <a
                    href={selectedVerifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cert-btn cert-btn--primary"
                  >
                    <span className="cert-btn__inner">
                      <span>{t.verifyFullBtn}</span>
                      <ExternalLinkIcon />
                    </span>
                  </a>
                )}

                {selectedDocUrl && (
                  <a
                    href={selectedDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      selectedVerifyUrl
                        ? 'cert-btn cert-btn--accent'
                        : 'cert-btn cert-btn--primary'
                    }
                  >
                    <span className="cert-btn__inner">
                      <DocumentIcon />
                      <span>{t.viewDocBtn}</span>
                      <ExternalLinkIcon />
                    </span>
                  </a>
                )}

                <button
                  type="button"
                  className="cert-btn cert-btn--outline"
                  onClick={closeModal}
                >
                  <span className="cert-btn__inner">
                    <span>{t.closeBtn}</span>
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
