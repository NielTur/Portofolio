import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { RouteLink, useRouter } from '../../context/RouterContext';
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
import '../InapinCaseStudy/InapinCaseStudyPage.css';
import './KlikBeresCaseStudyPage.css';

interface ClusterTableNode {
  name: string;
  meta: string;
  x: number;
  y: number;
  w: number;
  h: number;
  hub?: boolean;
}

const IDENTITY_TABLES: ClusterTableNode[] = [
  { name: 'customer_addresses', meta: 'PK · FK user_id', x: 46, y: 74, w: 212, h: 52 },
  { name: 'mitra_availabilities', meta: 'PK · FK mitra_id', x: 46, y: 146, w: 212, h: 52 },
  { name: 'mitra_notifications', meta: 'PK · FK mitra_id', x: 46, y: 218, w: 212, h: 52 },
  { name: 'users', meta: 'PK · UQ phone', x: 296, y: 74, w: 214, h: 52, hub: true },
  { name: 'mitra_profiles', meta: 'PK · FK user_id', x: 296, y: 146, w: 214, h: 52, hub: true },
  { name: 'mitra_services', meta: 'FK mitra_id · service_id', x: 296, y: 218, w: 214, h: 52 },
];

const CATALOG_TABLES: ClusterTableNode[] = [
  { name: 'service_categories', meta: 'PK · slug / name', x: 46, y: 382, w: 212, h: 52 },
  { name: 'property_types', meta: 'PK · Rumah / Apt', x: 46, y: 454, w: 212, h: 52 },
  { name: 'service_addons', meta: 'PK · FK service_id', x: 46, y: 526, w: 212, h: 52 },
  { name: 'services', meta: 'PK · FK category_id', x: 296, y: 382, w: 214, h: 52, hub: true },
  { name: 'property_sizes', meta: 'PK · FK type_id', x: 296, y: 454, w: 214, h: 52 },
  { name: 'service_prices', meta: 'PK · FK service · size', x: 296, y: 526, w: 214, h: 52 },
];

const ORDER_TABLES: ClusterTableNode[] = [
  { name: 'orders', meta: 'PK · UQ order_code · status', x: 640, y: 108, w: 216, h: 120, hub: true },
  { name: 'order_services', meta: 'PK · FK order · service', x: 896, y: 74, w: 216, h: 52 },
  { name: 'order_addons', meta: 'PK · FK order · addon', x: 896, y: 146, w: 216, h: 52 },
  { name: 'order_mitra_attempts', meta: 'UQ (order, mitra | #)', x: 896, y: 218, w: 216, h: 52 },
];

const PAYMENT_TABLES: ClusterTableNode[] = [
  { name: 'payments', meta: 'PK · FK order · UQ gw_id', x: 640, y: 396, w: 216, h: 72 },
  { name: 'order_status_histories', meta: 'PK · FK order · from/to', x: 896, y: 396, w: 216, h: 72 },
  { name: 'order_messages', meta: 'PK · FK order · sender', x: 640, y: 498, w: 216, h: 72 },
  { name: 'ratings', meta: 'UQ order_id · FK mitra', x: 896, y: 498, w: 216, h: 72 },
];

function KlikBeresErdDiagram({
  label,
  clusterTitles,
}: {
  label: string;
  clusterTitles: [string, string, string, string];
}) {
  const renderTable = (t: ClusterTableNode) => (
    <g key={t.name} transform={`translate(${t.x}, ${t.y})`}>
      <rect
        width={t.w}
        height={t.h}
        rx="8"
        className={`kb-erd-node${t.hub ? ' kb-erd-node--hub' : ''}`}
      />
      <path
        d={`M 8 0 H ${t.w - 8} Q ${t.w} 0 ${t.w} 8 V 24 H 0 V 8 Q 0 0 8 0 Z`}
        className={`kb-erd-node-head${t.hub ? ' kb-erd-node-head--hub' : ''}`}
      />
      <text x="10" y="16" className="kb-erd-node-title">
        {t.name}
      </text>
      <text x="10" y={t.hub && t.h > 80 ? 44 : 40} className="kb-erd-node-meta">
        {t.meta}
      </text>
      {t.hub && t.h > 80 && (
        <>
          <text x="10" y="64" className="kb-erd-node-sub">
            FK customer_id (nullable)
          </text>
          <text x="10" y="81" className="kb-erd-node-sub">
            FK mitra_id / service_id
          </text>
          <text x="10" y="98" className="kb-erd-node-sub">
            FK property_size_id
          </text>
        </>
      )}
    </g>
  );

  return (
    <svg
      className="cs-erd-svg kb-erd-svg"
      viewBox="0 0 1160 640"
      width="1160"
      height="640"
      role="img"
      aria-label={label}
    >
      <defs>
        <pattern
          id="kb-erd-grid"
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
        <marker
          id="kb-arrow-fk"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 7 4 L 0 7 z" className="kb-erd-arrow-fill" />
        </marker>
        <marker
          id="kb-arrow-cross"
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 7 4 L 0 7 z" className="kb-erd-arrow-cross" />
        </marker>
      </defs>

      <rect width="1160" height="640" className="cs-erd-bg" />
      <rect width="1160" height="640" fill="url(#kb-erd-grid)" />

      {/* 4 Domain Cluster Enclosures */}
      <g>
        <rect x="28" y="34" width="500" height="254" rx="14" className="kb-erd-cluster" />
        <text x="46" y="57" className="kb-erd-cluster-title">{clusterTitles[0]}</text>

        <rect x="28" y="340" width="500" height="258" rx="14" className="kb-erd-cluster" />
        <text x="46" y="363" className="kb-erd-cluster-title">{clusterTitles[1]}</text>

        <rect x="622" y="34" width="510" height="254" rx="14" className="kb-erd-cluster kb-erd-cluster--orders" />
        <text x="640" y="57" className="kb-erd-cluster-title">{clusterTitles[2]}</text>

        <rect x="622" y="340" width="510" height="258" rx="14" className="kb-erd-cluster" />
        <text x="640" y="363" className="kb-erd-cluster-title">{clusterTitles[3]}</text>
      </g>

      {/* Intra-cluster Foreign Keys */}
      <g
        fill="none"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        markerEnd="url(#kb-arrow-fk)"
        className="kb-erd-edge"
      >
        {/* Identity & Mitra */}
        <path d="M 296 100 H 260" />
        <path d="M 403 126 V 144" />
        <path d="M 296 172 H 260" />
        <path d="M 296 184 H 277 V 244 H 260" />
        <path d="M 403 198 V 216" />

        {/* Catalog & Pricing */}
        <path d="M 258 408 H 294" />
        <path d="M 296 420 H 277 V 552 H 260" />
        <path d="M 296 426 H 284 V 544 H 294" />
        <path d="M 258 480 H 294" />
        <path d="M 403 506 V 524" />

        {/* Orders & Matching */}
        <path d="M 856 144 H 876 V 100 H 894" />
        <path d="M 856 168 H 894" />
        <path d="M 856 196 H 876 V 244 H 894" />
      </g>

      {/* Cross-cluster Foreign Keys */}
      <g
        fill="none"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        markerEnd="url(#kb-arrow-cross)"
        className="kb-erd-edge--cross"
      >
        {/* users -> orders */}
        <path d="M 510 100 H 592 V 136 H 638" />
        {/* mitra_profiles -> orders */}
        <path d="M 510 166 H 638" />
        {/* mitra_profiles -> order_mitra_attempts */}
        <path d="M 510 176 H 578 V 302 H 1004 V 272" />
        {/* mitra_profiles -> ratings */}
        <path d="M 510 184 H 566 V 614 H 1004 V 572" />
        {/* services -> mitra_services (intra-left cross-cluster) */}
        <path d="M 488 382 V 314 H 488 V 272" />
        {/* services -> orders */}
        <path d="M 510 404 H 550 V 192 H 638" />
        {/* services -> order_services */}
        <path d="M 510 396 H 540 V 18 H 1004 V 72" />
        {/* property_sizes -> orders */}
        <path d="M 510 480 H 604 V 212 H 638" />
        {/* orders -> payments, order_status_histories, order_messages, ratings */}
        <path d="M 748 228 V 394" />
        <path d="M 768 228 V 318 H 876 V 432 H 894" />
        <path d="M 876 432 V 534 H 858" />
        <path d="M 876 534 H 894" />
      </g>

      {/* 20 Verified Domain Table Boxes */}
      {[
        ...IDENTITY_TABLES,
        ...CATALOG_TABLES,
        ...ORDER_TABLES,
        ...PAYMENT_TABLES,
      ].map(renderTable)}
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

export function KlikBeresCaseStudyPage() {
  const { locale, pick } = useLanguage();
  const { navigateToSection } = useRouter();
  const { ref: bodyRef, isVisible } = useReveal<HTMLDivElement>({
    threshold: 0,
    rootMargin: '0px',
  });

  const cs = portfolioConfig.klikBeresCaseStudy;
  const repoUrl = cs.repositoryUrl || 'https://github.com/NielTur/jasa-rumahan';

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
    const map = new Map<string, { label: LocalizedText; count: number }>();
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

  const happyPathStates = useMemo(
    () => cs.orderStates.filter((node) => node.phase !== 'cancelled'),
    [cs.orderStates],
  );
  const cancelledState = useMemo(
    () => cs.orderStates.find((node) => node.phase === 'cancelled') ?? null,
    [cs.orderStates],
  );

  const populatedCount = useMemo(
    () => cs.screenshots.filter((slot) => Boolean(slot.imageUrl?.trim())).length,
    [cs.screenshots],
  );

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
      if (lightboxPanelRef.current) {
        lightboxPanelRef.current.scrollTop = 0;
      }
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
      { id: 'kb-overview', label: { en: 'Overview', id: 'Ringkasan' } },
      { id: 'kb-stack', label: { en: 'Stack & Monorepo', id: 'Stack & Monorepo' } },
      { id: 'kb-features', label: { en: 'Features', id: 'Fitur' } },
      { id: 'kb-states', label: { en: 'State Machine', id: 'State Machine' } },
      { id: 'kb-preview', label: { en: 'Preview', id: 'Pratinjau' } },
      { id: 'kb-team', label: { en: 'Role & Evolution', id: 'Peran & Evolusi' } },
      { id: 'kb-erd', label: { en: 'Architecture & ERD', id: 'Arsitektur & ERD' } },
      { id: 'kb-status', label: { en: 'Status', id: 'Status' } },
    ],
    [],
  );

  const clusterTitles: [string, string, string, string] = useMemo(
    () => [
      pick({ en: '01 · IDENTITY & MITRA (6)', id: '01 · IDENTITAS & MITRA (6)' }),
      pick({ en: '02 · CATALOG & PRICING (6)', id: '02 · KATALOG & HARGA (6)' }),
      pick({ en: '03 · ORDERS & MATCHING (4)', id: '03 · PESANAN & MATCHING (4)' }),
      pick({ en: '04 · PAYMENTS, AUDIT & FEEDBACK (4)', id: '04 · PEMBAYARAN, AUDIT & ULASAN (4)' }),
    ],
    [pick],
  );

  return (
    <div className="cs-page kb-page">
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
              ? 'KlikBeres — Marketplace Jasa Rumahan'
              : 'KlikBeres — Home-Services Marketplace'}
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
              <dt>{pick({ en: 'Scope', id: 'Cakupan' })}</dt>
              <dd>
                {pick({
                  en: '5-Member Academic',
                  id: 'Akademik (5 Anggota)',
                })}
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
                {pick({ en: 'Open on GitHub', id: 'Buka di GitHub' })}
                <ExternalLinkIcon size={14} />
              </span>
            </a>

            <a href="#kb-erd" className="cs-btn cs-btn--secondary">
              <span>
                {pick({
                  en: 'Jump to Architecture & ERD',
                  id: 'Lihat Arsitektur & ERD',
                })}
              </span>
            </a>
          </div>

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

      {/* Main Content */}
      <div
        ref={bodyRef}
        className={`cs-body${isVisible ? ' cs-body--visible' : ''}`}
      >
        <div className="cs-inner">
          {/* 01. Overview & Background */}
          <section
            id="kb-overview"
            className="cs-section"
            aria-labelledby="kb-overview-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">01</span>
              <h2 id="kb-overview-h" className="cs-section__title">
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

          {/* 02. Verified Stack & Monorepo */}
          <section
            id="kb-stack"
            className="cs-section"
            aria-labelledby="kb-stack-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">02</span>
              <h2 id="kb-stack-h" className="cs-section__title">
                {pick({
                  en: 'Verified Stack & Monorepo',
                  id: 'Teknologi Terverifikasi & Monorepo',
                })}
              </h2>
            </div>

            <div className="cs-stack-grid cs-mb">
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

            <div className="kb-mono-grid">
              {cs.monorepo.map((pkg) => (
                <article key={pkg.path} className="kb-mono-card">
                  <header className="kb-mono-card__head">
                    <code className="kb-mono-card__path">{pkg.path}</code>
                    <span className="kb-mono-card__runtime">{pkg.runtime}</span>
                  </header>
                  <h3 className="kb-mono-card__title">{pick(pkg.label)}</h3>
                  <p className="kb-mono-card__summary">
                    {pick(pkg.fileSummary)}
                  </p>
                  <ul className="kb-mono-card__list">
                    {pkg.highlights.map((item) => (
                      <li key={item.en.slice(0, 32)}>
                        <CheckIcon className="cs-check-icon" size={14} />
                        <span>{pick(item)}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <p className="kb-mono-note">
              {pick({
                en: 'Accompanied by 9 specification and engineering documentation files under docs/ (including API_CONTRACT.md and DECISIONS.md).',
                id: 'Dilengkapi 9 berkas spesifikasi dan dokumentasi rekayasa di dalam docs/ (termasuk API_CONTRACT.md dan DECISIONS.md).',
              })}
            </p>
          </section>

          {/* 03. Key Features by Role */}
          <section
            id="kb-features"
            className="cs-section"
            aria-labelledby="kb-features-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">03</span>
              <h2 id="kb-features-h" className="cs-section__title">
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

          {/* 04. Order & Payment State Machine */}
          <section
            id="kb-states"
            className="cs-section"
            aria-labelledby="kb-states-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">04</span>
              <h2 id="kb-states-h" className="cs-section__title">
                {pick({
                  en: 'Order & Payment State Machine',
                  id: 'State Machine Pesanan & Pembayaran',
                })}
              </h2>
            </div>

            <div className="cs-panel cs-mb">
              <div className="kb-sm-head">
                <div>
                  <h3 className="cs-panel__title">
                    {pick({
                      en: `OrderStatus Lifecycle (${cs.orderStates.length} States)`,
                      id: `Siklus Hidup OrderStatus (${cs.orderStates.length} Status)`,
                    })}
                  </h3>
                  <p className="cs-erd-sub">
                    {pick({
                      en: 'Pay-first happy path enforced server-side via OrderStatus::TRANSITIONS. Any disallowed transition returns HTTP 409 Conflict.',
                      id: 'Alur utama bayar di muka yang ditegakkan di sisi server melalui OrderStatus::TRANSITIONS. Transisi yang tidak diizinkan mengembalikan HTTP 409 Conflict.',
                    })}
                  </p>
                </div>
                <span className="kb-guard-badge">
                  {pick({
                    en: 'HTTP 409 on invalid transitions',
                    id: 'HTTP 409 pada transisi tidak valid',
                  })}
                </span>
              </div>

              <ol className="kb-state-flow" aria-label={pick({ en: 'Primary order lifecycle states', id: 'Status siklus hidup pesanan utama' })}>
                {happyPathStates.map((node, idx) => (
                  <li
                    key={node.id}
                    className={`kb-state-node kb-state-node--${node.phase}`}
                  >
                    <div className="kb-state-node__top">
                      <span className="kb-state-node__step">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <code className="kb-state-node__label">{node.label}</code>
                      {idx < happyPathStates.length - 1 && (
                        <span className="kb-state-node__arrow" aria-hidden="true">
                          →
                        </span>
                      )}
                    </div>
                    <p className="kb-state-node__caption">{pick(node.caption)}</p>
                  </li>
                ))}
              </ol>

              {cancelledState && (
                <div className="kb-cancel-branch">
                  <span className="kb-cancel-branch__tag">
                    <code>{cancelledState.label}</code>
                  </span>
                  <p className="kb-cancel-branch__text">
                    <strong>
                      {pick({
                        en: 'Cancellation branch:',
                        id: 'Cabang pembatalan:',
                      })}
                    </strong>{' '}
                    {pick(cancelledState.caption)}
                  </p>
                </div>
              )}
            </div>

            <div className="cs-two-col">
              <div className="cs-panel">
                <h3 className="cs-panel__title">
                  {pick({
                    en: `PaymentStatus (${cs.paymentStatuses.length} States)`,
                    id: `PaymentStatus (${cs.paymentStatuses.length} Status)`,
                  })}
                </h3>
                <p className="kb-sub-copy">
                  {pick({
                    en: 'Tracked independently from order progress to cover gateway settlement, expiry, retries, and post-payment refunds:',
                    id: 'Dilacak terpisah dari progres pesanan untuk mencakup settlement gateway, kedaluwarsa, percobaan ulang, serta pengembalian dana:',
                  })}
                </p>
                <ul className="kb-pay-list">
                  {cs.paymentStatuses.map((status) => (
                    <li
                      key={status}
                      className={`kb-pay-pill kb-pay-pill--${
                        status === 'paid' || status === 'refunded'
                          ? 'ok'
                          : status === 'failed' ||
                              status === 'expired' ||
                              status === 'refund_failed'
                            ? 'err'
                            : 'warn'
                      }`}
                    >
                      <code>{status}</code>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="cs-panel">
                <h3 className="cs-panel__title">config/marketplace.php</h3>
                <dl className="kb-rules-grid">
                  {cs.marketplaceRules.map((rule) => (
                    <div key={rule.key} className="kb-rule-item">
                      <dt className="kb-rule-item__key">{pick(rule.label)}</dt>
                      <dd className="kb-rule-item__val">{rule.value}</dd>
                      <dd className="kb-rule-item__code">
                        <code>{rule.key}</code>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* 05. Application Preview (10 Screenshots) */}
          <section
            id="kb-preview"
            className="cs-section"
            aria-labelledby="kb-preview-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">05</span>
              <h2 id="kb-preview-h" className="cs-section__title">
                {pick({
                  en: `Application Preview (${populatedCount} Screenshots)`,
                  id: `Pratinjau Aplikasi (${populatedCount} Tangkapan Layar)`,
                })}
              </h2>
            </div>

            <div className="cs-notice cs-notice--verified" role="note">
              <span className="cs-notice__tag cs-notice__tag--verified">
                {pick({ en: 'VERIFIED', id: 'ASLI' })}
              </span>
              <p className="cs-notice__text">{pick(cs.galleryNotice)}</p>
            </div>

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

            <div className="kb-gallery-grid">
              {filteredScreenshots.map((slot) => {
                const overallIdx = cs.screenshots.findIndex(
                  (item) => item.id === slot.id,
                );
                const slotNum = `${String(overallIdx + 1).padStart(2, '0')}/${String(
                  cs.screenshots.length,
                ).padStart(2, '0')}`;
                const isLandscape = slot.orientation === 'landscape';

                return (
                  <figure
                    key={slot.id}
                    className={`cs-slot ${
                      isLandscape ? 'kb-slot--landscape' : 'kb-slot--portrait'
                    }`}
                  >
                    {slot.imageUrl && (
                      <button
                        type="button"
                        className={`kb-slot__img-btn ${
                          isLandscape
                            ? 'kb-slot__img-btn--landscape'
                            : 'kb-slot__img-btn--portrait'
                        }`}
                        onClick={(e) => {
                          lastTriggerRef.current = e.currentTarget;
                          setLightboxSlotId(slot.id);
                        }}
                        aria-label={pick({
                          en: `Enlarge screenshot ${slotNum}: ${slot.label.en}`,
                          id: `Perbesar tangkapan layar ${slotNum}: ${slot.label.id}`,
                        })}
                      >
                        <span
                          className={
                            isLandscape
                              ? 'kb-desktop-bezel'
                              : 'kb-phone-bezel'
                          }
                        >
                          <img
                            src={assetUrl(slot.imageUrl)}
                            alt={pick(slot.label)}
                            loading="lazy"
                            decoding="async"
                            className={
                              isLandscape
                                ? 'kb-slot__img kb-slot__img--landscape'
                                : 'kb-slot__img kb-slot__img--portrait'
                            }
                          />
                        </span>
                      </button>
                    )}

                    <figcaption className="cs-slot__caption kb-slot__caption">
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

          {/* 06. Sole Developer Contribution & Evolution from INAPIN */}
          <section
            id="kb-team"
            className="cs-section"
            aria-labelledby="kb-team-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">06</span>
              <h2 id="kb-team-h" className="cs-section__title">
                {pick({
                  en: 'Sole Developer Contribution & Evolution from INAPIN',
                  id: 'Kontribusi Pengembang Tunggal & Evolusi dari INAPIN',
                })}
              </h2>
            </div>

            <div className="cs-two-col">
              <div className="cs-panel">
                <h3 className="cs-panel__title">{pick(cs.role)}</h3>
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
                      en: 'Academic Context:',
                      id: 'Konteks Akademik:',
                    })}
                  </strong>{' '}
                  {pick(cs.contribution.contextNote)}
                </div>
              </div>

              <div className="cs-panel kb-evo-panel">
                <div className="kb-evo-head">
                  <h3 className="cs-panel__title">
                    {pick({
                      en: 'Engineering Evolution: INAPIN → KlikBeres',
                      id: 'Evolusi Rekayasa: INAPIN → KlikBeres',
                    })}
                  </h3>
                  <RouteLink to="/projects/inapin" className="kb-cross-link">
                    {pick({
                      en: 'Compare INAPIN',
                      id: 'Lihat INAPIN',
                    })}
                    <ArrowRightIcon size={13} />
                  </RouteLink>
                </div>

                <div className="kb-evo-list">
                  {cs.evolutionFromInapin.map((row) => (
                    <article key={row.topic.en} className="kb-evo-row">
                      <h4 className="kb-evo-row__topic">{pick(row.topic)}</h4>
                      <div className="kb-evo-row__cols">
                        <div className="kb-evo-cell kb-evo-cell--before">
                          <span className="kb-evo-cell__label">INAPIN</span>
                          <p>{pick(row.inapin)}</p>
                        </div>
                        <div className="kb-evo-cell kb-evo-cell--after">
                          <span className="kb-evo-cell__label">KlikBeres</span>
                          <p>{pick(row.klikberes)}</p>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 07. Backend Architecture, 20-Table ERD, Scheduler & Tests */}
          <section
            id="kb-erd"
            className="cs-section"
            aria-labelledby="kb-erd-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">07</span>
              <h2 id="kb-erd-h" className="cs-section__title">
                {pick({
                  en: 'Backend Architecture, 20-Table ERD, Scheduler & Tests',
                  id: 'Arsitektur Backend, ERD 20 Tabel, Scheduler & Pengujian',
                })}
              </h2>
            </div>

            <div className="cs-panel cs-mb">
              <h3 className="cs-panel__title">
                {pick({
                  en: 'Verified Backend & Architecture Highlights',
                  id: 'Sorotan Backend & Arsitektur Terverifikasi',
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

            {/* 4-Domain Clustered SVG ERD */}
            <div className="cs-panel cs-mb">
              <div className="cs-erd-head">
                <div>
                  <h3 className="cs-panel__title">
                    {pick({
                      en: '4-Domain Clustered ERD (20 Domain Tables)',
                      id: 'ERD 4-Domain Terklaster (20 Tabel Domain)',
                    })}
                  </h3>
                  <p className="cs-erd-sub">{pick(cs.schemaNote)}</p>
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
                  en: 'Scrollable KlikBeres 20-table 4-domain entity relationship diagram',
                  id: 'Diagram ERD 20 tabel 4 domain KlikBeres yang dapat digulir',
                })}
              >
                <KlikBeresErdDiagram
                  label={pick({
                    en: 'KlikBeres ERD grouping 20 verified domain tables into 4 clusters: Identity and Mitra (6), Catalog and Pricing (6), Orders and Matching (4), and Payments, Audit, and Feedback (4), linked by explicit database foreign keys.',
                    id: 'ERD KlikBeres mengelompokkan 20 tabel domain terverifikasi ke dalam 4 klaster: Identitas dan Mitra (6), Katalog dan Harga (6), Pesanan dan Matching (4), serta Pembayaran, Audit, dan Ulasan (4), dihubungkan dengan foreign key basis data eksplisit.',
                  })}
                  clusterTitles={clusterTitles}
                />
              </div>

              <div className="cs-erd-legend">
                <span className="cs-erd-legend__item">
                  <span className="cs-erd-swatch cs-erd-swatch--fk" />
                  {pick({
                    en: 'Intra-cluster DB FK (constrained)',
                    id: 'DB FK dalam klaster (constrained)',
                  })}
                </span>
                <span className="cs-erd-legend__item">
                  <span className="kb-erd-swatch-cross" />
                  {pick({
                    en: 'Cross-cluster DB FK (constrained)',
                    id: 'DB FK lintas klaster (constrained)',
                  })}
                </span>
              </div>
            </div>

            {/* Grouped 4-Domain Schema Reference Cards */}
            <div className="kb-domain-grid cs-mb">
              {cs.schemaDomains.map((domain) => (
                <article key={domain.id} className="cs-schema-card">
                  <header className="cs-schema-card__head">
                    <h3 className="cs-schema-card__name">
                      {pick(domain.title)} ({domain.tables.length})
                    </h3>
                    <p className="cs-schema-card__role">
                      {pick(domain.summary)}
                    </p>
                  </header>
                  <div className="cs-schema-table-wrap">
                    <table className="cs-schema-table">
                      <thead>
                        <tr>
                          <th scope="col">
                            {pick({ en: 'Table', id: 'Tabel' })}
                          </th>
                          <th scope="col">
                            {pick({ en: 'Role', id: 'Peran' })}
                          </th>
                          <th scope="col">
                            {pick({ en: 'Keys / Notes', id: 'Kunci / Catatan' })}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {domain.tables.map((tbl) => (
                          <tr key={tbl.name}>
                            <td>
                              <code>{tbl.name}</code>
                            </td>
                            <td>{pick(tbl.role)}</td>
                            <td className="cs-col-type">{tbl.keyNotes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              ))}
            </div>

            {/* Scheduled Artisan Commands */}
            <div className="cs-panel cs-mb">
              <h3 className="cs-panel__title">
                {pick({
                  en: `Scheduled Artisan Commands (Kernel.php · ${cs.scheduledCommands.length} Jobs)`,
                  id: `Perintah Artisan Terjadwal (Kernel.php · ${cs.scheduledCommands.length} Job)`,
                })}
              </h3>
              <div className="kb-cron-grid">
                {cs.scheduledCommands.map((cmd) => (
                  <article key={cmd.command} className="kb-cron-card">
                    <div className="kb-cron-card__top">
                      <code className="kb-cron-card__cmd">{cmd.command}</code>
                      <span className="kb-cron-card__cadence">
                        {pick(cmd.cadence)}
                      </span>
                    </div>
                    <p className="kb-cron-card__purpose">{pick(cmd.purpose)}</p>
                  </article>
                ))}
              </div>
            </div>

            {/* Automated Test Suite Inventory */}
            <div className="cs-panel cs-mb">
              <div className="kb-test-head">
                <h3 className="cs-panel__title">
                  {pick({
                    en: 'Automated Test Suite Inventory',
                    id: 'Inventaris Rangkaian Pengujian Otomatis',
                  })}
                </h3>
                <span className="kb-test-badge">
                  {pick({
                    en: 'Repository Audit (Not Executed Here)',
                    id: 'Audit Repositori (Tidak Dijalankan di Sini)',
                  })}
                </span>
              </div>

              <div className="kb-test-kpis">
                <div className="kb-test-kpi">
                  <span className="kb-test-kpi__val">
                    {cs.testSuiteSummary.backendFeatureFiles}
                  </span>
                  <span className="kb-test-kpi__label">
                    {pick({
                      en: 'Backend Feature Test Files',
                      id: 'Berkas Feature Test Backend',
                    })}
                  </span>
                </div>
                <div className="kb-test-kpi">
                  <span className="kb-test-kpi__val">
                    {cs.testSuiteSummary.backendTestMethods}
                  </span>
                  <span className="kb-test-kpi__label">
                    {pick({
                      en: 'PHPUnit Test Methods',
                      id: 'Metode Test PHPUnit',
                    })}
                  </span>
                </div>
                <div className="kb-test-kpi">
                  <span className="kb-test-kpi__val">
                    {cs.testSuiteSummary.flutterTestFiles}
                  </span>
                  <span className="kb-test-kpi__label">
                    {pick({
                      en: 'Flutter / Dart Test Files',
                      id: 'Berkas Test Flutter / Dart',
                    })}
                  </span>
                </div>
              </div>

              <ul className="kb-test-groups">
                {cs.testSuiteSummary.groups.map((grp) => (
                  <li key={grp.area} className="kb-test-group">
                    <span className="kb-test-group__area">{grp.area}</span>
                    <span className="kb-test-group__details">
                      {pick(grp.details)}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="cs-erd-evolution">{pick(cs.testSuiteSummary.note)}</p>
            </div>

            {/* Engineering Reflections */}
            <div className="cs-panel cs-reflections">
              <h3 className="cs-panel__title">
                {pick({
                  en: 'Engineering Reflections & Known Trade-offs',
                  id: 'Refleksi Teknis & Catatan Perbaikan',
                })}
              </h3>
              <p className="cs-reflections__intro">
                {pick({
                  en: 'Honest production-hardening improvements identified during the repository audit:',
                  id: 'Peningkatan kesiapan produksi yang teridentifikasi secara objektif saat meninjau repositori:',
                })}
              </p>
              <ul className="cs-reflections__list">
                {cs.engineeringReflections.map((item) => (
                  <li key={item.en.slice(0, 36)}>{pick(item)}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* 08. Project Status & Resources (NO Live Demo!) */}
          <section
            id="kb-status"
            className="cs-section"
            aria-labelledby="kb-status-h"
          >
            <div className="cs-section__head">
              <span className="cs-section__num">08</span>
              <h2 id="kb-status-h" className="cs-section__title">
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
                    en: 'Public on GitHub (NielTur/jasa-rumahan)',
                    id: 'Publik di GitHub (NielTur/jasa-rumahan)',
                  })}
                </p>
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-status-box__link"
                >
                  github.com/NielTur/jasa-rumahan
                  <ExternalLinkIcon size={13} />
                </a>
              </div>

              <div className="cs-status-box">
                <h3 className="cs-status-box__label">
                  {pick({ en: 'Hosted Environment', id: 'Lingkungan Hosting' })}
                </h3>
                <p className="cs-status-box__val">{pick(cs.status)}</p>
                <p className="cs-status-box__note">
                  {pick({
                    en: 'Not publicly deployed at this time; runs locally with PHP, Composer, MySQL, and Flutter SDK.',
                    id: 'Belum dideploy ke server publik saat ini; berjalan secara lokal dengan PHP, Composer, MySQL, dan Flutter SDK.',
                  })}
                </p>
              </div>

              <div className="cs-status-box">
                <h3 className="cs-status-box__label">
                  {pick({ en: 'Screenshots & Docs', id: 'Screenshot & Dokumentasi' })}
                </h3>
                <p className="cs-status-box__val">
                  {locale === 'id'
                    ? `${populatedCount} tangkapan layar asli di atas`
                    : `${populatedCount} genuine captures above`}
                </p>
                <p className="cs-status-box__note">
                  {pick(cs.academicContext)}
                </p>
              </div>
            </div>

            <div className="cs-footer-cta kb-footer-cta">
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

              <div className="kb-footer-cta__right">
                <RouteLink
                  to="/projects/inapin"
                  className="cs-btn cs-btn--secondary"
                >
                  <span>
                    {pick({
                      en: 'Read INAPIN Case Study',
                      id: 'Baca Studi Kasus INAPIN',
                    })}
                    <ArrowRightIcon size={15} />
                  </span>
                </RouteLink>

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
            </div>
          </section>
        </div>
      </div>

      {/* Portaled Lightbox */}
      {lightboxSlot &&
        lightboxSlot.imageUrl &&
        createPortal(
          <div
            className="cs-lightbox"
            role="dialog"
            aria-modal="true"
            aria-labelledby="kb-lightbox-title"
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
                  <h2 id="kb-lightbox-title" className="cs-lightbox__title">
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

              <div
                className={`cs-lightbox__stage${
                  lightboxSlots.length <= 1 ? ' kb-lightbox__stage--single' : ''
                }`}
              >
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
                  <div
                    className={
                      lightboxSlot.orientation === 'portrait'
                        ? 'kb-lightbox-bezel kb-lightbox-bezel--portrait'
                        : 'kb-lightbox-bezel kb-lightbox-bezel--landscape'
                    }
                  >
                    <img
                      src={assetUrl(lightboxSlot.imageUrl)}
                      alt={pick(lightboxSlot.label)}
                      className="cs-lightbox__img kb-lightbox__img"
                    />
                  </div>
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

export default KlikBeresCaseStudyPage;
