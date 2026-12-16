import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import {
  Plus,
  Search,
  X,
  Loader2,
  Trash2,
  Star,
  Edit3,
  CheckCircle2,
  BookMarked,
  Bookmark,
  UploadCloud,
  ArrowUpDown,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Library,
  BookOpen,
  RotateCcw,
  Flame,
  ShoppingBag,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import { getLocalTodayKey } from '../utils/dateUtils';

import AddBookModal from '../components/AddBookModal';
import QuickLogModal from '../components/QuickLogModal';
import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import GenreBookshelf from '../components/GenreBookshelf';
import OpenBookSpread from '../components/OpenBookSpread';

const BulkImportBooksModal = lazy(() => import('../components/BulkImportBooksModal'));

const TABS = [
  { id: 'SHELF', label: 'Reading & Backlog', shortLabel: 'Shelf', icon: BookMarked },
  { id: 'WISHLIST', label: 'Wishlist', shortLabel: 'Wishlist', icon: ShoppingBag },
  { id: 'READ', label: 'Read', shortLabel: 'Read', icon: CheckCircle2 },
  { id: 'FAVORITES', label: 'Favs', shortLabel: 'Favs', icon: Star }
];

const STATUS_OPTIONS = [
  { value: 'TO_READ', label: 'Backlog' },
  { value: 'WISHLIST', label: 'Wishlist' },
  { value: 'READING', label: 'Reading' },
  { value: 'READ', label: 'Finished' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'DROPPED', label: 'Dropped' }
];

const STATUS_BADGE_STYLES = {
  READ: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-600/30',
  READING: 'bg-[#7C2D36]/10 dark:bg-[#D97782]/15 text-[#7C2D36] dark:text-[#D97782] border-[#7C2D36]/30 dark:border-[#D97782]/35',
  TO_READ: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-600/30',
  WISHLIST: 'bg-[#4D2C44]/10 dark:bg-[#C08CB2]/15 text-[#4D2C44] dark:text-[#C08CB2] border-[#4D2C44]/30 dark:border-[#C08CB2]/35',
  ON_HOLD: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/30',
  DROPPED: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30'
};

const DIFFICULTY_TIERS = [
  { id: 'ALL', label: 'All Levels' },
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Medium', label: 'Medium' },
  { id: 'Advanced', label: 'Advanced' }
];

const DIFFICULTY_BADGE_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/40',
  Advanced: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/40'
};

const SORTS = [
  { value: 'default', label: 'Series & Title' },
  { value: 'goodreadsRating', label: 'Goodreads Score' },
  { value: 'rating', label: 'My Score' },
  { value: 'author', label: 'Author (A - Z)' },
  { value: 'difficulty', label: 'Difficulty' }
];

// =========================================================================
// CUSTOM INLINE STATUS POPOVER (Zero Native <select>)
// =========================================================================
const StatusBadgeDropdown = ({ status, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const currentOpt = STATUS_OPTIONS.find((o) => o.value === status) || STATUS_OPTIONS[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        style={{ fontFamily: "'Fira Code', monospace" }}
        className={`inline-flex items-center gap-1 h-6 px-1.5 sm:px-2 text-[9px] font-bold uppercase tracking-wider border rounded transition-all cursor-pointer outline-none ${
          STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.TO_READ
        }`}
      >
        <span>{currentOpt.label}</span>
        <ChevronDown size={9} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+4px)] w-36 rounded-lg bg-[#FAF9F6] dark:bg-[#18191D] border border-zinc-300 dark:border-zinc-700 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-2 py-1 text-[8px] font-bold tracking-wider uppercase text-zinc-400 select-none"
          >
            Move Shelf
          </div>
          {STATUS_OPTIONS.map((opt) => {
            const isSelected = opt.value === status;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[11px] font-semibold text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#7C2D36] text-[#FAF9F6] dark:bg-[#D97782] dark:text-zinc-950 font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={11} strokeWidth={3} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// =========================================================================
// MAIN BOOKS PAGE
// =========================================================================
const Books = () => {
  const { request, loading: apiLoading } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  // Primary Data
  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Sort (Defaults to combined Reading & Backlog shelf)
  const [activeTab, setActiveTab] = useState('SHELF');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');

  // Command Bar Popovers
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false);
  const sortRef = useRef(null);

  // Modals & Drawers
  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState(null);

  // Daily Habit Check-In Drawer State
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);

  // Active pulled book on shelf
  const [selectedEntryId, setSelectedEntryId] = useState(null);

  // Bookshop Series Gaps & Reading Oracle
  const [onlySeriesGaps, setOnlySeriesGaps] = useState(false);
  const [isOracleOpen, setIsOracleOpen] = useState(false);
  const [oracleSource, setOracleSource] = useState('TO_READ');
  const [oracleLength, setOracleLength] = useState('ANY');
  const [oraclePick, setOraclePick] = useState(null);

  // Close sort popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, []);

  const fetchBooksAndStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const [booksRes, statsRes] = await Promise.all([
        request('/books/my', 'GET'),
        request(`/books/stats?todayKey=${todayKey}`, 'GET')
      ]);

      const booksData = Array.isArray(booksRes)
        ? booksRes
        : Array.isArray(booksRes?.data)
        ? booksRes.data
        : [];
      setEntries(booksData);

      if (statsRes?.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Failed to load books:', err);
      toast.error('Could not load reading vault');
    } finally {
      setIsLoading(false);
    }
  }, [request, todayKey]);

  useEffect(() => {
    fetchBooksAndStats();
  }, [fetchBooksAndStats]);

  // Tab Counts (single-pass O(n))
  const tabCounts = useMemo(() => {
    let reading = 0;
    let toRead = 0;
    let wishlist = 0;
    let read = 0;
    let favorites = 0;
    for (const e of entries) {
      if (e.status === 'READING') reading += 1;
      else if (e.status === 'TO_READ') toRead += 1;
      else if (e.status === 'WISHLIST') wishlist += 1;
      else if (e.status === 'READ') read += 1;
      if (e.isFavorite) favorites += 1;
    }
    return {
      SHELF: reading + toRead,
      READING: reading,
      TO_READ: toRead,
      WISHLIST: wishlist,
      READ: read,
      FAVORITES: favorites
    };
  }, [entries]);

  // Unique Genres
  const availableGenres = useMemo(() => {
    const set = new Set();
    entries.forEach((e) => {
      if (e.book?.genre) set.add(e.book.genre);
    });
    return Array.from(set).sort();
  }, [entries]);

  const activeExtraFiltersCount = [
    selectedGenre !== 'ALL',
    selectedDifficulty !== 'ALL'
  ].filter(Boolean).length;

  const handleResetFilters = () => {
    setSelectedGenre('ALL');
    setSelectedDifficulty('ALL');
  };

  // Sort helper
  const sortEntriesList = useCallback(
    (list) => {
      return [...list].sort((a, b) => {
        const bookA = a.book || {};
        const bookB = b.book || {};
        switch (sortBy) {
          case 'goodreadsRating':
            return (bookB.goodreadsRating || 0) - (bookA.goodreadsRating || 0);
          case 'rating':
            return (b.rating || 0) - (a.rating || 0);
          case 'author':
            return (bookA.author || '').localeCompare(bookB.author || '');
          case 'difficulty':
            return (bookA.difficulty || 99) - (bookB.difficulty || 99);
          default: {
            const orderA = bookA.seriesOrder ?? 9999;
            const orderB = bookB.seriesOrder ?? 9999;
            if (orderA !== orderB) return orderA - orderB;
            return (bookA.title || '').localeCompare(bookB.title || '');
          }
        }
      });
    },
    [sortBy]
  );

  // Series Gaps (Wishlist books belonging to a series already owned/started)
  const startedSeriesSet = useMemo(() => {
    const set = new Set();
    entries.forEach((e) => {
      const s = (e.book?.series || '').trim();
      if (s && (e.status === 'READ' || e.status === 'READING' || e.status === 'TO_READ')) {
        set.add(s.toLowerCase());
      }
    });
    return set;
  }, [entries]);

  const seriesGapsCount = useMemo(() => {
    return entries.filter((e) => {
      if (e.status !== 'WISHLIST') return false;
      const s = (e.book?.series || '').trim().toLowerCase();
      return Boolean(s && startedSeriesSet.has(s));
    }).length;
  }, [entries, startedSeriesSet]);

  const summonOracleBook = useCallback(
    (src = oracleSource, len = oracleLength) => {
      const pool = entries.filter((e) => {
        if (src === 'BOTH') {
          if (e.status !== 'TO_READ' && e.status !== 'WISHLIST') return false;
        } else if (e.status !== src) {
          return false;
        }
        const pages = e.book?.totalPages || 0;
        if (len === 'QUICK' && (pages === 0 || pages > 250)) return false;
        if (len === 'MEDIUM' && (pages < 250 || pages > 450)) return false;
        if (len === 'EPIC' && pages < 450) return false;
        return true;
      });

      if (pool.length === 0) {
        setOraclePick(null);
        toast.info('No matching volumes found for those criteria');
        return;
      }

      const candidates =
        pool.length > 1 && oraclePick
          ? pool.filter((p) => p._id !== oraclePick._id)
          : pool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setOraclePick(chosen);
    },
    [entries, oracleSource, oracleLength, oraclePick]
  );

  // Filter -> Segregate by Genre -> Group by Series vs Standalone
  const groupedByGenre = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    const filtered = entries.filter((entry) => {
      const b = entry.book || {};
      if (activeTab === 'FAVORITES' && !entry.isFavorite) return false;
      if (activeTab === 'SHELF' && entry.status !== 'READING' && entry.status !== 'TO_READ') {
        return false;
      }
      if (activeTab !== 'FAVORITES' && activeTab !== 'SHELF' && entry.status !== activeTab) {
        return false;
      }
      if (activeTab === 'WISHLIST' && onlySeriesGaps) {
        const s = (b.series || '').trim().toLowerCase();
        if (!s || !startedSeriesSet.has(s)) return false;
      }
      if (selectedGenre !== 'ALL' && b.genre !== selectedGenre) return false;
      if (selectedDifficulty !== 'ALL' && b.difficultyTier !== selectedDifficulty) return false;

      if (!q) return true;
      return (
        (b.title || '').toLowerCase().includes(q) ||
        (b.author || '').toLowerCase().includes(q) ||
        (b.series || '').toLowerCase().includes(q) ||
        (b.genre || '').toLowerCase().includes(q)
      );
    });

    const bucketMap = new Map();
    if (activeTab === 'SHELF') {
      const readingList = filtered.filter((e) => e.status === 'READING');
      const backlogList = filtered.filter((e) => e.status === 'TO_READ');
      if (readingList.length > 0) bucketMap.set('Currently Reading', readingList);
      if (backlogList.length > 0) bucketMap.set('Backlog', backlogList);
    } else {
      for (const entry of filtered) {
        const genreName = entry.book?.genre?.trim() || 'Uncategorized';
        if (!bucketMap.has(genreName)) {
          bucketMap.set(genreName, []);
        }
        bucketMap.get(genreName).push(entry);
      }
    }

    const orderedBuckets =
      activeTab === 'SHELF'
        ? Array.from(bucketMap.entries())
        : Array.from(bucketMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    return orderedBuckets.map(([genreName, genreEntries]) => {
        const seriesBuckets = new Map();
        const standalones = [];

        for (const entry of genreEntries) {
          const seriesName = (entry.book?.series || '').trim();
          if (seriesName) {
            if (!seriesBuckets.has(seriesName)) {
              seriesBuckets.set(seriesName, []);
            }
            seriesBuckets.get(seriesName).push(entry);
          } else {
            standalones.push(entry);
          }
        }

        const seriesGroups = Array.from(seriesBuckets.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([seriesName, items]) => ({
            seriesName,
            author: items[0]?.book?.author || '',
            items: sortEntriesList(items)
          }));

        return {
          genre: genreName,
          totalCount: genreEntries.length,
          seriesGroups,
          standalones: sortEntriesList(standalones)
        };
      });
  }, [entries, activeTab, selectedGenre, selectedDifficulty, searchQuery, sortEntriesList]);

  const totalVisible = useMemo(
    () => groupedByGenre.reduce((acc, g) => acc + g.totalCount, 0),
    [groupedByGenre]
  );

  // Handlers
  const handleQuickStatusChange = async (entryId, nextStatus) => {
    try {
      const res = await request(`/books/entries/${entryId}/status`, 'PATCH', {
        status: nextStatus
      });
      if (res?.success && res?.data) {
        setEntries((prev) => prev.map((item) => (item._id === entryId ? res.data : item)));
        const label = STATUS_OPTIONS.find((o) => o.value === nextStatus)?.label || nextStatus;
        toast.success(`Moved to ${label}`);
        const statsRes = await request(`/books/stats?todayKey=${todayKey}`, 'GET');
        if (statsRes?.data) setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Status update error:', err);
      toast.error('Could not update status');
    }
  };

  const handleToggleFavorite = async (entryId, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await request(`/books/entries/${entryId}/favorite`, 'PATCH');
      if (res?.success && res?.data) {
        setEntries((prev) => prev.map((item) => (item._id === entryId ? res.data : item)));
      }
    } catch (err) {
      console.error('Toggle favorite error:', err);
      toast.error('Could not toggle favorite');
    }
  };

  const handleDeleteBook = async () => {
    if (!deletingEntry?._id) return;
    try {
      const res = await request(`/books/entries/${deletingEntry._id}`, 'DELETE');
      if (res?.success || res?.data?._id) {
        toast.success(`"${deletingEntry.book?.title || 'Book'}" removed from shelf`);
        setEntries((prev) => prev.filter((item) => item._id !== deletingEntry._id));
        setDeletingEntry(null);
        const statsRes = await request(`/books/stats?todayKey=${todayKey}`, 'GET');
        if (statsRes?.data) setStats(statsRes.data);
      } else {
        toast.error(res?.message || 'Could not remove book');
      }
    } catch (err) {
      console.error('Delete book error:', err);
      toast.error(err.message || 'Error removing book');
    }
  };

  const handleOpenEdit = (entry, e) => {
    if (e) e.stopPropagation();
    setEditingEntry(entry);
    setIsBookDrawerOpen(true);
  };

  const handleOpenQuickLog = (bookEntryId = null, customDateKey = null) => {
    setQuickLogBookId(bookEntryId);
    setQuickLogDateKey(customDateKey);
    setIsQuickLogOpen(true);
  };

  const handleSessionLogged = (payload) => {
    if (payload?.entry) {
      setEntries((prev) =>
        prev.map((item) => (item._id === payload.entry._id ? payload.entry : item))
      );
    }
    if (payload?.streak) {
      setStats((prev) => (prev ? { ...prev, streak: payload.streak } : prev));
    }
    fetchBooksAndStats();
  };

  const overview = stats?.overview || {
    totalBooks: entries.length,
    read: tabCounts.READ,
    reading: tabCounts.READING,
    toRead: tabCounts.TO_READ,
    wishlist: tabCounts.WISHLIST,
    avgGoodreadsRating: 0
  };

  const streak = stats?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    readToday: false
  };

  const inlineTallies = [
    {
      label: 'Streak',
      count: `${streak.currentStreak}d`,
      dot: streak.readToday ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse',
      text: streak.readToday
        ? 'text-emerald-600 dark:text-emerald-400'
        : 'text-amber-500 dark:text-amber-400'
    },
    {
      label: 'Read',
      count: overview.read || 0,
      dot: 'bg-emerald-400',
      text: 'text-emerald-600 dark:text-emerald-400'
    },
    {
      label: 'Backlog',
      count: overview.toRead || 0,
      dot: 'bg-amber-400',
      text: 'text-amber-500 dark:text-amber-400'
    },
    {
      label: 'Total',
      count: overview.totalBooks || entries.length,
      dot: 'bg-[#7C2D36] dark:bg-[#D97782]',
      text: 'text-[#7C2D36] dark:text-[#D97782]'
    }
  ];

  useNavbarActions({
    onPrimary: () => {
      setEditingEntry(null);
      setIsBookDrawerOpen(true);
    },
    onSecondary: () => handleOpenQuickLog(null, todayKey),
    primaryLabel: 'Add Book',
  });

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      className="min-h-screen bg-[#F3EFE6] dark:bg-[#11100F] text-[#1E1915] dark:text-[#F4EFE6] selection:bg-[#7C2D36]/15 selection:text-[#1E1915] dark:selection:bg-[#D97782]/25 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-16 relative overflow-x-hidden"
    >
      {/* Enchanted Candlelight Glow & Floating Library Dust Motes */}
      <style>{`
        @keyframes floatMote {
          0%, 100% {
            transform: translateY(0px) translateX(0px) scale(0.9);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-28px) translateX(10px) scale(1.25);
            opacity: 0.8;
          }
        }
        @keyframes candlePulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.75; }
        }
      `}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          style={{ animation: 'candlePulse 6s ease-in-out infinite' }}
          className="absolute -top-32 left-1/4 w-[520px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.16)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,182,117,0.1)_0%,transparent_70%)] blur-2xl"
        />
        <div
          style={{ animation: 'candlePulse 7.5s ease-in-out 1.5s infinite' }}
          className="absolute top-1/3 right-1/6 w-[440px] h-[320px] rounded-full bg-[radial-gradient(circle,rgba(124,45,54,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,119,130,0.07)_0%,transparent_70%)] blur-2xl"
        />
        {[
          { left: '8%', top: '20%', size: 'w-1.5 h-1.5', dur: '6.5s', delay: '0s' },
          { left: '19%', top: '52%', size: 'w-1 h-1', dur: '8.5s', delay: '1.2s' },
          { left: '31%', top: '74%', size: 'w-1.5 h-1.5', dur: '7.5s', delay: '0.5s' },
          { left: '44%', top: '30%', size: 'w-1.5 h-1.5', dur: '8s', delay: '0.8s' },
          { left: '57%', top: '64%', size: 'w-1 h-1', dur: '9.5s', delay: '2.1s' },
          { left: '69%', top: '42%', size: 'w-1.5 h-1.5', dur: '7s', delay: '1.6s' },
          { left: '81%', top: '25%', size: 'w-1.5 h-1.5', dur: '7.5s', delay: '1.1s' },
          { left: '92%', top: '60%', size: 'w-1 h-1', dur: '8.5s', delay: '2.8s' }
        ].map((mote, i) => (
          <span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              animation: `floatMote ${mote.dur} ease-in-out ${mote.delay} infinite`
            }}
            className={`absolute ${mote.size} rounded-full bg-[#D9B675]/65 dark:bg-[#E6CFA8]/45 shadow-[0_0_6px_rgba(217,182,117,0.7)]`}
          />
        ))}
      </div>

      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-6 flex flex-col gap-5">
        {/* ================================================================= */}
        {/* 1. GRAND LIBRARY TITLE-PAGE MASTHEAD                              */}
        {/* ================================================================= */}
        <div className="relative w-full select-none flex flex-col items-center gap-5 pt-3 sm:pt-5">
          {/* Centered Bookplate Title Page */}
          <div className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-2">
            <div className="flex items-center justify-center gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-xs">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] shrink-0"
              >
                ❦ Ex Libris ❦
              </span>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
            </div>

            <h1 className="text-3xl sm:text-[42px] font-bold uppercase tracking-[0.06em] leading-none text-[#2A1F18] dark:text-[#F4EFE6]">
              The Reading Room
            </h1>

            <div className="flex items-center justify-center gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-md pt-0.5">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-50" />
              <p
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                className="text-[14px] sm:text-[16px] italic text-[#6B6054] dark:text-[#C8BCA9] leading-snug shrink-0"
              >
                Private Archive &amp; Personal Library
              </p>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-50" />
            </div>
          </div>

          {/* =============================================================== */}
          {/* 2. RULED ARCHIVAL LEDGER BAR (Editorial Wing Tabs + Search)     */}
          {/* =============================================================== */}
          <div className="w-full flex flex-col gap-2.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-1 sm:px-2 py-2 border-y border-[#CBBFA8] dark:border-[#3A322B] bg-[#FAF6EC]/65 dark:bg-[#191613]/85">
              {/* Editorial Wing Tabs with Vertical Brass Dividers */}
              <div className="grid grid-cols-4 sm:flex items-center shrink-0">
                {TABS.map((tab, idx) => {
                  const isActive = activeTab === tab.id;
                  const count = tabCounts[tab.id] ?? 0;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSelectedEntryId(null);
                      }}
                      className={`relative flex items-center justify-center gap-1.5 py-2 px-1.5 sm:px-4 text-[13px] sm:text-[15px] transition-all duration-200 cursor-pointer truncate ${
                        idx > 0 ? 'sm:border-l sm:border-[#D8D0BE] dark:sm:border-[#3A322B]' : ''
                      } ${
                        isActive
                          ? 'text-[#7C2D36] dark:text-[#E88B95] font-bold'
                          : 'text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-[#F5E6CC] font-semibold'
                      }`}
                    >
                      <span className="truncate">{tab.label}</span>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className={`text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full font-bold shrink-0 ${
                          isActive
                            ? 'bg-[#7C2D36]/12 dark:bg-[#E88B95]/18 text-[#7C2D36] dark:text-[#E88B95]'
                            : 'text-[#8E8273] dark:text-[#968978]'
                        }`}
                      >
                        {count}
                      </span>

                      {/* Active Oxblood & Brass Underline */}
                      {isActive && (
                        <span className="absolute bottom-0 inset-x-2 sm:inset-x-3 h-[2px] rounded-full bg-[#7C2D36] dark:bg-[#E88B95]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right: Ruled Ledger Search, Sort, Filters, Streak & Import */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 flex-1 lg:justify-end">
                {/* Ruled Search Line */}
                <div className="relative flex-1 min-w-[160px] lg:max-w-xs border-b border-[#B8A68B] dark:border-[#4A3F35] focus-within:border-[#7C2D36] dark:focus-within:border-[#E88B95] transition-colors">
                  <Search className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[#8C6D46] dark:text-[#D9B675] size-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Find a volume or author..."
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="w-full h-8 pl-7 pr-6 bg-transparent text-[15px] italic font-medium text-[#1E1915] dark:text-[#F5E6CC] placeholder:text-[#8E8273] dark:placeholder:text-[#9E9180] outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-1 top-1/2 -translate-y-1/2 p-0.5 text-[#8E8273] hover:text-[#1E1915] dark:hover:text-white cursor-pointer"
                      title="Clear Search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Sort Popover */}
                <div
                  className={`relative shrink-0 ${isSortOpen ? 'z-50' : 'z-10'}`}
                  ref={sortRef}
                >
                  <button
                    type="button"
                    onClick={() => setIsSortOpen((prev) => !prev)}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`flex items-center justify-center h-8.5 px-2.5 rounded-md border text-xs font-semibold transition-all cursor-pointer ${
                      sortBy !== 'default'
                        ? 'bg-[#7C2D36]/12 dark:bg-[#D97782]/15 border-[#7C2D36] dark:border-[#D97782] text-[#7C2D36] dark:text-[#D97782]'
                        : 'bg-[#FAF7F0] dark:bg-[#191715] border-[#CBBFA8] dark:border-[#3A332C] text-[#2C241E] dark:text-[#E8E0D4] hover:border-[#7C2D36] dark:hover:border-[#D97782]'
                    }`}
                    title="Sort Order"
                  >
                    <ArrowUpDown
                      size={12}
                      strokeWidth={2.2}
                      className={
                        sortBy !== 'default'
                          ? 'text-[#7C2D36] dark:text-[#D97782]'
                          : 'text-[#8C6D46]'
                      }
                    />
                    <span className="hidden md:inline ml-1.5 text-[10px] uppercase tracking-tight">
                      {SORTS.find((s) => s.value === sortBy)?.label}
                    </span>
                  </button>

                  {isSortOpen && (
                    <div className="absolute right-0 top-[calc(100%+6px)] w-44 rounded-lg bg-[#FAF6EC] dark:bg-[#181614] border border-[#CBBFA8] dark:border-[#3A332C] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="px-2 py-1 text-[8px] font-bold tracking-wider uppercase text-[#8E8273] select-none"
                      >
                        Sort Order
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {SORTS.map((opt) => {
                          const isSelected = sortBy === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setSortBy(opt.value);
                                setIsSortOpen(false);
                              }}
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer text-left ${
                                isSelected
                                  ? 'bg-[#7C2D36] text-[#FAF9F6] dark:bg-[#D97782] dark:text-zinc-950 font-bold'
                                  : 'text-[#2C241E] dark:text-[#E8E0D4] hover:bg-[#EAE3D3] dark:hover:bg-[#24201C]'
                              }`}
                            >
                              <span className="text-[11px] truncate">{opt.label}</span>
                              {isSelected && <Check size={11} strokeWidth={3} className="shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsMoreFiltersOpen((prev) => !prev)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className={`relative flex items-center justify-center gap-1.5 h-8.5 px-2.5 rounded-md border text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    isMoreFiltersOpen || activeExtraFiltersCount > 0
                      ? 'bg-[#7C2D36]/12 dark:bg-[#D97782]/15 border-[#7C2D36] dark:border-[#D97782] text-[#7C2D36] dark:text-[#D97782]'
                      : 'bg-[#FAF7F0] dark:bg-[#191715] border-[#CBBFA8] dark:border-[#3A332C] text-[#2C241E] dark:text-[#E8E0D4] hover:border-[#7C2D36] dark:hover:border-[#D97782]'
                  }`}
                  title="Filters"
                >
                  <SlidersHorizontal size={12} strokeWidth={2.2} />
                  <span className="hidden md:inline text-[10px] uppercase tracking-tight">
                    Filters
                  </span>
                  {activeExtraFiltersCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#7C2D36] dark:bg-[#D97782] text-[#FAF9F6] dark:text-zinc-950 text-[9px] font-bold flex items-center justify-center">
                      {activeExtraFiltersCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const defaultSrc = tabCounts.TO_READ > 0 ? 'TO_READ' : 'WISHLIST';
                    setOracleSource(defaultSrc);
                    setIsOracleOpen(true);
                    summonOracleBook(defaultSrc, oracleLength);
                  }}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="flex items-center justify-center gap-1.5 h-8.5 px-2.5 rounded-md border border-[#8C6D46]/50 dark:border-[#D9B675]/45 bg-[#8C6D46]/10 dark:bg-[#D9B675]/12 text-[#6B5132] dark:text-[#D9B675] hover:bg-[#8C6D46] hover:text-[#FAF6EC] dark:hover:bg-[#D9B675] dark:hover:text-zinc-950 text-xs font-semibold transition-all cursor-pointer shrink-0"
                  title="The Reading Oracle — Summon your next read"
                >
                  <Sparkles size={12} strokeWidth={2.2} />
                  <span className="hidden md:inline text-[10px] uppercase tracking-tight">
                    Oracle
                  </span>
                </button>

                <span className="hidden sm:inline-block h-4 w-[1px] bg-[#CBBFA8] dark:bg-[#2E2924] mx-0.5" />

                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className={`inline-flex items-center gap-1 h-8.5 px-2.5 rounded-md border text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                    streak.readToday
                      ? 'bg-[#2B4C3F]/10 border-[#2B4C3F]/30 text-[#2B4C3F] dark:text-emerald-300'
                      : 'bg-amber-700/10 border-amber-800/30 text-amber-900 dark:text-amber-300'
                  }`}
                  title="Current reading streak"
                >
                  <Flame size={11} />
                  <span>{streak.currentStreak}d</span>
                </span>

                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="inline-flex items-center gap-1.5 h-8.5 px-2.5 rounded-md bg-[#FAF7F0] dark:bg-[#191715] border border-[#CBBFA8] dark:border-[#3A332C] hover:border-[#7C2D36] dark:hover:border-[#D97782] text-[#2C241E] dark:text-[#E8E0D4] text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer shrink-0"
                  title="Import Books"
                >
                  <UploadCloud size={12} className="text-[#7C2D36] dark:text-[#D97782]" />
                  <span className="hidden sm:inline">Import</span>
                </button>
              </div>
            </div>

            {/* INLINE EXPANDABLE FILTER DRAWER */}
            {isMoreFiltersOpen && (
              <div className="pt-2 pb-3 space-y-3 animate-in slide-in-from-top-2 duration-150 border-b border-zinc-300 dark:border-zinc-800">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                    >
                      Difficulty Tier
                    </span>
                    {activeExtraFiltersCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-500 hover:text-rose-600 cursor-pointer"
                      >
                        <RotateCcw size={11} />
                        <span>Reset Filters</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {DIFFICULTY_TIERS.map((tier) => {
                      const isSelected = selectedDifficulty === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => setSelectedDifficulty(tier.id)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`py-1.5 px-1 text-center rounded-md border text-[10px] font-bold transition-all cursor-pointer truncate ${
                            isSelected
                              ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF9F6] dark:bg-[#D97782] dark:border-[#D97782] dark:text-zinc-950 shadow-2xs'
                              : 'bg-white dark:bg-[#191A1F] border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-[#7C2D36] dark:hover:border-[#D97782]'
                          }`}
                        >
                          {tier.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {availableGenres.length > 0 && (
                  <div className="space-y-1.5">
                    <span
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block"
                    >
                      Filter by Genre
                    </span>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedGenre('ALL')}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className={`px-2.5 py-1 rounded-md border text-[10px] font-semibold transition-all cursor-pointer ${
                          selectedGenre === 'ALL'
                            ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF9F6] dark:bg-[#D97782] dark:border-[#D97782] dark:text-zinc-950'
                            : 'bg-white dark:bg-[#191A1F] border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-[#7C2D36] dark:hover:border-[#D97782]'
                        }`}
                      >
                        All Genres
                      </button>

                      {availableGenres.map((g) => {
                        const isSelected = selectedGenre === g;
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setSelectedGenre(g)}
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className={`px-2.5 py-1 rounded-md border text-[10px] font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF9F6] dark:bg-[#D97782] dark:border-[#D97782] dark:text-zinc-950'
                                : 'bg-white dark:bg-[#191A1F] border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-[#7C2D36] dark:hover:border-[#D97782]'
                            }`}
                          >
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ACTIVE FILTER RIBBON */}
            {activeExtraFiltersCount > 0 && !isMoreFiltersOpen && (
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex items-center justify-between gap-2 pt-0.5 text-[11px]"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-zinc-500 dark:text-zinc-400 uppercase font-bold">
                    Filters:
                  </span>

                  {selectedGenre !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#7C2D36]/10 dark:bg-[#D97782]/15 border border-[#7C2D36]/30 dark:border-[#D97782]/35 text-[#7C2D36] dark:text-[#D97782] font-bold">
                      {selectedGenre}
                      <button
                        type="button"
                        onClick={() => setSelectedGenre('ALL')}
                        className="hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  )}

                  {selectedDifficulty !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#7C2D36]/10 dark:bg-[#D97782]/15 border border-[#7C2D36]/30 dark:border-[#D97782]/35 text-[#7C2D36] dark:text-[#D97782] font-bold">
                      {selectedDifficulty}
                      <button
                        type="button"
                        onClick={() => setSelectedDifficulty('ALL')}
                        className="hover:text-rose-600 cursor-pointer ml-0.5"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-zinc-500 hover:text-rose-600 uppercase font-bold ml-1 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>

                <span className="text-zinc-500 dark:text-zinc-400 sm:hidden">
                  {totalVisible} books
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* 2B. BOOKSHOP QUEUE — SERIES GAPS FILTER (WISHLIST TAB)            */}
        {/* ================================================================= */}
        {!isLoading && activeTab === 'WISHLIST' && seriesGapsCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] text-[#6B6054] dark:text-[#B8AA96]"
            >
              Bookshop Queue: <strong className="text-[#7C2D36] dark:text-[#E88B95]">{seriesGapsCount}</strong> wishlist volume(s) continue a series you already own
            </span>

            <button
              type="button"
              onClick={() => setOnlySeriesGaps((p) => !p)}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className={`px-2.5 py-1 rounded-md border text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                onlySeriesGaps
                  ? 'bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 border-[#7C2D36] dark:border-[#E88B95]'
                  : 'bg-[#FAF6EC] dark:bg-[#191613] text-[#6B5132] dark:text-[#D9B675] border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#8C6D46]'
              }`}
            >
              {onlySeriesGaps ? 'Showing Series Gaps ✓' : `Filter Series Gaps (${seriesGapsCount})`}
            </button>
          </div>
        )}

        {/* ================================================================= */}
        {/* 3. GENRE-SEGREGATED BOOK SHELF                                    */}
        {/* ================================================================= */}
        {isLoading ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="text-[#7C2D36] dark:text-[#D97782] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-zinc-600 dark:text-zinc-400"
            >
              Syncing Reading Vault...
            </p>
          </div>
        ) : totalVisible === 0 ? (
          <div className="p-8 sm:p-14 text-center rounded-lg bg-white dark:bg-[#191A1F] border border-dashed border-zinc-300 dark:border-zinc-700 space-y-3 shadow-2xs">
            <div className="w-11 h-11 rounded-lg bg-[#7C2D36]/10 dark:bg-[#D97782]/15 border border-[#7C2D36]/30 dark:border-[#D97782]/35 flex items-center justify-center mx-auto text-[#7C2D36] dark:text-[#D97782]">
              <BookOpen size={22} />
            </div>
            <h3 className="text-xl font-bold text-zinc-950 dark:text-zinc-50">
              No Books in This View
            </h3>
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto"
            >
              Switch tabs, clear active filters, or import your Excel tracker to populate this shelf.
            </p>
          </div>
        ) : (
          /* Open-Wall 2-Column Adaptive Wooden Library Shelves (Dense Flow) */
          <div className="w-full grid grid-cols-1 xl:grid-cols-2 grid-flow-dense items-end gap-x-8 gap-y-10 pt-2 pb-6">
            {groupedByGenre.map((genreSection, shelfIdx) => {
              const isWideShelf =
                genreSection.totalCount > 7 ||
                genreSection.seriesGroups.length > 1;

              return (
                <GenreBookshelf
                  key={genreSection.genre}
                  genreSection={genreSection}
                  shelfIndex={shelfIdx}
                  isWideShelf={isWideShelf}
                  tabKey={activeTab}
                  selectedEntryId={selectedEntryId}
                  onSelectEntry={setSelectedEntryId}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Flying Open-Book Spread Overlay */}
      {selectedEntryId && (() => {
        const flatBooks = groupedByGenre.flatMap((gs) => [
          ...gs.seriesGroups.flatMap((sg) =>
            sg.items.map((entry) => ({ entry, seriesName: sg.seriesName }))
          ),
          ...gs.standalones.map((entry) => ({ entry, seriesName: null }))
        ]);
        const idx = flatBooks.findIndex((item) => item.entry._id === selectedEntryId);
        if (idx < 0) return null;
        const current = flatBooks[idx];

        return (
          <OpenBookSpread
            entry={current.entry}
            seriesName={current.seriesName}
            currentIndex={idx}
            totalInShelf={flatBooks.length}
            onStep={(delta) => {
              const nextIdx = (idx + delta + flatBooks.length) % flatBooks.length;
              setSelectedEntryId(flatBooks[nextIdx].entry._id);
            }}
            onClose={() => setSelectedEntryId(null)}
            StatusBadgeDropdown={StatusBadgeDropdown}
            onQuickStatusChange={handleQuickStatusChange}
            onOpenQuickLog={handleOpenQuickLog}
            onToggleFavorite={handleToggleFavorite}
            onOpenEdit={handleOpenEdit}
            onDeleteRequest={setDeletingEntry}
            todayKey={todayKey}
          />
        );
      })()}

      {/* Delete Confirmation Alert */}
      {deletingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in"
          onClick={() => setDeletingEntry(null)}
        >
          <div
            className="w-full max-w-md bg-[#FAF9F6] dark:bg-[#191A1F] border border-zinc-300 dark:border-zinc-700 rounded-lg p-5 space-y-3.5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-tight">
                Remove Book
              </h3>
              <p
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5"
              >
                Removes from your personal shelf
              </p>
            </div>

            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-bold text-zinc-950 dark:text-white">
                "{deletingEntry.book?.title}"
              </span>{' '}
              from your reading list?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-200/90 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="px-3.5 py-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer rounded-md"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBook}
                disabled={apiLoading}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer rounded-md disabled:opacity-50"
              >
                {apiLoading ? (
                  <Loader2 size={12} className="animate-spin" />
                ) : (
                  <Trash2 size={12} />
                )}
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* The Reading Oracle Modal */}
      {isOracleOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#120D09]/70 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-150 select-none"
          onClick={() => setIsOracleOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] rounded-xl shadow-2xl overflow-hidden text-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[2px] bg-gradient-to-r from-transparent via-[#8C6D46] dark:via-[#D9B675] to-transparent" />

            <div className="px-5 py-4 border-b border-[#E5DEC9] dark:border-[#2C2722] bg-[#F3EFE6] dark:bg-[#141210] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles size={17} className="text-[#8C6D46] dark:text-[#D9B675]" />
                <div>
                  <h3 className="text-xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none">
                    The Reading Oracle
                  </h3>
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] text-[#6B6054] dark:text-[#B8AA96] mt-1"
                  >
                    Summon your next volume
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOracleOpen(false)}
                className="w-7 h-7 rounded-full border border-[#CBBFA8] dark:border-[#3A322B] flex items-center justify-center text-[#6B6054] hover:text-[#1E1915] dark:text-[#B8AA96] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] block"
                  >
                    Shelf Source
                  </span>
                  <select
                    value={oracleSource}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOracleSource(val);
                      summonOracleBook(val, oracleLength);
                    }}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="w-full h-9 px-2 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none"
                  >
                    <option value="TO_READ">Backlog ({tabCounts.TO_READ})</option>
                    <option value="WISHLIST">Wishlist ({tabCounts.WISHLIST})</option>
                    <option value="BOTH">Backlog + Wishlist</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] block"
                  >
                    Volume Length
                  </span>
                  <select
                    value={oracleLength}
                    onChange={(e) => {
                      const val = e.target.value;
                      setOracleLength(val);
                      summonOracleBook(oracleSource, val);
                    }}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="w-full h-9 px-2 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold outline-none"
                  >
                    <option value="ANY">Any Length</option>
                    <option value="QUICK">Quick (&lt;250p)</option>
                    <option value="MEDIUM">Medium (250–450p)</option>
                    <option value="EPIC">Epic (450p+)</option>
                  </select>
                </div>
              </div>

              {oraclePick ? (
                <div className="p-4 rounded-lg bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] space-y-2 text-center">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8C6D46] dark:text-[#D9B675]"
                  >
                    ✦ The Oracle Suggests ✦
                  </span>
                  <div className="text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-tight">
                    {oraclePick.book?.title}
                  </div>
                  <div className="text-sm italic text-[#6B6054] dark:text-[#C8BCA9]">
                    by {oraclePick.book?.author}
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-center gap-2 flex-wrap pt-1 text-[10px] text-[#7A6F62] dark:text-[#9E9180]"
                  >
                    {oraclePick.book?.genre && <span>{oraclePick.book.genre}</span>}
                    {oraclePick.book?.totalPages && <span>• {oraclePick.book.totalPages}p</span>}
                    {oraclePick.book?.goodreadsRating && (
                      <span>• ★ {oraclePick.book.goodreadsRating}</span>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="py-6 text-center text-xs text-[#8E8273] border border-dashed border-[#CBBFA8] dark:border-[#3A322B] rounded-lg"
                >
                  No volumes match those filters. Try widening your criteria.
                </div>
              )}

              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex items-center justify-between gap-2 pt-1"
              >
                <button
                  type="button"
                  onClick={() => summonOracleBook()}
                  className="flex-1 h-9 px-3 rounded-md border border-[#CBBFA8] dark:border-[#3A322B] bg-[#FBF7EE] dark:bg-[#141210] hover:border-[#8C6D46] text-xs font-bold uppercase tracking-wider text-[#1E1915] dark:text-[#F4EFE6] cursor-pointer"
                >
                  Summon Another
                </button>
                {oraclePick && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOracleOpen(false);
                      setSelectedEntryId(oraclePick._id);
                    }}
                    className="flex-1 h-9 px-3 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Open Volume
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Daily Habit Check-In Slide-Over Drawer */}
      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => {
          setIsQuickLogOpen(false);
          setQuickLogBookId(null);
          setQuickLogDateKey(null);
        }}
        entries={entries}
        initialBookEntryId={quickLogBookId}
        initialDateKey={quickLogDateKey}
        onLogged={handleSessionLogged}
      />

      {/* Slide-Over Add / Edit Book Drawer */}
      <AddBookModal
        isOpen={isBookDrawerOpen}
        onClose={() => {
          setIsBookDrawerOpen(false);
          setEditingEntry(null);
        }}
        initialEntry={editingEntry}
        onSaved={fetchBooksAndStats}
      />

      {/* Slide-Over Bulk Excel Import Drawer */}
      {isImportOpen && (
        <Suspense fallback={null}>
          <BulkImportBooksModal
            isOpen={isImportOpen}
            onClose={() => setIsImportOpen(false)}
            onImportComplete={fetchBooksAndStats}
          />
        </Suspense>
      )}
    </div>
  );
};

export default Books;