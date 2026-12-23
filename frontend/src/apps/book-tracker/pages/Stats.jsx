import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Flame,
  BookOpen,
  Clock,
  Star,
  TrendingUp,
  Loader2,
  Award,
  BookMarked,
  Target,
  Pencil,
  Check,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import AddBookModal from '../components/AddBookModal';
import QuickLogModal from '../components/QuickLogModal';
import { getLocalTodayKey } from '../utils/dateUtils';

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatShortMonth = (ym) => {
  if (!ym || !ym.includes('-')) return ym || '';
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
};

const formatHeatmapDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const HEAT_LEVEL_CLASSES = [
  'bg-[#EAE0CE]',
  'bg-[#7C2D36]/30',
  'bg-[#7C2D36]/55',
  'bg-[#7C2D36]/80',
  'bg-[#7C2D36]'
];

const SectionTitle = ({ label, title, right }) => (
  <div className="flex items-end justify-between gap-3 pb-2 border-b border-[#2A1F18]/20">
    <div>
      {label && (
        <span
          style={{ fontFamily: "'Fira Code', monospace" }}
          className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7C2D36] block"
        >
          {label}
        </span>
      )}
      <h2 className="text-xl sm:text-2xl font-bold text-[#2A1F18] leading-tight">
        {title}
      </h2>
    </div>
    {right && (
      <span
        style={{ fontFamily: "'Fira Code', monospace" }}
        className="text-[10px] font-bold text-[#6B5A4C] shrink-0"
      >
        {right}
      </span>
    )}
  </div>
);

const Stats = () => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  const [stats, setStats] = useState(null);
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [selectedHeatDay, setSelectedHeatDay] = useState(null);

  const [annualGoal, setAnnualGoal] = useState(() => {
    const saved = Number(localStorage.getItem('book_tracker_annual_goal'));
    return saved > 0 ? saved : 24;
  });
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(annualGoal));

  const saveAnnualGoal = (e) => {
    e.preventDefault();
    const parsed = Math.max(1, Math.min(365, Number(goalDraft) || 24));
    setAnnualGoal(parsed);
    setGoalDraft(String(parsed));
    localStorage.setItem('book_tracker_annual_goal', String(parsed));
    setIsEditingGoal(false);
    toast.success(`Annual goal set to ${parsed} books`);
  };

  const fetchAllStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [statsRes, booksRes] = await Promise.all([
        request(`/books/stats?todayKey=${todayKey}`, 'GET'),
        request('/books/my', 'GET')
      ]);

      if (statsRes?.data) {
        setStats(statsRes.data);
      }
      const booksData = Array.isArray(booksRes)
        ? booksRes
        : Array.isArray(booksRes?.data)
        ? booksRes.data
        : [];
      setEntries(booksData);
    } catch (err) {
      console.error('Failed to load reading stats:', err);
      toast.error('Could not load reading statistics');
    } finally {
      setIsLoading(false);
    }
  }, [request, todayKey]);

  useEffect(() => {
    fetchAllStats();
  }, [fetchAllStats]);

  const derived = useMemo(() => {
    const valid = entries.filter((e) => Boolean(e.book));
    const rated = valid.filter((e) => typeof e.rating === 'number');
    const avgPersonalScore = rated.length
      ? Number((rated.reduce((s, e) => s + e.rating, 0) / rated.length).toFixed(1))
      : null;

    const bothRated = rated.filter((e) => typeof e.book?.goodreadsRating === 'number');
    let personalFiveAvg = null;
    let grSubsetAvg = null;
    let hiddenGem = null;
    let toughPick = null;

    if (bothRated.length > 0) {
      const pSum = bothRated.reduce((s, e) => s + e.rating / 2, 0);
      const gSum = bothRated.reduce((s, e) => s + e.book.goodreadsRating, 0);
      personalFiveAvg = Number((pSum / bothRated.length).toFixed(2));
      grSubsetAvg = Number((gSum / bothRated.length).toFixed(2));

      let maxDiff = -Infinity;
      let minDiff = Infinity;
      for (const e of bothRated) {
        const diff = e.rating / 2 - e.book.goodreadsRating;
        if (diff > maxDiff) {
          maxDiff = diff;
          hiddenGem = { title: e.book.title, rating: e.rating };
        }
        if (diff < minDiff) {
          minDiff = diff;
          toughPick = { title: e.book.title, rating: e.rating };
        }
      }
    }

    const activeReads = valid.filter((e) => e.status === 'READING');
    const backlogReads = valid.filter((e) => e.status === 'TO_READ');
    const wishlistReads = valid.filter((e) => e.status === 'WISHLIST');

    let pagesRemainingActive = 0;
    for (const e of activeReads) {
      if (e.book?.totalPages) {
        pagesRemainingActive += Math.max(0, e.book.totalPages - (e.currentPage || 0));
      }
    }
    let pagesInBacklog = 0;
    for (const e of backlogReads) {
      if (e.book?.totalPages) pagesInBacklog += e.book.totalPages;
    }
    let pagesInWishlist = 0;
    for (const e of wishlistReads) {
      if (e.book?.totalPages) pagesInWishlist += e.book.totalPages;
    }

    const withPages = valid.filter(
      (e) => typeof e.book?.totalPages === 'number' && e.book.totalPages > 0
    );
    const longestBook = withPages.length
      ? withPages.reduce(
          (max, e) => (e.book.totalPages > max.book.totalPages ? e : max),
          withPages[0]
        )
      : null;

    const seriesMap = new Map();
    for (const entry of valid) {
      const sName = (entry.book?.series || '').trim();
      if (!sName) continue;
      if (!seriesMap.has(sName)) {
        seriesMap.set(sName, {
          name: sName,
          author: entry.book?.author || '',
          total: 0,
          read: 0,
          reading: 0
        });
      }
      const s = seriesMap.get(sName);
      s.total += 1;
      if (entry.status === 'READ') s.read += 1;
      else if (entry.status === 'READING') s.reading += 1;
    }
    const seriesList = Array.from(seriesMap.values())
      .sort((a, b) => {
        if (b.read !== a.read) return b.read - a.read;
        if (b.reading !== a.reading) return b.reading - a.reading;
        return b.total - a.total;
      })
      .slice(0, 6);

    const authorMap = new Map();
    for (const entry of valid) {
      const author = (entry.book?.author || 'Unknown').trim();
      if (!authorMap.has(author)) {
        authorMap.set(author, { author, total: 0, read: 0 });
      }
      const a = authorMap.get(author);
      a.total += 1;
      if (entry.status === 'READ') a.read += 1;
    }
    const topAuthors = Array.from(authorMap.values())
      .sort((a, b) => (b.read !== a.read ? b.read - a.read : b.total - a.total))
      .slice(0, 6);

    const hallOfFame = [...valid]
      .filter((e) => e.isFavorite || typeof e.rating === 'number')
      .sort((a, b) => {
        if (Boolean(b.isFavorite) !== Boolean(a.isFavorite)) {
          return b.isFavorite ? 1 : -1;
        }
        return (b.rating || 0) - (a.rating || 0);
      })
      .slice(0, 6);

    return {
      ratedCount: rated.length,
      avgPersonalScore,
      personalFiveAvg,
      grSubsetAvg,
      hiddenGem,
      toughPick,
      pagesRemainingActive,
      pagesInBacklog,
      pagesInWishlist,
      longestBook,
      seriesList,
      topAuthors,
      hallOfFame
    };
  }, [entries]);

  const records = useMemo(() => {
    const dailyMap = stats?.activity?.dailyMap || {};
    const totals = WEEKDAYS_SHORT.map((label, idx) => ({
      idx,
      label,
      pages: 0,
      minutes: 0,
      sessions: 0
    }));

    let bestDayByPages = null;

    Object.values(dailyMap).forEach((d) => {
      if (!d?.dateKey) return;
      const [y, m, day] = d.dateKey.split('-').map(Number);
      const wd = new Date(y, m - 1, day).getDay();
      totals[wd].pages += d.pages || 0;
      totals[wd].minutes += d.minutes || 0;
      totals[wd].sessions += d.sessions || 0;

      if (!bestDayByPages || (d.pages || 0) > bestDayByPages.pages) {
        bestDayByPages = d;
      }
    });

    const maxScore = Math.max(1, ...totals.map((t) => t.minutes + t.pages));
    const bestWeekday = totals.reduce(
      (b, cur) => (cur.minutes + cur.pages > b.minutes + b.pages ? cur : b),
      totals[0]
    );

    return { totals, maxScore, bestWeekday, bestDayByPages };
  }, [stats]);

  const heatmapWeeks = useMemo(() => {
    const dailyMap = stats?.activity?.dailyMap || {};
    const [ty, tm, td] = todayKey.split('-').map(Number);
    const todayDate = new Date(ty, tm - 1, td);
    const startDate = new Date(ty, tm - 1, td - (15 * 7 + todayDate.getDay()));

    const weeks = [];
    const monthLabels = [];
    let lastMonth = -1;
    for (let w = 0; w < 16; w++) {
      const days = [];
      const firstOfWeek = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate() + w * 7
      );
      const m = firstOfWeek.getMonth();
      if (m !== lastMonth) {
        monthLabels.push(firstOfWeek.toLocaleDateString('en-US', { month: 'short' }));
        lastMonth = m;
      } else {
        monthLabels.push('');
      }
      for (let d = 0; d < 7; d++) {
        const cur = new Date(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate() + w * 7 + d
        );
        const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(
          cur.getDate()
        ).padStart(2, '0')}`;
        const isFuture = key > todayKey;
        const info = dailyMap[key] || { pages: 0, minutes: 0, sessions: 0 };
        const score = info.pages + info.minutes * 0.8;
        let level = 0;
        if (!isFuture && info.sessions > 0) {
          if (score >= 45) level = 4;
          else if (score >= 25) level = 3;
          else if (score >= 12) level = 2;
          else level = 1;
        }
        days.push({
          key,
          isFuture,
          isToday: key === todayKey,
          pages: info.pages,
          minutes: info.minutes,
          sessions: info.sessions,
          level
        });
      }
      weeks.push(days);
    }
    return { weeks, monthLabels };
  }, [stats, todayKey]);

  const overview = stats?.overview || {
    totalBooks: entries.length,
    read: 0,
    reading: 0,
    toRead: 0,
    wishlist: 0,
    onHold: 0,
    dropped: 0,
    favorites: 0
  };

  const streak = stats?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    totalActiveDays: 0
  };

  const activity = stats?.activity || {
    totalPages: 0,
    totalMinutes: 0,
    totalSessions: 0,
    monthlyTrend: []
  };

  const totalHours = (activity.totalMinutes / 60).toFixed(1);
  const pagesPerHour =
    activity.totalMinutes > 10 && activity.totalPages > 0
      ? Math.round((activity.totalPages / activity.totalMinutes) * 60)
      : null;

  const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

  const statusBreakdown = [
    { key: 'read', label: 'Finished', count: overview.read || 0, color: 'bg-[#7C2D36]' },
    { key: 'reading', label: 'Reading', count: overview.reading || 0, color: 'bg-[#2A1F18]' },
    { key: 'backlog', label: 'Backlog', count: overview.toRead || 0, color: 'bg-[#7C2D36]/55' },
    { key: 'wishlist', label: 'Wishlist', count: overview.wishlist || 0, color: 'bg-[#B8A58B]' },
    { key: 'onHold', label: 'On Hold', count: overview.onHold || 0, color: 'bg-[#D8CBB6]' }
  ];

  const totalStatusCount = Math.max(
    1,
    statusBreakdown.reduce((sum, item) => sum + item.count, 0)
  );

  const byGenre = (stats?.byGenre || []).slice(0, 6);
  const monthlyTrend = (activity.monthlyTrend || []).slice(-6);
  const maxMonthlyPages = Math.max(1, ...monthlyTrend.map((m) => m.pages || 0));

  useNavbarActions({
    onPrimary: () => setIsBookModalOpen(true),
    onSecondary: () => setIsQuickLogOpen(true),
    primaryLabel: 'Add Book'
  });

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontVariantNumeric: 'lining-nums tabular-nums'
      }}
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-102px)] lining-nums tabular-nums bg-[#F5EFE2] text-[#2A1F18] selection:bg-[#7C2D36]/15 selection:text-[#2A1F18] pb-28 lg:pb-16 relative overflow-x-clip"
    >
      <main className="w-full max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 flex flex-col gap-8">
        {isLoading && !stats ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="text-[#7C2D36] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-[#6B5A4C]"
            >
              Compiling Archive...
            </p>
          </div>
        ) : (
          <>
            {/* =============================================================== */}
            {/* 1. YEARLY BOOK GOAL + KEY NUMBERS (Editorial Split)             */}
            {/* =============================================================== */}
            <section className="pb-6 border-b border-[#2A1F18]/20 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 lg:gap-10 items-center">
              {/* Left: Yearly Goal & Progress */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7C2D36] flex items-center gap-1.5"
                  >
                    <Target size={12} />
                    {new Date().getFullYear()} Book Goal
                  </span>

                  {!isEditingGoal ? (
                    <button
                      type="button"
                      onClick={() => {
                        setGoalDraft(String(annualGoal));
                        setIsEditingGoal(true);
                      }}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-[#6B5A4C] hover:text-[#7C2D36] underline underline-offset-4 cursor-pointer shrink-0"
                    >
                      <Pencil size={10} />
                      <span>Edit Goal</span>
                    </button>
                  ) : (
                    <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={goalDraft}
                        onChange={(e) => setGoalDraft(e.target.value)}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="w-16 h-7 px-2 rounded-md border border-[#7C2D36] bg-[#FFFEFA] text-xs font-bold text-[#2A1F18] outline-none"
                      />
                      <button
                        type="submit"
                        className="w-7 h-7 rounded-md bg-[#7C2D36] text-[#FAF6EC] flex items-center justify-center cursor-pointer"
                      >
                        <Check size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingGoal(false)}
                        className="w-7 h-7 rounded-md border border-[#D8CBB6] bg-[#FFFEFA] text-[#6B5A4C] flex items-center justify-center cursor-pointer"
                      >
                        <X size={13} />
                      </button>
                    </form>
                  )}
                </div>

                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-4xl sm:text-5xl font-bold text-[#2A1F18] leading-none">
                    {overview.read || 0}
                  </span>
                  <span className="text-xl sm:text-2xl italic text-[#6B5A4C]">
                    of {annualGoal} books finished
                  </span>
                </div>

                <div className="space-y-1.5 pt-1">
                  <div className="w-full h-2.5 rounded-full bg-[#EAE0CE] overflow-hidden">
                    <div
                      style={{ width: `${goalPct}%` }}
                      className="h-full rounded-full bg-[#7C2D36] transition-all duration-500"
                    />
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-between text-[10px] text-[#6B5A4C]"
                  >
                    <span className="font-bold text-[#7C2D36]">{goalPct}% complete</span>
                    <span>
                      {Math.max(0, annualGoal - (overview.read || 0))} books to go
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: 2x2 Key Reading Numbers */}
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="grid grid-cols-2 gap-3"
              >
                <div className="p-3.5 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C] block">
                    Pages Read
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-[#2A1F18]">
                    {activity.totalPages.toLocaleString()}p
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C] block">
                    Hours Read
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-[#2A1F18]">
                    {totalHours}h
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C] block">
                    Current Streak
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-[#7C2D36] inline-flex items-center gap-1">
                    <Flame size={14} />
                    {streak.currentStreak}d
                    <span className="text-[10px] font-normal text-[#6B5A4C]">
                      / {streak.longestStreak}d
                    </span>
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C] block">
                    Reading Speed
                  </span>
                  <span className="text-lg sm:text-xl font-bold text-[#2A1F18]">
                    {pagesPerHour ? `${pagesPerHour} p/hr` : `${streak.totalActiveDays}d`}
                  </span>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 2. YOUR READING HABIT — LABELED HEATMAP & CLEAR BAR CHARTS      */}
            {/* =============================================================== */}
            <section className="flex flex-col gap-5">
              <SectionTitle
                label="Last 16 Weeks"
                title="Your Reading Habit"
                right={`${streak.totalActiveDays} active days`}
              />

              <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6">
                {/* Labeled 16-Week Heatmap */}
                <div className="p-4 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6] flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold uppercase tracking-wider text-[#6B5A4C]"
                    >
                      Daily Activity
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7C2D36]"
                    >
                      {selectedHeatDay
                        ? `${formatHeatmapDate(selectedHeatDay.key)}: ${selectedHeatDay.pages}p · ${selectedHeatDay.minutes}m`
                        : 'Tap a square'}
                    </span>
                  </div>

                  <div className="overflow-x-auto no-scrollbar pb-1">
                    <div className="inline-flex flex-col gap-1 min-w-max">
                      {/* Month Labels Row */}
                      <div className="flex gap-1.5 pl-6">
                        {heatmapWeeks.monthLabels.map((lbl, idx) => (
                          <span
                            key={idx}
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="w-4 sm:w-[18px] text-[8.5px] font-bold text-[#6B5A4C] leading-none"
                          >
                            {lbl}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-1.5">
                        {/* Weekday Labels Column */}
                        <div
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="flex flex-col justify-between py-0.5 pr-1 text-[8px] font-bold text-[#8C7A68] w-5 text-right"
                        >
                          <span>S</span>
                          <span>M</span>
                          <span>T</span>
                          <span>W</span>
                          <span>T</span>
                          <span>F</span>
                          <span>S</span>
                        </div>

                        {heatmapWeeks.weeks.map((week, wIdx) => (
                          <div key={wIdx} className="flex flex-col gap-1.5">
                            {week.map((day) => (
                              <button
                                key={day.key}
                                type="button"
                                disabled={day.isFuture}
                                onClick={() => setSelectedHeatDay(day)}
                                onMouseEnter={() => !day.isFuture && setSelectedHeatDay(day)}
                                title={`${formatHeatmapDate(day.key)}: ${day.pages}p, ${day.minutes}m`}
                                className={`w-4 h-4 sm:w-[18px] sm:h-[18px] rounded-[3px] transition-all ${
                                  day.isFuture
                                    ? 'bg-[#EAE0CE]/40 cursor-default'
                                    : `${HEAT_LEVEL_CLASSES[day.level]} cursor-pointer hover:ring-1 hover:ring-[#2A1F18]`
                                } ${
                                  day.isToday
                                    ? 'ring-2 ring-[#2A1F18] ring-offset-1 ring-offset-[#FCF8EE]'
                                    : ''
                                }`}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-end gap-1 text-[9px] text-[#6B5A4C]"
                  >
                    <span>Less</span>
                    {HEAT_LEVEL_CLASSES.map((cls, idx) => (
                      <span key={idx} className={`w-3 h-3 rounded-[2px] ${cls}`} />
                    ))}
                    <span>More</span>
                  </div>
                </div>

                {/* Clear Weekday & Monthly Bar Charts */}
                <div className="p-4 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6] flex flex-col gap-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[10px] font-bold uppercase tracking-wider text-[#6B5A4C]"
                      >
                        Pages by Day of Week
                      </span>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[10px] font-bold text-[#7C2D36]"
                      >
                        Best: {records.bestWeekday.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-7 gap-2 items-end h-28 pt-4 border-b border-[#2A1F18]/20 pb-2">
                      {records.totals.map((d) => {
                        const pct = Math.max(
                          d.pages > 0 ? 18 : 8,
                          Math.round(((d.minutes + d.pages) / records.maxScore) * 100)
                        );
                        const isPeak = d.idx === records.bestWeekday.idx && d.pages + d.minutes > 0;
                        return (
                          <div
                            key={d.label}
                            className="flex flex-col items-center gap-1 h-full justify-end"
                          >
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className={`text-[8.5px] font-bold leading-none ${
                                isPeak
                                  ? 'text-[#7C2D36]'
                                  : d.pages > 0
                                  ? 'text-[#6B5A4C]'
                                  : 'text-transparent'
                              }`}
                            >
                              {d.pages > 0 ? `${d.pages}p` : '0'}
                            </span>
                            <div className="w-full flex-1 flex items-end justify-center">
                              <div
                                style={{ height: `${pct}%` }}
                                className={`w-4 sm:w-5 rounded-t-sm ${
                                  isPeak
                                    ? 'bg-[#7C2D36]'
                                    : d.pages > 0
                                    ? 'bg-[#2A1F18]/50'
                                    : 'bg-[#D8CBB6]'
                                }`}
                              />
                            </div>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className={`text-[9px] font-bold ${
                                isPeak ? 'text-[#7C2D36]' : 'text-[#6B5A4C]'
                              }`}
                            >
                              {d.label.slice(0, 2)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {monthlyTrend.length > 0 && (
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[10px] font-bold uppercase tracking-wider text-[#6B5A4C] block mb-2"
                      >
                        Pages by Month
                      </span>
                      <div className="flex items-end gap-3 h-20 pt-3 border-b border-[#2A1F18]/20 pb-2 overflow-x-auto no-scrollbar">
                        {monthlyTrend.map((m) => {
                          const barPct = Math.max(
                            (m.pages || 0) > 0 ? 22 : 10,
                            Math.round(((m.pages || 0) / maxMonthlyPages) * 100)
                          );
                          return (
                            <div
                              key={m.month}
                              className="flex flex-col items-center gap-1 min-w-[44px] h-full justify-end"
                            >
                              <span
                                style={{ fontFamily: "'Fira Code', monospace" }}
                                className="text-[9px] font-bold text-[#7C2D36] leading-none"
                              >
                                {m.pages || 0}p
                              </span>
                              <div className="w-full flex-1 flex items-end justify-center">
                                <div
                                  style={{ height: `${barPct}%` }}
                                  className="w-6 rounded-t-sm bg-[#7C2D36]"
                                />
                              </div>
                              <span
                                style={{ fontFamily: "'Fira Code', monospace" }}
                                className="text-[9px] font-bold uppercase text-[#6B5A4C]"
                              >
                                {formatShortMonth(m.month)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Ornamental Divider */}
            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-[#D8CBB6]" />
              <span className="text-xs select-none text-[#7C2D36]">❦</span>
              <span className="h-px flex-1 bg-[#D8CBB6]" />
            </div>

            {/* =============================================================== */}
            {/* 3. YOUR BOOKS & PAGES LEFT TO READ                              */}
            {/* =============================================================== */}
            <section className="flex flex-col gap-4">
              <SectionTitle
                label="Overview"
                title="Your Books"
                right={`${overview.totalBooks || entries.length} books`}
              />

              {/* Stacked Oxblood/Espresso Bar */}
              <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-[#EAE0CE]">
                {statusBreakdown.map((item) => {
                  const widthPct = (item.count / totalStatusCount) * 100;
                  if (widthPct <= 0) return null;
                  return (
                    <div
                      key={item.key}
                      style={{ width: `${widthPct}%` }}
                      className={`${item.color} h-full border-r border-[#F5EFE2] last:border-r-0`}
                      title={`${item.label}: ${item.count}`}
                    />
                  );
                })}
              </div>

              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10.5px]"
              >
                {statusBreakdown.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5 text-[#2A1F18]">
                    <span className={`w-2.5 h-2.5 rounded-xs ${item.color}`} />
                    <span className="text-[#6B5A4C]">{item.label}</span>
                    <strong>{item.count}</strong>
                  </span>
                ))}
              </div>

              {/* Pages Left to Read Strip */}
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="grid grid-cols-3 gap-2.5 pt-1"
              >
                <div className="p-3 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase text-[#6B5A4C] block">Reading Now</span>
                  <span className="text-sm sm:text-base font-bold text-[#7C2D36]">
                    {derived.pagesRemainingActive.toLocaleString()}p left
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase text-[#6B5A4C] block">In Backlog</span>
                  <span className="text-sm sm:text-base font-bold text-[#2A1F18]">
                    {derived.pagesInBacklog.toLocaleString()}p
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6]">
                  <span className="text-[9px] uppercase text-[#6B5A4C] block">On Wishlist</span>
                  <span className="text-sm sm:text-base font-bold text-[#2A1F18]">
                    {derived.pagesInWishlist.toLocaleString()}p
                  </span>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* 4. GENRES, SERIES & YOUR RATINGS                                */}
            {/* =============================================================== */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Genres & Series */}
              <div className="flex flex-col gap-5">
                <SectionTitle
                  label="What You Read"
                  title="Genres & Series"
                  right={`${byGenre.length} genres`}
                />

                {byGenre.length > 0 && (
                  <div className="flex flex-col gap-2.5">
                    {byGenre.map((g) => {
                      const pct = g.total ? Math.round((g.read / g.total) * 100) : 0;
                      return (
                        <div key={g.genre} className="flex flex-col gap-1">
                          <div className="flex items-baseline justify-between text-sm">
                            <span className="font-bold text-[#2A1F18]">{g.genre}</span>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] text-[#6B5A4C]"
                            >
                              {g.read} of {g.total} finished
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#EAE0CE] overflow-hidden">
                            <div
                              style={{ width: `${Math.max(pct, g.read > 0 ? 6 : 0)}%` }}
                              className="h-full rounded-full bg-[#7C2D36]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {derived.seriesList.length > 0 && (
                  <div className="flex flex-col gap-2.5 pt-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7C2D36]"
                    >
                      Series Progress
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {derived.seriesList.map((s) => (
                        <div
                          key={s.name}
                          className="p-3 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6] flex flex-col gap-1.5"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-sm font-bold text-[#2A1F18] truncate">
                              {s.name}
                            </span>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] font-bold text-[#7C2D36] shrink-0"
                            >
                              {s.read}/{s.total}
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-[#EAE0CE] overflow-hidden">
                            <div
                              style={{
                                width: `${s.total ? Math.round((s.read / s.total) * 100) : 0}%`
                              }}
                              className="h-full rounded-full bg-[#2A1F18]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Your Ratings & Favorite Authors */}
              <div className="flex flex-col gap-5">
                <SectionTitle
                  label="Scores"
                  title="Your Ratings"
                  right={derived.ratedCount > 0 ? `${derived.ratedCount} rated` : 'None rated yet'}
                />

                <div className="p-4 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6] flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] uppercase text-[#6B5A4C] block"
                      >
                        Your Avg
                      </span>
                      <span className="text-2xl font-bold text-[#7C2D36]">
                        {derived.avgPersonalScore ?? '—'}
                        {derived.avgPersonalScore ? '/10' : ''}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] uppercase text-[#6B5A4C] block"
                      >
                        Your Stars
                      </span>
                      <span className="text-2xl font-bold text-[#2A1F18]">
                        {derived.personalFiveAvg ? `★ ${derived.personalFiveAvg}` : '—'}
                      </span>
                    </div>
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] uppercase text-[#6B5A4C] block"
                      >
                        Goodreads
                      </span>
                      <span className="text-2xl font-bold text-[#6B5A4C]">
                        {derived.grSubsetAvg ? `★ ${derived.grSubsetAvg}` : '—'}
                      </span>
                    </div>
                  </div>

                  {(derived.hiddenGem || derived.longestBook) && (
                    <div className="pt-2.5 border-t border-[#DFD2BC] grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {derived.hiddenGem && (
                        <div>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] uppercase text-[#7C2D36] font-bold block"
                          >
                            Favorite Pick
                          </span>
                          <span className="font-bold text-[#2A1F18] line-clamp-1">
                            {derived.hiddenGem.title} ({derived.hiddenGem.rating}/10)
                          </span>
                        </div>
                      )}
                      {derived.longestBook && (
                        <div>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] uppercase text-[#6B5A4C] font-bold block"
                          >
                            Longest Book
                          </span>
                          <span className="font-bold text-[#2A1F18] line-clamp-1">
                            {derived.longestBook.book.title} ({derived.longestBook.book.totalPages}p)
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {derived.topAuthors.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7C2D36]"
                    >
                      Top Authors
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {derived.topAuthors.map((a) => (
                        <span
                          key={a.author}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-[10.5px] text-[#2A1F18]"
                        >
                          <span className="font-bold">{a.author}</span>
                          <span className="text-[#7C2D36]">
                            {a.read}/{a.total}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* =============================================================== */}
            {/* 5. TOP RATED & FAVORITES (BOOKPLATE CARDS)                      */}
            {/* =============================================================== */}
            {derived.hallOfFame.length > 0 && (
              <section className="flex flex-col gap-4">
                <SectionTitle
                  label="Highlights"
                  title="Top Rated & Favorites"
                  right={`${derived.hallOfFame.length} books`}
                />

                <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 overflow-x-auto sm:overflow-visible no-scrollbar pb-1">
                  {derived.hallOfFame.map((entry, idx) => (
                    <div
                      key={entry._id}
                      className={`shrink-0 w-[230px] sm:w-auto p-4 rounded-r-xl rounded-l-[4px] border-l-[6px] flex flex-col justify-between gap-2.5 shadow-[0_8px_20px_rgba(42,31,24,0.14)] ${
                        idx % 2 === 0
                          ? 'bg-gradient-to-br from-[#7C2D36] to-[#5A1D24] border-l-[#3B1015] text-[#FAF6EC]'
                          : 'bg-gradient-to-br from-[#3A2820] to-[#231812] border-l-[#140E0A] text-[#FAF6EC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] font-bold uppercase tracking-wider opacity-80"
                        >
                          {entry.book?.genre || 'Book'}
                        </span>
                        <div className="flex items-center gap-1">
                          {entry.isFavorite && <Star size={12} className="fill-current" />}
                          {typeof entry.rating === 'number' && (
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] font-bold"
                            >
                              {entry.rating}/10
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold leading-snug line-clamp-2">
                          {entry.book?.title}
                        </h3>
                        {entry.book?.author && (
                          <p className="text-xs italic opacity-80 truncate">
                            by {entry.book.author}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <AddBookModal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        onSaved={fetchAllStats}
      />

      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => setIsQuickLogOpen(false)}
        entries={entries}
        onLogged={fetchAllStats}
      />
    </div>
  );
};

export default Stats;
