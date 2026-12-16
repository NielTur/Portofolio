import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../../context/LanguageContext';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
} from '../Icons/Icons';
import { assetUrl } from '../../utils/assets';
import type { LocalizedText, ProjectScreenshotSlot } from '../../types/portfolio';

export interface ProjectGalleryModalProps {
  projectName: string;
  screenshots: ProjectScreenshotSlot[];
  galleryNotice?: LocalizedText;
  initialIndex: number;
  onClose: () => void;
  triggerRef: RefObject<HTMLElement | null>;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProjectGalleryModal({
  projectName,
  screenshots,
  galleryNotice,
  initialIndex,
  onClose,
  triggerRef,
}: ProjectGalleryModalProps) {
  const { locale, pick } = useLanguage();

  const populatedSlots = useMemo(
    () => screenshots.filter((slot) => Boolean(slot.imageUrl?.trim())),
    [screenshots],
  );

  const safeInitialSlot =
    populatedSlots[
      Math.min(Math.max(0, initialIndex), Math.max(0, populatedSlots.length - 1))
    ] ?? null;

  const [activeRole, setActiveRole] = useState<string>('ALL');
  const [activeId, setActiveId] = useState<string>(safeInitialSlot?.id ?? '');

  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const thumbsContainerRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const roleCounts = useMemo(() => {
    const map = new Map<string, { label: LocalizedText; count: number }>();
    for (const slot of populatedSlots) {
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
  }, [populatedSlots]);

  const filteredSlots = useMemo(() => {
    if (activeRole === 'ALL') return populatedSlots;
    return populatedSlots.filter((slot) => slot.role?.en.trim() === activeRole);
  }, [populatedSlots, activeRole]);

  const activeIndex = useMemo(() => {
    const idx = filteredSlots.findIndex((slot) => slot.id === activeId);
    return idx >= 0 ? idx : 0;
  }, [filteredSlots, activeId]);

  const activeSlot = filteredSlots[activeIndex] ?? null;
  const totalCount = filteredSlots.length;

  const handleSelectRole = useCallback(
    (roleKey: string) => {
      setActiveRole(roleKey);
      const nextList =
        roleKey === 'ALL'
          ? populatedSlots
          : populatedSlots.filter((slot) => slot.role?.en.trim() === roleKey);
      if (nextList.length > 0 && !nextList.some((s) => s.id === activeId)) {
        setActiveId(nextList[0].id);
      }
    },
    [populatedSlots, activeId],
  );

  const handlePrev = useCallback(() => {
    if (filteredSlots.length <= 1) return;
    const prevIdx =
      (activeIndex - 1 + filteredSlots.length) % filteredSlots.length;
    setActiveId(filteredSlots[prevIdx].id);
  }, [filteredSlots, activeIndex]);

  const handleNext = useCallback(() => {
    if (filteredSlots.length <= 1) return;
    const nextIdx = (activeIndex + 1) % filteredSlots.length;
    setActiveId(filteredSlots[nextIdx].id);
  }, [filteredSlots, activeIndex]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const triggerEl = triggerRef.current;

    const frameId = window.requestAnimationFrame(() => {
      if (panelRef.current) {
        panelRef.current.scrollTop = 0;
      }
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = prevOverflow;
      triggerEl?.focus({ preventScroll: true });
    };
  }, [triggerRef]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.getClientRects().length > 0);
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!current || current === first || !panelRef.current.contains(current)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!current || current === last || !panelRef.current.contains(current)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, handlePrev, handleNext]);

  useEffect(() => {
    if (!activeSlot) return;
    const container = thumbsContainerRef.current;
    const el = thumbRefs.current[activeSlot.id];
    if (!container || !el) return;
    const targetLeft = Math.max(
      0,
      el.offsetLeft - (container.clientWidth - el.clientWidth) / 2,
    );
    const prefersReduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    container.scrollTo({
      left: targetLeft,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [activeSlot]);

  if (!activeSlot || !activeSlot.imageUrl) return null;

  const counterText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(
    totalCount,
  ).padStart(2, '0')}`;
  const isPortrait = activeSlot.orientation === 'portrait';

  return createPortal(
    <div
      className="gp-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gp-gallery-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="gp-modal-panel" ref={panelRef}>
        <header className="gp-modal-header">
          <div className="gp-modal-header__meta">
            <h2 id="gp-gallery-modal-title" className="gp-modal-title">
              {projectName}
            </h2>
            <span className="gp-modal-counter" aria-live="polite">
              {counterText}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="gp-modal-close"
            onClick={onClose}
            aria-label={pick({
              en: 'Close screenshot gallery',
              id: 'Tutup galeri tangkapan layar',
            })}
          >
            <CloseIcon size={18} />
          </button>
        </header>

        {galleryNotice && (
          <div className="gp-modal-notice" role="note">
            <span className="gp-modal-notice__tag">
              {pick({ en: 'INFO', id: 'INFO' })}
            </span>
            <p className="gp-modal-notice__text">{pick(galleryNotice)}</p>
          </div>
        )}

        {roleCounts.length > 1 && (
          <div
            className="gp-modal-filters"
            role="group"
            aria-label={pick({
              en: 'Filter screenshots by role',
              id: 'Filter tangkapan layar berdasarkan peran',
            })}
          >
            <button
              type="button"
              aria-pressed={activeRole === 'ALL'}
              className={`gp-modal-filter-btn${
                activeRole === 'ALL' ? ' gp-modal-filter-btn--active' : ''
              }`}
              onClick={() => handleSelectRole('ALL')}
            >
              {pick({ en: 'All', id: 'Semua' })} ({populatedSlots.length})
            </button>
            {roleCounts.map(([key, { label, count }]) => (
              <button
                key={key}
                type="button"
                aria-pressed={activeRole === key}
                className={`gp-modal-filter-btn${
                  activeRole === key ? ' gp-modal-filter-btn--active' : ''
                }`}
                onClick={() => handleSelectRole(key)}
              >
                {pick(label)} ({count})
              </button>
            ))}
          </div>
        )}

        <div
          className={`gp-modal-stage${
            totalCount <= 1 ? ' gp-modal-stage--single' : ''
          }`}
        >
          {totalCount > 1 && (
            <button
              type="button"
              className="gp-modal-nav gp-modal-nav--prev"
              onClick={handlePrev}
              aria-label={pick({
                en: 'Previous screenshot',
                id: 'Tangkapan layar sebelumnya',
              })}
            >
              <ArrowLeftIcon size={18} />
            </button>
          )}

          <figure className="gp-modal-figure">
            <div
              className={`gp-modal-frame ${
                isPortrait
                  ? 'gp-modal-frame--portrait'
                  : 'gp-modal-frame--landscape'
              }`}
            >
              <img
                src={assetUrl(activeSlot.imageUrl)}
                alt={pick(activeSlot.label)}
                decoding="async"
                className="gp-modal-img"
              />
            </div>

            <figcaption className="gp-modal-caption">
              <div className="gp-modal-caption__top">
                {activeSlot.role && (
                  <span className="gp-modal-role">{pick(activeSlot.role)}</span>
                )}
                <span className="gp-modal-caption__index">{counterText}</span>
                <span className="gp-modal-caption__label">
                  {pick(activeSlot.label)}
                </span>
              </div>
              <p className="gp-modal-caption__text">
                {pick(activeSlot.caption)}
              </p>
            </figcaption>
          </figure>

          {totalCount > 1 && (
            <button
              type="button"
              className="gp-modal-nav gp-modal-nav--next"
              onClick={handleNext}
              aria-label={pick({
                en: 'Next screenshot',
                id: 'Tangkapan layar berikutnya',
              })}
            >
              <ArrowRightIcon size={18} />
            </button>
          )}
        </div>

        {totalCount > 1 && (
          <div
            ref={thumbsContainerRef}
            className="gp-modal-thumbs"
            role="group"
            aria-label={
              locale === 'id'
                ? 'Pilih tangkapan layar'
                : 'Select screenshot thumbnail'
            }
          >
            {filteredSlots.map((slot, idx) => {
              const isSelected = slot.id === activeSlot.id;
              const thumbPortrait = slot.orientation === 'portrait';
              return (
                <button
                  key={slot.id}
                  ref={(node) => {
                    thumbRefs.current[slot.id] = node;
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${String(idx + 1).padStart(2, '0')} — ${pick(slot.label)}`}
                  className={`gp-modal-thumb ${
                    thumbPortrait
                      ? 'gp-modal-thumb--portrait'
                      : 'gp-modal-thumb--landscape'
                  }${isSelected ? ' gp-modal-thumb--active' : ''}`}
                  onClick={() => setActiveId(slot.id)}
                >
                  {slot.imageUrl && (
                    <img
                      src={assetUrl(slot.imageUrl)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="gp-modal-thumb__img"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
