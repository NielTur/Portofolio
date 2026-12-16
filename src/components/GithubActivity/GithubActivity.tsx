import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import {
  ExternalLinkIcon,
  GitHubIcon,
  RefreshIcon,
} from '../Icons/Icons';
import {
  fetchGithubPushActivity,
  type GithubFetchResult,
} from '../../services/github';
import type { GithubPushActivityItem, Locale } from '../../types/portfolio';
import './GithubActivity.css';

export interface GithubActivityProps {
  username?: string;
}

interface DayBucket {
  dateKey: string;
  items: GithubPushActivityItem[];
  pushCount: number;
}

interface CalendarCell {
  key: string;
  day: number | null;
  dateKey: string | null;
  weekday: number;
  bucket: DayBucket | null;
  connectRight: boolean;
}

const WEEKDAYS: Record<Locale, string[]> = {
  en: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  id: ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'],
};

const MONTH_NAMES: Record<Locale, string[]> = {
  en: [
    'JANUARY',
    'FEBRUARY',
    'MARCH',
    'APRIL',
    'MAY',
    'JUNE',
    'JULY',
    'AUGUST',
    'SEPTEMBER',
    'OCTOBER',
    'NOVEMBER',
    'DECEMBER',
  ],
  id: [
    'JANUARI',
    'FEBRUARI',
    'MARET',
    'APRIL',
    'MEI',
    'JUNI',
    'JULI',
    'AGUSTUS',
    'SEPTEMBER',
    'OKTOBER',
    'NOVEMBER',
    'DESEMBER',
  ],
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDate(iso: string): Date | null {
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getSafeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatDateTime(iso: string, locale: Locale): string {
  const d = parseIsoDate(iso);
  if (!d) return iso;
  try {
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

function formatSelectedPill(dateKey: string, locale: Locale): string {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const dateObj = new Date(y, m - 1, d);
  const weekdayShort = WEEKDAYS[locale][dateObj.getDay()] ?? '';
  return `${m}/${pad2(d)} (${weekdayShort})`;
}

function getUnavailableCopy(
  reason: GithubFetchResult<GithubPushActivityItem>['reason'],
  username: string,
  locale: Locale,
): { title: string; body: string } {
  switch (reason) {
    case 'empty':
      return locale === 'id'
        ? {
            title: 'Belum Ada Event Push Publik Terbaru',
            body: `GitHub API tidak mengembalikan event push publik untuk @${username} dalam jendela event publik terbaru. Tidak ada aktivitas simulasi yang ditampilkan.`,
          }
        : {
            title: 'No Recent Public Push Events',
            body: `GitHub's public events API returned no push events for @${username} within its recent activity window. No simulated activity is shown.`,
          };
    case 'rate-limit':
      return locale === 'id'
        ? {
            title: 'Batas Permintaan GitHub API Tercapai',
            body: `Permintaan ke GitHub API untuk @${username} sementara dibatasi. Silakan coba lagi beberapa saat atau lihat profil GitHub secara langsung.`,
          }
        : {
            title: 'GitHub API Rate Limit Reached',
            body: `Live requests to the GitHub API for @${username} are temporarily rate-limited. Please retry shortly or view the GitHub profile directly.`,
          };
    case 'not-found':
      return locale === 'id'
        ? {
            title: 'Akun GitHub Tidak Ditemukan',
            body: `Akun @${username} tidak ditemukan melalui GitHub public API.`,
          }
        : {
            title: 'GitHub Account Not Found',
            body: `The account @${username} could not be found via the GitHub public API.`,
          };
    case 'network-error':
    default:
      return locale === 'id'
        ? {
            title: 'Aktivitas GitHub Langsung Tidak Tersedia',
            body: `Data aktivitas push langsung untuk @${username} gagal dimuat (koneksi offline atau dibatasi). Tidak ada data push buatan yang ditampilkan.`,
          }
        : {
            title: 'Live GitHub Activity Unavailable',
            body: `Live push activity for @${username} could not be loaded (offline or restricted). No fabricated or simulated push logs are shown.`,
          };
  }
}

function RepoIcon() {
  return (
    <svg
      className="ga-push-card__repo-icon"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 2.5C3 1.95 3.45 1.5 4 1.5H12.5V14.5H4C3.45 14.5 3 14.05 3 13.5V2.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path d="M3 11.5H12.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function BranchIcon() {
  return (
    <svg
      className="ga-branch-pill__icon"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="4.5" cy="3.5" r="1.75" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="4.5" cy="12.5" r="1.75" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="11.5" cy="6" r="1.75" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M4.5 5.25V10.75M11.5 7.75C11.5 9.8 9.2 10.5 6.25 10.5H4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GithubActivity({ username }: GithubActivityProps) {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0.05,
  });

  const activeUsername = (username ?? portfolioConfig.githubUsername).trim();
  const profileUrl = `https://github.com/${encodeURIComponent(activeUsername)}`;

  const [refreshTick, setRefreshTick] = useState(0);
  const forceRefreshRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [result, setResult] =
    useState<GithubFetchResult<GithubPushActivityItem> | null>(null);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [expandedCardIds, setExpandedCardIds] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    setLoading(true);
    setSelectedDateKey(null);
    setExpandedCardIds({});

    fetchGithubPushActivity(activeUsername, {
      signal: controller.signal,
      forceRefresh,
    })
      .then((data) => {
        if (cancelled || controller.signal.aborted) return;
        setResult(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setResult({
          items: [],
          source: 'unavailable',
          username: activeUsername,
          reason: 'network-error',
          fetchedAt: new Date().toISOString(),
        });
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeUsername, refreshTick]);

  const handleRefresh = useCallback(() => {
    forceRefreshRef.current = true;
    setRefreshTick((t) => t + 1);
  }, []);

  const items = useMemo(
    () => (result?.source === 'live' ? result.items : []),
    [result],
  );

  const isLiveWithItems = result?.source === 'live' && items.length > 0;
  const isEmptyLive = result?.source === 'live' && items.length === 0;

  const latestPushDate = useMemo(() => {
    let latest: Date | null = null;
    for (const item of items) {
      const d = parseIsoDate(item.createdAt);
      if (d && (!latest || d.getTime() > latest.getTime())) {
        latest = d;
      }
    }
    return latest;
  }, [items]);

  useEffect(() => {
    if (latestPushDate) {
      setViewYear(latestPushDate.getFullYear());
      setViewMonth(latestPushDate.getMonth());
    } else {
      const today = new Date();
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
  }, [latestPushDate]);

  const dayBuckets = useMemo(() => {
    const map = new Map<string, DayBucket>();
    for (const item of items) {
      const d = parseIsoDate(item.createdAt);
      if (!d) continue;
      const key = toLocalDateKey(d);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        existing.pushCount += 1;
      } else {
        map.set(key, {
          dateKey: key,
          items: [item],
          pushCount: 1,
        });
      }
    }
    return map;
  }, [items]);

  const stats = useMemo(() => {
    const repos = new Set<string>();
    for (const item of items) {
      repos.add(item.repoName);
    }
    return {
      pushEvents: items.length,
      activeDays: dayBuckets.size,
      activeRepos: repos.size,
    };
  }, [items, dayBuckets]);

  const { calendarCells, peakDateKeyInMonth, activeDaysInMonth } =
    useMemo(() => {
      const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      const cells: CalendarCell[] = [];
      for (let i = 0; i < firstDayWeekday; i += 1) {
        cells.push({
          key: `blank-${viewYear}-${viewMonth}-${i}`,
          day: null,
          dateKey: null,
          weekday: i,
          bucket: null,
          connectRight: false,
        });
      }

      let peakKey: string | null = null;
      let peakPushes = 0;
      let activeCount = 0;

      for (let day = 1; day <= daysInMonth; day += 1) {
        const dateKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
        const bucket = dayBuckets.get(dateKey) ?? null;
        const weekday = (firstDayWeekday + day - 1) % 7;

        if (bucket) {
          activeCount += 1;
          if (bucket.pushCount > peakPushes) {
            peakPushes = bucket.pushCount;
            peakKey = dateKey;
          }
        }

        let connectRight = false;
        if (bucket && weekday < 6 && day < daysInMonth) {
          const nextKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day + 1)}`;
          if (dayBuckets.has(nextKey)) {
            connectRight = true;
          }
        }

        cells.push({
          key: dateKey,
          day,
          dateKey,
          weekday,
          bucket,
          connectRight,
        });
      }

      return {
        calendarCells: cells,
        peakDateKeyInMonth: peakKey,
        activeDaysInMonth: activeCount,
      };
    }, [viewYear, viewMonth, dayBuckets]);

  const displayedItems = useMemo(() => {
    if (!selectedDateKey) return items;
    return dayBuckets.get(selectedDateKey)?.items ?? [];
  }, [items, selectedDateKey, dayBuckets]);

  const prevMonthNumber = viewMonth === 0 ? 12 : viewMonth;
  const currentMonthNumber = viewMonth + 1;
  const nextMonthNumber = viewMonth === 11 ? 1 : viewMonth + 2;

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToLatest = () => {
    if (!latestPushDate) return;
    setViewYear(latestPushDate.getFullYear());
    setViewMonth(latestPushDate.getMonth());
    setSelectedDateKey(null);
  };

  const toggleExpandCard = (id: string) => {
    setExpandedCardIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const unavailableCopy = getUnavailableCopy(
    isEmptyLive ? 'empty' : result?.reason,
    activeUsername,
    locale,
  );

  return (
    <section
      id="activity"
      ref={sectionRef}
      className={`ga-section${isVisible ? ' ga-section--visible' : ''}`}
      aria-labelledby="ga-heading"
    >
      <div className="ga-inner">
        {/* Top Header */}
        <header className="ga-top">
          <div className="ga-heading-block">
            <div className="ga-kicker-row">
              <span className="ga-index-tag">
                <span>
                  {pick({
                    en: 'LIVE FEED // GITHUB ACTIVITY',
                    id: 'UMPAN LANGSUNG // AKTIVITAS GITHUB',
                  })}
                </span>
              </span>
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ga-handle-link"
              >
                <GitHubIcon size={14} />
                @{activeUsername}
                <ExternalLinkIcon size={12} />
              </a>
            </div>
            <h2 id="ga-heading" className="ga-title">
              {pick({
                en: 'PUSH CALENDAR & ACTIVITY LOG',
                id: 'KALENDER PUSH & LOG AKTIVITAS',
              })}
            </h2>
          </div>

          <div className="ga-controls">
            <div role="status" aria-live="polite">
              {loading ? (
                <span className="ga-status-pill ga-status-pill--loading">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  {pick({
                    en: 'SYNCING GITHUB API...',
                    id: 'MENYINKRONKAN GITHUB API...',
                  })}
                </span>
              ) : isLiveWithItems ? (
                <span className="ga-status-pill ga-status-pill--live">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  {`LIVE GITHUB API · @${activeUsername}`}
                </span>
              ) : (
                <span className="ga-status-pill ga-status-pill--unavailable">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  {pick({
                    en: isEmptyLive ? 'NO RECENT PUSHES' : 'GITHUB UNAVAILABLE',
                    id: isEmptyLive
                      ? 'BELUM ADA PUSH BARU'
                      : 'GITHUB TIDAK TERSEDIA',
                  })}
                </span>
              )}
            </div>

            <button
              type="button"
              className="ga-refresh-btn"
              onClick={handleRefresh}
              disabled={loading}
              aria-label={pick({
                en: 'Refresh GitHub activity',
                id: 'Muat ulang aktivitas GitHub',
              })}
            >
              <RefreshIcon
                className={loading ? 'ga-spin' : undefined}
                size={15}
              />
              <span>{pick({ en: 'Refresh', id: 'Muat Ulang' })}</span>
            </button>
          </div>
        </header>

        {/* Split Calendar + Feed Stage */}
        <div className="ga-stage">
          {/* LEFT PANEL: Curved Electric Blue Calendar */}
          <div className="ga-cal-canvas">
            <div className="ga-cal-canvas__caustics" aria-hidden="true" />
            <div className="ga-cal-canvas__waterline" aria-hidden="true" />

            <div className="ga-cal-head">
              <div className="ga-cal-brand">
                <span className="ga-cal-brand__word">CALENDAR</span>
                <span className="ga-cal-brand__year">{viewYear}</span>
              </div>

              <div
                className="ga-cal-month-nav"
                aria-label={pick({
                  en: 'Calendar month navigation',
                  id: 'Navigasi bulan kalender',
                })}
              >
                <button
                  type="button"
                  className="ga-cal-nav-btn"
                  onClick={handlePrevMonth}
                  aria-label={pick({
                    en: 'Previous month',
                    id: 'Bulan sebelumnya',
                  })}
                >
                  <span className="ga-cal-nav-btn__num">{prevMonthNumber}</span>
                  <span className="ga-cal-nav-btn__chevron" aria-hidden="true">
                    ‹
                  </span>
                </button>

                <div className="ga-cal-giant-month" aria-live="polite">
                  <span className="ga-cal-giant-month__num">
                    {currentMonthNumber}
                  </span>
                  <span className="ga-cal-giant-month__label">
                    {MONTH_NAMES[locale][viewMonth]}
                  </span>
                </div>

                <button
                  type="button"
                  className="ga-cal-nav-btn"
                  onClick={handleNextMonth}
                  aria-label={pick({
                    en: 'Next month',
                    id: 'Bulan berikutnya',
                  })}
                >
                  <span className="ga-cal-nav-btn__chevron" aria-hidden="true">
                    ›
                  </span>
                  <span className="ga-cal-nav-btn__num">{nextMonthNumber}</span>
                </button>
              </div>
            </div>

            <div className="ga-cal-weekdays" aria-hidden="true">
              {WEEKDAYS[locale].map((dayLabel, idx) => (
                <div
                  key={dayLabel}
                  className={`ga-cal-weekday${
                    idx === 0
                      ? ' ga-cal-weekday--sun'
                      : idx === 6
                        ? ' ga-cal-weekday--sat'
                        : ''
                  }`}
                >
                  {dayLabel}
                </div>
              ))}
            </div>

            <div
              className="ga-cal-grid"
              role="group"
              aria-label={pick({
                en: 'Push activity dates',
                id: 'Tanggal aktivitas push',
              })}
            >
              {calendarCells.map((cell) => {
                const { day, dateKey, bucket } = cell;
                if (day === null || !dateKey) {
                  return (
                    <div
                      key={cell.key}
                      className="ga-cal-cell ga-cal-cell--empty"
                      aria-hidden="true"
                    />
                  );
                }

                const dayTypeClass =
                  cell.weekday === 0
                    ? 'ga-cal-day--sun'
                    : cell.weekday === 6
                      ? 'ga-cal-day--sat'
                      : '';

                if (!bucket) {
                  return (
                    <div key={cell.key} className="ga-cal-cell">
                      <span
                        className={`ga-cal-day ga-cal-day--idle ${dayTypeClass}`}
                      >
                        {day}
                      </span>
                    </div>
                  );
                }

                const isSelected = selectedDateKey === dateKey;
                const isPeak = dateKey === peakDateKeyInMonth;
                const { pushCount } = bucket;

                return (
                  <div
                    key={cell.key}
                    className={`ga-cal-cell${
                      cell.connectRight ? ' ga-cal-cell--streak' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className={`ga-cal-day ga-cal-day--active ${dayTypeClass}${
                        isPeak ? ' ga-cal-day--peak' : ''
                      }${isSelected ? ' ga-cal-day--selected' : ''}`}
                      onClick={() =>
                        setSelectedDateKey((prev) =>
                          prev === dateKey ? null : dateKey,
                        )
                      }
                      aria-pressed={isSelected}
                      aria-label={
                        locale === 'id'
                          ? `${day} ${MONTH_NAMES.id[viewMonth]}: ${pushCount} event push${isPeak ? ' (hari teraktif)' : ''}`
                          : `${MONTH_NAMES.en[viewMonth]} ${day}: ${pushCount} push ${pushCount === 1 ? 'event' : 'events'}${isPeak ? ' (most active day)' : ''}`
                      }
                      title={
                        locale === 'id'
                          ? `${pushCount} event push${isPeak ? ' · Hari teraktif' : ''}`
                          : `${pushCount} push ${pushCount === 1 ? 'event' : 'events'}${isPeak ? ' · Most active day' : ''}`
                      }
                    >
                      <span className="ga-cal-day__badge" aria-hidden="true" />
                      <span className="ga-cal-day__num">{day}</span>
                      <span className="ga-cal-day__dot" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            {!loading &&
              isLiveWithItems &&
              activeDaysInMonth === 0 &&
              latestPushDate && (
                <div className="ga-cal-jump-row">
                  <span className="ga-cal-jump-row__text">
                    {pick({
                      en: 'No recorded pushes in this month.',
                      id: 'Tidak ada push tercatat di bulan ini.',
                    })}
                  </span>
                  <button
                    type="button"
                    className="ga-cal-jump-btn"
                    onClick={handleJumpToLatest}
                  >
                    {pick({
                      en: `Jump to ${latestPushDate.getMonth() + 1}/${latestPushDate.getFullYear()}`,
                      id: `Ke ${latestPushDate.getMonth() + 1}/${latestPushDate.getFullYear()}`,
                    })}
                  </button>
                </div>
              )}

            <div className="ga-cal-footer">
              <div className="ga-cal-legend" aria-hidden="true">
                <span className="ga-cal-legend__item">
                  <span className="ga-cal-legend__swatch ga-cal-legend__swatch--peak" />
                  {pick({ en: 'Most Active Day', id: 'Hari Teraktif' })}
                </span>
                <span className="ga-cal-legend__item">
                  <span className="ga-cal-legend__swatch ga-cal-legend__swatch--active" />
                  {pick({ en: 'Push Day', id: 'Hari Push' })}
                </span>
                <span className="ga-cal-legend__item">
                  <span className="ga-cal-legend__swatch ga-cal-legend__swatch--selected" />
                  {pick({ en: 'Selected', id: 'Dipilih' })}
                </span>
              </div>

              <div className="ga-cal-stats">
                <div className="ga-cal-stat ga-cal-stat--events">
                  <span className="ga-cal-stat__value">
                    {result?.source === 'live' ? stats.pushEvents : '—'}
                  </span>
                  <span className="ga-cal-stat__label">
                    <span className="ga-cal-stat__dot" aria-hidden="true" />
                    {pick({ en: 'Push Events', id: 'Event Push' })}
                  </span>
                </div>
                <div className="ga-cal-stat ga-cal-stat--days">
                  <span className="ga-cal-stat__value">
                    {result?.source === 'live' ? stats.activeDays : '—'}
                  </span>
                  <span className="ga-cal-stat__label">
                    <span className="ga-cal-stat__dot" aria-hidden="true" />
                    {pick({ en: 'Active Days', id: 'Hari Aktif' })}
                  </span>
                </div>
                <div className="ga-cal-stat ga-cal-stat--repos">
                  <span className="ga-cal-stat__value">
                    {result?.source === 'live' ? stats.activeRepos : '—'}
                  </span>
                  <span className="ga-cal-stat__label">
                    <span className="ga-cal-stat__dot" aria-hidden="true" />
                    {pick({ en: 'Active Repos', id: 'Repo Aktif' })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Activity Feed */}
          <div className="ga-feed-panel">
            <div className="ga-feed-panel__shards" aria-hidden="true" />

            <div className="ga-feed-header">
              <div className="ga-feed-header__title-group">
                <span className="ga-feed-header__sub">
                  {pick({ en: 'Push Log', id: 'Log Push' })}
                </span>
                <h3 className="ga-feed-header__big">
                  {pick({ en: 'PUSHES', id: 'AKTIVITAS' })}
                </h3>
              </div>

              <div className="ga-feed-filter-bar">
                <span
                  className={`ga-feed-date-pill${
                    selectedDateKey ? ' ga-feed-date-pill--active' : ''
                  }`}
                >
                  {selectedDateKey
                    ? formatSelectedPill(selectedDateKey, locale)
                    : pick({
                        en: `ALL DATES · @${activeUsername}`,
                        id: `SEMUA TANGGAL · @${activeUsername}`,
                      })}
                </span>

                {selectedDateKey && (
                  <button
                    type="button"
                    className="ga-feed-clear-btn"
                    onClick={() => setSelectedDateKey(null)}
                  >
                    {pick({ en: 'All Dates ×', id: 'Semua Tanggal ×' })}
                  </button>
                )}
              </div>
            </div>

            <div className="ga-feed-list">
              {loading ? (
                <div
                  className="ga-skeletons"
                  aria-label={pick({
                    en: 'Loading push activity',
                    id: 'Memuat aktivitas push',
                  })}
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="ga-skeleton-card">
                      <div className="ga-skeleton-card__bar" />
                      <div className="ga-skeleton-card__line ga-skeleton-card__line--wide" />
                      <div className="ga-skeleton-card__line" />
                    </div>
                  ))}
                </div>
              ) : !isLiveWithItems ? (
                <div className="ga-empty-state" role="status">
                  <p className="ga-empty-state__title">
                    {unavailableCopy.title}
                  </p>
                  <p className="ga-empty-state__text">{unavailableCopy.body}</p>
                  <div className="ga-empty-state__actions">
                    <button
                      type="button"
                      className="ga-action-btn ga-action-btn--primary"
                      onClick={handleRefresh}
                    >
                      <RefreshIcon size={14} />
                      {pick({ en: 'Retry', id: 'Coba Lagi' })}
                    </button>
                    <a
                      href={profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ga-action-btn ga-action-btn--secondary"
                    >
                      <GitHubIcon size={14} />
                      {pick({
                        en: `View @${activeUsername} on GitHub`,
                        id: `Lihat @${activeUsername} di GitHub`,
                      })}
                      <ExternalLinkIcon size={12} />
                    </a>
                  </div>
                </div>
              ) : displayedItems.length === 0 ? (
                <div className="ga-empty-state">
                  <p className="ga-empty-state__title">
                    {pick({
                      en: 'No push events on this date.',
                      id: 'Tidak ada event push pada tanggal ini.',
                    })}
                  </p>
                  {selectedDateKey && (
                    <button
                      type="button"
                      className="ga-action-btn ga-action-btn--secondary"
                      onClick={() => setSelectedDateKey(null)}
                    >
                      {pick({
                        en: 'Show All Dates',
                        id: 'Tampilkan Semua Tanggal',
                      })}
                    </button>
                  )}
                </div>
              ) : (
                displayedItems.map((item) => {
                  const safeRepoUrl = getSafeHttpUrl(item.repoUrl);
                  const safeCompareUrl = getSafeHttpUrl(item.compareUrl);
                  const hasKnownCommitCount =
                    typeof item.commitCount === 'number' &&
                    item.commitCount > 0;
                  const isExpanded = Boolean(expandedCardIds[item.id]);
                  const visibleCommits = isExpanded
                    ? item.commits
                    : item.commits.slice(0, 2);
                  const hiddenCount = Math.max(0, item.commits.length - 2);

                  const itemDate = parseIsoDate(item.createdAt);
                  const isPeakDay =
                    Boolean(peakDateKeyInMonth) &&
                    itemDate !== null &&
                    toLocalDateKey(itemDate) === peakDateKeyInMonth;

                  return (
                    <article
                      key={item.id}
                      className={`ga-push-card${
                        isPeakDay ? ' ga-push-card--peak' : ''
                      }`}
                    >
                      <header className="ga-push-card__head">
                        <div className="ga-push-card__repo-wrap">
                          <RepoIcon />
                          {safeRepoUrl ? (
                            <a
                              href={safeRepoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ga-push-card__repo-link"
                            >
                              {item.repoName}
                            </a>
                          ) : (
                            <span className="ga-push-card__repo-link">
                              {item.repoName}
                            </span>
                          )}
                        </div>

                        <div className="ga-push-card__badges">
                          <span className="ga-branch-pill">
                            <BranchIcon />
                            {item.branch || 'main'}
                          </span>
                          <span className="ga-event-badge">
                            {hasKnownCommitCount
                              ? `${item.commitCount} ${
                                  locale === 'id'
                                    ? 'komit'
                                    : item.commitCount === 1
                                      ? 'commit'
                                      : 'commits'
                                }`
                              : pick({ en: 'Push Event', id: 'Event Push' })}
                          </span>
                        </div>
                      </header>

                      <div className="ga-push-card__body">
                        <div className="ga-push-card__subrow">
                          <div className="ga-push-card__time-wrap">
                            <time
                              className="ga-push-card__time"
                              dateTime={item.createdAt}
                            >
                              {formatDateTime(item.createdAt, locale)}
                            </time>
                            {isPeakDay && (
                              <span className="ga-peak-pill">
                                ★ {pick({ en: 'Peak Day', id: 'Teraktif' })}
                              </span>
                            )}
                          </div>

                          {safeCompareUrl && (
                            <a
                              href={safeCompareUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ga-compare-link"
                            >
                              {pick({
                                en: 'Compare changes',
                                id: 'Bandingkan perubahan',
                              })}
                              <ExternalLinkIcon size={12} />
                            </a>
                          )}
                        </div>

                        {visibleCommits.length > 0 ? (
                          <ul className="ga-commit-list">
                            {visibleCommits.map((commit, idx) => {
                              const safeCommitUrl = getSafeHttpUrl(commit.url);
                              const shortSha = (commit.sha || '').slice(0, 7);
                              const firstLine = (commit.message || '')
                                .split('\n')[0]
                                .trim();

                              return (
                                <li
                                  key={`${item.id}-${commit.sha || idx}`}
                                  className="ga-commit-row"
                                >
                                  {safeCommitUrl && shortSha ? (
                                    <a
                                      href={safeCommitUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="ga-commit-sha"
                                    >
                                      {shortSha}
                                    </a>
                                  ) : (
                                    <code className="ga-commit-sha ga-commit-sha--plain">
                                      {shortSha || 'head'}
                                    </code>
                                  )}
                                  <span className="ga-commit-msg">
                                    {firstLine ||
                                      pick({
                                        en: 'Inspect head commit on GitHub',
                                        id: 'Lihat komit head di GitHub',
                                      })}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="ga-commit-note">
                            {safeCompareUrl
                              ? pick({
                                  en: 'GitHub omitted individual commit details from this public event payload. Open the compare link above to inspect changes.',
                                  id: 'GitHub tidak menyertakan rincian komit pada payload event publik ini. Buka tautan perbandingan di atas untuk melihat perubahan.',
                                })
                              : pick({
                                  en: 'GitHub omitted individual commit details from this public event payload. Open the repository on GitHub to inspect recent commits.',
                                  id: 'GitHub tidak menyertakan rincian komit pada payload event publik ini. Buka repositori di GitHub untuk melihat komit terbaru.',
                                })}
                          </p>
                        )}

                        {hiddenCount > 0 && (
                          <button
                            type="button"
                            className="ga-commit-toggle"
                            onClick={() => toggleExpandCard(item.id)}
                            aria-expanded={isExpanded}
                          >
                            {isExpanded
                              ? pick({
                                  en: 'Show fewer commits',
                                  id: 'Tampilkan lebih sedikit',
                                })
                              : locale === 'id'
                                ? `+${hiddenCount} komit lainnya`
                                : `+${hiddenCount} more commit${hiddenCount === 1 ? '' : 's'}`}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <div className="ga-feed-guide" aria-hidden="true">
              <span className="ga-feed-guide__line" />
              <span className="ga-feed-guide__hint">
                {pick({
                  en: 'Click marked dates (green/gold) to filter push events · Counts reflect live public GitHub events only',
                  id: 'Klik tanggal bertanda (hijau/emas) untuk memfilter event push · Data hanya berasal dari GitHub API publik',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
