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
  commitCount: number;
  repoCount: number;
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
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
  id: [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ],
};

const MONTH_SHORT: Record<Locale, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
};

type CommitTagKind = 'feat' | 'fix' | 'style' | 'docs' | 'refactor' | 'chore';

const COMMIT_TAG_SET = new Set<CommitTagKind>([
  'feat',
  'fix',
  'style',
  'docs',
  'refactor',
  'chore',
]);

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

function formatDayHeading(dateKey: string, locale: Locale, withWeekday = false): string {
  const [yStr, mStr, dStr] = dateKey.split('-');
  const d = new Date(Number(yStr), Number(mStr) - 1, Number(dStr));
  if (Number.isNaN(d.getTime())) return dateKey;
  try {
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      weekday: withWeekday ? 'short' : undefined,
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateKey;
  }
}

function formatTime(iso: string | undefined, locale: Locale): string {
  const d = parseIsoDate(iso);
  if (!d) return '';
  try {
    return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}

function parseCommitPrefix(rawMessage: string): {
  tag: CommitTagKind | null;
  text: string;
} {
  const line = (rawMessage || '').split('\n')[0].trim();
  const match = /^([a-z]+)(?:\([^)]+\))?:\s+(.+)$/i.exec(line);
  if (match) {
    const kind = match[1].toLowerCase() as CommitTagKind;
    if (COMMIT_TAG_SET.has(kind)) {
      return { tag: kind, text: match[2].trim() };
    }
  }
  return { tag: null, text: line };
}

function formatCountLabel(count: number, locale: Locale): string {
  if (locale === 'id') return `${count} update`;
  return `${count} ${count === 1 ? 'commit' : 'commits'}`;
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
            title: 'Belum Ada Pembaruan Publik',
            body: `Belum ada komit publik yang ditemukan untuk @${username}.`,
          }
        : {
            title: 'No Public Updates Yet',
            body: `No public commits were returned for @${username}.`,
          };
    case 'rate-limit':
      return locale === 'id'
        ? {
            title: 'Batas Akses GitHub Tercapai',
            body: `Permintaan ke GitHub sementara dibatasi. Coba muat ulang beberapa saat lagi atau buka profil GitHub langsung.`,
          }
        : {
            title: 'GitHub Rate Limit Reached',
            body: `Requests to GitHub are temporarily rate-limited. Try again shortly or open the GitHub profile directly.`,
          };
    case 'not-found':
      return locale === 'id'
        ? {
            title: 'Akun GitHub Tidak Ditemukan',
            body: `Akun @${username} tidak ditemukan melalui GitHub API publik.`,
          }
        : {
            title: 'GitHub Account Not Found',
            body: `The account @${username} could not be found via the public GitHub API.`,
          };
    case 'network-error':
    default:
      return locale === 'id'
        ? {
            title: 'Update GitHub Sedang Tidak Tersedia',
            body: `Gagal memuat riwayat langsung untuk @${username} (offline atau dibatasi). Tidak ada data palsu yang ditampilkan.`,
          }
        : {
            title: 'Live GitHub Updates Unavailable',
            body: `Could not load live history for @${username} (offline or restricted). No placeholder data is shown.`,
          };
  }
}

function RepoIcon() {
  return (
    <svg
      className="ga-repo-card__icon"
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
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    const forceRefresh = forceRefreshRef.current;
    forceRefreshRef.current = false;
    setLoading(true);
    setSelectedDateKey(null);
    setActiveRepo('ALL');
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

  const allItems = useMemo(
    () => (result?.source === 'live' ? result.items : []),
    [result],
  );

  const isLiveWithItems = result?.source === 'live' && allItems.length > 0;
  const isEmptyLive = result?.source === 'live' && allItems.length === 0;

  // Unique repos ordered by most recent commit
  const repoOptions = useMemo(() => {
    const seen = new Map<string, { short: string; commits: number }>();
    for (const item of allItems) {
      const key = item.repoName;
      const count = getItemCommitCount(item);
      const prev = seen.get(key);
      if (prev) {
        prev.commits += count;
      } else {
        seen.set(key, { short: shortRepoName(key), commits: count });
      }
    }
    return Array.from(seen.entries());
  }, [allItems]);

  // Filter items by selected repository so calendar, stats, and feed always stay in sync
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

  // Group scoped items into local-date buckets
  const dayBuckets = useMemo(() => {
    const map = new Map<string, { items: GithubPushActivityItem[]; commits: number; repos: Set<string> }>();
    for (const item of scopedItems) {
      const d = parseIsoDate(item.createdAt);
      if (!d) continue;
      const key = toLocalDateKey(d);
      const c = getItemCommitCount(item);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        existing.commits += c;
        existing.repos.add(item.repoName);
      } else {
        map.set(key, {
          items: [item],
          commits: c,
          repos: new Set([item.repoName]),
        });
      }
    }
    const resultMap = new Map<string, DayBucket>();
    for (const [dateKey, val] of map.entries()) {
      resultMap.set(dateKey, {
        dateKey,
        items: val.items,
        commitCount: val.commits,
        repoCount: val.repos.size,
      });
    }
    return resultMap;
  }, [scopedItems]);

  // Overall totals across loaded (repo-scoped) history
  const totalStats = useMemo(() => {
    let commits = 0;
    const repos = new Set<string>();
    for (const item of scopedItems) {
      commits += getItemCommitCount(item);
      repos.add(item.repoName);
    }
    return {
      commits,
      days: dayBuckets.size,
      repos: repos.size,
    };
  }, [scopedItems, dayBuckets]);

  // Calendar grid & exact month-scoped stats (always match the visible calendar 1-to-1)
  const {
    calendarCells,
    peakDateKeyInMonth,
    monthCommits,
    monthActiveDays,
    monthRepoCount,
  } = useMemo(() => {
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
    const reposInMonth = new Set<string>();

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
      const bucket = dayBuckets.get(dateKey) ?? null;
      const weekday = (firstDayWeekday + day - 1) % 7;

      if (bucket) {
        activeDays += 1;
        commitsSum += bucket.commitCount;
        for (const it of bucket.items) reposInMonth.add(it.repoName);
        if (bucket.commitCount > peakCount) {
          peakCount = bucket.commitCount;
          peakKey = dateKey;
        }
        if (bucket.commitCount < minCount) {
          minCount = bucket.commitCount;
        }
      }

      cells.push({
        key: dateKey,
        day,
        dateKey,
        weekday,
        bucket,
      });
    }

    // Only crown a "busiest day" when the month has at least 2 active days with differing activity.
    const verifiedPeak = activeDays >= 2 && peakCount > minCount ? peakKey : null;

    return {
      calendarCells: cells,
      peakDateKeyInMonth: verifiedPeak,
      monthCommits: commitsSum,
      monthActiveDays: activeDays,
      monthRepoCount: reposInMonth.size,
    };
  }, [viewYear, viewMonth, dayBuckets]);

  // Date-grouped feed for the right panel
  const visibleDateGroups = useMemo(() => {
    if (selectedDateKey) {
      const bucket = dayBuckets.get(selectedDateKey);
      return bucket ? [bucket] : [];
    }
    return Array.from(dayBuckets.values()).sort((a, b) =>
      b.dateKey.localeCompare(a.dateKey),
    );
  }, [dayBuckets, selectedDateKey]);

  const visibleSummary = useMemo(() => {
    let commits = 0;
    const repos = new Set<string>();
    for (const group of visibleDateGroups) {
      commits += group.commitCount;
      for (const it of group.items) repos.add(it.repoName);
    }
    return { commits, repos: repos.size };
  }, [visibleDateGroups]);

  const prevMonthIdx = viewMonth === 0 ? 11 : viewMonth - 1;
  const nextMonthIdx = viewMonth === 11 ? 0 : viewMonth + 1;
  const isLive = result?.source === 'live';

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
                    en: 'GITHUB ACTIVITY',
                    id: 'AKTIVITAS GITHUB',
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
                en: 'RECENT GITHUB UPDATES',
                id: 'RIWAYAT UPDATE GITHUB',
              })}
            </h2>
            <p className="ga-subtitle">
              {pick({
                en: 'Live commit history from my public repositories. Pick any highlighted date to see what was updated.',
                id: 'Riwayat pembaruan kode langsung dari repositori publik saya. Klik tanggal bertanda untuk melihat detailnya.',
              })}
            </p>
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
                  {`LIVE · @${activeUsername}`}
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
                en: 'Refresh GitHub updates',
                id: 'Muat ulang update GitHub',
              })}
            >
              <RefreshIcon className={loading ? 'ga-spin' : undefined} size={14} />
              <span>{pick({ en: 'Refresh', id: 'Muat Ulang' })}</span>
            </button>
          </div>
        </header>

        {/* Split Calendar + Feed Stage */}
        <div className="ga-stage">
          {/* LEFT PANEL: Curved Cobalt Calendar */}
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
              <p className="ga-cal-hint">
                {pick({
                  en: 'Small number under a date shows commits on that day.',
                  id: 'Angka kecil di bawah tanggal menunjukkan jumlah update.',
                })}
              </p>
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
                en: 'Activity dates',
                id: 'Tanggal aktivitas',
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
                      <span className={`ga-cal-day ga-cal-day--idle ${dayTypeClass}`}>
                        {day}
                      </span>
                    </div>
                  );
                }

                const isSelected = selectedDateKey === dateKey;
                const isPeak = dateKey === peakDateKeyInMonth;
                const countLabel = formatCountLabel(bucket.commitCount, locale);

                return (
                  <div key={cell.key} className="ga-cal-cell">
                    <button
                      type="button"
                      className={`ga-cal-day ga-cal-day--active${
                        isPeak ? ' ga-cal-day--peak' : ''
                      }${isSelected ? ' ga-cal-day--selected' : ''}`}
                      onClick={() =>
                        setSelectedDateKey((prev) => (prev === dateKey ? null : dateKey))
                      }
                      aria-pressed={isSelected}
                      aria-label={
                        locale === 'id'
                          ? `${day} ${MONTH_FULL.id[viewMonth]} ${viewYear}: ${countLabel}${isPeak ? ', paling aktif bulan ini' : ''}`
                          : `${MONTH_FULL.en[viewMonth]} ${day}, ${viewYear}: ${countLabel}${isPeak ? ', busiest day this month' : ''}`
                      }
                      title={`${formatDayHeading(dateKey, locale)} · ${countLabel}${
                        isPeak ? (locale === 'id' ? ' · Paling aktif' : ' · Busiest day') : ''
                      }`}
                    >
                      <span className="ga-cal-day__num">{day}</span>
                      <span className="ga-cal-day__count" aria-hidden="true">
                        {bucket.commitCount}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {!loading && isLive && monthActiveDays === 0 && latestDate && (
              <div className="ga-cal-jump-row">
                <span className="ga-cal-jump-row__text">
                  {locale === 'id'
                    ? `Belum ada update di ${MONTH_FULL.id[viewMonth]} ${viewYear}.`
                    : `No updates recorded in ${MONTH_FULL.en[viewMonth]} ${viewYear}.`}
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
              </div>
            )}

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

              <div className="ga-cal-stats-wrap">
                <p className="ga-cal-stats-scope">
                  {locale === 'id'
                    ? `Ringkasan ${MONTH_FULL.id[viewMonth]} ${viewYear}`
                    : `Summary for ${MONTH_FULL.en[viewMonth]} ${viewYear}`}
                </p>
                <div className="ga-cal-stats">
                  <div className="ga-cal-stat ga-cal-stat--commits">
                    <span className="ga-cal-stat__value">
                      {isLive ? monthCommits : '—'}
                    </span>
                    <span className="ga-cal-stat__label">
                      {pick({ en: 'Commits', id: 'Update' })}
                    </span>
                    {isLive && (
                      <span className="ga-cal-stat__sub">
                        {totalStats.commits > monthCommits
                          ? locale === 'id'
                            ? `${totalStats.commits} total`
                            : `${totalStats.commits} recent`
                          : pick({ en: 'this month', id: 'bulan ini' })}
                      </span>
                    )}
                  </div>

                  <div className="ga-cal-stat ga-cal-stat--days">
                    <span className="ga-cal-stat__value">
                      {isLive ? monthActiveDays : '—'}
                    </span>
                    <span className="ga-cal-stat__label">
                      {pick({ en: 'Active Days', id: 'Hari Aktif' })}
                    </span>
                    {isLive && (
                      <span className="ga-cal-stat__sub">
                        {pick({ en: 'in calendar', id: 'di kalender' })}
                      </span>
                    )}
                  </div>

                  <div className="ga-cal-stat ga-cal-stat--repos">
                    <span className="ga-cal-stat__value">
                      {isLive ? monthRepoCount : '—'}
                    </span>
                    <span className="ga-cal-stat__label">
                      {pick({ en: 'Projects', id: 'Proyek' })}
                    </span>
                    {isLive && (
                      <span className="ga-cal-stat__sub">
                        {totalStats.repos > monthRepoCount
                          ? locale === 'id'
                            ? `${totalStats.repos} total`
                            : `${totalStats.repos} total`
                          : pick({ en: 'this month', id: 'bulan ini' })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Clean Date-Grouped Activity Feed */}
          <div className="ga-feed-panel">
            <div className="ga-feed-header">
              <div className="ga-feed-header__row">
                <div className="ga-feed-header__title-wrap">
                  <h3 className="ga-feed-header__title">
                    {selectedDateKey
                      ? formatDayHeading(selectedDateKey, locale, true)
                      : pick({ en: 'Recent Updates', id: 'Update Terbaru' })}
                  </h3>
                  {isLiveWithItems && (
                    <p className="ga-feed-header__meta">
                      {formatCountLabel(visibleSummary.commits, locale)} ·{' '}
                      {locale === 'id'
                        ? `${visibleSummary.repos} proyek`
                        : `${visibleSummary.repos} ${visibleSummary.repos === 1 ? 'project' : 'projects'}`}
                    </p>
                  )}
                </div>

                {selectedDateKey && (
                  <button
                    type="button"
                    className="ga-feed-clear-btn"
                    onClick={() => setSelectedDateKey(null)}
                  >
                    {pick({ en: 'Show all ×', id: 'Semua ×' })}
                  </button>
                )}
              </div>

              {!loading && repoOptions.length >= 2 && (
                <div
                  className="ga-repo-filters"
                  role="group"
                  aria-label={pick({
                    en: 'Filter activity by repository',
                    id: 'Filter aktivitas berdasarkan proyek',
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
                  {repoOptions.map(([repoKey, meta]) => (
                    <button
                      key={repoKey}
                      type="button"
                      aria-pressed={activeRepo === repoKey}
                      className={`ga-repo-chip${activeRepo === repoKey ? ' ga-repo-chip--active' : ''}`}
                      onClick={() => handleSelectRepo(repoKey)}
                    >
                      {meta.short}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ga-feed-list">
              {loading ? (
                <div
                  className="ga-skeletons"
                  aria-label={pick({
                    en: 'Loading GitHub updates',
                    id: 'Memuat update GitHub',
                  })}
                >
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="ga-skeleton-card">
                      <div className="ga-skeleton-card__bar" />
                      <div className="ga-skeleton-card__line ga-skeleton-card__line--wide" />
                      <div className="ga-skeleton-card__line" />
                    </div>
                  ))}
                </div>
              ) : !isLiveWithItems ? (
                <div className="ga-empty-state" role="status">
                  <p className="ga-empty-state__title">{unavailableCopy.title}</p>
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
                      {pick({ en: 'Open GitHub', id: 'Buka GitHub' })}
                      <ExternalLinkIcon size={12} />
                    </a>
                  </div>
                </div>
              ) : visibleDateGroups.length === 0 ? (
                <div className="ga-empty-state">
                  <p className="ga-empty-state__title">
                    {pick({
                      en: 'No updates on this date.',
                      id: 'Tidak ada update pada tanggal ini.',
                    })}
                  </p>
                  <button
                    type="button"
                    className="ga-action-btn ga-action-btn--secondary"
                    onClick={() => {
                      setSelectedDateKey(null);
                      if (scopedItems.length === 0) setActiveRepo('ALL');
                    }}
                  >
                    {pick({ en: 'Show all updates', id: 'Tampilkan semua update' })}
                  </button>
                </div>
              ) : (
                visibleDateGroups.map((group) => {
                  const isPeakGroup = group.dateKey === peakDateKeyInMonth;
                  return (
                    <div key={group.dateKey} className="ga-day-group">
                      {!selectedDateKey && (
                        <div className="ga-day-group__head">
                          <span className="ga-day-group__date">
                            {formatDayHeading(group.dateKey, locale)}
                          </span>
                          <span className="ga-day-group__count">
                            {formatCountLabel(group.commitCount, locale)}
                          </span>
                          {isPeakGroup && (
                            <span className="ga-day-group__peak">
                              {pick({ en: 'Busiest day', id: 'Paling aktif' })}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="ga-day-group__cards">
                        {group.items.map((item) => {
                          const safeRepoUrl = getSafeHttpUrl(item.repoUrl);
                          const displayRepo = shortRepoName(item.repoName);
                          const count = getItemCommitCount(item);
                          const isExpanded = Boolean(expandedCardIds[item.id]);
                          const visibleCommits = isExpanded
                            ? item.commits
                            : item.commits.slice(0, 4);
                          const hiddenCount = Math.max(0, item.commits.length - 4);

                          return (
                            <article key={item.id} className="ga-repo-card">
                              <header className="ga-repo-card__head">
                                {safeRepoUrl ? (
                                  <a
                                    href={safeRepoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="ga-repo-card__title"
                                  >
                                    <RepoIcon />
                                    <span>{displayRepo}</span>
                                    <ExternalLinkIcon size={12} />
                                  </a>
                                ) : (
                                  <span className="ga-repo-card__title">
                                    <RepoIcon />
                                    <span>{displayRepo}</span>
                                  </span>
                                )}
                                <span className="ga-repo-card__badge">
                                  {formatCountLabel(count, locale)}
                                </span>
                              </header>

                              {visibleCommits.length > 0 ? (
                                <ul className="ga-commit-list">
                                  {visibleCommits.map((commit, idx) => {
                                    const safeCommitUrl = getSafeHttpUrl(commit.url);
                                    const shortSha = (commit.sha || '').slice(0, 7);
                                    const { tag, text } = parseCommitPrefix(commit.message);
                                    const timeLabel = formatTime(commit.committedAt, locale);

                                    return (
                                      <li
                                        key={`${item.id}-${commit.sha || idx}`}
                                        className="ga-commit-row"
                                      >
                                        <span className="ga-commit-row__bullet" aria-hidden="true" />
                                        <span className="ga-commit-row__content">
                                          {tag && (
                                            <span className={`ga-commit-tag ga-commit-tag--${tag}`}>
                                              {tag}
                                            </span>
                                          )}
                                          <span className="ga-commit-row__msg">
                                            {text ||
                                              pick({
                                                en: 'Repository update',
                                                id: 'Pembaruan repositori',
                                              })}
                                          </span>
                                        </span>
                                        <span className="ga-commit-row__meta">
                                          {timeLabel && (
                                            <time
                                              className="ga-commit-row__time"
                                              dateTime={commit.committedAt}
                                            >
                                              {timeLabel}
                                            </time>
                                          )}
                                          {safeCommitUrl && shortSha && (
                                            <a
                                              href={safeCommitUrl}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="ga-commit-row__sha"
                                              title={pick({
                                                en: 'Inspect commit on GitHub',
                                                id: 'Lihat komit di GitHub',
                                              })}
                                            >
                                              {shortSha}
                                            </a>
                                          )}
                                        </span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              ) : (
                                <p className="ga-commit-fallback">
                                  {pick({
                                    en: 'Code updated on GitHub.',
                                    id: 'Kode diperbarui di GitHub.',
                                  })}{' '}
                                  {safeRepoUrl && (
                                    <a
                                      href={safeRepoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      {pick({ en: 'View repository ↗', id: 'Lihat repo ↗' })}
                                    </a>
                                  )}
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
                                    ? pick({ en: 'Show less', id: 'Tampilkan lebih sedikit' })
                                    : locale === 'id'
                                      ? `+${hiddenCount} update lainnya`
                                      : `+${hiddenCount} more ${hiddenCount === 1 ? 'commit' : 'commits'}`}
                                </button>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
