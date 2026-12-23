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
  READ: 'bg-[#7C2D36] text-[#FAF6EC] border-[#7C2D36]',
  READING: 'bg-[#FCF8EE] text-[#7C2D36] border-[#7C2D36]/50',
  TO_READ: 'bg-[#F5EFE2] text-[#2A1F18] border-[#2A1F18]/25',
  WISHLIST: 'bg-[#FFFEFA] text-[#5C493C] border-[#C8B79F]',
  ON_HOLD: 'bg-[#EFE6D5] text-[#6B5A4C] border-[#C8B79F]',
  DROPPED: 'bg-[#2A1F18]/10 text-[#6B5A4C] border-[#2A1F18]/20'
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
        <div className="absolute right-0 top-[calc(100%+4px)] w-36 rounded-lg bg-[#FFFEFA] border border-[#2A1F18]/20 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-2 py-1 text-[8px] font-bold tracking-wider uppercase text-[#6B5A4C] select-none"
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
                    ? 'bg-[#7C2D36] text-[#FAF6EC] font-bold'
                    : 'text-[#2A1F18] hover:bg-[#F5EFE2]'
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
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-102px)] lining-nums tabular-nums flex flex-col overflow-x-clip bg-[#F5EFE2] text-[#2A1F18] selection:bg-[#7C2D36]/15 selection:text-[#2A1F18] pb-[72px] lg:pb-0 relative"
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

      {/* Warm Parchment Atmosphere */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(124,45,54,0.06) 0%, transparent 60%)'
          }}
        />

        {/* Floating Dust Motes */}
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
            className="absolute rounded-full bg-[#7C2D36]/25"
          />
        ))}
      </div>

      <main className="relative z-10 flex-1 w-full max-w-[1660px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-3 sm:pt-5 flex flex-col gap-3.5 sm:gap-4">
        {/* 1. COMPACT SEARCH · ORACLE · IMPORT · FILTER BAR (No Decorative Heading) */}
        <header className="relative w-full select-none flex flex-col items-center gap-2.5">
          <div className="w-full max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7C2D36] size-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, or series..."
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                className="w-full h-9 pl-8.5 pr-7 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-[15px] italic font-medium text-[#2A1F18] placeholder:text-[#9D8C78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#6B5A4C] hover:text-[#2A1F18] cursor-pointer"
                  title="Clear Search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2 shrink-0" style={{ fontFamily: "'Fira Code', monospace" }}>
              <button
                type="button"
                onClick={() => {
                  const defaultSrc = tabCounts.TO_READ > 0 ? 'TO_READ' : 'WISHLIST';
                  setOracleSource(defaultSrc);
                  setIsOracleOpen(true);
                  summonOracleBook(defaultSrc, oracleLength);
                }}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg border border-[#7C2D36]/40 bg-[#FCF8EE] text-[#7C2D36] hover:bg-[#7C2D36] hover:text-[#FAF6EC] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
              >
                <Sparkles size={11} />
                <span>Oracle</span>
              </button>

              <button
                type="button"
                onClick={() => setIsImportOpen(true)}
                className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-[#2A1F18] hover:border-[#7C2D36] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all"
              >
                <UploadCloud size={11} className="text-[#7C2D36]" />
                <span>Import</span>
              </button>

              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setIsMoreFiltersOpen((prev) => !prev)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-lg border text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                    isMoreFiltersOpen || activeExtraFiltersCount > 0 || sortBy !== 'default'
                      ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC]'
                      : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18] hover:border-[#7C2D36]'
                  }`}
                  title="Sort & Filter Library"
                >
                  <SlidersHorizontal size={11} />
                  <span>Filter</span>
                  {(activeExtraFiltersCount > 0 || sortBy !== 'default') && (
                    <span className="w-4 h-4 rounded-full bg-[#FCF8EE] text-[#7C2D36] text-[9px] font-bold flex items-center justify-center">
                      {activeExtraFiltersCount + (sortBy !== 'default' ? 1 : 0)}
                    </span>
                  )}
                </button>

                {isMoreFiltersOpen && (
                  <div className="absolute top-[calc(100%+8px)] right-0 w-72 sm:w-80 rounded-xl bg-[#FCF8EE] border border-[#2A1F18]/20 shadow-2xl p-4 space-y-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="flex items-center justify-between border-b border-[#DFD2BC] pb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C2D36]">
                        Sort &amp; Index Filters
                      </span>
                      {(activeExtraFiltersCount > 0 || sortBy !== 'default') && (
                        <button
                          type="button"
                          onClick={() => {
                            handleResetFilters();
                            setSortBy('default');
                          }}
                          className="flex items-center gap-1 text-[10px] uppercase font-bold text-[#6B5A4C] hover:text-[#7C2D36] cursor-pointer"
                        >
                          <RotateCcw size={11} />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#6B5A4C] block">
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
                              className={`px-2 py-1.5 rounded-md border text-[10px] font-semibold text-left truncate cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC] font-bold'
                                  : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18] hover:border-[#7C2D36]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#6B5A4C] block">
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
                              className={`py-1 px-1 text-center rounded-md border text-[9.5px] font-bold cursor-pointer truncate transition-colors ${
                                isSelected
                                  ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC]'
                                  : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18]'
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
                        <span className="text-[9.5px] font-bold uppercase tracking-wider text-[#6B5A4C] block">
                          Section
                        </span>
                        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto pr-1">
                          <button
                            type="button"
                            onClick={() => setSelectedGenre('ALL')}
                            className={`px-2 py-0.5 rounded-md border text-[9.5px] font-semibold cursor-pointer ${
                              selectedGenre === 'ALL'
                                ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC]'
                                : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18]'
                            }`}
                          >
                            All
                          </button>
                          {availableGenres.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setSelectedGenre(g)}
                              className={`px-2 py-0.5 rounded-md border text-[9.5px] font-semibold cursor-pointer ${
                                selectedGenre === g
                                  ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC]'
                                  : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18]'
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
              </div>
            </div>
          </div>

          {!isLoading && activeTab === 'WISHLIST' && seriesGapsCount > 0 && (
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex flex-wrap items-center justify-center gap-3 text-[10px] text-[#6B5A4C]"
            >
              <span>
                Bookshop Queue: <strong className="text-[#2A1F18]">{seriesGapsCount}</strong> volume(s) continue an owned series
              </span>
              <button
                type="button"
                onClick={() => setOnlySeriesGaps((p) => !p)}
                className="underline underline-offset-4 font-bold uppercase tracking-wider text-[#7C2D36] cursor-pointer"
              >
                {onlySeriesGaps ? 'Show All ✓' : `Filter Gaps (${seriesGapsCount})`}
              </button>
            </div>
          )}
        </header>

        {/* 2. RUSTIC WALNUT WOODEN BOOKCASE WITH CROWN MOLDING */}
        <div className="w-full mt-auto flex flex-col items-center">
          <div className="w-full shadow-[0_24px_64px_rgba(32,18,8,0.38)] rounded-sm overflow-visible border-x-[6px] sm:border-x-[18px] border-[#4A2E16]">
            {/* Carved Rustic Wood Crown Molding with 4 Inlaid Shelf-Tab Plates */}
            <div className="relative -mx-[6px] sm:-mx-[18px] bg-gradient-to-b from-[#7B522D] via-[#5A391C] to-[#3B2511] border-b-2 border-[#261608] px-1.5 sm:px-8 py-2 rounded-t-sm shadow-[0_6px_16px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2 sm:gap-4">
              <span className="hidden md:block w-2 h-2 rotate-45 bg-[#D9B675]/80 border border-[#2A180B] shrink-0" />
              <span className="hidden md:block h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#D9B675]/45" />

              <nav
                aria-label="Library sections"
                className="w-full sm:w-auto grid grid-cols-4 sm:flex items-center gap-1 sm:gap-2.5 shrink-0"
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
                      className={`relative flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 sm:py-1 px-1 sm:px-3.5 rounded-[3px] border text-[10px] sm:text-[13px] transition-all duration-150 cursor-pointer truncate ${
                        isActive
                          ? 'bg-[#FCF8EE] border-[#FCF8EE] text-[#7C2D36] font-bold shadow-[0_2px_8px_rgba(0,0,0,0.45)]'
                          : 'bg-[#2B190C]/85 border-[#D9B675]/35 text-[#F5E6C4]/85 hover:text-[#FAF0DC] hover:border-[#D9B675]/70 font-semibold'
                      }`}
                    >
                      <span className="w-1 h-1 rounded-full bg-current opacity-60 hidden sm:inline-block shrink-0" />
                      <span className="sm:hidden truncate">{tab.shortLabel}</span>
                      <span className="hidden sm:inline truncate">{tab.label}</span>
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className={`text-[8.5px] sm:text-[9px] font-bold shrink-0 ${
                          isActive ? 'text-[#7C2D36]' : 'text-[#D9B675]/85'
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
              <div className="w-full h-72 flex flex-col items-center justify-center gap-3 bg-[#24160D]">
                <Loader2 size={28} className="text-[#D9B675] animate-spin" />
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-xs font-semibold uppercase tracking-widest text-[#E6CFA8]"
                >
                  Summoning Reading Vault...
                </p>
              </div>
            ) : totalVisible === 0 ? (
              <div className="p-8 sm:p-14 text-center bg-[#24160D] space-y-3">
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
              <div className="w-full grid grid-cols-1 xl:grid-cols-2 grid-flow-dense gap-0 bg-[#3B2511]">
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
            <div className="h-5 sm:h-8 -mx-[6px] sm:-mx-[18px] bg-gradient-to-b from-[#54361B] via-[#3A2411] to-[#26170A] border-t-2 border-[#D9B675]/30 rounded-b-sm shadow-[0_-4px_14px_rgba(0,0,0,0.45)]" />
          </div>

          {/* Turned Wooden Bookcase Legs + Parquet Library Floor */}
          <div className="relative w-full flex flex-col items-center">
            <div className="w-full px-6 sm:px-14 flex items-start justify-between">
              <div className="flex flex-col items-center">
                <div className="w-9 sm:w-14 h-3.5 sm:h-4 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C] border-x border-black/40" />
                <div className="w-6 sm:w-9 h-7 sm:h-11 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-10 sm:w-16 h-2 rounded-full bg-black/45 blur-[3px] -mt-1" />
              </div>

              <div className="hidden md:flex flex-col items-center">
                <div className="w-10 h-3.5 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C]" />
                <div className="w-7 h-9 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-14 h-2 rounded-full bg-black/40 blur-[3px] -mt-1" />
              </div>

              <div className="flex flex-col items-center">
                <div className="w-9 sm:w-14 h-3.5 sm:h-4 bg-gradient-to-b from-[#4A2E16] to-[#2B1A0C] border-x border-black/40" />
                <div className="w-6 sm:w-9 h-7 sm:h-11 bg-gradient-to-r from-[#5D3D22] via-[#3D2612] to-[#241509] rounded-b-lg shadow-[0_8px_16px_rgba(0,0,0,0.65)]" />
                <div className="w-10 sm:w-16 h-2 rounded-full bg-black/45 blur-[3px] -mt-1" />
              </div>
            </div>

            <div
              className="w-screen relative left-1/2 -translate-x-1/2 -mt-2 h-12 sm:h-18 border-t-2 border-[#8C6D46]/45 shadow-[inset_0_12px_28px_rgba(0,0,0,0.28)]"
              style={{
                backgroundImage:
                  'linear-gradient(to bottom, rgba(110,73,39,0.28), rgba(48,29,14,0.45)), repeating-linear-gradient(90deg, rgba(90,57,28,0.18) 0px, rgba(90,57,28,0.18) 38px, rgba(42,25,10,0.25) 38px, rgba(42,25,10,0.25) 40px)'
              }}
            />
          </div>
        </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in"
          onClick={() => setDeletingEntry(null)}
        >
          <div
            className="w-full max-w-md bg-[#FCF8EE] border border-[#2A1F18]/20 rounded-xl p-5 space-y-3.5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-[#2A1F18] leading-tight">
                Remove Book
              </h3>
              <p
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] text-[#6B5A4C] mt-0.5"
              >
                Removes from your personal shelf
              </p>
            </div>

            <p className="text-sm text-[#2A1F18] leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-bold">
                "{deletingEntry.book?.title}"
              </span>{' '}
              from your reading list?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DFD2BC]">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#6B5A4C] hover:text-[#2A1F18] cursor-pointer rounded-md"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBook}
                disabled={apiLoading}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer rounded-md disabled:opacity-50"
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

      {/* The Reading Oracle Modal (Cream + Oxblood Burgundy Divination Card) */}
      {isOracleOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150 select-none"
          onClick={() => setIsOracleOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#FCF8EE] border border-[#7C2D36]/40 rounded-xl shadow-[0_24px_70px_rgba(42,31,24,0.4)] overflow-hidden text-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Oxblood Corner Filigree */}
            <span className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#7C2D36]/55" />
            <span className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#7C2D36]/55" />
            <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#7C2D36]/55" />
            <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#7C2D36]/55" />

            <div className="px-5 py-4 bg-[#7C2D36] text-[#FAF6EC] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Sparkles
                  size={17}
                  style={{ animation: 'runeGlow 3s ease-in-out infinite' }}
                  className="text-[#FAF6EC]"
                />
                <div>
                  <h3 className="text-xl font-bold leading-none tracking-wide">
                    The Reading Oracle
                  </h3>
                  <p
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] text-[#EBDCD0] mt-1"
                  >
                    Divination of your next volume
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOracleOpen(false)}
                className="w-7 h-7 rounded-lg border border-white/25 flex items-center justify-center text-[#FAF6EC] hover:bg-white/15 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[#6B5A4C] block"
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
                    className="w-full h-9 px-2.5 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-[#2A1F18] text-xs font-bold outline-none focus:border-[#7C2D36]"
                  >
                    <option value="TO_READ">Backlog ({tabCounts.TO_READ})</option>
                    <option value="WISHLIST">Wishlist ({tabCounts.WISHLIST})</option>
                    <option value="BOTH">Backlog + Wishlist</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase text-[#6B5A4C] block"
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
                    className="w-full h-9 px-2.5 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-[#2A1F18] text-xs font-bold outline-none focus:border-[#7C2D36]"
                  >
                    <option value="ANY">Any Length</option>
                    <option value="QUICK">Quick (&lt;250p)</option>
                    <option value="MEDIUM">Medium (250–450p)</option>
                    <option value="EPIC">Epic (450p+)</option>
                  </select>
                </div>
              </div>

              {oraclePick ? (
                <div className="relative p-5 rounded-xl bg-[#FFFEFA] border border-[#D8CBB6] space-y-2 text-center">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#7C2D36]"
                  >
                    ✦ The Oracle Summons ✦
                  </span>
                  <div className="text-2xl font-bold text-[#2A1F18] leading-tight">
                    {oraclePick.book?.title}
                  </div>
                  <div className="text-sm italic text-[#6B5A4C]">
                    by {oraclePick.book?.author}
                  </div>
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-center gap-2 flex-wrap pt-1 text-[10px] text-[#6B5A4C]"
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
                  className="py-6 text-center text-xs text-[#6B5A4C] border border-dashed border-[#D8CBB6] rounded-xl"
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
                  className="flex-1 h-10 px-3 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] hover:border-[#7C2D36] text-xs font-bold uppercase tracking-wider text-[#2A1F18] cursor-pointer transition-colors"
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
                    className="flex-1 h-10 px-3 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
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
