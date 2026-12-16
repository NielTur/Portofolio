import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useRouter } from '../../context/RouterContext';
import { useReveal } from '../../hooks/useReveal';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  ExternalLinkIcon,
  GitHubIcon,
} from '../../components/Icons/Icons';
import { assetUrl } from '../../utils/assets';
import type { LocalizedText } from '../../types/portfolio';
import './InapinCaseStudyPage.css';

interface ErdBoxColumn {
  name: string;
  key?: 'PK' | 'FK' | 'UK' | 'LFK';
}

interface ErdBoxSpec {
  name: string;
  x: number;
  y: number;
  w: number;
  cols: ErdBoxColumn[];
  standalone?: boolean;
}

const ERD_BOXES: ErdBoxSpec[] = [
  {
    name: 'admin',
    x: 40,
    y: 28,
    w: 240,
    standalone: true,
    cols: [
      { name: 'id_admin', key: 'PK' },
      { name: 'nama' },
      { name: 'email', key: 'UK' },
      { name: 'password (hashed)' },
    ],
  },
  {
    name: 'owner',
    x: 390,
    y: 28,
    w: 260,
    cols: [
      { name: 'id_owner', key: 'PK' },
      { name: 'nama' },
      { name: 'email', key: 'UK' },
      { name: 'phone / alamat' },
      { name: 'nik / foto' },
    ],
  },
  {
    name: 'customer',
    x: 790,
    y: 28,
    w: 260,
    cols: [
      { name: 'id_customer', key: 'PK' },
      { name: 'nama' },
      { name: 'email', key: 'UK' },
      { name: 'phone' },
      { name: 'tanggal_lahir / foto' },
    ],
  },
  {
    name: 'fasilitas_villa',
    x: 40,
    y: 260,
    w: 240,
    cols: [
      { name: 'id_fasilitas', key: 'PK' },
      { name: 'id_villa', key: 'FK' },
      { name: 'fasilitas' },
    ],
  },
  {
    name: 'villa',
    x: 375,
    y: 236,
    w: 290,
    cols: [
      { name: 'id_villa', key: 'PK' },
      { name: 'id_owner (nullable)', key: 'LFK' },
      { name: 'nama_villa / deskripsi' },
      { name: 'kota / lat / lng' },
      { name: 'harga / kapasitas' },
      { name: 'status (enum)' },
      { name: 'tersedia / ulasan' },
    ],
  },
  {
    name: 'pemesanan',
    x: 775,
    y: 236,
    w: 275,
    cols: [
      { name: 'id_pemesanan', key: 'PK' },
      { name: 'id_villa', key: 'FK' },
      { name: 'id_customer', key: 'FK' },
      { name: 'nama/email/hp_tamu' },
      { name: 'metode_pembayaran' },
      { name: 'status (enum)' },
      { name: 'expires_at' },
    ],
  },
  {
    name: 'dokumen_villa',
    x: 90,
    y: 486,
    w: 270,
    cols: [
      { name: 'id_dokumen_villa', key: 'PK' },
      { name: 'id_villa', key: 'FK' },
      { name: 'id_owner (nullable)', key: 'LFK' },
      { name: 'file_path / status' },
    ],
  },
  {
    name: 'ulasan',
    x: 440,
    y: 486,
    w: 275,
    cols: [
      { name: 'id_ulasan', key: 'PK' },
      { name: 'id_villa', key: 'FK' },
      { name: 'id_customer', key: 'LFK' },
      { name: '(id_villa, id_customer)', key: 'UK' },
      { name: 'rating (1–5) / komentar' },
    ],
  },
  {
    name: 'detail_pemesanan',
    x: 790,
    y: 486,
    w: 280,
    cols: [
      { name: 'id_detail', key: 'PK' },
      { name: 'id_pemesanan', key: 'FK' },
      { name: 'id_pembayaran (nullable)' },
      { name: 'checkin / checkout' },
      { name: 'harga_default / sub_total' },
    ],
  },
];

const HEADER_H = 34;
const ROW_H = 22;
const PAD_BOTTOM = 10;

function InapinErdDiagram({ label }: { label: string }) {
  return (
    <svg
      className="cs-erd-svg"
      viewBox="0 0 1110 668"
      width="1110"
      height="668"
      role="img"
      aria-label={label}
    >
      <defs>
        <pattern
          id="cs-erd-grid"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            className="cs-erd-grid-line"
            strokeWidth="1"
          />
        </pattern>
      </defs>

      <rect width="1110" height="668" className="cs-erd-bg" />
      <rect width="1110" height="668" fill="url(#cs-erd-grid)" />

      {/* Relationship Connectors */}
      <g fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* owner -> villa (Logical FK, 1:N) */}
        <path d="M 520 182 V 236" className="cs-erd-edge--logical" />
        {/* owner -> dokumen_villa (Logical FK, 1:N) */}
        <path
          d="M 390 144 H 326 V 448 H 185 V 486"
          className="cs-erd-edge--logical"
        />
        {/* customer -> ulasan (Logical FK, 1:N) */}
        <path
          d="M 790 144 H 724 V 454 H 645 V 486"
          className="cs-erd-edge--logical"
        />

        {/* villa -> fasilitas_villa (DB FK CASCADE, 1:N) */}
        <path d="M 375 315 H 280" className="cs-erd-edge--fk" />
        {/* villa -> dokumen_villa (DB FK CASCADE, 1:N) */}
        <path d="M 425 434 V 460 H 275 V 486" className="cs-erd-edge--fk" />
        {/* villa -> ulasan (DB FK CASCADE, 1:N) */}
        <path d="M 555 434 V 486" className="cs-erd-edge--fk" />
        {/* villa -> pemesanan (DB FK CASCADE, 1:N) */}
        <path d="M 665 330 H 775" className="cs-erd-edge--fk" />
        {/* customer -> pemesanan (DB FK CASCADE, 1:N) */}
        <path d="M 920 182 V 236" className="cs-erd-edge--fk" />
        {/* pemesanan -> detail_pemesanan (DB FK CASCADE, 1:1) */}
        <path d="M 920 434 V 486" className="cs-erd-edge--fk" />
      </g>

      {/* Cardinality Labels */}
      <g className="cs-erd-card-text">
        <text x="530" y="198">1</text>
        <text x="530" y="226">N</text>

        <text x="366" y="137">1</text>
        <text x="166" y="478">N</text>

        <text x="766" y="137">1</text>
        <text x="655" y="478">N</text>

        <text x="352" y="307">1</text>
        <text x="290" y="307">N</text>

        <text x="434" y="452">1</text>
        <text x="284" y="478">N</text>

        <text x="565" y="452">1</text>
        <text x="565" y="478">N</text>

        <text x="676" y="322">1</text>
        <text x="752" y="322">N</text>

        <text x="930" y="198">1</text>
        <text x="930" y="226">N</text>

        <text x="930" y="452">1</text>
        <text x="930" y="478">1</text>
      </g>

      {/* 9 Verified Domain Tables */}
      {ERD_BOXES.map((box) => {
        const boxH = HEADER_H + box.cols.length * ROW_H + PAD_BOTTOM;
        return (
          <g key={box.name} transform={`translate(${box.x}, ${box.y})`}>
            <rect
              width={box.w}
              height={boxH}
              rx="10"
              className={`cs-erd-box${box.standalone ? ' cs-erd-box--standalone' : ''}`}
            />
            <path
              d={`M 10 0 H ${box.w - 10} Q ${box.w} 0 ${box.w} 10 V ${HEADER_H} H 0 V 10 Q 0 0 10 0 Z`}
              className={`cs-erd-box-head${box.standalone ? ' cs-erd-box-head--standalone' : ''}`}
            />
            <text x="14" y="22" className="cs-erd-box-title">
              {box.name}
            </text>
            {box.standalone && (
              <text x={box.w - 12} y="21" textAnchor="end" className="cs-erd-box-note">
                auth:admin
              </text>
            )}
            {box.cols.map((col, idx) => {
              const rowY = HEADER_H + 17 + idx * ROW_H;
              return (
                <g key={col.name}>
                  {col.key && (
                    <>
                      <rect
                        x="12"
                        y={rowY - 11}
                        width="32"
                        height="15"
                        rx="3"
                        className={`cs-erd-key cs-erd-key--${col.key.toLowerCase()}`}
                      />
                      <text
                        x="28"
                        y={rowY}
                        textAnchor="middle"
                        className="cs-erd-key-text"
                      >
                        {col.key}
                      </text>
                    </>
                  )}
                  <text
                    x={col.key ? 52 : 14}
                    y={rowY}
                    className="cs-erd-col-text"
                  >
                    {col.name}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function SlotPlaceholderIcon() {
  return (
    <svg
      className="cs-slot__icon"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="8"
        width="32"
        height="24"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeDasharray="3.5 2.5"
      />
      <path d="M4 15H36" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
      <path
        d="M12 27L17.5 21.5L21.5 25.5L24.5 22.5L28 27H12Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function splitRoleTokens(value: string): string[] {
  return value
    .split('·')
    .map((part) => part.trim())
    .filter(Boolean);
}

const LIGHTBOX_FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function InapinCaseStudyPage() {
  const { locale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { ref: bodyRef, isVisible } = useReveal<HTMLDivElement>({
    threshold: 0,
    rootMargin: '0px',
  });

  const cs = portfolioConfig.inapinCaseStudy;
  const repoUrl = cs.repositoryUrl || 'https://github.com/NielTur/Inapin';

  const [activeScope, setActiveScope] = useState<string>('ALL');
  const [activeGalleryRole, setActiveGalleryRole] = useState<string>('ALL');
  const [lightboxSlotId, setLightboxSlotId] = useState<string | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lightboxPanelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const roleScopes = useMemo(() => {
    const map = new Map<
      string,
      { label: { en: string; id: string }; count: number }
    >();
    for (const f of cs.features) {
      const enTokens = splitRoleTokens(f.roleScope.en);
      const idTokens = splitRoleTokens(f.roleScope.id);
      const seenInFeature = new Set<string>();
      enTokens.forEach((enToken, idx) => {
        if (seenInFeature.has(enToken)) return;
        seenInFeature.add(enToken);
        const existing = map.get(enToken);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(enToken, {
            label: { en: enToken, id: idTokens[idx] ?? enToken },
            count: 1,
          });
        }
      });
    }
    return Array.from(map.entries());
  }, [cs.features]);

  const filteredFeatures = useMemo(() => {
    if (activeScope === 'ALL') return cs.features;
    return cs.features.filter((f) =>
      splitRoleTokens(f.roleScope.en).includes(activeScope),
    );
  }, [cs.features, activeScope]);

  const populatedCount = useMemo(
    () => cs.screenshots.filter((slot) => Boolean(slot.imageUrl?.trim())).length,
    [cs.screenshots],
  );
  const hasAnyScreenshot = populatedCount > 0;

  const galleryRoleCounts = useMemo(() => {
    const map = new Map<string, { label: LocalizedText; count: number }>();
    for (const slot of cs.screenshots) {
      if (!slot.role) continue;
      const key = slot.role.en.trim();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { label: slot.role, count: 1 });
      }
    }
    return Array.from(map.entries());
  }, [cs.screenshots]);

  const filteredScreenshots = useMemo(() => {
    if (activeGalleryRole === 'ALL') return cs.screenshots;
    return cs.screenshots.filter(
      (slot) => slot.role?.en.trim() === activeGalleryRole,
    );
  }, [cs.screenshots, activeGalleryRole]);

  const lightboxSlots = useMemo(
    () => filteredScreenshots.filter((slot) => Boolean(slot.imageUrl?.trim())),
    [filteredScreenshots],
  );

  const lightboxIndex = useMemo(() => {
    if (!lightboxSlotId) return -1;
    return lightboxSlots.findIndex((slot) => slot.id === lightboxSlotId);
  }, [lightboxSlots, lightboxSlotId]);

  const lightboxSlot = lightboxIndex >= 0 ? lightboxSlots[lightboxIndex] : null;
  const isLightboxOpen = Boolean(lightboxSlot);

  const handleLightboxPrev = useCallback(() => {
    if (lightboxSlots.length <= 1 || lightboxIndex < 0) return;
    const prevIdx =
      (lightboxIndex - 1 + lightboxSlots.length) % lightboxSlots.length;
    setLightboxSlotId(lightboxSlots[prevIdx].id);
  }, [lightboxSlots, lightboxIndex]);

  const handleLightboxNext = useCallback(() => {
    if (lightboxSlots.length <= 1 || lightboxIndex < 0) return;
    const nextIdx = (lightboxIndex + 1) % lightboxSlots.length;
    setLightboxSlotId(lightboxSlots[nextIdx].id);
  }, [lightboxSlots, lightboxIndex]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const triggerEl = lastTriggerRef.current;

    const frameId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
      triggerEl?.focus({ preventScroll: true });
    };
  }, [isLightboxOpen]);

  useEffect(() => {
    if (!lightboxSlot) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLightboxSlotId(null);
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleLightboxPrev();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleLightboxNext();
        return;
      }
      if (event.key === 'Tab' && lightboxPanelRef.current) {
        const focusables = Array.from(
          lightboxPanelRef.current.querySelectorAll<HTMLElement>(
            LIGHTBOX_FOCUSABLE,
          ),
        ).filter((el) => el.getClientRects().length > 0);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (
            !current ||
            current === first ||
            !lightboxPanelRef.current.contains(current)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          !current ||
          current === last ||
          !lightboxPanelRef.current.contains(current)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxSlot, handleLightboxPrev, handleLightboxNext]);

  const quickLinks = useMemo(
    () => [
      { id: 'inapin-overview', label: { en: 'Overview', id: 'Ringkasan' } },
      { id: 'inapin-stack', label: { en: 'Tech Stack', id: 'Teknologi' } },
      { id: 'inapin-features', label: { en: 'Features', id: 'Fitur' } },
      { id: 'inapin-preview', label: { en: 'Preview', id: 'Pratinjau' } },
      { id: 'inapin-team', label: { en: 'Role & Team', id: 'Peran & Tim' } },
      { id: 'inapin-erd', label: { en: 'Architecture & ERD', id: 'Arsitektur & ERD' } },
      { id: 'inapin-status', label: { en: 'Status', id: 'Status' } },
    ],
    [],
  );

  return (
    <div className="cs-page">
      {/* Hero Banner */}
      <header className="cs-hero">
        <div className="cs-hero__grid" aria-hidden="true" />
        <div className="cs-inner">
          <div className="cs-hero__nav-row">
            <button
              type="button"
              className="cs-back-btn"
              onClick={() => navigateToSection('projects')}
            >
              <ArrowLeftIcon size={16} />
              <span>
                {pick({ en: 'Back to Projects', id: 'Kembali ke Proyek' })}
              </span>
            </button>
          </div>

          <div className="cs-hero__badges">
            <span className="cs-badge cs-badge--primary">
              {pick({ en: 'CASE STUDY', id: 'STUDI KASUS' })}
            </span>
            <span className="cs-badge cs-badge--outline">
              {pick(cs.category)}
            </span>
            <span className="cs-badge cs-badge--status">
              <span className="cs-badge__dot" aria-hidden="true" />
              {pick(cs.status)}
            </span>
          </div>

          <h1 className="cs-hero__title">
            {locale === 'id'
              ? 'INAPIN — Sistem Manajemen Reservasi Vila'
              : 'INAPIN — Villa Reservation Management System'}
          </h1>

          <p className="cs-hero__summary">{pick(cs.summary)}</p>

          <dl className="cs-hero__meta">
            <div className="cs-meta-item">
              <dt>{pick({ en: 'Role', id: 'Peran' })}</dt>
              <dd>{pick(cs.role)}</dd>
            </div>
            <div className="cs-meta-item">
              <dt>{pick({ en: 'Period', id: 'Periode' })}</dt>
              <dd>{pick(cs.period)}</dd>
            </div>
            <div className="cs-meta-item">
              <dt>{pick({ en: 'Team Size', id: 'Ukuran Tim' })}</dt>
              <dd>
                {locale === 'id'
                  ? `${cs.teamSize} anggota`
                  : `${cs.teamSize} members`}
              </dd>
            </div>
            <div className="cs-meta-item">
              <dt>{pick({ en: 'Deployment', id: 'Deployment' })}</dt>
              <dd>
                {pick({
                  en: 'Local Development Only',
                  id: 'Pengembangan Lokal Saja',
                })}
              </dd>
            </div>
          </dl>

          <div className="cs-hero__actions">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cs-btn cs-btn--primary"
            >
              <span>
                <GitHubIcon size={17} />
                {pick({
                  en: 'View Repository on GitHub',
                  id: 'Lihat Repositori di GitHub',
                })}
                <ExternalLinkIcon size={14} />
              </span>
            </a>

            <a href="#inapin-erd" className="cs-btn cs-btn--secondary">
              <span>
                {pick({
                  en: 'Jump to Database ERD',
                  id: 'Lihat Diagram ERD',
                })}
              </span>
            </a>
          </div>

          {/* Architecture Stats Strip */}
          {cs.architectureStats.length > 0 && (
            <div className="cs-stats-strip">
              {cs.architectureStats.map((stat) => (
                <div key={stat.label.en} className="cs-stat-card">
                  <span className="cs-stat-card__value">{stat.value}</span>
                  <span className="cs-stat-card__label">{pick(stat.label)}</span>
                </div>
              ))}
            </div>
          )}

          {/* In-Page Quick Navigation */}
          <nav
            className="cs-toc"
            aria-label={pick({
              en: 'Case study sections',
              id: 'Bagian studi kasus',
            })}
          >
            {quickLinks.map((item, idx) => (
              <a key={item.id} href={`#${item.id}`} className="cs-toc__link">
                <span className="cs-toc__num">0{idx + 1}</span>
                {pick(item.label)}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Case Study Content */}
      <div
        ref={bodyRef}
        className={`cs-body${isVisible ? ' cs-body--visible' : ''}`}
      >
        <div className="cs-inner">
          {/* 1. Overview & Background */}
          <section
            id="inapin-overview"
            className="cs-section"
            aria-labelledby="cs-overview-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">01</span>
              <h2 id="cs-overview-h" className="cs-section__title">
                {pick({
                  en: 'Project Overview & Background',
                  id: 'Ringkasan & Latar Belakang Proyek',
                })}
              </h2>
            </div>

            <div className="cs-two-col">
              <div className="cs-panel">
                <h3 className="cs-panel__title">
                  {pick({ en: 'Overview', id: 'Ringkasan Proyek' })}
                </h3>
                <div className="cs-prose">
                  {cs.overview.map((para) => (
                    <p key={para.en.slice(0, 32)}>{pick(para)}</p>
                  ))}
                </div>
              </div>

              <div className="cs-panel">
                <h3 className="cs-panel__title">
                  {pick({ en: 'Project Background', id: 'Latar Belakang' })}
                </h3>
                <div className="cs-prose">
                  {cs.background.map((para) => (
                    <p key={para.en.slice(0, 32)}>{pick(para)}</p>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Verified Technology Stack */}
          <section
            id="inapin-stack"
            className="cs-section"
            aria-labelledby="cs-stack-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">02</span>
              <h2 id="cs-stack-h" className="cs-section__title">
                {pick({
                  en: 'Verified Technology Stack',
                  id: 'Teknologi Terverifikasi',
                })}
              </h2>
            </div>

            <div className="cs-stack-grid">
              {cs.stack.map((group) => (
                <div key={group.group.en} className="cs-panel cs-stack-card">
                  <h3 className="cs-stack-card__title">{pick(group.group)}</h3>
                  <ul className="cs-pill-list">
                    {group.items.map((item) => (
                      <li key={item} className="cs-pill">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Key Features */}
          <section
            id="inapin-features"
            className="cs-section"
            aria-labelledby="cs-features-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">03</span>
              <h2 id="cs-features-h" className="cs-section__title">
                {pick({
                  en: 'Key Features by Role',
                  id: 'Fitur Utama Berdasarkan Peran',
                })}
              </h2>
            </div>

            <div
              className="cs-filter-bar"
              role="group"
              aria-label={pick({
                en: 'Filter features by user role',
                id: 'Filter fitur berdasarkan peran pengguna',
              })}
            >
              <button
                type="button"
                aria-pressed={activeScope === 'ALL'}
                className={`cs-filter-btn${
                  activeScope === 'ALL' ? ' cs-filter-btn--active' : ''
                }`}
                onClick={() => setActiveScope('ALL')}
              >
                {pick({ en: 'All Roles', id: 'Semua Peran' })} ({cs.features.length})
              </button>
              {roleScopes.map(([key, { label, count }]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={activeScope === key}
                  className={`cs-filter-btn${
                    activeScope === key ? ' cs-filter-btn--active' : ''
                  }`}
                  onClick={() => setActiveScope(key)}
                >
                  {pick(label)} ({count})
                </button>
              ))}
            </div>

            <div className="cs-features-grid">
              {filteredFeatures.map((feature) => (
                <article key={feature.title.en} className="cs-feature-card">
                  <span className="cs-role-chip">{pick(feature.roleScope)}</span>
                  <h3 className="cs-feature-card__title">
                    {pick(feature.title)}
                  </h3>
                  <p className="cs-feature-card__desc">
                    {pick(feature.description)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 4. Application Preview (Screenshot Gallery) */}
          <section
            id="inapin-preview"
            className="cs-section"
            aria-labelledby="cs-preview-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">04</span>
              <h2 id="cs-preview-h" className="cs-section__title">
                {pick({
                  en: 'Application Preview (Screenshot Gallery)',
                  id: 'Pratinjau Aplikasi (Galeri Tangkapan Layar)',
                })}
              </h2>
            </div>

            {hasAnyScreenshot && cs.galleryNotice ? (
              <div className="cs-notice cs-notice--verified" role="note">
                <span className="cs-notice__tag cs-notice__tag--verified">
                  {pick({ en: 'VERIFIED', id: 'ASLI' })}
                </span>
                <p className="cs-notice__text">{pick(cs.galleryNotice)}</p>
              </div>
            ) : !hasAnyScreenshot ? (
              <div className="cs-notice" role="note">
                <span className="cs-notice__tag">
                  {pick({ en: 'PENDING', id: 'MENYUSUL' })}
                </span>
                <p className="cs-notice__text">
                  {pick({
                    en: `Genuine application screenshots have not been provided yet. The ${cs.screenshots.length} frames below are labeled placeholders reserved for real captures of the local Laravel application — no fabricated mockups are displayed.`,
                    id: `Tangkapan layar asli aplikasi belum ditambahkan. Ke-${cs.screenshots.length} bingkai di bawah adalah placeholder berlabel yang disiapkan khusus untuk tangkapan layar asli aplikasi Laravel lokal — tanpa mockup palsu.`,
                  })}
                </p>
              </div>
            ) : null}

            {galleryRoleCounts.length > 1 && (
              <div
                className="cs-filter-bar"
                role="group"
                aria-label={pick({
                  en: 'Filter screenshots by user role',
                  id: 'Filter tangkapan layar berdasarkan peran pengguna',
                })}
              >
                <button
                  type="button"
                  aria-pressed={activeGalleryRole === 'ALL'}
                  className={`cs-filter-btn${
                    activeGalleryRole === 'ALL' ? ' cs-filter-btn--active' : ''
                  }`}
                  onClick={() => setActiveGalleryRole('ALL')}
                >
                  {pick({ en: 'All', id: 'Semua' })} ({cs.screenshots.length})
                </button>
                {galleryRoleCounts.map(([key, { label, count }]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={activeGalleryRole === key}
                    className={`cs-filter-btn${
                      activeGalleryRole === key ? ' cs-filter-btn--active' : ''
                    }`}
                    onClick={() => setActiveGalleryRole(key)}
                  >
                    {pick(label)} ({count})
                  </button>
                ))}
              </div>
            )}

            <div className="cs-gallery-grid">
              {filteredScreenshots.map((slot) => {
                const overallIdx = cs.screenshots.findIndex(
                  (item) => item.id === slot.id,
                );
                const slotNum = `${String(overallIdx + 1).padStart(2, '0')}/${String(
                  cs.screenshots.length,
                ).padStart(2, '0')}`;
                const hasImage = Boolean(slot.imageUrl?.trim());

                return (
                  <figure key={slot.id} className="cs-slot">
                    {hasImage && slot.imageUrl ? (
                      <button
                        type="button"
                        className="cs-slot__img-btn"
                        onClick={(e) => {
                          lastTriggerRef.current = e.currentTarget;
                          setLightboxSlotId(slot.id);
                        }}
                        aria-label={pick({
                          en: `Enlarge screenshot ${slotNum}: ${slot.label.en}`,
                          id: `Perbesar tangkapan layar ${slotNum}: ${slot.label.id}`,
                        })}
                      >
                        <img
                          src={assetUrl(slot.imageUrl)}
                          alt={pick(slot.label)}
                          loading="lazy"
                          decoding="async"
                          className="cs-slot__img"
                        />
                      </button>
                    ) : (
                      <div className="cs-slot__frame" aria-hidden="true">
                        <div className="cs-slot__frame-grid" />
                        <span className="cs-slot__index">{slotNum}</span>
                        <SlotPlaceholderIcon />
                        <span className="cs-slot__badge">
                          {pick({
                            en: 'Screenshot Pending',
                            id: 'Tangkapan Layar Menyusul',
                          })}
                        </span>
                      </div>
                    )}

                    <figcaption className="cs-slot__caption">
                      <div className="cs-slot__meta-row">
                        {slot.role && (
                          <span className="cs-slot__role-chip">
                            {pick(slot.role)}
                          </span>
                        )}
                        <span className="cs-slot__num-badge">{slotNum}</span>
                      </div>
                      <h3 className="cs-slot__title">{pick(slot.label)}</h3>
                      <p className="cs-slot__desc">{pick(slot.caption)}</p>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>

          {/* 5. My Contribution & Team Composition */}
          <section
            id="inapin-team"
            className="cs-section"
            aria-labelledby="cs-team-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">05</span>
              <h2 id="cs-team-h" className="cs-section__title">
                {pick({
                  en: 'My Contribution & Team Composition',
                  id: 'Kontribusi Saya & Komposisi Tim',
                })}
              </h2>
            </div>

            <div className="cs-two-col">
              <div className="cs-panel">
                <h3 className="cs-panel__title">
                  {pick({
                    en: 'My Contribution (Primary Developer)',
                    id: 'Kontribusi Saya (Developer Utama)',
                  })}
                </h3>
                <p className="cs-contrib-summary">
                  {pick(cs.contribution.summary)}
                </p>
                <ul className="cs-check-list">
                  {cs.contribution.highlights.map((item) => (
                    <li key={item.en.slice(0, 32)}>
                      <CheckIcon className="cs-check-icon" size={16} />
                      <span>{pick(item)}</span>
                    </li>
                  ))}
                </ul>
                <div className="cs-scope-note">
                  <strong>
                    {pick({
                      en: 'Scope Clarification:',
                      id: 'Klarifikasi Cakupan:',
                    })}
                  </strong>{' '}
                  {pick(cs.contribution.excludedScope)}
                </div>
              </div>

              <div className="cs-panel">
                <h3 className="cs-panel__title">
                  {pick({
                    en: `Team Composition (${cs.teamSize} Members)`,
                    id: `Komposisi Tim (${cs.teamSize} Anggota)`,
                  })}
                </h3>
                <ul className="cs-team-list">
                  {cs.team.map((member) => (
                    <li key={member.role.en} className="cs-team-item">
                      <div className="cs-team-item__top">
                        <span className="cs-team-item__role">
                          {pick(member.role)}
                        </span>
                        <span className="cs-team-item__count">
                          {member.count}×
                        </span>
                      </div>
                      <p className="cs-team-item__focus">{pick(member.focus)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* 6. Technical Overview & Database ERD */}
          <section
            id="inapin-erd"
            className="cs-section"
            aria-labelledby="cs-erd-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">06</span>
              <h2 id="cs-erd-h" className="cs-section__title">
                {pick({
                  en: 'Technical Overview & Database ERD',
                  id: 'Tinjauan Teknis & ERD Basis Data',
                })}
              </h2>
            </div>

            {/* Technical Highlights */}
            <div className="cs-panel cs-mb">
              <h3 className="cs-panel__title">
                {pick({
                  en: 'Verified Architecture & Backend Highlights',
                  id: 'Sorotan Arsitektur & Backend Terverifikasi',
                })}
              </h3>
              <ul className="cs-check-list cs-check-list--two-col">
                {cs.technicalHighlights.map((item) => (
                  <li key={item.en.slice(0, 36)}>
                    <CheckIcon className="cs-check-icon" size={16} />
                    <span>{pick(item)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Responsive SVG ERD */}
            <div className="cs-panel cs-mb">
              <div className="cs-erd-head">
                <div>
                  <h3 className="cs-panel__title">
                    {pick({
                      en: 'Entity Relationship Diagram (9 Domain Tables)',
                      id: 'Entity Relationship Diagram (9 Tabel Domain)',
                    })}
                  </h3>
                  <p className="cs-erd-sub">
                    {pick({
                      en: 'Derived directly from verified Laravel migrations in github.com/NielTur/Inapin. Default Laravel system tables (users, password_reset_tokens, failed_jobs, personal_access_tokens) are omitted for clarity.',
                      id: 'Disusun langsung dari migrasi Laravel terverifikasi di github.com/NielTur/Inapin. Tabel bawaan Laravel (users, password_reset_tokens, failed_jobs, personal_access_tokens) tidak ditampilkan agar ringkas.',
                    })}
                  </p>
                  {cs.verification?.schemaEvolutionNote && (
                    <p className="cs-erd-evolution">
                      <strong>
                        {pick({
                          en: 'Schema note:',
                          id: 'Catatan skema:',
                        })}
                      </strong>{' '}
                      {pick(cs.verification.schemaEvolutionNote)}
                    </p>
                  )}
                </div>
                <span className="cs-erd-scroll-hint" aria-hidden="true">
                  {pick({
                    en: 'Scroll horizontally →',
                    id: 'Geser horizontal →',
                  })}
                </span>
              </div>

              <div
                className="cs-erd-scroll"
                tabIndex={0}
                role="region"
                aria-label={pick({
                  en: 'Scrollable INAPIN database entity relationship diagram',
                  id: 'Diagram ERD basis data INAPIN yang dapat digulir',
                })}
              >
                <InapinErdDiagram
                  label={pick({
                    en: 'INAPIN ERD showing 9 verified tables: admin, owner, customer, villa, fasilitas_villa, dokumen_villa, pemesanan, detail_pemesanan, and ulasan, with solid database foreign keys and dashed logical foreign keys.',
                    id: 'ERD INAPIN menampilkan 9 tabel terverifikasi: admin, owner, customer, villa, fasilitas_villa, dokumen_villa, pemesanan, detail_pemesanan, dan ulasan, dengan garis solid untuk foreign key DB dan putus-putus untuk logical FK.',
                  })}
                />
              </div>

              <div className="cs-erd-legend">
                <span className="cs-erd-legend__item">
                  <span className="cs-erd-swatch cs-erd-swatch--fk" />
                  {pick({
                    en: 'DB FK (ON DELETE CASCADE)',
                    id: 'DB FK (ON DELETE CASCADE)',
                  })}
                </span>
                <span className="cs-erd-legend__item">
                  <span className="cs-erd-swatch cs-erd-swatch--logical" />
                  {pick({
                    en: 'Logical FK (Eloquent / app-level, no DB constraint)',
                    id: 'Logical FK (level aplikasi/Eloquent, tanpa constraint DB)',
                  })}
                </span>
                <span className="cs-erd-legend__item">
                  <span className="cs-key-tag cs-key-tag--pk">PK</span>
                  Primary Key
                </span>
                <span className="cs-erd-legend__item">
                  <span className="cs-key-tag cs-key-tag--fk">FK</span>
                  Foreign Key
                </span>
                <span className="cs-erd-legend__item">
                  <span className="cs-key-tag cs-key-tag--lfk">LFK</span>
                  Logical FK
                </span>
                <span className="cs-erd-legend__item">
                  <span className="cs-key-tag cs-key-tag--uk">UK</span>
                  Unique
                </span>
              </div>
            </div>

            {/* Structured Table Schema Reference */}
            <div className="cs-schema-grid cs-mb">
              {cs.erdTables.map((table) => (
                <article key={table.name} className="cs-schema-card">
                  <header className="cs-schema-card__head">
                    <h3 className="cs-schema-card__name">{table.name}</h3>
                    <p className="cs-schema-card__role">{pick(table.role)}</p>
                  </header>
                  <div className="cs-schema-table-wrap">
                    <table className="cs-schema-table">
                      <thead>
                        <tr>
                          <th scope="col">
                            {pick({ en: 'Column', id: 'Kolom' })}
                          </th>
                          <th scope="col">
                            {pick({ en: 'Type', id: 'Tipe' })}
                          </th>
                          <th scope="col">
                            {pick({ en: 'Key', id: 'Kunci' })}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {table.columns.map((col) => (
                          <tr key={col.name}>
                            <td>
                              <code>{col.name}</code>
                              {col.note && (
                                <span className="cs-col-note">{col.note}</span>
                              )}
                            </td>
                            <td className="cs-col-type">{col.type}</td>
                            <td>
                              {col.key ? (
                                <span
                                  className={`cs-key-tag cs-key-tag--${col.key.toLowerCase()}`}
                                >
                                  {col.key}
                                </span>
                              ) : (
                                <span className="cs-col-dash">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>

            {/* Verified Relationships List */}
            {cs.erdRelationships.length > 0 && (
              <div className="cs-panel cs-mb">
                <h3 className="cs-panel__title">
                  {pick({
                    en: 'Table Relationships Summary',
                    id: 'Ringkasan Relasi Tabel',
                  })}
                </h3>
                <ul className="cs-rel-list">
                  {cs.erdRelationships.map((rel) => (
                    <li
                      key={`${rel.from}-${rel.to}-${rel.label}`}
                      className="cs-rel-item"
                    >
                      <code className="cs-rel-item__pair">
                        {rel.from} ({rel.cardinality}) {rel.to}
                      </code>
                      <span
                        className={`cs-rel-kind cs-rel-kind--${rel.kind}`}
                      >
                        {rel.kind === 'db-fk' ? 'DB FK' : 'Logical FK'}
                      </span>
                      <span className="cs-rel-item__label">{rel.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Methodology, Testing & Academic Output */}
            {cs.verification && (
              <div className="cs-panel cs-verification cs-mb">
                <h3 className="cs-panel__title">
                  {pick({
                    en: 'Methodology, Testing & Academic Output',
                    id: 'Metodologi, Pengujian & Luaran Akademik',
                  })}
                </h3>

                <div className="cs-verif-top-grid">
                  <div className="cs-verif-card">
                    <span className="cs-verif-card__kicker">
                      {pick({
                        en: 'Methodology & UML',
                        id: 'Metodologi & UML',
                      })}
                    </span>
                    <p className="cs-verif-card__heading">
                      {pick(cs.verification.methodology)}
                    </p>
                    <p className="cs-verif-card__sub">
                      {pick(cs.verification.plannedDuration)}
                    </p>
                    <ul
                      className="cs-pill-list cs-verif-pills"
                      aria-label={pick({
                        en: 'UML design artifacts',
                        id: 'Artefak desain UML',
                      })}
                    >
                      {cs.verification.umlArtifacts.map((artifact) => (
                        <li key={artifact} className="cs-pill">
                          {artifact}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="cs-verif-card">
                    <div className="cs-verif-card__head-row">
                      <span className="cs-verif-card__kicker">
                        {pick({
                          en: 'Journal Manuscript Submission',
                          id: 'Pengajuan Naskah Jurnal',
                        })}
                      </span>
                      <span className="cs-verif-status cs-verif-status--submitted">
                        {pick(cs.verification.journalSubmission.status)}
                      </span>
                    </div>
                    <p className="cs-verif-card__heading">
                      {cs.verification.journalSubmission.journal}
                    </p>
                    <p className="cs-verif-card__sub">
                      {pick(cs.verification.journalSubmission.note)}
                    </p>
                  </div>
                </div>

                <div className="cs-verif-card cs-verif-card--testing">
                  <div className="cs-verif-card__head-row">
                    <div>
                      <span className="cs-verif-card__kicker">
                        {pick({
                          en: 'Black Box Testing',
                          id: 'Pengujian Black Box',
                        })}
                      </span>
                      <p className="cs-verif-card__sub cs-verif-card__sub--tight">
                        {pick(cs.verification.blackBoxNote)}
                      </p>
                    </div>
                    <span className="cs-verif-status cs-verif-status--valid">
                      {`${cs.verification.blackBoxTotal} / ${cs.verification.blackBoxTotal} Valid`}
                    </span>
                  </div>

                  <div className="cs-bb-grid">
                    {cs.verification.blackBoxBreakdown.map((item) => (
                      <div key={item.role.en} className="cs-bb-item">
                        <div className="cs-bb-item__head">
                          <span className="cs-bb-item__role">
                            {pick(item.role)}
                          </span>
                          <span className="cs-bb-item__count">
                            {item.count}
                          </span>
                        </div>
                        <p className="cs-bb-item__text">
                          {pick(item.highlights)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Engineering Reflections / Honest Trade-offs */}
            <div className="cs-panel cs-reflections">
              <h3 className="cs-panel__title">
                {pick({
                  en: 'Engineering Reflections & Known Trade-offs',
                  id: 'Refleksi Teknis & Catatan Perbaikan',
                })}
              </h3>
              <p className="cs-reflections__intro">
                {pick({
                  en: 'Honest technical improvements identified from reviewing the repository against production standards:',
                  id: 'Peningkatan teknis yang teridentifikasi secara objektif saat meninjau repositori terhadap standar produksi:',
                })}
              </p>
              <ul className="cs-reflections__list">
                {cs.engineeringReflections.map((item) => (
                  <li key={item.en.slice(0, 36)}>{pick(item)}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 7. Project Status & Resources (NO Live Demo button!) */}
          <section
            id="inapin-status"
            className="cs-section"
            aria-labelledby="cs-status-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">07</span>
              <h2 id="cs-status-h" className="cs-section__title">
                {pick({
                  en: 'Project Status & Resources',
                  id: 'Status Proyek & Sumber Daya',
                })}
              </h2>
            </div>

            <div className="cs-status-grid">
              <div className="cs-status-box">
                <h3 className="cs-status-box__label">
                  {pick({ en: 'Source Code', id: 'Kode Sumber' })}
                </h3>
                <p className="cs-status-box__val">
                  {pick({
                    en: 'Public on GitHub (NielTur/Inapin)',
                    id: 'Publik di GitHub (NielTur/Inapin)',
                  })}
                </p>
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-status-box__link"
                >
                  github.com/NielTur/Inapin
                  <ExternalLinkIcon size={13} />
                </a>
              </div>

              <div className="cs-status-box">
                <h3 className="cs-status-box__label">
                  {pick({ en: 'Hosted Environment', id: 'Lingkungan Hosting' })}
                </h3>
                <p className="cs-status-box__val">
                  {pick(cs.status)}
                </p>
                <p className="cs-status-box__note">
                  {pick({
                    en: 'Not publicly deployed at this time; runs locally with PHP, Composer, and MySQL.',
                    id: 'Belum dideploy ke server publik saat ini; berjalan secara lokal dengan PHP, Composer, dan MySQL.',
                  })}
                </p>
              </div>

              <div className="cs-status-box">
                <h3 className="cs-status-box__label">
                  {pick({ en: 'Screenshots & Docs', id: 'Screenshot & Dokumentasi' })}
                </h3>
                <p className="cs-status-box__val">
                  {hasAnyScreenshot
                    ? locale === 'id'
                      ? `${populatedCount} tangkapan layar asli di atas`
                      : `${populatedCount} genuine captures above`
                    : pick({
                        en: `Screenshots pending upload (${cs.screenshots.length} slots ready)`,
                        id: `Tangkapan layar menyusul (${cs.screenshots.length} slot siap)`,
                      })}
                </p>
                <p className="cs-status-box__note">
                  {pick({
                    en: 'Full technical overview and ERD documented on this page.',
                    id: 'Ringkasan teknis lengkap dan ERD didokumentasikan di halaman ini.',
                  })}
                </p>
              </div>
            </div>

            <div className="cs-footer-cta">
              <button
                type="button"
                className="cs-btn cs-btn--secondary"
                onClick={() => navigateToSection('projects')}
              >
                <span>
                  <ArrowLeftIcon size={16} />
                  {pick({ en: 'Back to Projects', id: 'Kembali ke Proyek' })}
                </span>
              </button>

              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cs-btn cs-btn--primary"
              >
                <span>
                  <GitHubIcon size={17} />
                  {pick({ en: 'Open on GitHub', id: 'Buka di GitHub' })}
                  <ExternalLinkIcon size={14} />
                </span>
              </a>
            </div>
          </section>
        </div>
      </div>

      {/* Portaled Lightbox with Prev / Next & Full Focus Trap */}
      {lightboxSlot &&
        lightboxSlot.imageUrl &&
        createPortal(
          <div
            className="cs-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cs-lightbox-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxSlotId(null);
            }}
          >
            <div className="cs-lightbox__panel" ref={lightboxPanelRef}>
              <div className="cs-lightbox__head">
                <div className="cs-lightbox__head-meta">
                  {lightboxSlot.role && (
                    <span className="cs-slot__role-chip">
                      {pick(lightboxSlot.role)}
                    </span>
                  )}
                  <h2 id="cs-lightbox-title" className="cs-lightbox__title">
                    {pick(lightboxSlot.label)}
                  </h2>
                  <span className="cs-lightbox__counter" aria-live="polite">
                    {`${String(lightboxIndex + 1).padStart(2, '0')} / ${String(
                      lightboxSlots.length,
                    ).padStart(2, '0')}`}
                  </span>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className="cs-lightbox__close"
                  onClick={() => setLightboxSlotId(null)}
                  aria-label={pick({
                    en: 'Close preview',
                    id: 'Tutup pratinjau',
                  })}
                >
                  <CloseIcon size={18} />
                </button>
              </div>

              <div className="cs-lightbox__stage">
                {lightboxSlots.length > 1 && (
                  <button
                    type="button"
                    className="cs-lightbox__nav cs-lightbox__nav--prev"
                    onClick={handleLightboxPrev}
                    aria-label={pick({
                      en: 'Previous screenshot',
                      id: 'Tangkapan layar sebelumnya',
                    })}
                  >
                    <ArrowLeftIcon size={18} />
                  </button>
                )}

                <div className="cs-lightbox__img-frame">
                  <img
                    src={assetUrl(lightboxSlot.imageUrl)}
                    alt={pick(lightboxSlot.label)}
                    className="cs-lightbox__img"
                  />
                </div>

                {lightboxSlots.length > 1 && (
                  <button
                    type="button"
                    className="cs-lightbox__nav cs-lightbox__nav--next"
                    onClick={handleLightboxNext}
                    aria-label={pick({
                      en: 'Next screenshot',
                      id: 'Tangkapan layar berikutnya',
                    })}
                  >
                    <ArrowRightIcon size={18} />
                  </button>
                )}
              </div>

              <p className="cs-lightbox__caption">{pick(lightboxSlot.caption)}</p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

export default InapinCaseStudyPage;
