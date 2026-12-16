import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import { useReveal } from '../../hooks/useReveal';
import { ExternalLinkIcon, GitHubIcon, RefreshIcon } from '../Icons/Icons';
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
  commitCount: number;
  repoNames: string[];
}

interface CalendarCell {
  key: string;
  day: number | null;
  dateKey: string | null;
  weekday: number;
  bucket: DayBucket | null;
}

const WEEKDAYS: Record<Locale, string[]> = {
  en: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
  id: ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'],
};

const MONTH_FULL: Record<Locale, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
};

const MONTH_SHORT: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDate(iso?: string): Date | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function shortRepoName(fullName: string): string {
  const parts = fullName.split('/');
  return parts[parts.length - 1] || fullName;
}

function getItemCommitCount(item: GithubPushActivityItem): number {
  if (typeof item.commitCount === 'number' && item.commitCount > 0) {
    return item.commitCount;
  }
  return item.commits.length > 0 ? item.commits.length : 1;
}

function formatDayHeading(dateKey: string, locale: Locale): string {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1, Number(dStr));
  if (Number.isNaN(d.getTime())) return dateKey;
  try {
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateKey;
  }
}

function formatCountLabel(count: number, locale: Locale): string {
  if (locale === 'id') return `${count} update`;
  return `${count} ${count === 1 ? 'commit' : 'commits'}`;
}

export function GithubActivity({ username }: GithubActivityProps) {
  const { locale, pick } = useLanguage();
  const { ref: sectionRef, isVisible } = useReveal<HTMLElement>({
    threshold: 0,
    rootMargin: '0px',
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
  const [activeRepo, setActiveRepo] = useState<string>('ALL');

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    setLoading(true);
    setSelectedDateKey(null);
    setActiveRepo('ALL');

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

  const allItems = useMemo(
    () => (result?.source === 'live' ? result.items : []),
    [result],
  );

  const isLive = result?.source === 'live';
  const isLiveWithItems = isLive && allItems.length > 0;
  const isEmptyLive = isLive && allItems.length === 0;

  const repoOptions = useMemo(() => {
    const seen = new Map<string, string>();
    for (const item of allItems) {
      if (!seen.has(item.repoName)) {
        seen.set(item.repoName, shortRepoName(item.repoName));
      }
    }
    return Array.from(seen.entries());
  }, [allItems]);

  const scopedItems = useMemo(() => {
    if (activeRepo === 'ALL') return allItems;
    return allItems.filter((item) => item.repoName === activeRepo);
  }, [allItems, activeRepo]);

  const latestDate = useMemo(() => {
    let latest: Date | null = null;
    for (const item of scopedItems) {
      const d = parseIsoDate(item.createdAt);
      if (d && (!latest || d.getTime() > latest.getTime())) {
        latest = d;
      }
    }
    return latest;
  }, [scopedItems]);

  useEffect(() => {
    if (latestDate) {
      setViewYear(latestDate.getFullYear());
      setViewMonth(latestDate.getMonth());
    } else {
      const today = new Date();
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
  }, [latestDate]);

  const dayBuckets = useMemo(() => {
    const map = new Map<
      string,
      { items: GithubPushActivityItem[]; commits: number; repos: Set<string> }
    >();
    for (const item of scopedItems) {
      const d = parseIsoDate(item.createdAt);
      if (!d) continue;
      const key = toLocalDateKey(d);
      const c = getItemCommitCount(item);
      const repoShort = shortRepoName(item.repoName);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        existing.commits += c;
        existing.repos.add(repoShort);
      } else {
        map.set(key, { items: [item], commits: c, repos: new Set([repoShort]) });
      }
    }
    const out = new Map<string, DayBucket>();
    for (const [dateKey, val] of map.entries()) {
      out.set(dateKey, {
        dateKey,
        items: val.items,
        commitCount: val.commits,
        repoNames: Array.from(val.repos),
      });
    }
    return out;
  }, [scopedItems]);

  const { calendarCells, peakDateKeyInMonth, monthActiveDays, monthCommits } = useMemo(() => {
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
      });
    }

    let peakKey: string | null = null;
    let peakCount = 0;
    let minCount = Infinity;
    let activeDays = 0;
    let commitsSum = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
      const bucket = dayBuckets.get(dateKey) ?? null;
      const weekday = (firstDayWeekday + day - 1) % 7;

      if (bucket) {
        activeDays += 1;
        commitsSum += bucket.commitCount;
        if (bucket.commitCount > peakCount) {
          peakCount = bucket.commitCount;
          peakKey = dateKey;
        }
        if (bucket.commitCount < minCount) {
          minCount = bucket.commitCount;
        }
      }

      cells.push({ key: dateKey, day, dateKey, weekday, bucket });
    }

    const verifiedPeak = activeDays >= 2 && peakCount > minCount ? peakKey : null;
    return {
      calendarCells: cells,
      peakDateKeyInMonth: verifiedPeak,
      monthActiveDays: activeDays,
      monthCommits: commitsSum,
    };
  }, [viewYear, viewMonth, dayBuckets]);

  const selectedBucket = selectedDateKey ? dayBuckets.get(selectedDateKey) ?? null : null;
  const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1;
  const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1;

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
    if (!latestDate) return;
    setViewYear(latestDate.getFullYear());
    setViewMonth(latestDate.getMonth());
    setSelectedDateKey(null);
  };

  const handleSelectRepo = (repoKey: string) => {
    setActiveRepo(repoKey);
    setSelectedDateKey(null);
  };

  const statusNote =
    !loading && !isLiveWithItems
      ? result?.reason === 'rate-limit'
        ? pick({
            en: 'GitHub API rate limit reached. Try again shortly.',
            id: 'Batas permintaan GitHub API tercapai. Coba lagi nanti.',
          })
        : isEmptyLive
          ? pick({
              en: 'No public commits returned yet.',
              id: 'Belum ada commit publik yang tercatat.',
            })
          : pick({
              en: 'Live GitHub history unavailable (offline or restricted).',
              id: 'Riwayat GitHub langsung belum tersedia (offline atau dibatasi).',
            })
      : null;

  return (
    <section
      id="activity"
      ref={sectionRef}
      className={`ga-section${isVisible ? ' ga-section--visible' : ''}`}
      aria-labelledby="ga-heading"
    >
      <div className="ga-inner">
        <header className="ga-top">
          <div className="ga-heading-block">
            <h2 id="ga-heading" className="ga-title">
              <GitHubIcon size={17} />
              <span>
                {pick({
                  en: 'GitHub Activity Calendar',
                  id: 'Kalender Aktivitas GitHub',
                })}
              </span>
            </h2>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ga-handle-link"
            >
              @{activeUsername}
              <ExternalLinkIcon size={11} />
            </a>
          </div>

          <div className="ga-controls">
            <div role="status" aria-live="polite">
              {loading ? (
                <span className="ga-status-pill ga-status-pill--loading">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  {pick({ en: 'SYNCING…', id: 'MEMUAT…' })}
                </span>
              ) : isLiveWithItems ? (
                <span className="ga-status-pill ga-status-pill--live">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  LIVE
                </span>
              ) : (
                <span className="ga-status-pill ga-status-pill--unavailable">
                  <span className="ga-status-pill__dot" aria-hidden="true" />
                  {pick({
                    en: isEmptyLive ? 'NO UPDATES' : 'UNAVAILABLE',
                    id: isEmptyLive ? 'BELUM ADA' : 'OFFLINE',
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
              <RefreshIcon className={loading ? 'ga-spin' : undefined} size={13} />
              <span>{pick({ en: 'Refresh', id: 'Muat Ulang' })}</span>
            </button>
          </div>
        </header>

        {/* Full-Width Cobalt Calendar */}
        <div className="ga-cal-canvas">
          <div className="ga-cal-canvas__sheen" aria-hidden="true" />

          <div className="ga-cal-head">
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
                  en: `Previous month (${MONTH_FULL.en[prevMonthIdx]})`,
                  id: `Bulan sebelumnya (${MONTH_FULL.id[prevMonthIdx]})`,
                })}
              >
                <span aria-hidden="true">‹</span>
                <span>{MONTH_SHORT[locale][prevMonthIdx]}</span>
              </button>

              <div className="ga-cal-current-month" aria-live="polite">
                <span className="ga-cal-current-month__name">
                  {MONTH_FULL[locale][viewMonth]}
                </span>
                <span className="ga-cal-current-month__year">{viewYear}</span>
              </div>

              <button
                type="button"
                className="ga-cal-nav-btn"
                onClick={handleNextMonth}
                aria-label={pick({
                  en: `Next month (${MONTH_FULL.en[nextMonthIdx]})`,
                  id: `Bulan berikutnya (${MONTH_FULL.id[nextMonthIdx]})`,
                })}
              >
                <span>{MONTH_SHORT[locale][nextMonthIdx]}</span>
                <span aria-hidden="true">›</span>
              </button>
            </div>

            {!loading && repoOptions.length >= 2 && (
              <div
                className="ga-repo-filters"
                role="group"
                aria-label={pick({
                  en: 'Filter calendar by repository',
                  id: 'Filter kalender berdasarkan repositori',
                })}
              >
                <button
                  type="button"
                  aria-pressed={activeRepo === 'ALL'}
                  className={`ga-repo-chip${activeRepo === 'ALL' ? ' ga-repo-chip--active' : ''}`}
                  onClick={() => handleSelectRepo('ALL')}
                >
                  {pick({ en: 'All', id: 'Semua' })}
                </button>
                {repoOptions.map(([repoKey, shortName]) => (
                  <button
                    key={repoKey}
                    type="button"
                    aria-pressed={activeRepo === repoKey}
                    className={`ga-repo-chip${activeRepo === repoKey ? ' ga-repo-chip--active' : ''}`}
                    onClick={() => handleSelectRepo(repoKey)}
                  >
                    {shortName}
                  </button>
                ))}
              </div>
            )}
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
            aria-label={pick({ en: 'Activity dates', id: 'Tanggal aktivitas' })}
          >
            {calendarCells.map((cell) => {
              const { day, dateKey, bucket } = cell;
              if (day === null || !dateKey) {
                return (
                  <div
                    key={cell.key}
                    className="ga-cal-tile ga-cal-tile--empty"
                    aria-hidden="true"
                  />
                );
              }

              const dayTypeClass =
                cell.weekday === 0
                  ? ' ga-cal-tile--sun'
                  : cell.weekday === 6
                    ? ' ga-cal-tile--sat'
                    : '';

              if (!bucket) {
                return (
                  <div key={cell.key} className={`ga-cal-tile ga-cal-tile--idle${dayTypeClass}`}>
                    <span className="ga-cal-day__num">{day}</span>
                  </div>
                );
              }

              const isSelected = selectedDateKey === dateKey;
              const isPeak = dateKey === peakDateKeyInMonth;
              const countLabel = formatCountLabel(bucket.commitCount, locale);
              const repoListText = bucket.repoNames.join(', ');

              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`ga-cal-tile ga-cal-tile--active${
                    isPeak ? ' ga-cal-tile--peak' : ''
                  }${isSelected ? ' ga-cal-tile--selected' : ''}`}
                  onClick={() =>
                    setSelectedDateKey((prev) => (prev === dateKey ? null : dateKey))
                  }
                  aria-pressed={isSelected}
                  aria-label={
                    locale === 'id'
                      ? `${day} ${MONTH_FULL.id[viewMonth]} ${viewYear}: ${countLabel} (${repoListText})${isPeak ? ', paling aktif bulan ini' : ''}`
                      : `${MONTH_FULL.en[viewMonth]} ${day}, ${viewYear}: ${countLabel} (${repoListText})${isPeak ? ', busiest day this month' : ''}`
                  }
                  title={`${formatDayHeading(dateKey, locale)} · ${countLabel} · ${repoListText}`}
                >
                  <span className="ga-cal-day__num">{day}</span>
                  <span className="ga-cal-day__count" aria-hidden="true">
                    <span className="ga-cal-day__count-full">{countLabel}</span>
                    <span className="ga-cal-day__count-short">{bucket.commitCount}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ga-cal-footer">
            <div className="ga-cal-legend" aria-hidden="true">
              <span className="ga-cal-legend__item">
                <span className="ga-cal-legend__swatch ga-cal-legend__swatch--active" />
                {pick({ en: 'Updated', id: 'Ada update' })}
              </span>
              <span className="ga-cal-legend__item">
                <span className="ga-cal-legend__swatch ga-cal-legend__swatch--peak" />
                {pick({ en: 'Busiest day', id: 'Paling aktif' })}
              </span>
              <span className="ga-cal-legend__item">
                <span className="ga-cal-legend__swatch ga-cal-legend__swatch--selected" />
                {pick({ en: 'Selected', id: 'Dipilih' })}
              </span>
            </div>

            <div className="ga-cal-readout" aria-live="polite">
              {selectedBucket ? (
                <>
                  <span className="ga-cal-readout__text">
                    <strong>{formatDayHeading(selectedBucket.dateKey, locale)}</strong>
                    {' · '}
                    {formatCountLabel(selectedBucket.commitCount, locale)}
                    {' · '}
                    {selectedBucket.repoNames.join(', ')}
                  </span>
                  <button
                    type="button"
                    className="ga-cal-readout__btn"
                    onClick={() => setSelectedDateKey(null)}
                    aria-label={pick({ en: 'Clear selected date', id: 'Hapus pilihan tanggal' })}
                  >
                    ×
                  </button>
                </>
              ) : statusNote ? (
                <span className="ga-cal-readout__muted">{statusNote}</span>
              ) : !loading && isLive && monthActiveDays === 0 && latestDate ? (
                <>
                  <span className="ga-cal-readout__muted">
                    {locale === 'id'
                      ? `Belum ada update di ${MONTH_FULL.id[viewMonth]}.`
                      : `No updates in ${MONTH_FULL.en[viewMonth]}.`}
                  </span>
                  <button
                    type="button"
                    className="ga-cal-jump-btn"
                    onClick={handleJumpToLatest}
                  >
                    {locale === 'id'
                      ? `Ke ${MONTH_SHORT.id[latestDate.getMonth()]} ${latestDate.getFullYear()}`
                      : `Jump to ${MONTH_SHORT.en[latestDate.getMonth()]} ${latestDate.getFullYear()}`}
                  </button>
                </>
              ) : isLiveWithItems ? (
                <span className="ga-cal-readout__muted">
                  {formatCountLabel(monthCommits, locale)} ·{' '}
                  {locale === 'id'
                    ? `${monthActiveDays} hari aktif di ${MONTH_SHORT.id[viewMonth]}`
                    : `${monthActiveDays} active ${monthActiveDays === 1 ? 'day' : 'days'} in ${MONTH_SHORT.en[viewMonth]}`}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
