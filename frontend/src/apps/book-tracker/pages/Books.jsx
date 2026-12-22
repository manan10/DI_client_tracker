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
  READING: 'bg-[var(--book-accent-glow)] text-[var(--book-accent-text)] border-[var(--book-accent)]/30',
  TO_READ: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-600/30',
  WISHLIST: 'bg-[var(--book-secondary-glow)] text-[var(--book-secondary)] border-[var(--book-secondary)]/30',
  ON_HOLD: 'bg-zinc-500/10 text-zinc-700 dark:text-zinc-300 border-zinc-500/30',
  DROPPED: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30'
};

const DIFFICULTY_TIERS = [
  { id: 'ALL', label: 'All Levels' },
  { id: 'Beginner', label: 'Beginner' },
  { id: 'Medium', label: 'Medium' },
  { id: 'Advanced', label: 'Advanced' }
];

const SORTS = [
  { value: 'default', label: 'Series & Title' },
  { value: 'goodreadsRating', label: 'Goodreads Score' },
  { value: 'rating', label: 'My Score' },
  { value: 'author', label: 'Author (A - Z)' },
  { value: 'difficulty', label: 'Difficulty' }
];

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
        <div className="absolute right-0 top-[calc(100%+4px)] w-36 rounded-lg bg-[var(--book-surface)] border border-[var(--book-border)] shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-2 py-1 text-[8px] font-bold tracking-wider uppercase text-[var(--book-ink-muted)] select-none"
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
                    ? 'bg-[var(--book-accent)] text-[var(--book-ink-inverse)] font-bold'
                    : 'text-[var(--book-ink)] hover:bg-[var(--book-surface-alt)]'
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

const DUST_MOTES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 92 + 4}%`,
  top: `${(i * 23 + 11) % 82 + 8}%`,
  size: i % 3 === 0 ? 3 : 2,
  duration: `${7 + (i % 5) * 1.5}s`,
  delay: `${(i % 7) * 0.6}s`
}));

const Books = () => {
  const { request, loading: apiLoading } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('SHELF');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');

  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState(false);
  const sortRef = useRef(null);

  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [deletingEntry, setDeletingEntry] = useState(null);

  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);

  const [selectedEntryId, setSelectedEntryId] = useState(null);

  const [onlySeriesGaps, setOnlySeriesGaps] = useState(false);
  const [isOracleOpen, setIsOracleOpen] = useState(false);
  const [oracleSource, setOracleSource] = useState('TO_READ');
  const [oracleLength, setOracleLength] = useState('ANY');
  const [oraclePick, setOraclePick] = useState(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setIsSortOpen(false);
        setIsMoreFiltersOpen(false);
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
  }, [entries, activeTab, selectedGenre, selectedDifficulty, searchQuery, sortEntriesList, onlySeriesGaps, startedSeriesSet]);

  const totalVisible = useMemo(
    () => groupedByGenre.reduce((acc, g) => acc + g.totalCount, 0),
    [groupedByGenre]
  );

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

  const streak = stats?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    readToday: false
  };

  useNavbarActions({
    onPrimary: () => {
      setEditingEntry(null);
      setIsBookDrawerOpen(true);
    },
    onSecondary: () => handleOpenQuickLog(null, todayKey),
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
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-64px)] lining-nums tabular-nums flex flex-col overflow-x-clip bg-[var(--book-bg)] dark:bg-[#110B07] text-[var(--book-ink)] dark:text-[#F2E6D0] selection:bg-[var(--book-accent-glow)] selection:text-[var(--book-ink)] transition-colors duration-300 pb-[56px] lg:pb-0 relative"
    >
      <style>{`
        @keyframes floatMote {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(0.9);
            opacity: 0.2;
          }
          50% {
            transform: translate3d(10px, -24px, 0) scale(1.25);
            opacity: 0.85;
          }
        }
        @keyframes floatCandle {
          0%, 100% { transform: translate3d(0, 0px, 0); }
          50% { transform: translate3d(0, -10px, 0); }
        }
        @keyframes runeGlow {
          0%, 100% { opacity: 0.55; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }
      `}</style>

      {/* Dual-Theme Library Atmosphere */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(217,182,117,0.18) 0%, transparent 60%)'
          }}
        />
        <div
          className="hidden dark:block absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(217,182,117,0.14) 0%, rgba(36,22,13,0.4) 45%, rgba(17,11,7,0.98) 85%)'
          }}
        />

        {/* Floating Golden Dust Motes */}
        {DUST_MOTES.map((mote) => (
          <span
            key={mote.id}
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animation: `floatMote ${mote.duration} ease-in-out ${mote.delay} infinite`
            }}
            className="absolute rounded-full bg-[#B8893A]/45 dark:bg-[#F5D996]/80 shadow-[0_0_6px_rgba(217,182,117,0.5)]"
          />
        ))}
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1660px] mx-auto px-2 sm:px-5 lg:px-8 pt-3 sm:pt-5 flex flex-col gap-4">
        {/* 1. LITERARY HEADER + CENTERED SEARCH / ORACLE / IMPORT */}
        <header className="relative w-full select-none flex flex-col items-center gap-3 pt-1">
          <div className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-1">
            <div className="flex items-center justify-center gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-xs">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-65" />
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.26em] shrink-0"
              >
                ❦ Ex Libris ❦
              </span>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-65" />
            </div>

            <h1 className="text-2xl sm:text-[38px] font-bold uppercase tracking-[0.08em] leading-none text-[var(--book-ink)] dark:text-[#F7EAD2]">
              The Reading Room
            </h1>

            <p
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className="text-[12px] sm:text-[15px] italic text-[var(--book-ink-muted)] dark:text-[#C8B28E] leading-snug"
            >
              Private Archive &amp; Personal Library
            </p>
          </div>

          {/* Balanced Search · Oracle · Import Strip */}
          <div className="w-full max-w-xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-center gap-3 sm:gap-5 px-2">
            <div className="relative flex-1 min-w-[180px] border-b border-[#8C6D46]/45 dark:border-[#D9B675]/40 focus-within:border-[#8C6D46] dark:focus-within:border-[#F5D996] transition-colors">
              <Search className="absolute left-1 top-1/2 -translate-y-1/2 text-[#8C6D46] dark:text-[#D9B675] size-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Seek a volume by title, author, or series..."
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                className="w-full h-8 pl-6 pr-6 bg-transparent text-[15px] italic font-medium text-[var(--book-ink)] dark:text-[#F5E6C4] placeholder:text-[var(--book-ink-muted)] dark:placeholder:text-[#9C8666] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 text-[var(--book-ink-muted)] hover:text-[var(--book-ink)] cursor-pointer"
                  title="Clear Search"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0" style={{ fontFamily: "'Fira Code', monospace" }}>
              <button
                type="button"
                onClick={() => {
                  const defaultSrc = tabCounts.TO_READ > 0 ? 'TO_READ' : 'WISHLIST';
                  setOracleSource(defaultSrc);
                  setIsOracleOpen(true);
                  summonOracleBook(defaultSrc, oracleLength);
                }}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-sm border border-[#8C6D46]/55 dark:border-[#D9B675]/55 bg-[#8C6D46]/10 dark:bg-[#D9B675]/12 text-[#6B4C2A] dark:text-[#F5D996] hover:bg-[#4A2E16] hover:text-[#FAF0DC] dark:hover:bg-[#D9B675] dark:hover:text-[#1A100B] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
              >
                <Sparkles size={11} />
                <span>Oracle</span>
              </button>

              <button
                type="button"
                onClick={() => setIsImportOpen(true)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-sm border border-[var(--book-border)] dark:border-[#D9B675]/35 bg-[var(--book-surface)]/80 dark:bg-[#1E130D]/80 text-[var(--book-ink)] dark:text-[#EED9B0] hover:border-[#8C6D46] dark:hover:border-[#D9B675] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
              >
                <UploadCloud size={11} className="text-[#8C6D46] dark:text-[#D9B675]" />
                <span>Import</span>
              </button>
            </div>
          </div>

          {!isLoading && activeTab === 'WISHLIST' && seriesGapsCount > 0 && (
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-[var(--book-ink-muted)] dark:text-[#C8B28E]"
            >
              <span>
                Bookshop Queue: <strong className="text-[var(--book-ink)] dark:text-[#F5D996]">{seriesGapsCount}</strong> volume(s) continue an owned series
              </span>
              <button
                type="button"
                onClick={() => setOnlySeriesGaps((p) => !p)}
                className="underline underline-offset-4 font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#F5D996] cursor-pointer"
              >
                {onlySeriesGaps ? 'Show All ✓' : `Filter Gaps (${seriesGapsCount})`}
              </button>
            </div>
          )}
        </header>

        {/* 2. GRAND WALNUT BOOKCASE WITH BRASS SHELF-TAB PLATES ON CROWN MOLDING */}
        <div className="w-full mt-auto flex flex-col items-center">
          <div className="w-full shadow-[0_30px_80px_rgba(32,18,8,0.42)] dark:shadow-[0_32px_90px_rgba(0,0,0,0.9)] rounded-sm overflow-visible border-x-[12px] sm:border-x-[22px] border-[#4A2E16] dark:border-[#2E1C0E]">
            {/* Carved Wooden Crown Molding with 4 Inlaid Brass Shelf-Tab Plates */}
            <div className="relative -mx-[12px] sm:-mx-[22px] bg-gradient-to-b from-[#7B522D] via-[#5A391C] to-[#3B2511] dark:from-[#4A301B] dark:via-[#332011] dark:to-[#1F130A] border-b-2 border-[#261608] px-3 sm:px-8 py-2 rounded-t-sm shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2 sm:gap-4">
              <span className="hidden md:block w-2 h-2 rotate-45 bg-[#D9B675]/80 border border-[#2A180B] shrink-0" />
              <span className="hidden md:block h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#D9B675]/45" />

              <nav
                aria-label="Library sections"
                className="grid grid-cols-4 sm:flex items-center gap-1.5 sm:gap-2.5 shrink-0"
              >
                {TABS.map((tab) => {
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
                      className={`relative flex items-center justify-center gap-1 sm:gap-1.5 py-1 px-2 sm:px-3.5 rounded-[2px] border text-[11px] sm:text-[13px] transition-all duration-150 cursor-pointer truncate ${
                        isActive
                          ? 'bg-gradient-to-b from-[#F5E6C4] via-[#E8D2A2] to-[#CFAF6E] border-[#F5D996] text-[#261509] font-bold shadow-[0_2px_8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.65)]'
                          : 'bg-gradient-to-b from-[#3B2412] to-[#26160A] border-[#D9B675]/40 text-[#E6CFA8]/85 hover:text-[#FAF0DC] hover:border-[#D9B675]/75 font-semibold shadow-inner'
                      }`}
                    >
                      <span className="w-1 h-1 rounded-full bg-current opacity-60 hidden sm:inline-block shrink-0" />
                      <span className="sm:hidden truncate">{tab.shortLabel}</span>
                      <span className="hidden sm:inline truncate">{tab.label}</span>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className={`text-[9px] font-bold shrink-0 ${
                          isActive ? 'text-[#5C3B1E]' : 'text-[#D9B675]/80'
                        }`}
                      >
                        {count}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-current opacity-60 hidden sm:inline-block shrink-0" />
                    </button>
                  );
                })}
              </nav>

              <span className="hidden md:block h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#D9B675]/45" />
              <span className="hidden md:block w-2 h-2 rotate-45 bg-[#D9B675]/80 border border-[#2A180B] shrink-0" />
            </div>

            {/* STACKS BODY (Loading / Empty / Recessed Wood Cubby Grid) */}
            {isLoading ? (
              <div className="w-full h-72 flex flex-col items-center justify-center gap-3 bg-[#24160D] dark:bg-[#180F09]">
                <Loader2 size={28} className="text-[#D9B675] animate-spin" />
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-xs font-semibold uppercase tracking-widest text-[#E6CFA8]"
                >
                  Summoning Reading Vault...
                </p>
              </div>
            ) : totalVisible === 0 ? (
              <div className="p-8 sm:p-14 text-center bg-[#24160D] dark:bg-[#180F09] space-y-3">
                <div className="w-11 h-11 rounded-full bg-[#D9B675]/15 border border-[#D9B675]/40 flex items-center justify-center mx-auto text-[#F5D996]">
                  <BookOpen size={22} />
                </div>
                <h3 className="text-xl font-bold text-[#F5E6C4]">
                  No Tomes in This Alcove
                </h3>
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[11px] sm:text-xs text-[#C8B28E] max-w-sm mx-auto"
                >
                  Switch tabs, clear active filters, or import your tracker to populate this section.
                </p>
              </div>
            ) : (
              <div className="w-full grid grid-cols-1 xl:grid-cols-2 grid-flow-dense gap-0 bg-[#3B2511] dark:bg-[#1A100A]">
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

            {/* Solid Walnut Baseboard Plinth */}
            <div className="h-6 sm:h-8 -mx-[12px] sm:-mx-[22px] bg-gradient-to-b from-[#54361B] via-[#3A2411] to-[#26170A] dark:from-[#2B1C11] dark:via-[#1F140C] dark:to-[#120B06] border-t-2 border-[#D9B675]/30 rounded-b-sm shadow-[0_-4px_14px_rgba(0,0,0,0.45)]" />
          </div>

          {/* Turned Wooden Bookcase Legs + Parquet Library Floor */}
          <div className="relative w-full flex flex-col items-center">
            <div className="w-full px-6 sm:px-14 flex items-start justify-between">
              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-14 h-4 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C] border-x border-black/40" />
                <div className="w-7 sm:w-9 h-8 sm:h-11 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-12 sm:w-16 h-2 rounded-full bg-black/45 dark:bg-black/75 blur-[3px] -mt-1" />
              </div>

              <div className="hidden md:flex flex-col items-center">
                <div className="w-10 h-3.5 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C]" />
                <div className="w-7 h-9 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-14 h-2 rounded-full bg-black/40 dark:bg-black/70 blur-[3px] -mt-1" />
              </div>

              <div className="flex flex-col items-center">
                <div className="w-10 sm:w-14 h-4 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C] border-x border-black/40" />
                <div className="w-7 sm:w-9 h-8 sm:h-11 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-12 sm:w-16 h-2 rounded-full bg-black/45 dark:bg-black/75 blur-[3px] -mt-1" />
              </div>
            </div>

            <div
              className="w-screen relative left-1/2 -translate-x-1/2 -mt-2 h-14 sm:h-18 border-t-2 border-[#8C6D46]/45 dark:border-[#D9B675]/20 shadow-[inset_0_12px_28px_rgba(0,0,0,0.28)]"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, rgba(110,73,39,0.28), rgba(48,29,14,0.45)), repeating-linear-gradient(90deg, rgba(90,57,28,0.18) 0px, rgba(90,57,28,0.18) 38px, rgba(42,25,10,0.25) 38px, rgba(42,25,10,0.25) 40px)'
              }}
            />
          </div>
        </div>
      </main>

      {/* Floating Sort & Filter Menu Button */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40" ref={sortRef}>
        {isMoreFiltersOpen && (
          <div className="absolute bottom-[calc(100%+10px)] right-0 w-72 sm:w-80 rounded-sm bg-[var(--book-surface)] dark:bg-[#1A110B] border border-[#8C6D46]/60 dark:border-[#D9B675]/50 shadow-2xl p-4 space-y-3.5 animate-in fade-in slide-in-from-bottom-2 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--book-border-subtle)] dark:border-[#D9B675]/20 pb-2">
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-widest text-[var(--book-ink)] dark:text-[#F5D996]"
              >
                Sort &amp; Index Filters
              </span>
              {(activeExtraFiltersCount > 0 || sortBy !== 'default') && (
                <button
                  type="button"
                  onClick={() => {
                    handleResetFilters();
                    setSortBy('default');
                  }}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="flex items-center gap-1 text-[10px] uppercase font-bold text-[var(--book-ink-muted)] hover:text-rose-500 cursor-pointer"
                >
                  <RotateCcw size={11} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Sort Order */}
            <div className="space-y-1.5">
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--book-ink-muted)] dark:text-[#C8B28E] block"
              >
                Sort Order
              </span>
              <div className="grid grid-cols-2 gap-1">
                {SORTS.map((opt) => {
                  const isSelected = sortBy === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSortBy(opt.value)}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`px-2 py-1.5 rounded-sm border text-[10px] font-semibold text-left truncate cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#4A2E16] dark:bg-[#D9B675] border-[#4A2E16] dark:border-[#D9B675] text-[#FAF0DC] dark:text-[#1A100B] font-bold'
                          : 'bg-[var(--book-bg)] dark:bg-[#120B08] border-[var(--book-border)] dark:border-[#D9B675]/25 text-[var(--book-ink)] dark:text-[#E6CFA8] hover:border-[#8C6D46] dark:hover:border-[#D9B675]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Tier */}
            <div className="space-y-1.5">
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--book-ink-muted)] dark:text-[#C8B28E] block"
              >
                Difficulty
              </span>
              <div className="grid grid-cols-4 gap-1">
                {DIFFICULTY_TIERS.map((tier) => {
                  const isSelected = selectedDifficulty === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedDifficulty(tier.id)}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`py-1 px-1 text-center rounded-sm border text-[9.5px] font-bold cursor-pointer truncate transition-colors ${
                        isSelected
                          ? 'bg-[#4A2E16] dark:bg-[#D9B675] border-[#4A2E16] dark:border-[#D9B675] text-[#FAF0DC] dark:text-[#1A100B]'
                          : 'bg-[var(--book-bg)] dark:bg-[#120B08] border-[var(--book-border)] dark:border-[#D9B675]/25 text-[var(--book-ink)] dark:text-[#E6CFA8]'
                      }`}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section Filter */}
            {availableGenres.length > 0 && (
              <div className="space-y-1.5">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--book-ink-muted)] dark:text-[#C8B28E] block"
                >
                  Section
                </span>
                <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setSelectedGenre('ALL')}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`px-2 py-0.5 rounded-sm border text-[9.5px] font-semibold cursor-pointer ${
                      selectedGenre === 'ALL'
                        ? 'bg-[#4A2E16] dark:bg-[#D9B675] border-[#4A2E16] dark:border-[#D9B675] text-[#FAF0DC] dark:text-[#1A100B]'
                        : 'bg-[var(--book-bg)] dark:bg-[#120B08] border-[var(--book-border)] dark:border-[#D9B675]/25 text-[var(--book-ink)] dark:text-[#E6CFA8]'
                    }`}
                  >
                    All
                  </button>
                  {availableGenres.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGenre(g)}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className={`px-2 py-0.5 rounded-sm border text-[9.5px] font-semibold cursor-pointer ${
                        selectedGenre === g
                          ? 'bg-[#4A2E16] dark:bg-[#D9B675] border-[#4A2E16] dark:border-[#D9B675] text-[#FAF0DC] dark:text-[#1A100B]'
                          : 'bg-[var(--book-bg)] dark:bg-[#120B08] border-[var(--book-border)] dark:border-[#D9B675]/25 text-[var(--book-ink)] dark:text-[#E6CFA8]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsMoreFiltersOpen((prev) => !prev)}
          style={{ fontFamily: "'Fira Code', monospace" }}
          className="relative flex items-center gap-2 h-10 px-4 rounded-full bg-[#3B2412] hover:bg-[#4A2E16] dark:bg-[#D9B675] dark:hover:bg-[#E8C98A] text-[#F5E6C4] dark:text-[#1A100B] border border-[#D9B675]/60 shadow-[0_8px_24px_rgba(0,0,0,0.45)] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
          title="Sort & Filter Library"
        >
          <SlidersHorizontal size={13} />
          <span>Sort &amp; Filter</span>
          {(activeExtraFiltersCount > 0 || sortBy !== 'default') && (
            <span className="w-4 h-4 rounded-full bg-[#7C2D36] text-[#FAF0DC] text-[9px] font-bold flex items-center justify-center">
              {activeExtraFiltersCount + (sortBy !== 'default' ? 1 : 0)}
            </span>
          )}
        </button>
      </div>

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
            className="w-full max-w-md bg-[var(--book-surface)] border border-[var(--book-border)] rounded-lg p-5 space-y-3.5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-[var(--book-ink)] leading-tight">
                Remove Book
              </h3>
              <p
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] text-[var(--book-ink-muted)] mt-0.5"
              >
                Removes from your personal shelf
              </p>
            </div>

            <p className="text-sm text-[var(--book-ink)] leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-bold text-[var(--book-ink)]">
                "{deletingEntry.book?.title}"
              </span>{' '}
              from your reading list?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--book-border-subtle)]">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="px-3.5 py-1.5 text-xs font-semibold text-[var(--book-ink-muted)] hover:text-[var(--book-ink)] cursor-pointer rounded-md"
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

      {/* The Reading Oracle Modal (Dual-Theme Divination Card) */}
      {isOracleOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150 select-none"
          onClick={() => setIsOracleOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[var(--book-surface)] dark:bg-gradient-to-b dark:from-[#241710] dark:to-[#160E0A] border border-[#8C6D46]/55 dark:border-[#D9B675]/55 rounded-sm shadow-[0_24px_70px_rgba(0,0,0,0.45)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_40px_rgba(217,182,117,0.16)] overflow-hidden text-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Brass Corner Filigree */}
            <span className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#8C6D46]/70 dark:border-[#D9B675]/65" />
            <span className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#8C6D46]/70 dark:border-[#D9B675]/65" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#8C6D46]/70 dark:border-[#D9B675]/65" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#8C6D46]/70 dark:border-[#D9B675]/65" />

            <div className="h-[2px] bg-gradient-to-r from-transparent via-[#8C6D46] dark:via-[#D9B675] to-transparent" />

            <div className="px-5 py-4 border-b border-[var(--book-border-subtle)] dark:border-[#D9B675]/25 bg-[var(--book-bg)] dark:bg-[#19100B] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles
                  size={17}
                  style={{ animation: 'runeGlow 3s ease-in-out infinite' }}
                  className="text-[#8C6D46] dark:text-[#F5D996]"
                />
                <div>
                  <h3 className="text-xl font-bold text-[var(--book-ink)] dark:text-[#F5E6C4] leading-none tracking-wide">
                    The Reading Oracle
                  </h3>
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] text-[var(--book-ink-muted)] dark:text-[#B59F7D] mt-1"
                  >
                    Divination of your next volume
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOracleOpen(false)}
                className="w-7 h-7 rounded-full border border-[var(--book-border)] dark:border-[#D9B675]/35 flex items-center justify-center text-[var(--book-ink-muted)] dark:text-[#B59F7D] hover:text-[var(--book-ink)] dark:hover:text-[#F5E6C4] hover:border-[#8C6D46] dark:hover:border-[#D9B675] cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[var(--book-ink-muted)] dark:text-[#B59F7D] block"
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
                    className="w-full h-9 px-2 rounded-sm bg-[var(--book-bg)] dark:bg-[#120B08] border border-[var(--book-border)] dark:border-[#D9B675]/35 text-[var(--book-ink)] dark:text-[#F2E6D0] text-xs font-bold outline-none focus:border-[#8C6D46] dark:focus:border-[#D9B675]"
                  >
                    <option value="TO_READ">Backlog ({tabCounts.TO_READ})</option>
                    <option value="WISHLIST">Wishlist ({tabCounts.WISHLIST})</option>
                    <option value="BOTH">Backlog + Wishlist</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[var(--book-ink-muted)] dark:text-[#B59F7D] block"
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
                    className="w-full h-9 px-2 rounded-sm bg-[var(--book-bg)] dark:bg-[#120B08] border border-[var(--book-border)] dark:border-[#D9B675]/35 text-[var(--book-ink)] dark:text-[#F2E6D0] text-xs font-bold outline-none focus:border-[#8C6D46] dark:focus:border-[#D9B675]"
                  >
                    <option value="ANY">Any Length</option>
                    <option value="QUICK">Quick (&lt;250p)</option>
                    <option value="MEDIUM">Medium (250–450p)</option>
                    <option value="EPIC">Epic (450p+)</option>
                  </select>
                </div>
              </div>

              {oraclePick ? (
                <div className="relative p-5 rounded-sm bg-[var(--book-bg)] dark:bg-[radial-gradient(circle_at_center,rgba(217,182,117,0.12)_0%,rgba(16,10,7,0.95)_75%)] border border-[#8C6D46]/40 dark:border-[#D9B675]/45 space-y-2 text-center shadow-inner">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8C6D46] dark:text-[#F5D996]"
                  >
                    ✦ The Oracle Summons ✦
                  </span>
                  <div className="text-2xl font-bold text-[var(--book-ink)] dark:text-[#FAF0DC] leading-tight">
                    {oraclePick.book?.title}
                  </div>
                  <div className="text-sm italic text-[var(--book-ink-muted)] dark:text-[#C8B28E]">
                    by {oraclePick.book?.author}
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-center gap-2 flex-wrap pt-1 text-[10px] text-[var(--book-ink-muted)] dark:text-[#D9B675]/85"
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
                  className="py-6 text-center text-xs text-[var(--book-ink-muted)] dark:text-[#B59F7D] border border-dashed border-[var(--book-border)] dark:border-[#D9B675]/30 rounded-sm"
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
                  className="flex-1 h-9 px-3 rounded-sm border border-[var(--book-border)] dark:border-[#D9B675]/40 bg-[var(--book-bg)] dark:bg-[#120B08] hover:border-[#8C6D46] dark:hover:border-[#D9B675] text-xs font-bold uppercase tracking-wider text-[var(--book-ink)] dark:text-[#E6CFA8] cursor-pointer transition-colors"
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
                    className="flex-1 h-9 px-3 rounded-sm bg-[#8C6D46] hover:bg-[#745837] dark:bg-gradient-to-b dark:from-[#D9B675] dark:to-[#B8924E] dark:hover:from-[#E6C78A] dark:hover:to-[#C9A35C] text-[#FAF6EC] dark:text-[#1A100B] text-xs font-bold uppercase tracking-wider cursor-pointer shadow-[0_0_16px_rgba(217,182,117,0.25)] transition-all"
                  >
                    Open Volume
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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

      <AddBookModal
        isOpen={isBookDrawerOpen}
        onClose={() => {
          setIsBookDrawerOpen(false);
          setEditingEntry(null);
        }}
        initialEntry={editingEntry}
        onSaved={fetchBooksAndStats}
      />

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