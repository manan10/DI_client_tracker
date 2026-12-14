import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  Calendar as CalendarIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

import ShowNavbar from '../components/ShowNavbar';
import AddBookModal from '../components/AddBookModal';
import BulkImportBooksModal from '../components/BulkImportBooksModal';
import ReadingCalendar from '../components/ReadingCalendar';
import QuickLogModal from '../components/QuickLogModal';

const TABS = [
  { id: 'CALENDAR', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarIcon },
  { id: 'READING', label: 'Currently Reading', shortLabel: 'Reading', icon: BookMarked },
  { id: 'TO_READ', label: 'Backlog', shortLabel: 'Backlog', icon: Bookmark },
  { id: 'READ', label: 'Read', shortLabel: 'Read', icon: CheckCircle2 },
  { id: 'FAVORITES', label: 'Favs', shortLabel: 'Favs', icon: Star }
];

const STATUS_OPTIONS = [
  { value: 'TO_READ', label: 'To Read' },
  { value: 'READING', label: 'Reading' },
  { value: 'READ', label: 'Finished' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'DROPPED', label: 'Dropped' }
];

const STATUS_BADGE_STYLES = {
  READ: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40',
  READING: 'bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-500/40',
  TO_READ: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/40',
  ON_HOLD: 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/40',
  DROPPED: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/40'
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

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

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
        className={`inline-flex items-center gap-1 h-7 px-2 text-[10px] font-mono font-bold uppercase tracking-wider border rounded-xs transition-all cursor-pointer outline-none ${
          STATUS_BADGE_STYLES[status] || STATUS_BADGE_STYLES.TO_READ
        }`}
      >
        <span>{currentOpt.label}</span>
        <ChevronDown size={10} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+4px)] w-36 rounded-xs bg-white dark:bg-[#161B22] border-2 border-slate-300 dark:border-[#2C3545] shadow-2xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
          <div className="px-2 py-1 text-[8px] font-mono tracking-wider uppercase text-slate-400 select-none">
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
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-2xs text-[11px] font-mono font-bold text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-pink-500 text-white'
                    : 'text-slate-700 dark:text-stone-300 hover:bg-slate-100 dark:hover:bg-white/5'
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

  // Filters & Sort (Defaults to CALENDAR as the first tab)
  const [activeTab, setActiveTab] = useState('CALENDAR');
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
  const [calendarRefreshTrigger, setCalendarRefreshTrigger] = useState(0);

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

  // Tab Counts
  const tabCounts = useMemo(() => {
    return {
      CALENDAR: stats?.streak?.currentStreak ?? 0,
      READING: entries.filter((e) => e.status === 'READING').length,
      TO_READ: entries.filter((e) => e.status === 'TO_READ').length,
      READ: entries.filter((e) => e.status === 'READ').length,
      FAVORITES: entries.filter((e) => Boolean(e.isFavorite)).length
    };
  }, [entries, stats]);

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

  // Filter -> Segregate by Genre -> Group by Series vs Standalone
  const groupedByGenre = useMemo(() => {
    if (activeTab === 'CALENDAR') return [];
    const q = searchQuery.toLowerCase().trim();

    const filtered = entries.filter((entry) => {
      const b = entry.book || {};
      if (activeTab === 'FAVORITES' && !entry.isFavorite) return false;
      if (activeTab !== 'FAVORITES' && entry.status !== activeTab) return false;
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

    const genreMap = new Map();
    for (const entry of filtered) {
      const genreName = entry.book?.genre?.trim() || 'Uncategorized';
      if (!genreMap.has(genreName)) {
        genreMap.set(genreName, []);
      }
      genreMap.get(genreName).push(entry);
    }

    return Array.from(genreMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([genreName, genreEntries]) => {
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
        setCalendarRefreshTrigger((n) => n + 1);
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
    setCalendarRefreshTrigger((n) => n + 1);
    fetchBooksAndStats();
  };

  const overview = stats?.overview || {
    totalBooks: entries.length,
    read: tabCounts.READ,
    reading: tabCounts.READING,
    toRead: tabCounts.TO_READ,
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
      dot: 'bg-pink-500',
      text: 'text-pink-600 dark:text-pink-400'
    }
  ];

  // Clean, Responsive Book Row
  const renderBookRow = (entry, indexNumber, isNestedInSeries = false) => {
    const b = entry.book || {};
    const diffStyle =
      DIFFICULTY_BADGE_STYLES[b.difficultyTier] ||
      'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-stone-300 border-slate-300 dark:border-[#2C3545]';

    const hasProgress = (entry.currentPage || 0) > 0 || (entry.currentChapter || 0) > 0;

    return (
      <div
        key={entry._id}
        onClick={(e) => handleOpenEdit(entry, e)}
        className={`p-3 sm:px-4 sm:py-3 hover:bg-slate-50 dark:hover:bg-[#161B22] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 text-left ${
          isNestedInSeries ? 'pl-5 sm:pl-8 bg-slate-50/50 dark:bg-[#0D1117]/50' : ''
        }`}
      >
        {/* Top / Left: Index + Full Title + Author + Metadata */}
        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          <span
            style={{ fontFamily: "'Space Mono', monospace" }}
            className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-stone-400 w-6 text-right shrink-0 pt-0.5 sm:pt-0"
          >
            {isNestedInSeries && b.seriesOrder ? `#${b.seriesOrder}` : `#${indexNumber}`}
          </span>

          <div className="flex flex-col min-w-0 flex-1 gap-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              <h4
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                className="text-xs sm:text-sm font-bold uppercase text-slate-950 dark:text-white break-words leading-snug"
              >
                {b.title}
              </h4>

              {!isNestedInSeries && (
                <span
                  style={{ fontFamily: "'Space Mono', monospace" }}
                  className="text-[11px] font-medium text-slate-500 dark:text-stone-400"
                >
                  by {b.author}
                </span>
              )}
            </div>

            {/* Compact Metadata Badges */}
            <div
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="flex items-center gap-1.5 flex-wrap"
            >
              {hasProgress && entry.status !== 'READ' && (
                <span className="px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase bg-sky-500/15 border border-sky-500/40 text-sky-700 dark:text-sky-300">
                  {entry.currentPage > 0
                    ? `p.${entry.currentPage}${b.totalPages ? `/${b.totalPages}` : ''}`
                    : ''}
                  {entry.currentPage > 0 && entry.currentChapter > 0 ? ' • ' : ''}
                  {entry.currentChapter > 0 ? `Ch.${entry.currentChapter}` : ''}
                </span>
              )}

              {b.difficultyTier && (
                <span
                  className={`px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase border ${diffStyle}`}
                >
                  {b.difficultyTier} {b.difficulty ? `${b.difficulty}/10` : ''}
                </span>
              )}

              {b.goodreadsRating !== null && b.goodreadsRating !== undefined && (
                <span className="px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                  GR {b.goodreadsRating}/5
                </span>
              )}

              {entry.rating !== null && entry.rating !== undefined && (
                <span className="px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase bg-pink-500/15 border border-pink-500/40 text-pink-700 dark:text-pink-400">
                  MY {Number(entry.rating).toFixed(1)}/10
                </span>
              )}

              {entry.notes && (
                <span className="text-[10px] text-slate-400 dark:text-stone-400 truncate max-w-[220px] sm:max-w-xs">
                  • "{entry.notes}"
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom on Mobile / Right on Desktop: Clean Action Bar */}
        <div
          className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/80 dark:border-[#262E3B] pl-8 sm:pl-0 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Left side on mobile: Status Popover */}
          <StatusBadgeDropdown
            status={entry.status}
            onChange={(nextStatus) => handleQuickStatusChange(entry._id, nextStatus)}
          />

          {/* Right side: Quick Log, Favorite, Edit, Delete */}
          <div className="flex items-center gap-1.5">
            {entry.status !== 'READ' && (
              <button
                type="button"
                onClick={() => handleOpenQuickLog(entry._id, todayKey)}
                style={{ fontFamily: "'Space Mono', monospace" }}
                className="h-7 px-2 rounded-xs bg-pink-500/15 hover:bg-pink-500 text-pink-700 dark:text-pink-400 hover:text-white border border-pink-500/40 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1"
                title="Log today's reading progress"
              >
                <Flame size={11} />
                <span>Log</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => handleToggleFavorite(entry._id, e)}
              className={`h-7 px-2 rounded-xs transition-colors cursor-pointer border flex items-center justify-center ${
                entry.isFavorite
                  ? 'text-amber-600 bg-amber-50 border-amber-300 dark:bg-amber-500/15 dark:border-amber-500/40 dark:text-amber-400'
                  : 'text-slate-400 border-slate-300 hover:text-amber-500 dark:border-[#2C3545] dark:text-stone-400'
              }`}
              title={entry.isFavorite ? 'Remove Favorite' : 'Mark Favorite'}
            >
              <Star
                size={13}
                fill={entry.isFavorite ? 'currentColor' : 'none'}
                strokeWidth={2.4}
              />
            </button>

            <button
              type="button"
              onClick={(e) => handleOpenEdit(entry, e)}
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="h-7 px-2.5 rounded-xs bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[10px] font-bold uppercase tracking-wider hover:bg-pink-500 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white transition-colors cursor-pointer flex items-center gap-1"
            >
              <Edit3 size={11} strokeWidth={2.5} />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => setDeletingEntry(entry)}
              className="h-7 px-2 rounded-xs bg-rose-50 hover:bg-rose-600 dark:bg-rose-500/10 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-200 dark:border-rose-500/30 transition-colors cursor-pointer flex items-center justify-center"
              title="Remove Book"
            >
              <Trash2 size={12} strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif"
      }}
      className="min-h-screen bg-[#F8FAFC] dark:bg-[#1B2230] text-slate-950 dark:text-stone-100 font-sans selection:bg-pink-500/20 selection:text-slate-950 dark:selection:bg-pink-500/30 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-16 relative overflow-x-hidden"
    >
      {/* Background Atmosphere */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-pink-500/10 dark:from-pink-500/5 via-transparent to-transparent pointer-events-none" />

      {/* Top Navbar */}
      <ShowNavbar
        onOpenAddShow={() => {
          setEditingEntry(null);
          setIsBookDrawerOpen(true);
        }}
        primaryActionLabel="Add Book"
      />

      <main className="relative z-10 w-full max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-12 pt-3 sm:pt-6 flex flex-col gap-5 sm:gap-6">
        {/* ================================================================= */}
        {/* 1. EDITORIAL HEADER & COMMAND DECK                                  */}
        {/* ================================================================= */}
        <div className="relative w-full font-sans select-none flex flex-col gap-4 sm:gap-6 pt-1">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1 pt-4 sm:pt-6 sm:pb-2">
            {/* Title & Subtitle */}
            <div className="space-y-2.5 max-w-2xl min-w-0">
              <h1
                style={{ fontFamily: "'Bungee', sans-serif" }}
                className="text-2xl sm:text-3xl lg:text-[40px] font-normal uppercase tracking-[0.02em] leading-[1.06] text-slate-950 dark:text-white"
              >
                The{' '}
                <span className="text-pink-600 dark:text-pink-400">
                  Reading Vault
                </span>
              </h1>

              <p
                style={{ fontFamily: "'Space Mono', monospace" }}
                className="text-[11px] sm:text-xs font-normal text-slate-600 dark:text-stone-400 leading-[1.75] max-w-xl"
              >
                Every book finished, currently open, or queued in the backlog—plus a daily habit calendar to keep your reading streak unbroken.
              </p>
            </div>

            {/* Right: Inline Tallies + Daily Check-In & Import Actions */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-5 self-stretch md:self-end pt-1 md:pt-0">
              <div className="flex items-center gap-3.5 sm:gap-5">
                {inlineTallies.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${item.dot} shrink-0`} />
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
                        {item.label}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-mono font-bold tabular-nums leading-none ${item.text}`}
                      >
                        {item.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                {/* Primary Habit Enforcement CTA */}
                <button
                  type="button"
                  onClick={() => handleOpenQuickLog(null, todayKey)}
                  className={`inline-flex items-center gap-1.5 h-8 sm:h-9 px-3.5 rounded-xs text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs ${
                    streak.readToday
                      ? 'bg-emerald-500/15 border-2 border-emerald-500/50 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white'
                      : 'bg-pink-500 hover:bg-pink-600 border-2 border-pink-600 text-white shadow-[0_3px_10px_rgba(236,72,153,0.35)]'
                  }`}
                >
                  <Flame size={13} className={streak.readToday ? '' : 'fill-white'} />
                  <span>{streak.readToday ? 'Logged Today' : 'Log Today'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] hover:border-pink-500 dark:hover:border-pink-400 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-slate-800 dark:text-stone-200 transition-all cursor-pointer shadow-xs"
                >
                  <UploadCloud size={13} className="text-pink-500 dark:text-pink-400" />
                  <span className="hidden xs:inline">Import</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingEntry(null);
                    setIsBookDrawerOpen(true);
                  }}
                  className="sm:hidden inline-flex items-center gap-1 h-8 px-2.5 rounded-xs bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-xs"
                >
                  <Plus size={13} strokeWidth={3} />
                </button>
              </div>
            </div>
          </div>

          {/* =============================================================== */}
          {/* 2. COMMAND BAR (5 Docked Tabs + Search/Sort on Shelf Tabs)      */}
          {/* =============================================================== */}
          <div className="flex flex-col gap-3">
            {/* ROW 1: 5 Open Docked Tabs (Calendar -> Currently Reading -> Backlog -> Read -> Favs) */}
            <div className="w-full border-b border-slate-200/90 dark:border-white/10 pt-1">
              <div className="flex items-center justify-between -mb-px">
                <div className="grid grid-cols-5 sm:flex items-center gap-0.5 sm:gap-2 w-full sm:w-auto">
                  {TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const count = tabCounts[tab.id] ?? 0;
                    const Icon = tab.icon;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`group relative flex items-center justify-center sm:justify-start gap-1 sm:gap-2 px-1 sm:px-4 py-2.5 text-xs font-bold transition-all duration-150 cursor-pointer text-center border-b-2 ${
                          isActive
                            ? 'border-pink-500 dark:border-pink-400 text-slate-950 dark:text-pink-400'
                            : 'border-transparent text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-stone-200 hover:border-slate-300 dark:hover:border-white/20'
                        }`}
                      >
                        <Icon
                          size={13}
                          className={`hidden sm:inline shrink-0 transition-colors ${
                            isActive
                              ? 'text-pink-500 dark:text-pink-400'
                              : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-stone-300'
                          }`}
                        />

                        <span className="inline sm:hidden tracking-tight text-[10px]">
                          {tab.shortLabel}
                        </span>
                        <span className="hidden sm:inline tracking-wide">{tab.label}</span>

                        <span
                          className={`text-[9px] sm:text-[10px] font-mono px-1 sm:px-1.5 py-0.2 rounded font-bold shrink-0 transition-colors ${
                            isActive
                              ? 'bg-pink-500/15 text-pink-700 dark:text-pink-400'
                              : 'bg-slate-200/80 dark:bg-white/10 text-slate-500 dark:text-stone-400'
                          }`}
                        >
                          {tab.id === 'CALENDAR' ? `${count}d` : count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeTab !== 'CALENDAR' && (
                  <span className="text-[11px] font-mono text-slate-500 dark:text-stone-400 shrink-0 ml-auto pb-2 hidden sm:inline font-bold">
                    <strong className="text-slate-950 dark:text-white font-bold">
                      {totalVisible}
                    </strong>{' '}
                    books in {groupedByGenre.length} genres
                  </span>
                )}
              </div>
            </div>

            {/* ROW 2: Search, Sort & Filters (Shown on Shelf Tabs) */}
            {activeTab !== 'CALENDAR' && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                {/* Search Input */}
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-stone-400 size-3.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search books, authors, series, genres..."
                    className="w-full h-9 pl-9 pr-8 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 dark:focus:border-pink-400 transition-all shadow-xs"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                      title="Clear Search"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Action Tools Cluster: Sort & Filters */}
                <div className="flex items-center justify-between sm:justify-start gap-1.5 shrink-0">
                  <div
                    className={`relative shrink-0 flex-1 sm:flex-initial ${
                      isSortOpen ? 'z-50' : 'z-10'
                    }`}
                    ref={sortRef}
                  >
                    <button
                      type="button"
                      onClick={() => setIsSortOpen((prev) => !prev)}
                      className={`w-full sm:w-auto flex items-center justify-center h-9 px-3 rounded-xs border-2 text-xs font-mono font-bold transition-all cursor-pointer shadow-xs ${
                        sortBy !== 'default'
                          ? 'bg-pink-500/15 border-pink-500 dark:border-pink-400 text-pink-700 dark:text-pink-400'
                          : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-900 dark:text-stone-200 hover:border-pink-500 dark:hover:border-pink-400'
                      }`}
                    >
                      <ArrowUpDown
                        size={13}
                        strokeWidth={2.4}
                        className={
                          sortBy !== 'default'
                            ? 'text-pink-500 dark:text-pink-400'
                            : 'text-slate-400'
                        }
                      />
                      <span className="ml-1.5 text-[10px] uppercase font-mono tracking-tight truncate">
                        {SORTS.find((s) => s.value === sortBy)?.label}
                      </span>
                    </button>

                    {isSortOpen && (
                      <div className="absolute left-0 sm:left-auto sm:right-0 top-[calc(100%+6px)] w-44 rounded-xs bg-white dark:bg-[#161B22] border-2 border-slate-300 dark:border-[#2C3545] shadow-2xl p-1 z-50 animate-in fade-in zoom-in-95 duration-100">
                        <div className="px-2 py-1 text-[8px] font-mono tracking-wider uppercase text-slate-400 select-none">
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
                                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-2xs text-xs font-mono font-bold transition-colors cursor-pointer text-left ${
                                  isSelected
                                    ? 'bg-pink-500 text-white font-black'
                                    : 'text-slate-700 dark:text-stone-300 hover:bg-slate-100 dark:hover:bg-white/5'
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
                    className={`flex items-center justify-center gap-1.5 h-9 px-3 rounded-xs border-2 text-xs font-mono font-bold transition-all cursor-pointer shrink-0 shadow-xs ${
                      isMoreFiltersOpen || activeExtraFiltersCount > 0
                        ? 'bg-pink-500/15 border-pink-500 dark:border-pink-400 text-pink-700 dark:text-pink-400'
                        : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-900 dark:text-stone-200 hover:border-pink-500 dark:hover:border-pink-400'
                    }`}
                  >
                    <SlidersHorizontal size={13} strokeWidth={2.4} />
                    <span className="text-[10px] uppercase font-mono tracking-tight">
                      Filters
                    </span>
                    {activeExtraFiltersCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[9px] font-black flex items-center justify-center font-mono">
                        {activeExtraFiltersCount}
                      </span>
                    )}
                    <ChevronDown
                      size={12}
                      className={`transition-transform duration-200 ${
                        isMoreFiltersOpen
                          ? 'rotate-180 text-pink-500 dark:text-pink-400'
                          : 'text-slate-400'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* INLINE EXPANDABLE FILTER DRAWER */}
            {activeTab !== 'CALENDAR' && isMoreFiltersOpen && (
              <div className="pt-2 pb-3 space-y-3 animate-in slide-in-from-top-2 duration-150 border-b-2 border-slate-300 dark:border-[#262E3B]">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400 dark:text-stone-400">
                      Difficulty Tier
                    </span>
                    {activeExtraFiltersCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="flex items-center gap-1 text-[10px] font-mono uppercase font-black text-slate-400 hover:text-rose-500 cursor-pointer"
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
                          className={`py-1.5 px-1 text-center rounded-xs border-2 text-[10px] font-mono font-black transition-all cursor-pointer truncate ${
                            isSelected
                              ? 'bg-pink-500 border-pink-500 text-white shadow-xs'
                              : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-700 dark:text-stone-300 hover:border-pink-500 dark:hover:border-pink-400'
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
                    <span className="text-[10px] font-mono font-black uppercase tracking-wider text-slate-400 dark:text-stone-400 block">
                      Filter by Genre
                    </span>

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedGenre('ALL')}
                        className={`px-2.5 py-1 rounded-xs border-2 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                          selectedGenre === 'ALL'
                            ? 'bg-pink-500 border-pink-500 text-white'
                            : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-700 dark:text-stone-300 hover:border-pink-500'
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
                            className={`px-2.5 py-1 rounded-xs border-2 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-pink-500 border-pink-500 text-white'
                                : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-700 dark:text-stone-300 hover:border-pink-500'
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
            {activeTab !== 'CALENDAR' && activeExtraFiltersCount > 0 && !isMoreFiltersOpen && (
              <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] font-mono">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400 dark:text-stone-400 uppercase font-bold">
                    Filters:
                  </span>

                  {selectedGenre !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-pink-500/15 border border-pink-500/40 dark:border-pink-400/40 text-pink-700 dark:text-pink-400 font-black">
                      {selectedGenre}
                      <button
                        type="button"
                        onClick={() => setSelectedGenre('ALL')}
                        className="hover:text-rose-500 cursor-pointer ml-0.5"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  )}

                  {selectedDifficulty !== 'ALL' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-pink-500/15 border border-pink-500/40 dark:border-pink-400/40 text-pink-700 dark:text-pink-400 font-black">
                      {selectedDifficulty}
                      <button
                        type="button"
                        onClick={() => setSelectedDifficulty('ALL')}
                        className="hover:text-rose-500 cursor-pointer ml-0.5"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-slate-400 hover:text-rose-500 uppercase font-black ml-1 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>

                <span className="text-slate-400 dark:text-stone-400 sm:hidden font-mono">
                  {totalVisible} books
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* 3. TAB CONTENT: HABIT CALENDAR OR GENRE-SEGREGATED BOOK SHELF     */}
        {/* ================================================================= */}
        {activeTab === 'CALENDAR' ? (
          <ReadingCalendar
            onOpenQuickLog={handleOpenQuickLog}
            refreshTrigger={calendarRefreshTrigger}
            onLogsChanged={fetchBooksAndStats}
          />
        ) : isLoading ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={32} className="text-pink-500 dark:text-pink-400 animate-spin" />
            <p
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-stone-300"
            >
              Syncing Reading Vault...
            </p>
          </div>
        ) : totalVisible === 0 ? (
          <div className="p-8 sm:p-14 text-center rounded-xs bg-white dark:bg-[#12171F] border-2 border-dashed border-slate-300 dark:border-[#2C3545] space-y-3 shadow-sm">
            <div className="w-11 h-11 rounded-xs bg-pink-500/10 border-2 border-pink-500/30 flex items-center justify-center mx-auto text-pink-600 dark:text-pink-400">
              <BookOpen size={22} />
            </div>
            <h3
              style={{ fontFamily: "'Bungee', sans-serif" }}
              className="text-sm sm:text-base font-normal uppercase tracking-wide text-slate-950 dark:text-white"
            >
              No Books in This View
            </h3>
            <p
              style={{ fontFamily: "'Space Mono', monospace" }}
              className="text-[11px] sm:text-xs text-slate-600 dark:text-stone-400 max-w-sm mx-auto"
            >
              Switch tabs, clear active filters, or import your Excel tracker to populate this shelf.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6 sm:gap-8">
            {groupedByGenre.map((genreSection) => {
              let runningIndex = 0;

              return (
                <section key={genreSection.genre} className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-2 border-b-2 border-slate-300 dark:border-[#262E3B]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-pink-500 shrink-0" />
                      <h2
                        style={{ fontFamily: "'Bungee', sans-serif" }}
                        className="text-sm sm:text-base font-normal uppercase tracking-[0.02em] text-slate-950 dark:text-white truncate"
                      >
                        {genreSection.genre}
                      </h2>
                    </div>

                    <div
                      style={{ fontFamily: "'Space Mono', monospace" }}
                      className="flex items-center gap-2 shrink-0 text-[11px] font-bold"
                    >
                      {genreSection.seriesGroups.length > 0 && (
                        <span className="hidden xs:inline text-slate-500 dark:text-stone-400">
                          {genreSection.seriesGroups.length} Series •
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-xs bg-pink-500/15 border border-pink-500/40 text-pink-700 dark:text-pink-400">
                        {genreSection.totalCount}{' '}
                        {genreSection.totalCount === 1 ? 'Book' : 'Books'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col divide-y-2 divide-slate-200 dark:divide-[#262E3B] border-2 border-slate-300 dark:border-[#2C3545] rounded-xs bg-white dark:bg-[#12171F] shadow-[3px_3px_0px_0px_rgba(15,23,42,0.85)] sm:shadow-[4px_4px_0px_0px_rgba(15,23,42,0.85)] overflow-hidden">
                    {genreSection.seriesGroups.map((seriesGroup) => (
                      <div
                        key={seriesGroup.seriesName}
                        className="divide-y divide-slate-200/80 dark:divide-[#262E3B]"
                      >
                        <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-slate-100 dark:bg-[#161B22]">
                          <div className="flex items-center gap-2 min-w-0">
                            <Library size={13} className="text-pink-500 shrink-0" />
                            <span
                              style={{ fontFamily: "'Space Mono', monospace" }}
                              className="text-xs font-bold uppercase tracking-wider text-slate-950 dark:text-pink-400 truncate"
                            >
                              {seriesGroup.seriesName}
                            </span>
                            {seriesGroup.author && (
                              <span
                                style={{ fontFamily: "'Space Mono', monospace" }}
                                className="text-[11px] text-slate-500 dark:text-stone-400 truncate hidden sm:inline"
                              >
                                • {seriesGroup.author}
                              </span>
                            )}
                          </div>

                          <span
                            style={{ fontFamily: "'Space Mono', monospace" }}
                            className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-white dark:bg-[#12171F] text-slate-700 dark:text-stone-300 border border-slate-300 dark:border-[#2C3545] rounded-xs shrink-0"
                          >
                            {seriesGroup.items.length}{' '}
                            {seriesGroup.items.length === 1 ? 'Title' : 'Titles'}
                          </span>
                        </div>

                        {seriesGroup.items.map((entry) => {
                          runningIndex += 1;
                          return renderBookRow(entry, runningIndex, true);
                        })}
                      </div>
                    ))}

                    {genreSection.standalones.map((entry) => {
                      runningIndex += 1;
                      return renderBookRow(entry, runningIndex, false);
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete Confirmation Alert */}
      {deletingEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in"
          onClick={() => setDeletingEntry(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] rounded-xs p-5 space-y-3.5 shadow-2xl text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-sm font-extrabold uppercase text-slate-900 dark:text-white leading-tight">
                Remove Book
              </h3>
              <p className="text-[10px] text-slate-500 dark:text-stone-400 font-mono mt-0.5">
                Removes from your personal shelf
              </p>
            </div>

            <p className="text-xs text-slate-600 dark:text-stone-300 leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                "{deletingEntry.book?.title}"
              </span>{' '}
              from your reading list?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/90 dark:border-[#262E3B]">
              <button
                type="button"
                onClick={() => setDeletingEntry(null)}
                className="px-3.5 py-1.5 text-xs font-mono font-bold text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white cursor-pointer rounded-xs"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBook}
                disabled={apiLoading}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer rounded-xs disabled:opacity-50"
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
      <BulkImportBooksModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={fetchBooksAndStats}
      />
    </div>
  );
};

export default Books;