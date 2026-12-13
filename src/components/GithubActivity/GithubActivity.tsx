import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { portfolioConfig } from '../../data/portfolio.config';
import { useLanguage } from '../../context/LanguageContext';
import {
  fetchGithubPushActivity,
  type GithubFetchResult,
} from '../../services/github';
import type { GithubPushActivityItem, Locale } from '../../types/portfolio';
import './GithubActivity.css';

export interface GithubActivityProps {
  username: string;
  onUsernameChange: (u: string) => void;
}

interface DayBucket {
  dateKey: string;
  items: GithubPushActivityItem[];
  totalCommits: number;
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

function getFallbackReasonCopy(
  reason: GithubFetchResult<GithubPushActivityItem>['reason'],
  username: string,
  locale: Locale,
): string {
  const displayUser = username.trim() || portfolioConfig.githubUsername;
  switch (reason) {
    case 'placeholder':
      return locale === 'id'
        ? 'Menampilkan data demo kurasi. Masukkan username GitHub publik di atas untuk memuat aktivitas secara langsung.'
        : 'Showing curated demo pushes. Enter any public GitHub handle above to fetch live push activity.';
    case 'rate-limit':
      return locale === 'id'
        ? `Batas permintaan GitHub API tercapai — menampilkan snapshot aktivitas push lokal @${displayUser}.`
        : `GitHub API rate limit reached — showing local push activity snapshot for @${displayUser}.`;
    case 'not-found':
      return locale === 'id'
        ? `Akun GitHub @${displayUser} tidak ditemukan — menampilkan snapshot aktivitas lokal.`
        : `GitHub user @${displayUser} was not found — showing local activity snapshot.`;
    case 'empty':
      return locale === 'id'
        ? `Belum ada event push publik terbaru untuk @${displayUser} — menampilkan snapshot aktivitas lokal.`
        : `No recent public push events found for @${displayUser} — showing local activity snapshot.`;
    case 'network-error':
    default:
      return locale === 'id'
        ? `Tidak dapat terhubung ke GitHub API untuk @${displayUser} (offline/dibatasi) — menampilkan snapshot aktivitas lokal.`
        : `Unable to reach GitHub API for @${displayUser} (offline or restricted) — showing local activity snapshot.`;
  }
}

export function GithubActivity({
  username,
  onUsernameChange,
}: GithubActivityProps) {
  const { locale, pick } = useLanguage();

  const [inputHandle, setInputHandle] = useState(username);
  const [reloadTick, setReloadTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [result, setResult] =
    useState<GithubFetchResult<GithubPushActivityItem> | null>(null);

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [expandedCardIds, setExpandedCardIds] = useState<Record<string, boolean>>(
    {},
  );

  useEffect(() => {
    setInputHandle(username);
  }, [username]);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setSelectedDateKey(null);
    setExpandedCardIds({});

    fetchGithubPushActivity(username, controller.signal)
      .then((data) => {
        if (cancelled || controller.signal.aborted) return;
        setResult(data);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled || controller.signal.aborted) return;
        setResult({
          items: portfolioConfig.fallbackGithubActivity,
          source: 'fallback',
          username,
          reason: 'network-error',
          fetchedAt: new Date().toISOString(),
        });
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username, reloadTick]);

  const items = useMemo(() => result?.items ?? [], [result]);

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
  }, [latestPushDate, username]);

  const dayBuckets = useMemo(() => {
    const map = new Map<string, DayBucket>();
    for (const item of items) {
      const d = parseIsoDate(item.createdAt);
      if (!d) continue;
      const key = toLocalDateKey(d);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
        existing.totalCommits += Math.max(item.commitCount, item.commits.length, 1);
      } else {
        map.set(key, {
          dateKey: key,
          items: [item],
          totalCommits: Math.max(item.commitCount, item.commits.length, 1),
        });
      }
    }
    return map;
  }, [items]);

  const stats = useMemo(() => {
    const totalPushes = items.length;
    let totalCommits = 0;
    const repos = new Set<string>();
    for (const item of items) {
      totalCommits += Math.max(item.commitCount, item.commits.length, 0);
      repos.add(item.repoName);
    }
    return {
      totalPushes,
      totalCommits,
      activeRepos: repos.size,
    };
  }, [items]);

  const { calendarCells, peakDateKeyInMonth, activeDaysInMonth } = useMemo(() => {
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
    let peakCommits = 0;
    let activeCount = 0;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
      const bucket = dayBuckets.get(dateKey) ?? null;
      const weekday = (firstDayWeekday + day - 1) % 7;

      if (bucket) {
        activeCount += 1;
        if (bucket.totalCommits > peakCommits) {
          peakCommits = bucket.totalCommits;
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = inputHandle.trim().replace(/^@+/, '');
    if (!cleaned) {
      setInputHandle(username);
      return;
    }
    if (cleaned === username) {
      setReloadTick((t) => t + 1);
    } else {
      onUsernameChange(cleaned);
    }
  };

  const handleResetUsername = () => {
    const defaultUser = portfolioConfig.githubUsername;
    setInputHandle(defaultUser);
    if (username === defaultUser) {
      setReloadTick((t) => t + 1);
    } else {
      onUsernameChange(defaultUser);
    }
  };

  const toggleExpandCard = (id: string) => {
    setExpandedCardIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const isDefaultUsername =
    username.trim().toLowerCase() ===
    portfolioConfig.githubUsername.trim().toLowerCase();

  const activeSource = result?.source ?? 'fallback';
  const activeDisplayUsername = result?.username || username;

  return (
    <section
      id="activity"
      className="gh-activity"
      aria-labelledby="gh-activity-heading"
    >
      <div className="gh-activity__inner">
        {/* Top Control Strip */}
        <div className="gh-activity__top">
          <div className="gh-activity__heading-block">
            <div className="gh-activity__kicker-row">
              <span className="gh-activity__index-tag">
                <span>03 // GITHUB PUSH LOG</span>
              </span>
              <span className="gh-activity__jp" lang="ja">
                アクティビティ
              </span>
            </div>
            <h2 id="gh-activity-heading" className="gh-activity__title">
              {pick({
                en: 'PUSH CALENDAR & COMMIT FEED',
                id: 'KALENDER PUSH & LOG KOMIT',
              })}
            </h2>
          </div>

          <div className="gh-activity__controls">
            {/* Status Pill */}
            <div className="gh-activity__status-row" role="status" aria-live="polite">
              {loading ? (
                <span className="gh-status-pill gh-status-pill--loading">
                  <span className="gh-status-pill__dot" aria-hidden="true" />
                  {pick({
                    en: 'SYNCING GITHUB API...',
                    id: 'MENYINKRONKAN GITHUB API...',
                  })}
                </span>
              ) : activeSource === 'live' ? (
                <span className="gh-status-pill gh-status-pill--live">
                  <span className="gh-status-pill__dot" aria-hidden="true" />
                  {pick({
                    en: `LIVE GITHUB API · @${activeDisplayUsername}`,
                    id: `LIVE GITHUB API · @${activeDisplayUsername}`,
                  })}
                </span>
              ) : (
                <span className="gh-status-pill gh-status-pill--fallback">
                  <span className="gh-status-pill__diamond" aria-hidden="true" />
                  {result?.reason === 'placeholder'
                    ? pick({
                        en: 'DEMO / FALLBACK DATA',
                        id: 'DATA DEMO / FALLBACK',
                      })
                    : pick({
                        en: `FALLBACK SNAPSHOT · @${activeDisplayUsername}`,
                        id: `SNAPSHOT FALLBACK · @${activeDisplayUsername}`,
                      })}
                </span>
              )}
            </div>

            {/* Inline GitHub Username Switcher */}
            <form
              className="gh-switcher"
              onSubmit={handleSubmit}
              aria-label={pick({
                en: 'Switch GitHub username',
                id: 'Ganti username GitHub',
              })}
            >
              <label className="gh-switcher__field">
                <span className="gh-switcher__at" aria-hidden="true">
                  @
                </span>
                <input
                  type="text"
                  className="gh-switcher__input"
                  value={inputHandle}
                  onChange={(e) => setInputHandle(e.target.value)}
                  placeholder={portfolioConfig.githubUsername}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={pick({
                    en: 'GitHub username',
                    id: 'Username GitHub',
                  })}
                />
              </label>
              <button
                type="submit"
                className="gh-switcher__submit"
                disabled={loading}
              >
                <span>
                  {pick({ en: 'FETCH LIVE', id: 'MUAT DATA' })}
                </span>
              </button>
              <button
                type="button"
                className="gh-switcher__reset"
                onClick={handleResetUsername}
                disabled={loading || isDefaultUsername}
                title={pick({
                  en: `Reset to default (${portfolioConfig.githubUsername})`,
                  id: `Reset ke default (${portfolioConfig.githubUsername})`,
                })}
              >
                <span>{pick({ en: 'RESET', id: 'RESET' })}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Fallback notice banner (when not loading and in fallback mode) */}
        {!loading && activeSource === 'fallback' && (
          <div className="gh-activity__notice" role="note">
            <svg
              className="gh-activity__notice-icon"
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M10 2L18.5 17H1.5L10 2Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M10 7.5V11.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="10" cy="14.3" r="1" fill="currentColor" />
            </svg>
            <p className="gh-activity__notice-text">
              {getFallbackReasonCopy(result?.reason, username, locale)}
            </p>
          </div>
        )}

        {/* Persona 3 Reload Split Calendar Stage */}
        <div className="p3-cal-stage">
          {/* LEFT PANEL: Curved Electric Blue P3R Calendar */}
          <div className="p3-cal-canvas">
            <div className="p3-cal-canvas__caustics" aria-hidden="true" />
            <div className="p3-cal-canvas__waterline" aria-hidden="true" />

            {/* Top P3R Calendar Header */}
            <div className="p3-cal-head">
              <div className="p3-cal-brand">
                <span className="p3-cal-brand__word">CALENDAR</span>
                <span className="p3-cal-brand__year">{viewYear}</span>
              </div>

              <div
                className="p3-cal-month-nav"
                aria-label={pick({
                  en: 'Calendar month selector',
                  id: 'Pemilih bulan kalender',
                })}
              >
                <button
                  type="button"
                  className="p3-cal-nav-btn"
                  onClick={handlePrevMonth}
                  aria-label={pick({
                    en: 'Previous month',
                    id: 'Bulan sebelumnya',
                  })}
                >
                  <span className="p3-cal-nav-btn__num">{prevMonthNumber}</span>
                  <span className="p3-cal-nav-btn__arrow" aria-hidden="true">
                    ◀
                  </span>
                  <span className="p3-cal-nav-btn__bumper">LB</span>
                </button>

                <div className="p3-cal-giant-month" aria-live="polite">
                  <span className="p3-cal-giant-month__num">
                    {currentMonthNumber}
                  </span>
                  <span className="p3-cal-giant-month__label">
                    {MONTH_NAMES[locale][viewMonth]} · {currentMonthNumber}月
                  </span>
                </div>

                <button
                  type="button"
                  className="p3-cal-nav-btn"
                  onClick={handleNextMonth}
                  aria-label={pick({
                    en: 'Next month',
                    id: 'Bulan berikutnya',
                  })}
                >
                  <span className="p3-cal-nav-btn__bumper">RB</span>
                  <span className="p3-cal-nav-btn__arrow" aria-hidden="true">
                    ▶
                  </span>
                  <span className="p3-cal-nav-btn__num">{nextMonthNumber}</span>
                </button>
              </div>
            </div>

            {/* Weekday Header Row */}
            <div className="p3-cal-weekdays" aria-hidden="true">
              {WEEKDAYS[locale].map((dayLabel, idx) => (
                <div
                  key={dayLabel}
                  className={`p3-cal-weekday${
                    idx === 0
                      ? ' p3-cal-weekday--sun'
                      : idx === 6
                        ? ' p3-cal-weekday--sat'
                        : ''
                  }`}
                >
                  {dayLabel}
                </div>
              ))}
            </div>

            {/* Interactive Date Grid */}
            <div
              className="p3-cal-grid"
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
                      className="p3-cal-cell p3-cal-cell--empty"
                      aria-hidden="true"
                    />
                  );
                }

                const dayTypeClass =
                  cell.weekday === 0
                    ? 'p3-cal-day--sun'
                    : cell.weekday === 6
                      ? 'p3-cal-day--sat'
                      : '';

                if (!bucket) {
                  return (
                    <div key={cell.key} className="p3-cal-cell">
                      <span className={`p3-cal-day p3-cal-day--idle ${dayTypeClass}`}>
                        {day}
                      </span>
                    </div>
                  );
                }

                const isSelected = selectedDateKey === dateKey;
                const isPeak = dateKey === peakDateKeyInMonth;
                const pushCount = bucket.items.length;
                const commitTotal = bucket.totalCommits;

                return (
                  <div
                    key={cell.key}
                    className={`p3-cal-cell${
                      cell.connectRight ? ' p3-cal-cell--streak' : ''
                    }`}
                  >
                    <button
                      type="button"
                      className={`p3-cal-day p3-cal-day--active ${dayTypeClass}${
                        isPeak ? ' p3-cal-day--peak' : ''
                      }${isSelected ? ' p3-cal-day--selected' : ''}`}
                      onClick={() =>
                        setSelectedDateKey((prev) =>
                          prev === dateKey ? null : dateKey,
                        )
                      }
                      aria-pressed={isSelected}
                      aria-label={
                        locale === 'id'
                          ? `${day} ${MONTH_NAMES.id[viewMonth]}: ${pushCount} push, ${commitTotal} komit`
                          : `${MONTH_NAMES.en[viewMonth]} ${day}: ${pushCount} pushes, ${commitTotal} commits`
                      }
                      title={
                        locale === 'id'
                          ? `${pushCount} push · ${commitTotal} komit`
                          : `${pushCount} push(es) · ${commitTotal} commit(s)`
                      }
                    >
                      <span className="p3-cal-day__badge" aria-hidden="true" />
                      <span className="p3-cal-day__num">{day}</span>
                      <span className="p3-cal-day__dot" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Jump hint if navigated to a month without pushes */}
            {!loading && activeDaysInMonth === 0 && latestPushDate && (
              <div className="p3-cal-jump-row">
                <span className="p3-cal-jump-row__text">
                  {pick({
                    en: 'No recorded pushes in this month.',
                    id: 'Belum ada push tercatat di bulan ini.',
                  })}
                </span>
                <button
                  type="button"
                  className="p3-cal-jump-btn"
                  onClick={handleJumpToLatest}
                >
                  {pick({
                    en: `Jump to ${latestPushDate.getMonth() + 1}/${latestPushDate.getFullYear()}`,
                    id: `Ke ${latestPushDate.getMonth() + 1}/${latestPushDate.getFullYear()}`,
                  })}
                </button>
              </div>
            )}

            {/* Legend & Quick Push Stats */}
            <div className="p3-cal-footer">
              <div className="p3-cal-legend" aria-hidden="true">
                <span className="p3-cal-legend__item">
                  <span className="p3-cal-legend__swatch p3-cal-legend__swatch--peak" />
                  {pick({ en: 'Peak Day', id: 'Hari Puncak' })}
                </span>
                <span className="p3-cal-legend__item">
                  <span className="p3-cal-legend__swatch p3-cal-legend__swatch--active" />
                  {pick({ en: 'Push Day', id: 'Hari Push' })}
                </span>
                <span className="p3-cal-legend__item">
                  <span className="p3-cal-legend__swatch p3-cal-legend__swatch--selected" />
                  {pick({ en: 'Selected', id: 'Dipilih' })}
                </span>
              </div>

              <div className="p3-cal-stats">
                <div className="p3-cal-stat">
                  <span className="p3-cal-stat__value">{stats.totalPushes}</span>
                  <span className="p3-cal-stat__label">
                    {pick({ en: 'Total Pushes', id: 'Total Push' })}
                  </span>
                </div>
                <div className="p3-cal-stat">
                  <span className="p3-cal-stat__value">{stats.totalCommits}</span>
                  <span className="p3-cal-stat__label">
                    {pick({ en: 'Total Commits', id: 'Total Komit' })}
                  </span>
                </div>
                <div className="p3-cal-stat">
                  <span className="p3-cal-stat__value">{stats.activeRepos}</span>
                  <span className="p3-cal-stat__label">
                    {pick({ en: 'Active Repos', id: 'Repo Aktif' })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: Crisp White Editorial Feed with Bold Dark-Blue Header */}
          <div className="p3-feed-panel">
            <div className="p3-feed-panel__shards" aria-hidden="true" />

            <div className="p3-feed-header">
              <div className="p3-feed-header__title-group">
                <span className="p3-feed-header__sub">
                  {pick({ en: 'Push-Log', id: 'Log-Push' })}
                </span>
                <h3 className="p3-feed-header__big">
                  {pick({ en: 'PUSHES', id: 'AKTIVITAS' })}
                </h3>
              </div>

              <div className="p3-feed-filter-bar">
                <span className="p3-feed-date-pill">
                  {selectedDateKey
                    ? formatSelectedPill(selectedDateKey, locale)
                    : pick({
                        en: `ALL DATES · @${activeDisplayUsername}`,
                        id: `SEMUA TANGGAL · @${activeDisplayUsername}`,
                      })}
                </span>

                {selectedDateKey && (
                  <button
                    type="button"
                    className="p3-feed-clear-btn"
                    onClick={() => setSelectedDateKey(null)}
                  >
                    {pick({ en: 'All Dates ✕', id: 'Semua Tanggal ✕' })}
                  </button>
                )}
              </div>
            </div>

            {/* Feed Cards List */}
            <div className="p3-feed-list">
              {loading ? (
                <div
                  className="p3-feed-skeletons"
                  aria-label={pick({
                    en: 'Loading push activity',
                    id: 'Memuat aktivitas push',
                  })}
                >
                  {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="p3-skeleton-card">
                      <div className="p3-skeleton-card__bar" />
                      <div className="p3-skeleton-card__line p3-skeleton-card__line--wide" />
                      <div className="p3-skeleton-card__line" />
                    </div>
                  ))}
                </div>
              ) : displayedItems.length === 0 ? (
                <div className="p3-feed-empty">
                  <p className="p3-feed-empty__title">
                    {pick({
                      en: 'No pushes recorded for this selection.',
                      id: 'Tidak ada push tercatat untuk pilihan ini.',
                    })}
                  </p>
                  {selectedDateKey && (
                    <button
                      type="button"
                      className="p3-feed-clear-btn"
                      onClick={() => setSelectedDateKey(null)}
                    >
                      {pick({ en: 'Show All Dates', id: 'Tampilkan Semua Tanggal' })}
                    </button>
                  )}
                </div>
              ) : (
                displayedItems.map((item) => {
                  const safeRepoUrl = getSafeHttpUrl(item.repoUrl);
                  const isExpanded = Boolean(expandedCardIds[item.id]);
                  const visibleCommits = isExpanded
                    ? item.commits
                    : item.commits.slice(0, 2);
                  const hiddenCount = Math.max(0, item.commits.length - 2);
                  const displayCommitCount = Math.max(
                    item.commitCount,
                    item.commits.length,
                  );

                  return (
                    <article key={item.id} className="p3-push-card">
                      <header className="p3-push-card__head">
                        <div className="p3-push-card__repo-wrap">
                          <svg
                            className="p3-push-card__repo-icon"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 2.5C3 1.95 3.45 1.5 4 1.5H12.5V14.5H4C3.45 14.5 3 14.05 3 13.5V2.5Z"
                              stroke="currentColor"
                              strokeWidth="1.4"
                            />
                            <path
                              d="M3 11.5H12.5"
                              stroke="currentColor"
                              strokeWidth="1.4"
                            />
                          </svg>
                          {safeRepoUrl ? (
                            <a
                              href={safeRepoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p3-push-card__repo-link"
                            >
                              {item.repoName}
                            </a>
                          ) : (
                            <span className="p3-push-card__repo-link">
                              {item.repoName}
                            </span>
                          )}
                        </div>

                        <div className="p3-push-card__badges">
                          <span className="p3-branch-pill">
                            <svg
                              className="p3-branch-pill__icon"
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle
                                cx="4.5"
                                cy="3.5"
                                r="1.75"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <circle
                                cx="4.5"
                                cy="12.5"
                                r="1.75"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <circle
                                cx="11.5"
                                cy="6"
                                r="1.75"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <path
                                d="M4.5 5.25V10.75M11.5 7.75C11.5 9.8 9.2 10.5 6.25 10.5H4.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                              />
                            </svg>
                            {item.branch || 'main'}
                          </span>
                          <span className="p3-commit-count">
                            {displayCommitCount}{' '}
                            {locale === 'id'
                              ? 'komit'
                              : displayCommitCount === 1
                                ? 'commit'
                                : 'commits'}
                          </span>
                        </div>
                      </header>

                      <div className="p3-push-card__body">
                        <time
                          className="p3-push-card__time"
                          dateTime={item.createdAt}
                        >
                          {formatDateTime(item.createdAt, locale)}
                        </time>

                        {visibleCommits.length > 0 ? (
                          <ul className="p3-commit-list">
                            {visibleCommits.map((commit, idx) => {
                              const safeCommitUrl = getSafeHttpUrl(commit.url);
                              const shortSha = (commit.sha || '').slice(0, 7);
                              const firstLine = (commit.message || '')
                                .split('\n')[0]
                                .trim();

                              return (
                                <li
                                  key={`${item.id}-${commit.sha || idx}`}
                                  className="p3-commit-row"
                                >
                                  {safeCommitUrl && shortSha ? (
                                    <a
                                      href={safeCommitUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p3-commit-sha"
                                    >
                                      {shortSha}
                                    </a>
                                  ) : (
                                    <code className="p3-commit-sha p3-commit-sha--plain">
                                      {shortSha || 'commit'}
                                    </code>
                                  )}
                                  <span className="p3-commit-msg">
                                    {firstLine ||
                                      pick({
                                        en: 'Updated repository files',
                                        id: 'Memperbarui file repositori',
                                      })}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="p3-commit-summary">
                            {locale === 'id'
                              ? `Push ${displayCommitCount} komit ke branch ${item.branch || 'main'}.`
                              : `Pushed ${displayCommitCount} commit${displayCommitCount === 1 ? '' : 's'} to ${item.branch || 'main'}.`}
                          </p>
                        )}

                        {hiddenCount > 0 && (
                          <button
                            type="button"
                            className="p3-commit-toggle"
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

            <div className="p3-feed-guide" aria-hidden="true">
              <span className="p3-feed-guide__line" />
              <span className="p3-feed-guide__hint">
                {pick({
                  en: 'Click highlighted calendar dates to filter push logs',
                  id: 'Klik tanggal bercahaya di kalender untuk memfilter log push',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
