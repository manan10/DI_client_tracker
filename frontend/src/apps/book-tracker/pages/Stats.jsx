import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Flame,
  BookOpen,
  Clock,
  Star,
  TrendingUp,
  Heart,
  Loader2,
  Sparkles,
  Award,
  BookMarked,
  Compass,
  Trophy,
  Target,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import BookNavbar from '../components/BookNavbar';
import AddBookModal from '../components/AddBookModal';
import QuickLogModal from '../components/QuickLogModal';

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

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

const SectionHeading = ({ title, meta, icon: Icon }) => (
  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
    <div className="flex items-center gap-2 min-w-0">
      {Icon && <Icon size={15} className="text-[#8C6D46] dark:text-[#D9B675] shrink-0" />}
      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
        {title}
      </h2>
    </div>
    {meta && (
      <span
        style={{ fontFamily: "'Fira Code', monospace" }}
        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] shrink-0"
      >
        {meta}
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
  const [hoveredHeatDay, setHoveredHeatDay] = useState(null);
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
    toast.success(`Annual Reading Charter set to ${parsed} books`);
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

  // Rich client-side insights from entries & logs
  const derived = useMemo(() => {
    const valid = entries.filter((e) => Boolean(e.book));

    // Personal rating & Goodreads comparison
    const rated = valid.filter((e) => typeof e.rating === 'number');
    const avgPersonalScore = rated.length
      ? Number((rated.reduce((s, e) => s + e.rating, 0) / rated.length).toFixed(1))
      : null;

    // Personal vs Goodreads (5-star scale comparison)
    const bothRated = rated.filter((e) => typeof e.book?.goodreadsRating === 'number');
    let criticDelta = null;
    let personalFiveAvg = null;
    let grSubsetAvg = null;
    let hiddenGem = null;
    let toughPick = null;

    if (bothRated.length > 0) {
      const pSum = bothRated.reduce((s, e) => s + e.rating / 2, 0);
      const gSum = bothRated.reduce((s, e) => s + e.book.goodreadsRating, 0);
      personalFiveAvg = Number((pSum / bothRated.length).toFixed(2));
      grSubsetAvg = Number((gSum / bothRated.length).toFixed(2));
      criticDelta = Number((personalFiveAvg - grSubsetAvg).toFixed(2));

      let maxDiff = -Infinity;
      let minDiff = Infinity;
      for (const e of bothRated) {
        const diff = e.rating / 2 - e.book.goodreadsRating;
        if (diff > maxDiff) {
          maxDiff = diff;
          hiddenGem = { title: e.book.title, diff: Number(diff.toFixed(2)), rating: e.rating };
        }
        if (diff < minDiff) {
          minDiff = diff;
          toughPick = { title: e.book.title, diff: Number(diff.toFixed(2)), rating: e.rating };
        }
      }
    }

    // Score distribution buckets
    const scoreBuckets = [
      { label: 'Masterpiece (9+)', count: rated.filter((e) => e.rating >= 9).length },
      { label: 'Great (8â€“8.9)', count: rated.filter((e) => e.rating >= 8 && e.rating < 9).length },
      { label: 'Solid (6.5â€“7.9)', count: rated.filter((e) => e.rating >= 6.5 && e.rating < 8).length },
      { label: 'Casual (<6.5)', count: rated.filter((e) => e.rating < 6.5).length }
    ];

    // Owned vs Wishlist
    const ownedCount = valid.filter((e) => e.status !== 'WISHLIST').length;
    const readCount = valid.filter((e) => e.status === 'READ').length;
    const ownedCompletionPct = ownedCount ? Math.round((readCount / ownedCount) * 100) : 0;

    // Active, Backlog, Wishlist pages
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

    // Book length stats
    const withPages = valid.filter((e) => typeof e.book?.totalPages === 'number' && e.book.totalPages > 0);
    const avgBookPages = withPages.length
      ? Math.round(withPages.reduce((s, e) => s + e.book.totalPages, 0) / withPages.length)
      : null;
    const longestBook = withPages.length
      ? withPages.reduce((max, e) => (e.book.totalPages > max.book.totalPages ? e : max), withPages[0])
      : null;
    const shortestBook = withPages.length
      ? withPages.reduce((min, e) => (e.book.totalPages < min.book.totalPages ? e : min), withPages[0])
      : null;

    // Series vs Standalone + Notes depth
    const inSeriesCount = valid.filter((e) => Boolean((e.book?.series || '').trim())).length;
    const standaloneCount = valid.length - inSeriesCount;
    const notedCount = valid.filter((e) => Boolean((e.notes || '').trim())).length;

    // Popularity tier distribution
    const popMap = new Map();
    for (const e of valid) {
      const tier = (e.book?.popularityTier || '').trim();
      if (!tier) continue;
      popMap.set(tier, (popMap.get(tier) || 0) + 1);
    }
    const popularityBreakdown = Array.from(popMap.entries())
      .map(([tier, count]) => ({ tier, count }))
      .sort((a, b) => b.count - a.count);

    // Series tracker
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
      .slice(0, 8);

    // Top Authors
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
      .sort((a, b) => {
        if (b.read !== a.read) return b.read - a.read;
        return b.total - a.total;
      })
      .slice(0, 8);

    // Hall of Fame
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
      bothRatedCount: bothRated.length,
      personalFiveAvg,
      grSubsetAvg,
      criticDelta,
      hiddenGem,
      toughPick,
      scoreBuckets,
      ownedCount,
      ownedCompletionPct,
      activeReads,
      pagesRemainingActive,
      pagesInBacklog,
      pagesInWishlist,
      avgBookPages,
      longestBook,
      shortestBook,
      inSeriesCount,
      standaloneCount,
      notedCount,
      popularityBreakdown,
      seriesList,
      topAuthors,
      hallOfFame
    };
  }, [entries]);

  // Day-of-week reading rhythm + Best single day + Best month
  const records = useMemo(() => {
    const dailyMap = stats?.activity?.dailyMap || {};
    const monthlyTrend = stats?.activity?.monthlyTrend || [];

    const totals = WEEKDAYS_SHORT.map((label, idx) => ({
      idx,
      label,
      pages: 0,
      minutes: 0,
      sessions: 0
    }));

    let bestDayByPages = null;
    let bestDayByMinutes = null;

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
      if (!bestDayByMinutes || (d.minutes || 0) > bestDayByMinutes.minutes) {
        bestDayByMinutes = d;
      }
    });

    const maxScore = Math.max(1, ...totals.map((t) => t.minutes + t.pages));
    const bestWeekday = totals.reduce(
      (b, cur) => (cur.minutes + cur.pages > b.minutes + b.pages ? cur : b),
      totals[0]
    );

    const bestMonth = monthlyTrend.length
      ? monthlyTrend.reduce((b, cur) => ((cur.pages || 0) > (b.pages || 0) ? cur : b), monthlyTrend[0])
      : null;

    return {
      totals,
      maxScore,
      bestWeekday,
      bestDayByPages,
      bestDayByMinutes,
      bestMonth
    };
  }, [stats]);

  // 16-Week Heatmap
  const heatmapWeeks = useMemo(() => {
    const dailyMap = stats?.activity?.dailyMap || {};
    const [ty, tm, td] = todayKey.split('-').map(Number);
    const todayDate = new Date(ty, tm - 1, td);
    const startDate = new Date(ty, tm - 1, td - (15 * 7 + todayDate.getDay()));

    const weeks = [];
    for (let w = 0; w < 16; w++) {
      const days = [];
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
    return weeks;
  }, [stats, todayKey]);

  const overview = stats?.overview || {
    totalBooks: entries.length,
    read: 0,
    reading: 0,
    toRead: 0,
    wishlist: 0,
    onHold: 0,
    dropped: 0,
    favorites: 0,
    avgGoodreadsRating: 0,
    avgDifficulty: 0
  };

  const streak = stats?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    totalActiveDays: 0,
    readToday: false
  };

  const activity = stats?.activity || {
    totalPages: 0,
    totalMinutes: 0,
    totalChapters: 0,
    totalSessions: 0,
    monthlyTrend: []
  };

  const totalHours = (activity.totalMinutes / 60).toFixed(1);
  const pagesPerHour =
    activity.totalMinutes > 10 && activity.totalPages > 0
      ? Math.round((activity.totalPages / activity.totalMinutes) * 60)
      : null;
  const avgMinsPerSession =
    activity.totalSessions > 0 ? Math.round(activity.totalMinutes / activity.totalSessions) : 0;
  const avgPagesPerSession =
    activity.totalSessions > 0 ? Math.round(activity.totalPages / activity.totalSessions) : 0;
  const estQueueHours =
    pagesPerHour && derived.pagesRemainingActive + derived.pagesInBacklog > 0
      ? Math.round((derived.pagesRemainingActive + derived.pagesInBacklog) / pagesPerHour)
      : null;

  const statusBreakdown = [
    {
      key: 'reading',
      label: 'Reading',
      count: overview.reading || 0,
      bar: 'bg-[#7C2D36] dark:bg-[#E88B95]',
      dot: 'bg-[#7C2D36] dark:bg-[#E88B95]'
    },
    {
      key: 'backlog',
      label: 'Backlog',
      count: overview.toRead || 0,
      bar: 'bg-[#8C6D46] dark:bg-[#D9B675]',
      dot: 'bg-[#8C6D46] dark:bg-[#D9B675]'
    },
    {
      key: 'wishlist',
      label: 'Wishlist',
      count: overview.wishlist || 0,
      bar: 'bg-[#4D2C44] dark:bg-[#C08CB2]',
      dot: 'bg-[#4D2C44] dark:bg-[#C08CB2]'
    },
    {
      key: 'read',
      label: 'Read',
      count: overview.read || 0,
      bar: 'bg-[#2B4C3F] dark:bg-[#6CA88E]',
      dot: 'bg-[#2B4C3F] dark:bg-[#6CA88E]'
    },
    {
      key: 'onHold',
      label: 'On Hold',
      count: overview.onHold || 0,
      bar: 'bg-[#23354D] dark:bg-[#7A9BC4]',
      dot: 'bg-[#23354D] dark:bg-[#7A9BC4]'
    },
    {
      key: 'dropped',
      label: 'Dropped',
      count: overview.dropped || 0,
      bar: 'bg-rose-700/75 dark:bg-rose-400/75',
      dot: 'bg-rose-700/75 dark:bg-rose-400/75'
    }
  ];

  const maxMonthlyPages = Math.max(
    1,
    ...(activity.monthlyTrend || []).map((m) => m.pages || 0)
  );

  const byGenre = (stats?.byGenre || []).slice(0, 8);
  const byDifficulty = stats?.byDifficultyTier || {
    Beginner: { total: 0, read: 0 },
    Medium: { total: 0, read: 0 },
    Advanced: { total: 0, read: 0 }
  };

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      className="min-h-screen bg-[#F3EFE6] dark:bg-[#11100F] text-[#1E1915] dark:text-[#F4EFE6] selection:bg-[#7C2D36]/15 selection:text-[#1E1915] dark:selection:bg-[#E88B95]/25 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-20 relative overflow-x-hidden"
    >
      <style>{`
        @keyframes floatMote {
          0%, 100% { transform: translateY(0px) translateX(0px) scale(0.85); opacity: 0.2; }
          50% { transform: translateY(-28px) translateX(10px) scale(1.25); opacity: 0.85; }
        }
        @keyframes candlePulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.8; }
        }
        @keyframes inkReveal {
          0% { opacity: 0; transform: translateY(8px) scale(0.985); filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
        }
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8) rotate(0deg); }
          50% { opacity: 0.9; transform: scale(1.15) rotate(15deg); }
        }
      `}</style>

      {/* Enchanted Ambient Glow & Dust Motes */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          style={{ animation: 'candlePulse 6s ease-in-out infinite' }}
          className="absolute -top-32 left-1/4 w-[320px] sm:w-[520px] h-[260px] sm:h-[360px] rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.18)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,182,117,0.11)_0%,transparent_70%)] blur-2xl"
        />
        <div
          style={{ animation: 'candlePulse 7.5s ease-in-out 1.5s infinite' }}
          className="absolute top-1/3 right-1/6 w-[280px] sm:w-[440px] h-[240px] sm:h-[320px] rounded-full bg-[radial-gradient(circle,rgba(124,45,54,0.09)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,119,130,0.08)_0%,transparent_70%)] blur-2xl"
        />
        {[
          { left: '10%', top: '20%', size: 'w-1.5 h-1.5', dur: '6.5s', delay: '0s' },
          { left: '25%', top: '54%', size: 'w-1 h-1', dur: '8.5s', delay: '1.2s' },
          { left: '48%', top: '30%', size: 'w-1.5 h-1.5', dur: '8s', delay: '0.8s' },
          { left: '70%', top: '50%', size: 'w-1.5 h-1.5', dur: '7s', delay: '1.6s' },
          { left: '88%', top: '26%', size: 'w-1.5 h-1.5', dur: '7.5s', delay: '1.1s' }
        ].map((mote, i) => (
          <span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              animation: `floatMote ${mote.dur} ease-in-out ${mote.delay} infinite`
            }}
            className={`absolute ${mote.size} rounded-full bg-[#D9B675]/70 dark:bg-[#E6CFA8]/50 shadow-[0_0_8px_rgba(217,182,117,0.75)]`}
          />
        ))}
      </div>

      <BookNavbar
        onOpenAddBook={() => setIsBookModalOpen(true)}
        onOpenQuickLog={() => setIsQuickLogOpen(true)}
        primaryActionLabel="Add Book"
      />

      <main className="relative z-10 w-full max-w-[1360px] mx-auto px-3.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-6 flex flex-col gap-6 sm:gap-10">
        {/* Centered Bookplate Masthead */}
        <div
          style={{ animation: 'inkReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) both' }}
          className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-1.5 sm:gap-2 pt-2 sm:pt-4 select-none px-2"
        >
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-[260px] sm:max-w-xs">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.24em] shrink-0 flex items-center gap-1.5"
            >
              <span style={{ animation: 'starTwinkle 4s ease-in-out infinite' }}>âœ¦</span>
              <span>Ex Libris</span>
              <span style={{ animation: 'starTwinkle 4s ease-in-out 2s infinite' }}>âœ¦</span>
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
          </div>

          <h1 className="text-[26px] sm:text-[42px] font-bold uppercase tracking-[0.05em] sm:tracking-[0.06em] leading-tight sm:leading-none text-[#2A1F18] dark:text-[#F4EFE6]">
            The Grand Archive
          </h1>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-md pt-0.5">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-50" />
            <p className="text-[13px] sm:text-[16px] italic text-[#6B6054] dark:text-[#C8BCA9] leading-snug">
              Reading Analytics, Streaks &amp; Library Compendium
            </p>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-50" />
          </div>
        </div>

        {isLoading && !stats ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="text-[#7C2D36] dark:text-[#E88B95] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-[#6B6054] dark:text-[#B8AA96]"
            >
              Consulting the Archives...
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-7 sm:gap-10">
            {/* ================================================================= */}
            {/* 1. OPEN RULED ARCHIVAL LEDGER VITALS (2x3 MOBILE / 6-COL DESKTOP) */}
            {/* ================================================================= */}
            <section className="border-y border-[#CBBFA8] dark:border-[#3A322B] py-3.5 sm:py-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-4 lg:gap-x-0 lg:divide-x divide-[#D8CEB8] dark:divide-[#2E2822]">
                {/* 1. Volumes Read */}
                <div className="lg:pr-4 pb-2 sm:pb-0 border-b sm:border-b-0 border-[#E5DEC9]/70 dark:border-[#2C2722]/70">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    Volumes Read
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#2B4C3F] dark:text-[#6CA88E] leading-none"
                    >
                      {overview.read}
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7A6F62] dark:text-[#A89C8E]"
                    >
                      /{derived.ownedCount}
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    {derived.ownedCompletionPct}% owned â€¢ {overview.wishlist} wish
                  </div>
                </div>

                {/* 2. Habit Streak */}
                <div className="lg:px-4 pb-2 sm:pb-0 border-b sm:border-b-0 border-[#E5DEC9]/70 dark:border-[#2C2722]/70">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    <span>Habit Streak</span>
                    <Flame size={11} className="text-[#7C2D36] dark:text-[#E88B95]" />
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#7C2D36] dark:text-[#E88B95] leading-none"
                    >
                      {streak.currentStreak}d
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7A6F62] dark:text-[#A89C8E]"
                    >
                      best {streak.longestStreak}d
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    {streak.totalActiveDays} active days
                  </div>
                </div>

                {/* 3. Logged Output */}
                <div className="lg:px-4 pb-2 sm:pb-0 border-b sm:border-b-0 border-[#E5DEC9]/70 dark:border-[#2C2722]/70">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    <span>Logged Output</span>
                    <Clock size={11} className="text-[#8C6D46] dark:text-[#D9B675]" />
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
                    >
                      {activity.totalPages}p
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#8C6D46] dark:text-[#D9B675]"
                    >
                      {totalHours}h
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    {activity.totalSessions} logs â€¢ {avgPagesPerSession}p/{avgMinsPerSession}m
                  </div>
                </div>

                {/* 4. Pace & Queue */}
                <div className="lg:px-4 pb-2 sm:pb-0 border-b sm:border-b-0 border-[#E5DEC9]/70 dark:border-[#2C2722]/70">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    Reading Pace
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
                    >
                      {pagesPerHour || 'â€”'}
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7A6F62] dark:text-[#A89C8E]"
                    >
                      p/hr
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    {estQueueHours ? `~${estQueueHours}h queue` : `${derived.pagesRemainingActive}p active`}
                  </div>
                </div>

                {/* 5. Personal Score */}
                <div className="lg:px-4">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    <span>My Score</span>
                    <Star size={11} className="text-[#8C6D46] dark:text-[#D9B675]" />
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
                    >
                      {derived.avgPersonalScore !== null ? derived.avgPersonalScore : 'â€”'}
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7A6F62] dark:text-[#A89C8E]"
                    >
                      /10
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    GR {overview.avgGoodreadsRating || 'â€”'} â˜… â€¢ {overview.favorites} favs
                  </div>
                </div>

                {/* 6. Catalog Depth */}
                <div className="lg:pl-4">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
                  >
                    Archive Depth
                  </div>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
                    >
                      {overview.totalBooks}
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold text-[#7A6F62] dark:text-[#A89C8E]"
                    >
                      vols
                    </span>
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] text-[#8E8273] dark:text-[#968978] mt-1 truncate"
                  >
                    {derived.notedCount} noted â€¢ {derived.inSeriesCount} series
                  </div>
                </div>
              </div>
            </section>

            {/* ================================================================= */}
            {/* 2. LIBRARY COMPOSITION & ON THE NIGHTSTAND                        */}
            {/* ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              <section className="lg:col-span-7 space-y-4">
                <SectionHeading
                  title="Library Composition"
                  meta={`${overview.totalBooks} Volumes`}
                  icon={BookOpen}
                />

                {/* Segmented Ribbon */}
                <div className="h-3 w-full rounded-full overflow-hidden bg-[#E7E0D1] dark:bg-[#1B1815] flex">
                  {overview.totalBooks > 0 &&
                    statusBreakdown
                      .filter((s) => s.count > 0)
                      .map((s) => (
                        <div
                          key={s.key}
                          style={{ width: `${(s.count / overview.totalBooks) * 100}%` }}
                          className={`${s.bar} h-full transition-all duration-500`}
                          title={`${s.label}: ${s.count}`}
                        />
                      ))}
                </div>

                {/* Clean inline breakdown */}
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2 text-[10px] sm:text-[11px]"
                >
                  {statusBreakdown.map((s) => {
                    const pct = overview.totalBooks
                      ? Math.round((s.count / overview.totalBooks) * 100)
                      : 0;
                    return (
                      <div key={s.key} className="inline-flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
                        <span className="font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {s.label}
                        </span>
                        <span className="text-[#7A6F62] dark:text-[#9E9180]">
                          {s.count} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Volume Length, Series Split & Wishlist Pages */}
                <div className="pt-3 border-t border-dashed border-[#D8CEB8] dark:border-[#2E2822] grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Avg Length
                    </span>
                    <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                      {derived.avgBookPages ? `${derived.avgBookPages}p` : 'â€”'}
                    </span>
                  </div>
                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Series / Solo
                    </span>
                    <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                      {derived.inSeriesCount} / {derived.standaloneCount}
                    </span>
                  </div>
                  {derived.longestBook && (
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] uppercase font-bold text-[#8E8273] block"
                      >
                        Longest ({derived.longestBook.book.totalPages}p)
                      </span>
                      <span className="text-sm font-bold text-[#7C2D36] dark:text-[#E88B95] truncate block">
                        {derived.longestBook.book.title}
                      </span>
                    </div>
                  )}
                  {derived.shortestBook && (
                    <div>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] uppercase font-bold text-[#8E8273] block"
                      >
                        Shortest ({derived.shortestBook.book.totalPages}p)
                      </span>
                      <span className="text-sm font-bold text-[#2B4C3F] dark:text-[#6CA88E] truncate block">
                        {derived.shortestBook.book.title}
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* Active Reads Live Progress */}
              <section className="lg:col-span-5 space-y-4">
                <SectionHeading
                  title="On the Nightstand"
                  meta={`${derived.activeReads.length} Active`}
                  icon={BookMarked}
                />

                {derived.activeReads.length === 0 ? (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-4 text-xs text-[#8E8273]"
                  >
                    No books currently marked as Reading.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E5DEC9] dark:divide-[#2C2722]">
                    {derived.activeReads.slice(0, 4).map((entry) => {
                      const total = entry.book?.totalPages || 0;
                      const cur = entry.currentPage || 0;
                      const pct = total ? Math.min(100, Math.round((cur / total) * 100)) : 0;
                      return (
                        <div key={entry._id} className="py-2.5 first:pt-0 space-y-1.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-base font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate">
                              {entry.book?.title}
                            </span>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] font-bold text-[#7C2D36] dark:text-[#E88B95] shrink-0"
                            >
                              {total ? `p.${cur}/${total} (${pct}%)` : `p.${cur}`}
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                            <div
                              style={{ width: `${Math.max(pct, cur > 0 ? 5 : 0)}%` }}
                              className="h-full rounded-full bg-[#7C2D36] dark:bg-[#E88B95] transition-all duration-500"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* ================================================================= */}
            {/* 2B. READING CHARTER (ANNUAL GOAL & MILESTONE SEALS)               */}
            {/* ================================================================= */}
            {(() => {
              const now = new Date();
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              const dayOfYear = Math.max(1, Math.ceil((now - startOfYear) / 86400000));
              const expectedByNow = (annualGoal * dayOfYear) / 365;
              const diff = overview.read - expectedByNow;
              const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

              const milestones = [
                {
                  id: 'spark',
                  label: 'First Spark',
                  desc: '3-day streak',
                  unlocked: (streak.longestStreak || 0) >= 3
                },
                {
                  id: 'weekender',
                  label: 'Weekender',
                  desc: '7-day streak',
                  unlocked: (streak.longestStreak || 0) >= 7
                },
                {
                  id: 'pages500',
                  label: 'Page Turner',
                  desc: '500+ pages',
                  unlocked: (activity.totalPages || 0) >= 500
                },
                {
                  id: 'pages1000',
                  label: 'Archivist',
                  desc: '1,000+ pages',
                  unlocked: (activity.totalPages || 0) >= 1000
                },
                {
                  id: 'polymath',
                  label: 'Polymath',
                  desc: '5+ genres read',
                  unlocked: (stats?.byGenre || []).filter((g) => g.read > 0).length >= 5
                },
                {
                  id: 'series',
                  label: 'Series Finisher',
                  desc: '1+ series done',
                  unlocked: derived.seriesList.some((s) => s.total > 0 && s.read >= s.total)
                }
              ];

              return (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
                        Reading Charter &amp; Milestones
                      </h2>
                    </div>

                    {!isEditingGoal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGoalDraft(String(annualGoal));
                          setIsEditingGoal(true);
                        }}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] hover:underline cursor-pointer"
                      >
                        Edit Target ({annualGoal} vols)
                      </button>
                    ) : (
                      <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={goalDraft}
                          onChange={(e) => setGoalDraft(e.target.value)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-16 h-7 px-2 rounded bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none focus:border-[#7C2D36]"
                        />
                        <button
                          type="submit"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="h-7 px-2.5 rounded bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Annual Goal Bar */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {overview.read} of {annualGoal} Volumes ({goalPct}%)
                        </span>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`text-[10px] font-bold ${
                            diff >= 0
                              ? 'text-[#2B4C3F] dark:text-[#6CA88E]'
                              : 'text-[#8C6D46] dark:text-[#D9B675]'
                          }`}
                        >
                          {diff >= 0.5
                            ? `Ahead by ${diff.toFixed(1)} vols`
                            : diff <= -0.5
                            ? `${Math.abs(diff).toFixed(1)} behind pace`
                            : 'Right on pace'}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(goalPct, overview.read > 0 ? 4 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7C2D36] to-[#8C6D46] dark:from-[#E88B95] dark:to-[#D9B675] transition-all duration-500"
                        />
                      </div>
                    </div>

                    {/* Milestone Seals */}
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md border transition-colors ${
                            m.unlocked
                              ? 'border-[#8C6D46]/45 dark:border-[#D9B675]/45 bg-[#8C6D46]/8 dark:bg-[#D9B675]/10'
                              : 'border-[#D8CEB8]/60 dark:border-[#2C2722]/60 opacity-45'
                          }`}
                        >
                          <ShieldCheck
                            size={14}
                            className={
                              m.unlocked
                                ? 'text-[#7C2D36] dark:text-[#D9B675] shrink-0'
                                : 'text-[#8E8273] shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                              {m.label}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[9px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {m.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* ================================================================= */}
            {/* 3. READING HABIT HEATMAP, MONTHLY PACE & WEEKLY RHYTHM            */}
            {/* ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              {/* 16-Week Heatmap */}
              <section className="lg:col-span-5 space-y-3.5">
                <SectionHeading
                  title="16-Week Chronicle"
                  meta="112 Days"
                  icon={Sparkles}
                />

                <div
                  style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}
                  className="grid gap-1 sm:gap-1.5 w-full"
                >
                  {heatmapWeeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-1 sm:gap-1.5">
                      {week.map((day) => {
                        const tone = day.isFuture
                          ? 'bg-transparent border border-dashed border-[#D8CEB8]/60 dark:border-[#2C2722]/60'
                          : day.level === 4
                          ? 'bg-[#7C2D36] dark:bg-[#E88B95]'
                          : day.level === 3
                          ? 'bg-[#7C2D36]/75 dark:bg-[#E88B95]/75'
                          : day.level === 2
                          ? 'bg-[#8C6D46]/65 dark:bg-[#D9B675]/65'
                          : day.level === 1
                          ? 'bg-[#8C6D46]/30 dark:bg-[#D9B675]/30'
                          : 'bg-[#E7E0D1]/80 dark:bg-[#1C1916]';

                        return (
                          <button
                            key={day.key}
                            type="button"
                            onMouseEnter={() => setHoveredHeatDay(day)}
                            onClick={() => setHoveredHeatDay(day)}
                            className={`w-full aspect-square rounded-[2px] sm:rounded-[3px] transition-transform hover:scale-110 cursor-pointer ${tone} ${
                              day.isToday
                                ? 'ring-1 ring-[#7C2D36] dark:ring-[#D9B675] ring-offset-1 ring-offset-[#F3EFE6] dark:ring-offset-[#11100F]'
                                : ''
                            }`}
                            title={`${formatHeatmapDate(day.key)}: ${day.pages}p, ${day.minutes}m`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="flex items-center justify-between gap-2 text-[9px] text-[#8E8273] dark:text-[#968978]"
                >
                  <span className="truncate">
                    {hoveredHeatDay
                      ? `${formatHeatmapDate(hoveredHeatDay.key)}: ${hoveredHeatDay.pages}p â€¢ ${hoveredHeatDay.minutes}m`
                      : 'Tap any square to inspect'}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span>Less</span>
                    <span className="w-2 h-2 rounded-[2px] bg-[#E7E0D1] dark:bg-[#1C1916]" />
                    <span className="w-2 h-2 rounded-[2px] bg-[#8C6D46]/30 dark:bg-[#D9B675]/30" />
                    <span className="w-2 h-2 rounded-[2px] bg-[#8C6D46]/65 dark:bg-[#D9B675]/65" />
                    <span className="w-2 h-2 rounded-[2px] bg-[#7C2D36]/75 dark:bg-[#E88B95]/75" />
                    <span className="w-2 h-2 rounded-[2px] bg-[#7C2D36] dark:bg-[#E88B95]" />
                    <span>More</span>
                  </div>
                </div>
              </section>

              {/* Monthly Trend */}
              <section className="lg:col-span-4 space-y-3.5">
                <SectionHeading
                  title="Monthly Output"
                  meta="Last 6 Months"
                  icon={TrendingUp}
                />

                {activity.monthlyTrend?.length > 0 ? (
                  <div className="flex items-end justify-between gap-2.5 h-36 pt-3">
                    {activity.monthlyTrend.map((m) => {
                      const heightPct = Math.max(8, Math.round(((m.pages || 0) / maxMonthlyPages) * 100));
                      return (
                        <div
                          key={m.month}
                          className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                        >
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] font-bold text-[#7C2D36] dark:text-[#E88B95]"
                          >
                            {m.pages}p
                          </span>
                          <div className="w-full max-w-[32px] flex-1 flex items-end bg-[#E7E0D1]/70 dark:bg-[#1B1815] rounded-t-sm overflow-hidden">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full bg-gradient-to-t from-[#7C2D36] to-[#9E414B] dark:from-[#C96B76] dark:to-[#E88B95] rounded-t-sm transition-all duration-500"
                              title={`${m.month}: ${m.pages} pages, ${m.minutes} mins (${m.activeDays} active days)`}
                            />
                          </div>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96]"
                          >
                            {formatShortMonth(m.month)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-10 text-center text-xs text-[#8E8273]"
                  >
                    Log sessions to unlock monthly trends.
                  </p>
                )}
              </section>

              {/* Day-of-Week Rhythm */}
              <section className="lg:col-span-3 space-y-3.5">
                <SectionHeading
                  title="Weekly Rhythm"
                  meta={
                    records.bestWeekday.sessions > 0
                      ? `Peak: ${records.bestWeekday.label}`
                      : 'By Day'
                  }
                />

                <div className="flex items-end justify-between gap-1.5 h-36 pt-3">
                  {records.totals.map((d) => {
                    const score = d.minutes + d.pages;
                    const hPct = score > 0 ? Math.max(10, Math.round((score / records.maxScore) * 100)) : 4;
                    return (
                      <div
                        key={d.label}
                        className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                      >
                        <div className="w-full max-w-[24px] flex-1 flex items-end bg-[#E7E0D1]/60 dark:bg-[#1B1815] rounded-t-sm overflow-hidden">
                          <div
                            style={{ height: `${hPct}%` }}
                            className="w-full bg-[#8C6D46] dark:bg-[#D9B675] rounded-t-sm transition-all duration-500"
                            title={`${d.label}: ${d.pages}p â€¢ ${d.minutes}m (${d.sessions} sessions)`}
                          />
                        </div>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96]"
                        >
                          {d.label.slice(0, 2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>


            {/* ================================================================= */}
            {/* 2B. READING CHARTER (ANNUAL GOAL & MILESTONE SEALS)               */}
            {/* ================================================================= */}
            {(() => {
              const now = new Date();
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              const dayOfYear = Math.max(1, Math.ceil((now - startOfYear) / 86400000));
              const expectedByNow = (annualGoal * dayOfYear) / 365;
              const diff = overview.read - expectedByNow;
              const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

              const milestones = [
                {
                  id: 'spark',
                  label: 'First Spark',
                  desc: '3-day streak',
                  unlocked: (streak.longestStreak || 0) >= 3
                },
                {
                  id: 'weekender',
                  label: 'Weekender',
                  desc: '7-day streak',
                  unlocked: (streak.longestStreak || 0) >= 7
                },
                {
                  id: 'pages500',
                  label: 'Page Turner',
                  desc: '500+ pages',
                  unlocked: (activity.totalPages || 0) >= 500
                },
                {
                  id: 'pages1000',
                  label: 'Archivist',
                  desc: '1,000+ pages',
                  unlocked: (activity.totalPages || 0) >= 1000
                },
                {
                  id: 'polymath',
                  label: 'Polymath',
                  desc: '5+ genres read',
                  unlocked: (stats?.byGenre || []).filter((g) => g.read > 0).length >= 5
                },
                {
                  id: 'series',
                  label: 'Series Finisher',
                  desc: '1+ series done',
                  unlocked: derived.seriesList.some((s) => s.total > 0 && s.read >= s.total)
                }
              ];

              return (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
                        Reading Charter &amp; Milestones
                      </h2>
                    </div>

                    {!isEditingGoal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGoalDraft(String(annualGoal));
                          setIsEditingGoal(true);
                        }}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] hover:underline cursor-pointer"
                      >
                        Edit Target ({annualGoal} vols)
                      </button>
                    ) : (
                      <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={goalDraft}
                          onChange={(e) => setGoalDraft(e.target.value)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-16 h-7 px-2 rounded bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none focus:border-[#7C2D36]"
                        />
                        <button
                          type="submit"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="h-7 px-2.5 rounded bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Annual Goal Bar */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {overview.read} of {annualGoal} Volumes ({goalPct}%)
                        </span>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`text-[10px] font-bold ${
                            diff >= 0
                              ? 'text-[#2B4C3F] dark:text-[#6CA88E]'
                              : 'text-[#8C6D46] dark:text-[#D9B675]'
                          }`}
                        >
                          {diff >= 0.5
                            ? `Ahead by ${diff.toFixed(1)} vols`
                            : diff <= -0.5
                            ? `${Math.abs(diff).toFixed(1)} behind pace`
                            : 'Right on pace'}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(goalPct, overview.read > 0 ? 4 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7C2D36] to-[#8C6D46] dark:from-[#E88B95] dark:to-[#D9B675] transition-all duration-500"
                        />
                      </div>
                    </div>

                    {/* Milestone Seals */}
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md border transition-colors ${
                            m.unlocked
                              ? 'border-[#8C6D46]/45 dark:border-[#D9B675]/45 bg-[#8C6D46]/8 dark:bg-[#D9B675]/10'
                              : 'border-[#D8CEB8]/60 dark:border-[#2C2722]/60 opacity-45'
                          }`}
                        >
                          <ShieldCheck
                            size={14}
                            className={
                              m.unlocked
                                ? 'text-[#7C2D36] dark:text-[#D9B675] shrink-0'
                                : 'text-[#8E8273] shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                              {m.label}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[9px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {m.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* ================================================================= */}
            {/* 4. PERSONAL RECORDS & CRITIC ALIGNMENT                            */}
            {/* ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              {/* Reading Records */}
              <section className="lg:col-span-6 space-y-3.5">
                <SectionHeading title="Personal Records" meta="All-Time Bests" icon={Trophy} />

                <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 pt-1">
                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Best Day (Pages)
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-[#7C2D36] dark:text-[#E88B95] block">
                      {records.bestDayByPages ? `${records.bestDayByPages.pages} pages` : 'â€”'}
                    </span>
                    {records.bestDayByPages && (
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] text-[#6B6054] dark:text-[#B8AA96]"
                      >
                        {formatHeatmapDate(records.bestDayByPages.dateKey)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Best Day (Time)
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-[#2B4C3F] dark:text-[#6CA88E] block">
                      {records.bestDayByMinutes ? `${records.bestDayByMinutes.minutes} mins` : 'â€”'}
                    </span>
                    {records.bestDayByMinutes && (
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] text-[#6B6054] dark:text-[#B8AA96]"
                      >
                        {formatHeatmapDate(records.bestDayByMinutes.dateKey)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Best Month
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-[#1E1915] dark:text-[#F4EFE6] block">
                      {records.bestMonth ? `${records.bestMonth.pages} pages` : 'â€”'}
                    </span>
                    {records.bestMonth && (
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] text-[#6B6054] dark:text-[#B8AA96]"
                      >
                        {formatShortMonth(records.bestMonth.month)} â€¢ {records.bestMonth.activeDays} active days
                      </span>
                    )}
                  </div>

                  <div>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] uppercase font-bold text-[#8E8273] block"
                    >
                      Wishlist Queue
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-[#4D2C44] dark:text-[#C08CB2] block">
                      {overview.wishlist} books
                    </span>
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] text-[#6B6054] dark:text-[#B8AA96]"
                    >
                      {derived.pagesInWishlist > 0 ? `${derived.pagesInWishlist.toLocaleString()}p total` : 'Unowned queue'}
                    </span>
                  </div>
                </div>
              </section>

              {/* Critic Alignment (Personal Score vs Goodreads) */}
              <section className="lg:col-span-6 space-y-3.5">
                <SectionHeading
                  title="Critic Alignment"
                  meta={
                    derived.criticDelta !== null
                      ? `${derived.criticDelta >= 0 ? '+' : ''}${derived.criticDelta}â˜… vs Goodreads`
                      : 'Rate books to compare'
                  }
                  icon={Compass}
                />

                {derived.bothRatedCount === 0 ? (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-4 text-xs text-[#8E8273]"
                  >
                    Rate books with a Goodreads score to see how your taste compares.
                  </p>
                ) : (
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                      <div>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] uppercase font-bold text-[#8E8273] block"
                        >
                          Your Avg (5â˜… eq.)
                        </span>
                        <span className="text-xl font-bold text-[#7C2D36] dark:text-[#E88B95]">
                          {derived.personalFiveAvg} â˜…
                        </span>
                      </div>
                      <div>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] uppercase font-bold text-[#8E8273] block"
                        >
                          Goodreads Avg
                        </span>
                        <span className="text-xl font-bold text-[#8C6D46] dark:text-[#D9B675]">
                          {derived.grSubsetAvg} â˜…
                        </span>
                      </div>
                      <div>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] uppercase font-bold text-[#8E8273] block"
                        >
                          Verdict
                        </span>
                        <span className="text-sm italic font-bold text-[#5C5146] dark:text-[#C8BCA9]">
                          {derived.criticDelta > 0.15
                            ? 'Generous admirer'
                            : derived.criticDelta < -0.15
                            ? 'Discerning critic'
                            : 'In sync with readers'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-dashed border-[#D8CEB8] dark:border-[#2E2822]">
                      {derived.hiddenGem && (
                        <div>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] uppercase font-bold text-[#2B4C3F] dark:text-[#6CA88E] block"
                          >
                            Rated Higher ({derived.hiddenGem.diff >= 0 ? '+' : ''}{derived.hiddenGem.diff}â˜…)
                          </span>
                          <span className="text-sm font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate block">
                            {derived.hiddenGem.title}
                          </span>
                        </div>
                      )}
                      {derived.toughPick && (
                        <div>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] uppercase font-bold text-[#7C2D36] dark:text-[#E88B95] block"
                          >
                            Toughest Pick ({derived.toughPick.diff >= 0 ? '+' : ''}{derived.toughPick.diff}â˜…)
                          </span>
                          <span className="text-sm font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate block">
                            {derived.toughPick.title}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>


            {/* ================================================================= */}
            {/* 2B. READING CHARTER (ANNUAL GOAL & MILESTONE SEALS)               */}
            {/* ================================================================= */}
            {(() => {
              const now = new Date();
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              const dayOfYear = Math.max(1, Math.ceil((now - startOfYear) / 86400000));
              const expectedByNow = (annualGoal * dayOfYear) / 365;
              const diff = overview.read - expectedByNow;
              const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

              const milestones = [
                {
                  id: 'spark',
                  label: 'First Spark',
                  desc: '3-day streak',
                  unlocked: (streak.longestStreak || 0) >= 3
                },
                {
                  id: 'weekender',
                  label: 'Weekender',
                  desc: '7-day streak',
                  unlocked: (streak.longestStreak || 0) >= 7
                },
                {
                  id: 'pages500',
                  label: 'Page Turner',
                  desc: '500+ pages',
                  unlocked: (activity.totalPages || 0) >= 500
                },
                {
                  id: 'pages1000',
                  label: 'Archivist',
                  desc: '1,000+ pages',
                  unlocked: (activity.totalPages || 0) >= 1000
                },
                {
                  id: 'polymath',
                  label: 'Polymath',
                  desc: '5+ genres read',
                  unlocked: (stats?.byGenre || []).filter((g) => g.read > 0).length >= 5
                },
                {
                  id: 'series',
                  label: 'Series Finisher',
                  desc: '1+ series done',
                  unlocked: derived.seriesList.some((s) => s.total > 0 && s.read >= s.total)
                }
              ];

              return (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
                        Reading Charter &amp; Milestones
                      </h2>
                    </div>

                    {!isEditingGoal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGoalDraft(String(annualGoal));
                          setIsEditingGoal(true);
                        }}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] hover:underline cursor-pointer"
                      >
                        Edit Target ({annualGoal} vols)
                      </button>
                    ) : (
                      <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={goalDraft}
                          onChange={(e) => setGoalDraft(e.target.value)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-16 h-7 px-2 rounded bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none focus:border-[#7C2D36]"
                        />
                        <button
                          type="submit"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="h-7 px-2.5 rounded bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Annual Goal Bar */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {overview.read} of {annualGoal} Volumes ({goalPct}%)
                        </span>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`text-[10px] font-bold ${
                            diff >= 0
                              ? 'text-[#2B4C3F] dark:text-[#6CA88E]'
                              : 'text-[#8C6D46] dark:text-[#D9B675]'
                          }`}
                        >
                          {diff >= 0.5
                            ? `Ahead by ${diff.toFixed(1)} vols`
                            : diff <= -0.5
                            ? `${Math.abs(diff).toFixed(1)} behind pace`
                            : 'Right on pace'}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(goalPct, overview.read > 0 ? 4 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7C2D36] to-[#8C6D46] dark:from-[#E88B95] dark:to-[#D9B675] transition-all duration-500"
                        />
                      </div>
                    </div>

                    {/* Milestone Seals */}
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md border transition-colors ${
                            m.unlocked
                              ? 'border-[#8C6D46]/45 dark:border-[#D9B675]/45 bg-[#8C6D46]/8 dark:bg-[#D9B675]/10'
                              : 'border-[#D8CEB8]/60 dark:border-[#2C2722]/60 opacity-45'
                          }`}
                        >
                          <ShieldCheck
                            size={14}
                            className={
                              m.unlocked
                                ? 'text-[#7C2D36] dark:text-[#D9B675] shrink-0'
                                : 'text-[#8E8273] shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                              {m.label}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[9px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {m.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* ================================================================= */}
            {/* 5. GENRE MASTERY, DIFFICULTY & TASTE                              */}
            {/* ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              {/* Genre Mastery */}
              <section className="lg:col-span-6 space-y-4">
                <SectionHeading title="Genre Mastery" meta="Read / Total" />

                <div className="space-y-3">
                  {byGenre.map((g) => {
                    const pct = g.total ? Math.round((g.read / g.total) * 100) : 0;
                    return (
                      <div key={g.genre} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 text-sm">
                          <span className="font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate">
                            {g.genre}
                          </span>
                          <span
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[10px] font-bold text-[#6B6054] dark:text-[#B8AA96] shrink-0"
                          >
                            {g.read}/{g.total}
                            {g.avgGoodreadsRating ? ` â€¢ â˜… ${g.avgGoodreadsRating}` : ''}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                          <div
                            style={{ width: `${Math.max(pct, g.read > 0 ? 5 : 0)}%` }}
                            className="h-full rounded-full bg-[#2B4C3F] dark:bg-[#6CA88E] transition-all duration-500"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Difficulty + Score Distribution + Popularity */}
              <section className="lg:col-span-6 space-y-6">
                <div className="space-y-4">
                  <SectionHeading
                    title="Difficulty &amp; Taste"
                    meta={`Avg ${overview.avgDifficulty || 'â€”'}/10`}
                    icon={Award}
                  />

                  <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                    {[
                      {
                        tier: 'Beginner',
                        color: 'bg-[#2B4C3F] dark:bg-[#6CA88E]',
                        text: 'text-[#2B4C3F] dark:text-[#6CA88E]'
                      },
                      {
                        tier: 'Medium',
                        color: 'bg-[#8C6D46] dark:bg-[#D9B675]',
                        text: 'text-[#6B5132] dark:text-[#D9B675]'
                      },
                      {
                        tier: 'Advanced',
                        color: 'bg-[#7C2D36] dark:bg-[#E88B95]',
                        text: 'text-[#7C2D36] dark:text-[#E88B95]'
                      }
                    ].map(({ tier, color, text }) => {
                      const statsTier = byDifficulty[tier] || { total: 0, read: 0 };
                      const pct = statsTier.total
                        ? Math.round((statsTier.read / statsTier.total) * 100)
                        : 0;
                      return (
                        <div key={tier} className="space-y-1">
                          <div className={`text-sm sm:text-base font-bold ${text}`}>{tier}</div>
                          <div
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] sm:text-[10px] font-bold text-[#6B6054] dark:text-[#B8AA96] truncate"
                          >
                            {statsTier.read}/{statsTier.total} â€¢ {pct}%
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full ${color}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Score Tiers & Popularity Tiers */}
                <div className="grid grid-cols-2 gap-4 sm:gap-5 pt-2 border-t border-dashed border-[#D8CEB8] dark:border-[#2E2822]">
                  <div className="space-y-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] block"
                    >
                      Rating Tiers ({derived.ratedCount})
                    </span>
                    <div className="space-y-1.5">
                      {derived.scoreBuckets.map((b) => (
                        <div
                          key={b.label}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="flex items-center justify-between text-[9px] sm:text-[10px] gap-1"
                        >
                          <span className="text-[#5C5146] dark:text-[#C8BCA9] truncate">{b.label}</span>
                          <span className="font-bold text-[#1E1915] dark:text-[#F4EFE6] shrink-0">
                            {b.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] block"
                    >
                      Popularity Mix
                    </span>
                    <div className="space-y-1.5">
                      {derived.popularityBreakdown.map((p) => (
                        <div
                          key={p.tier}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="flex items-center justify-between text-[9px] sm:text-[10px] gap-1"
                        >
                          <span className="text-[#5C5146] dark:text-[#C8BCA9] truncate">
                            {p.tier}
                          </span>
                          <span className="font-bold text-[#1E1915] dark:text-[#F4EFE6] shrink-0">
                            {p.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>


            {/* ================================================================= */}
            {/* 2B. READING CHARTER (ANNUAL GOAL & MILESTONE SEALS)               */}
            {/* ================================================================= */}
            {(() => {
              const now = new Date();
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              const dayOfYear = Math.max(1, Math.ceil((now - startOfYear) / 86400000));
              const expectedByNow = (annualGoal * dayOfYear) / 365;
              const diff = overview.read - expectedByNow;
              const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

              const milestones = [
                {
                  id: 'spark',
                  label: 'First Spark',
                  desc: '3-day streak',
                  unlocked: (streak.longestStreak || 0) >= 3
                },
                {
                  id: 'weekender',
                  label: 'Weekender',
                  desc: '7-day streak',
                  unlocked: (streak.longestStreak || 0) >= 7
                },
                {
                  id: 'pages500',
                  label: 'Page Turner',
                  desc: '500+ pages',
                  unlocked: (activity.totalPages || 0) >= 500
                },
                {
                  id: 'pages1000',
                  label: 'Archivist',
                  desc: '1,000+ pages',
                  unlocked: (activity.totalPages || 0) >= 1000
                },
                {
                  id: 'polymath',
                  label: 'Polymath',
                  desc: '5+ genres read',
                  unlocked: (stats?.byGenre || []).filter((g) => g.read > 0).length >= 5
                },
                {
                  id: 'series',
                  label: 'Series Finisher',
                  desc: '1+ series done',
                  unlocked: derived.seriesList.some((s) => s.total > 0 && s.read >= s.total)
                }
              ];

              return (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
                        Reading Charter &amp; Milestones
                      </h2>
                    </div>

                    {!isEditingGoal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGoalDraft(String(annualGoal));
                          setIsEditingGoal(true);
                        }}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] hover:underline cursor-pointer"
                      >
                        Edit Target ({annualGoal} vols)
                      </button>
                    ) : (
                      <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={goalDraft}
                          onChange={(e) => setGoalDraft(e.target.value)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-16 h-7 px-2 rounded bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none focus:border-[#7C2D36]"
                        />
                        <button
                          type="submit"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="h-7 px-2.5 rounded bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Annual Goal Bar */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {overview.read} of {annualGoal} Volumes ({goalPct}%)
                        </span>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`text-[10px] font-bold ${
                            diff >= 0
                              ? 'text-[#2B4C3F] dark:text-[#6CA88E]'
                              : 'text-[#8C6D46] dark:text-[#D9B675]'
                          }`}
                        >
                          {diff >= 0.5
                            ? `Ahead by ${diff.toFixed(1)} vols`
                            : diff <= -0.5
                            ? `${Math.abs(diff).toFixed(1)} behind pace`
                            : 'Right on pace'}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(goalPct, overview.read > 0 ? 4 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7C2D36] to-[#8C6D46] dark:from-[#E88B95] dark:to-[#D9B675] transition-all duration-500"
                        />
                      </div>
                    </div>

                    {/* Milestone Seals */}
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md border transition-colors ${
                            m.unlocked
                              ? 'border-[#8C6D46]/45 dark:border-[#D9B675]/45 bg-[#8C6D46]/8 dark:bg-[#D9B675]/10'
                              : 'border-[#D8CEB8]/60 dark:border-[#2C2722]/60 opacity-45'
                          }`}
                        >
                          <ShieldCheck
                            size={14}
                            className={
                              m.unlocked
                                ? 'text-[#7C2D36] dark:text-[#D9B675] shrink-0'
                                : 'text-[#8E8273] shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                              {m.label}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[9px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {m.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* ================================================================= */}
            {/* 6. SERIES CHRONICLES, TOP AUTHORS & HALL OF FAME                  */}
            {/* ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              {/* Series Progress */}
              <section className="lg:col-span-5 space-y-4">
                <SectionHeading
                  title="Series Chronicles"
                  meta={`${derived.seriesList.length} Series`}
                />

                {derived.seriesList.length === 0 ? (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-6 text-xs text-[#8E8273]"
                  >
                    No series volumes cataloged yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {derived.seriesList.map((s) => {
                      const pct = s.total ? Math.round((s.read / s.total) * 100) : 0;
                      return (
                        <div key={s.name} className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-base font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate block leading-tight">
                                {s.name}
                              </span>
                              <span className="text-xs italic text-[#6B6054] dark:text-[#B8AA96]">
                                {s.author}
                              </span>
                            </div>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] font-bold text-[#7C2D36] dark:text-[#E88B95] shrink-0"
                            >
                              {s.read}/{s.total} read
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                            <div
                              style={{ width: `${Math.max(pct, s.read > 0 ? 6 : 0)}%` }}
                              className="h-full rounded-full bg-[#7C2D36] dark:bg-[#E88B95]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Most Collected Authors */}
              <section className="lg:col-span-3 space-y-4">
                <SectionHeading title="Top Authors" meta="Read / Total" />

                <div className="divide-y divide-[#E5DEC9] dark:divide-[#2C2722]">
                  {derived.topAuthors.map((a) => (
                    <div
                      key={a.author}
                      className="py-2 first:pt-0 flex items-baseline justify-between gap-2"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate">
                        {a.author}
                      </span>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[10px] font-bold text-[#8C6D46] dark:text-[#D9B675] shrink-0"
                      >
                        {a.read}/{a.total}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Hall of Fame */}
              <section className="lg:col-span-4 space-y-4">
                <SectionHeading title="Hall of Fame" meta="Favorites &amp; Top" icon={Heart} />

                {derived.hallOfFame.length === 0 ? (
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-6 text-xs text-[#8E8273]"
                  >
                    Rate or favorite books to feature them here.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E5DEC9] dark:divide-[#2C2722]">
                    {derived.hallOfFame.map((entry) => (
                      <div
                        key={entry._id}
                        className="py-2 first:pt-0 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-sm sm:text-base font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                            {entry.book?.title}
                          </div>
                          <div className="text-xs italic text-[#6B6054] dark:text-[#B8AA96] truncate">
                            {entry.book?.author}
                          </div>
                        </div>
                        <div
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="flex items-center gap-1.5 shrink-0"
                        >
                          {entry.isFavorite && (
                            <Heart
                              size={12}
                              className="fill-[#7C2D36] text-[#7C2D36] dark:fill-[#E88B95] dark:text-[#E88B95]"
                            />
                          )}
                          {typeof entry.rating === 'number' && (
                            <span className="text-[11px] font-bold text-[#7C2D36] dark:text-[#E88B95]">
                              {entry.rating.toFixed(1)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>


            {/* ================================================================= */}
            {/* 2B. READING CHARTER (ANNUAL GOAL & MILESTONE SEALS)               */}
            {/* ================================================================= */}
            {(() => {
              const now = new Date();
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              const dayOfYear = Math.max(1, Math.ceil((now - startOfYear) / 86400000));
              const expectedByNow = (annualGoal * dayOfYear) / 365;
              const diff = overview.read - expectedByNow;
              const goalPct = Math.min(100, Math.round(((overview.read || 0) / annualGoal) * 100));

              const milestones = [
                {
                  id: 'spark',
                  label: 'First Spark',
                  desc: '3-day streak',
                  unlocked: (streak.longestStreak || 0) >= 3
                },
                {
                  id: 'weekender',
                  label: 'Weekender',
                  desc: '7-day streak',
                  unlocked: (streak.longestStreak || 0) >= 7
                },
                {
                  id: 'pages500',
                  label: 'Page Turner',
                  desc: '500+ pages',
                  unlocked: (activity.totalPages || 0) >= 500
                },
                {
                  id: 'pages1000',
                  label: 'Archivist',
                  desc: '1,000+ pages',
                  unlocked: (activity.totalPages || 0) >= 1000
                },
                {
                  id: 'polymath',
                  label: 'Polymath',
                  desc: '5+ genres read',
                  unlocked: (stats?.byGenre || []).filter((g) => g.read > 0).length >= 5
                },
                {
                  id: 'series',
                  label: 'Series Finisher',
                  desc: '1+ series done',
                  unlocked: derived.seriesList.some((s) => s.total > 0 && s.read >= s.total)
                }
              ];

              return (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#D8CEB8] dark:border-[#2E2822]">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                      <h2 className="text-lg sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]">
                        Reading Charter &amp; Milestones
                      </h2>
                    </div>

                    {!isEditingGoal ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGoalDraft(String(annualGoal));
                          setIsEditingGoal(true);
                        }}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] hover:underline cursor-pointer"
                      >
                        Edit Target ({annualGoal} vols)
                      </button>
                    ) : (
                      <form onSubmit={saveAnnualGoal} className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          max="365"
                          value={goalDraft}
                          onChange={(e) => setGoalDraft(e.target.value)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-16 h-7 px-2 rounded bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none focus:border-[#7C2D36]"
                        />
                        <button
                          type="submit"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="h-7 px-2.5 rounded bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                    {/* Annual Goal Bar */}
                    <div className="lg:col-span-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6]">
                          {overview.read} of {annualGoal} Volumes ({goalPct}%)
                        </span>
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`text-[10px] font-bold ${
                            diff >= 0
                              ? 'text-[#2B4C3F] dark:text-[#6CA88E]'
                              : 'text-[#8C6D46] dark:text-[#D9B675]'
                          }`}
                        >
                          {diff >= 0.5
                            ? `Ahead by ${diff.toFixed(1)} vols`
                            : diff <= -0.5
                            ? `${Math.abs(diff).toFixed(1)} behind pace`
                            : 'Right on pace'}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-full bg-[#E7E0D1] dark:bg-[#1B1815] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(goalPct, overview.read > 0 ? 4 : 0)}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#7C2D36] to-[#8C6D46] dark:from-[#E88B95] dark:to-[#D9B675] transition-all duration-500"
                        />
                      </div>
                    </div>

                    {/* Milestone Seals */}
                    <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`flex items-center gap-2 py-1.5 px-2.5 rounded-md border transition-colors ${
                            m.unlocked
                              ? 'border-[#8C6D46]/45 dark:border-[#D9B675]/45 bg-[#8C6D46]/8 dark:bg-[#D9B675]/10'
                              : 'border-[#D8CEB8]/60 dark:border-[#2C2722]/60 opacity-45'
                          }`}
                        >
                          <ShieldCheck
                            size={14}
                            className={
                              m.unlocked
                                ? 'text-[#7C2D36] dark:text-[#D9B675] shrink-0'
                                : 'text-[#8E8273] shrink-0'
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                              {m.label}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[9px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {m.desc}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}
          </div>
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
        initialDateKey={todayKey}
        onLogged={fetchAllStats}
      />
    </div>
  );
};

export default Stats;
