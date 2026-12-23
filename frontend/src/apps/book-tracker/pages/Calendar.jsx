import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Loader2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import AddBookModal from '../components/AddBookModal';
import MonthlyPulse from '../components/MonthlyPulse';
import QuickLogModal from '../components/QuickLogModal';
import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import { getLocalTodayKey } from '../utils/dateUtils';

const TIMER_STORAGE_KEY = 'bookmarkd_reading_timer_v1';

// Strictly 60% Cream / 40% Oxblood Burgundy + Espresso Ink book bindings
const COVER_THEMES = [
  {
    cover: 'bg-gradient-to-br from-[#7C2D36] via-[#63222A] to-[#4A171D]',
    spine: 'from-[#3B1015] via-[#5A1E25] to-[#3B1015]',
    ribbon: 'bg-[#FCF8EE] text-[#7C2D36]',
    title: 'text-[#FAF6EC]',
    author: 'text-[#EBDCD0]',
    rule: 'border-[#FAF6EC]/20'
  },
  {
    cover: 'bg-gradient-to-br from-[#3A2820] via-[#2A1F18] to-[#1D1510]',
    spine: 'from-[#140E0A] via-[#2A1F18] to-[#140E0A]',
    ribbon: 'bg-[#7C2D36] text-[#FAF6EC]',
    title: 'text-[#FAF6EC]',
    author: 'text-[#D8CBB6]',
    rule: 'border-[#D8CBB6]/20'
  }
];

const formatStopwatch = (totalSeconds) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const getYesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

const formatShortDateLabel = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

const getReadingMood = () => {
  const hr = new Date().getHours();
  if (hr < 12) return 'Morning Pages';
  if (hr < 17) return 'Afternoon Chapter';
  if (hr < 21) return 'Evening Nook';
  return 'Midnight Lamp';
};

const Calendar = () => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);
  const yesterdayKey = useMemo(() => getYesterdayKey(), []);

  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeBookId, setActiveBookId] = useState(null);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  // Inline Desk Quick-Log state
  const [inlinePage, setInlinePage] = useState('');
  const [inlineMinutes, setInlineMinutes] = useState('');
  const [isLoggingInline, setIsLoggingInline] = useState(false);
  const [justLoggedStamp, setJustLoggedStamp] = useState(false);

  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);
  const [quickLogMinutes, setQuickLogMinutes] = useState(null);
  const [calendarRefreshTrigger, setCalendarRefreshTrigger] = useState(0);

  // Per-book persistent reading timer
  const [timerState, setTimerState] = useState(() => {
    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { isRunning: false, startedAt: null, accumulatedSec: 0, bookEntryId: null };
  });
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timerState));
    } catch {
      // ignore
    }
  }, [timerState]);

  useEffect(() => {
    const computeElapsed = () => {
      if (timerState.isRunning && timerState.startedAt) {
        return (
          timerState.accumulatedSec +
          Math.max(0, Math.floor((Date.now() - timerState.startedAt) / 1000))
        );
      }
      return timerState.accumulatedSec;
    };
    setElapsedSec(computeElapsed());
    if (!timerState.isRunning) return;
    const id = setInterval(() => setElapsedSec(computeElapsed()), 1000);
    return () => clearInterval(id);
  }, [timerState]);

  const readingBooks = useMemo(
    () =>
      entries
        .filter((e) => e.status === 'READING')
        .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)),
    [entries]
  );

  // Keep activeBookId synced with readingBooks
  useEffect(() => {
    if (readingBooks.length === 0) {
      setActiveBookId(null);
      return;
    }
    if (!activeBookId || !readingBooks.some((b) => b._id === activeBookId)) {
      setActiveBookId(readingBooks[0]._id);
    }
  }, [readingBooks, activeBookId]);

  const activeBookIdx = useMemo(() => {
    const idx = readingBooks.findIndex((b) => b._id === activeBookId);
    return idx >= 0 ? idx : 0;
  }, [readingBooks, activeBookId]);

  const activeBook = readingBooks[activeBookIdx] || null;

  // Reset inline page input when switching active book
  useEffect(() => {
    if (activeBook) {
      setInlinePage(activeBook.currentPage ? String(activeBook.currentPage) : '');
    } else {
      setInlinePage('');
    }
  }, [activeBook?._id, activeBook?.currentPage]);

  const fetchCalendarData = useCallback(async () => {
    setIsLoading(true);
    try {
      const booksRes = await request('/books/my', 'GET');
      const booksData = Array.isArray(booksRes)
        ? booksRes
        : Array.isArray(booksRes?.data)
        ? booksRes.data
        : [];
      setEntries(booksData);
    } catch (err) {
      console.error('Failed to load reading desk:', err);
      toast.error('Could not load reading desk');
    } finally {
      setIsLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  const handleOpenQuickLog = useCallback(
    (bookEntryId = null, customDateKey = null, customMinutes = null) => {
      setQuickLogBookId(bookEntryId || activeBook?._id || null);
      setQuickLogDateKey(customDateKey || selectedDateKey || todayKey);
      setQuickLogMinutes(customMinutes);
      setIsQuickLogOpen(true);
    },
    [activeBook?._id, selectedDateKey, todayKey]
  );

  const handleSessionLogged = (payload) => {
    if (payload?.entry) {
      setEntries((prev) =>
        prev.map((item) => (item._id === payload.entry._id ? payload.entry : item))
      );
    } else {
      fetchCalendarData();
    }
    setCalendarRefreshTrigger((n) => n + 1);
  };

  const handleToggleBookTimer = (entryId) => {
    setTimerState((prev) => {
      if (prev.bookEntryId === entryId && prev.isRunning) {
        const extra = prev.startedAt
          ? Math.max(0, Math.floor((Date.now() - prev.startedAt) / 1000))
          : 0;
        return {
          ...prev,
          isRunning: false,
          startedAt: null,
          accumulatedSec: prev.accumulatedSec + extra
        };
      }
      if (prev.bookEntryId === entryId && !prev.isRunning) {
        return { ...prev, isRunning: true, startedAt: Date.now() };
      }
      return { isRunning: true, startedAt: Date.now(), accumulatedSec: 0, bookEntryId: entryId };
    });
  };

  const handleResetTimer = () => {
    setTimerState({ isRunning: false, startedAt: null, accumulatedSec: 0, bookEntryId: null });
  };

  const handleSaveBookTimer = (entryId) => {
    const mins = Math.max(1, Math.round(elapsedSec / 60));
    setTimerState({ isRunning: false, startedAt: null, accumulatedSec: 0, bookEntryId: null });
    handleOpenQuickLog(entryId, selectedDateKey || todayKey, mins);
  };

  const handleInlineQuickLog = async (e) => {
    e.preventDefault();
    if (!activeBook) return;

    const minsNum = Number(inlineMinutes) || 0;
    const targetPageNum = Number(inlinePage) || 0;
    const prevPage = activeBook.currentPage || 0;
    const hasPageProgress = targetPageNum > prevPage;

    if (minsNum <= 0 && !hasPageProgress) {
      toast.error('Enter a new page number or minutes read');
      return;
    }

    setIsLoggingInline(true);
    try {
      const payload = hasPageProgress
        ? {
            bookEntryId: activeBook._id,
            dateKey: selectedDateKey || todayKey,
            todayKey,
            unit: 'PAGES',
            entryMode: 'ABSOLUTE',
            value: targetPageNum,
            minutes: minsNum > 0 ? minsNum : 0,
            note: '',
            markFinished: false
          }
        : {
            bookEntryId: activeBook._id,
            dateKey: selectedDateKey || todayKey,
            todayKey,
            unit: 'MINUTES',
            entryMode: 'DELTA',
            value: Math.max(1, minsNum),
            note: '',
            markFinished: false
          };

      const res = await request('/books/logs', 'POST', payload);
      if (res?.success && res?.data) {
        const gained = hasPageProgress ? targetPageNum - prevPage : 0;
        toast.success(
          gained > 0
            ? `Logged +${gained} pages on ${formatShortDateLabel(selectedDateKey)}`
            : `Logged ${minsNum}m on ${formatShortDateLabel(selectedDateKey)}`
        );
        setInlineMinutes('');
        setJustLoggedStamp(true);
        setTimeout(() => setJustLoggedStamp(false), 1400);
        handleSessionLogged(res.data);
      }
    } catch (err) {
      console.error('Inline quick log failed:', err);
      toast.error(err.message || 'Could not log reading session');
    } finally {
      setIsLoggingInline(false);
    }
  };

  useNavbarActions({
    onPrimary: () => setIsBookDrawerOpen(true),
    onSecondary: () => handleOpenQuickLog(activeBook?._id || null, selectedDateKey || todayKey),
    primaryLabel: 'Add Book'
  });

  const activeTheme = COVER_THEMES[activeBookIdx % COVER_THEMES.length];
  const activeTotalPages = activeBook?.book?.totalPages || 0;
  const activeCurrentPage = activeBook?.currentPage || 0;
  const activePct =
    activeTotalPages > 0
      ? Math.min(100, Math.round((activeCurrentPage / activeTotalPages) * 100))
      : null;
  const inlineDelta =
    activeBook && Number(inlinePage) > activeCurrentPage
      ? Number(inlinePage) - activeCurrentPage
      : 0;

  const isTimerOnActive = activeBook && timerState.bookEntryId === activeBook._id;
  const isTimerRunningHere = isTimerOnActive && timerState.isRunning;
  const hasTimerHere = isTimerOnActive && elapsedSec > 0;

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        fontVariantNumeric: 'lining-nums tabular-nums'
      }}
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-102px)] lining-nums tabular-nums bg-[#F5EFE2] text-[#2A1F18] selection:bg-[#7C2D36]/15 selection:text-[#2A1F18] pb-28 lg:pb-14 relative overflow-x-clip"
    >
      <style>{`
        @keyframes lampPulse {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 0.78; transform: scale(1.06); }
        }
        @keyframes ribbonSway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-2.5deg); }
        }
        @keyframes stampPop {
          0% { opacity: 0; transform: scale(1.4) rotate(-12deg); }
          35% { opacity: 1; transform: scale(0.95) rotate(-6deg); }
          100% { opacity: 1; transform: scale(1) rotate(-6deg); }
        }
        @media (min-width: 1024px) {
          .book-3d-wrap {
            perspective: 1000px;
          }
          .book-3d-volume {
            transform-style: preserve-3d;
            transform: rotateY(-8deg) rotateX(2deg);
            transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1);
          }
          .book-3d-wrap:hover .book-3d-volume {
            transform: rotateY(0deg) rotateX(0deg) translateY(-5px);
          }
          .book-3d-pages {
            position: absolute;
            top: 4px;
            bottom: 4px;
            right: -7px;
            width: 9px;
            background: repeating-linear-gradient(
              to right,
              #EFE6D5 0px,
              #EFE6D5 1px,
              #D8CBB6 1px,
              #D8CBB6 2px
            );
            border-radius: 0 2px 2px 0;
            transform: rotateY(52deg);
            transform-origin: left center;
            box-shadow: inset -1px 0 3px rgba(42, 31, 24, 0.2);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .lamp-halo, .ribbon-sway, .stamp-pop {
            animation: none !important;
          }
        }
      `}</style>

      <main className="w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 flex flex-col gap-8 sm:gap-10">
        {/* =============================================================== */}
        {/* STAGE 1: THE NIGHTSTAND — ACTIVE HARDCOVER BOOK + DESK BLOTTER   */}
        {/* =============================================================== */}
        <section className="w-full">
          {isLoading ? (
            <div className="w-full h-56 flex flex-col items-center justify-center gap-3">
              <Loader2 size={26} className="text-[#7C2D36] animate-spin" />
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[11px] font-semibold uppercase tracking-widest text-[#6B5A4C]"
              >
                Setting up your nightstand...
              </span>
            </div>
          ) : readingBooks.length === 0 ? (
            <div className="py-8 px-4 border-y border-[#D8CBB6] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-14 rounded-r-md rounded-l-xs bg-[#7C2D36] text-[#FAF6EC] flex items-center justify-center shadow-md shrink-0">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#2A1F18]">
                    Your Nightstand is Clear
                  </h2>
                  <p className="text-sm italic text-[#6B5A4C]">
                    Pick up a book to start tracking pages and daily reading sessions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBookDrawerOpen(true)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-[11px] font-bold uppercase tracking-wider cursor-pointer shrink-0"
              >
                <Plus size={14} />
                Add a Book
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Book-Switcher Strip (if > 1 book currently reading) */}
              {readingBooks.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {readingBooks.map((bookItem, idx) => {
                    const isFocused = bookItem._id === activeBook?._id;
                    return (
                      <button
                        key={bookItem._id}
                        type="button"
                        onClick={() => setActiveBookId(bookItem._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all shrink-0 cursor-pointer ${
                          isFocused
                            ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC] shadow-sm'
                            : 'bg-[#FCF8EE] border-[#D8CBB6] text-[#2A1F18] hover:border-[#7C2D36]'
                        }`}
                      >
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] opacity-75"
                        >
                          {idx + 1}.
                        </span>
                        <span className="truncate max-w-[140px] sm:max-w-[200px]">
                          {bookItem.book?.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Focus Book + Desk Blotter Split */}
              <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[250px_1fr] gap-6 md:gap-8 items-center">
                {/* Left: Interactive Stacked 3D Hardcover Books with Warm Reading-Lamp Halo */}
                <div className="relative flex flex-col items-center py-2">
                  {/* Warm Reading-Lamp Glow behind Active Book */}
                  <div
                    aria-hidden="true"
                    style={
                      isTimerRunningHere
                        ? { animation: 'lampPulse 3.2s ease-in-out infinite' }
                        : undefined
                    }
                    className={`lamp-halo pointer-events-none absolute -inset-4 rounded-full blur-2xl transition-opacity duration-500 ${
                      isTimerRunningHere
                        ? 'bg-[#7C2D36]/20 opacity-90'
                        : 'bg-[#7C2D36]/10 opacity-60'
                    }`}
                  />

                  <div className="relative flex items-center justify-center">
                    {/* Peeking Secondary Book Behind Active Book */}
                    {readingBooks.length > 1 && (() => {
                      const nextIdx = (activeBookIdx + 1) % readingBooks.length;
                      const nextBook = readingBooks[nextIdx];
                      const nextTheme = COVER_THEMES[nextIdx % COVER_THEMES.length];
                      return (
                        <button
                          type="button"
                          onClick={() => setActiveBookId(nextBook._id)}
                          title={`Switch to ${nextBook.book?.title}`}
                          className={`hidden sm:flex absolute -right-7 top-3 w-[132px] md:w-[148px] aspect-[2/3] rounded-r-lg rounded-l-[3px] ${nextTheme.cover} border border-[#2A1F18]/25 shadow-lg rotate-[6deg] opacity-75 hover:opacity-100 hover:translate-x-2 hover:rotate-[9deg] transition-all duration-300 cursor-pointer p-3 items-end justify-end`}
                        >
                          <span className="text-[10px] font-bold text-[#FAF6EC]/85 line-clamp-2 text-right">
                            {nextBook.book?.title}
                          </span>
                        </button>
                      );
                    })()}

                    {/* Active 3D Hardcover Book */}
                    <div
                      onClick={() => handleOpenQuickLog(activeBook._id, selectedDateKey)}
                      className="book-3d-wrap relative z-10 group w-[156px] sm:w-[178px] md:w-[196px] cursor-pointer"
                      title="Tap for full session log"
                    >
                      <div
                        className={`book-3d-volume relative aspect-[2/3] w-full rounded-r-lg rounded-l-[3px] ${activeTheme.cover} border border-[#2A1F18]/30 flex ${
                          isTimerRunningHere
                            ? 'ring-2 ring-[#7C2D36] ring-offset-4 ring-offset-[#F5EFE2] shadow-[0_20px_40px_rgba(124,45,54,0.3)]'
                            : 'shadow-[0_18px_36px_rgba(42,31,24,0.3)]'
                        }`}
                      >
                        <div className="hidden lg:block book-3d-pages pointer-events-none" aria-hidden="true" />

                        {/* Bound Spine */}
                        <div
                          className={`w-3.5 shrink-0 rounded-l-[3px] bg-gradient-to-r ${activeTheme.spine} border-r border-black/35 flex flex-col justify-between py-4 items-center`}
                        >
                          <span className="w-full h-[1px] bg-[#FAF6EC]/25" />
                          <span className="w-full h-[1px] bg-[#FAF6EC]/25" />
                        </div>

                        {/* Cover Face */}
                        <div className="flex-1 min-w-0 p-3.5 flex flex-col justify-between relative">
                          <div className={`border ${activeTheme.rule} rounded-[2px] flex-1 p-2.5 flex flex-col justify-between text-center`}>
                            <span className={`text-[10px] opacity-65 ${activeTheme.title}`}>✦</span>
                            <div className="space-y-1">
                              <h3 className={`text-[14px] sm:text-[15px] font-bold leading-tight line-clamp-4 ${activeTheme.title}`}>
                                {activeBook.book?.title}
                              </h3>
                              <p className={`text-[10.5px] italic line-clamp-1 ${activeTheme.author}`}>
                                {activeBook.book?.author}
                              </p>
                            </div>
                            <span
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className={`text-[9px] font-bold tracking-wider opacity-85 ${activeTheme.author}`}
                            >
                              {activePct != null ? `${activePct}%` : `p.${activeCurrentPage}`}
                            </span>
                          </div>

                          {/* Ink-Stamp Confirmation Overlay when just logged */}
                          {justLoggedStamp && (
                            <div
                              style={{
                                fontFamily: "'Fira Code', monospace",
                                animation: 'stampPop 400ms cubic-bezier(0.22, 1, 0.36, 1) both'
                              }}
                              className="stamp-pop pointer-events-none absolute inset-0 flex items-center justify-center"
                            >
                              <span className="px-2.5 py-1 rounded border-2 border-[#FAF6EC] bg-[#7C2D36]/95 text-[#FAF6EC] text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg">
                                Recorded ✦
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Hanging Bookmark Ribbon */}
                        <div
                          style={{
                            fontFamily: "'Fira Code', monospace",
                            clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)',
                            animation: isTimerRunningHere
                              ? 'ribbonSway 2.8s ease-in-out infinite'
                              : undefined,
                            transformOrigin: 'top center'
                          }}
                          className={`ribbon-sway absolute -bottom-3.5 right-4 px-2 pt-1.5 pb-2.5 text-[9.5px] font-bold shadow-md ${activeTheme.ribbon}`}
                        >
                          p.{activeCurrentPage}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: The Desk Blotter (Progress + Timer + Instant Log) */}
                <div className="flex flex-col gap-4">
                  {/* Book Title + Bookmark Progress Ruler */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7C2D36] block"
                        >
                          {getReadingMood()} · Currently Reading
                        </span>
                        <h1 className="text-2xl sm:text-3xl font-bold text-[#2A1F18] leading-tight">
                          {activeBook.book?.title}
                        </h1>
                        {activeBook.book?.author && (
                          <p className="text-sm sm:text-base italic text-[#6B5A4C]">
                            by {activeBook.book.author}
                          </p>
                        )}
                      </div>

                      {/* Stopwatch Pill */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleBookTimer(activeBook._id)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-[10.5px] font-bold transition-all cursor-pointer ${
                            isTimerRunningHere
                              ? 'bg-[#7C2D36] border-[#7C2D36] text-[#FAF6EC] shadow-sm'
                              : 'bg-[#FFFEFA] border-[#D8CBB6] text-[#2A1F18] hover:border-[#7C2D36]'
                          }`}
                        >
                          {isTimerRunningHere ? <Pause size={11} /> : <Play size={11} />}
                          <span>
                            {hasTimerHere || isTimerRunningHere
                              ? formatStopwatch(elapsedSec)
                              : 'Timer'}
                          </span>
                        </button>
                        {hasTimerHere && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSaveBookTimer(activeBook._id)}
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="h-8 px-2.5 rounded-full bg-[#2A1F18] text-[#FAF6EC] text-[10px] font-bold uppercase cursor-pointer"
                              title="Log timed session"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={handleResetTimer}
                              className="w-8 h-8 rounded-full border border-[#D8CBB6] bg-[#FFFEFA] flex items-center justify-center text-[#6B5A4C] hover:text-[#7C2D36] cursor-pointer"
                              title="Reset timer"
                            >
                              <RotateCcw size={12} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bookmark Progress Bar (only when totalPages is known) */}
                    {activeTotalPages > 0 ? (
                      <div className="pt-1 flex flex-col gap-1">
                        <div className="w-full h-2 rounded-full bg-[#E6DAC6] overflow-hidden">
                          <div
                            style={{ width: `${activePct ?? 0}%` }}
                            className="h-full rounded-full bg-[#7C2D36] transition-all duration-500"
                          />
                        </div>
                        <div
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="flex items-center justify-between text-[10px] text-[#6B5A4C]"
                        >
                          <span>
                            Page <strong className="text-[#2A1F18]">{activeCurrentPage}</strong> of{' '}
                            {activeTotalPages}
                          </span>
                          <span className="font-bold text-[#7C2D36]">{activePct}% complete</span>
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="pt-0.5 text-[10.5px] text-[#6B5A4C]"
                      >
                        Currently on <strong className="text-[#7C2D36]">Page {activeCurrentPage}</strong>
                      </div>
                    )}
                  </div>

                  {/* Instant Inline Quick-Log Strip with Clean Auth-style #FFFEFA Inputs */}
                  <form
                    onSubmit={handleInlineQuickLog}
                    className="p-3.5 sm:p-4 rounded-2xl bg-[#FCF8EE] border border-[#2A1F18]/18 shadow-[0_8px_24px_rgba(42,31,24,0.06)] flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7C2D36]"
                      >
                        Quick Log Session
                      </span>

                      {/* Date Quick Pills */}
                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="flex items-center gap-1"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedDateKey(todayKey)}
                          className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold transition-colors cursor-pointer ${
                            selectedDateKey === todayKey
                              ? 'bg-[#7C2D36] text-[#FAF6EC]'
                              : 'bg-[#F5EFE2] text-[#6B5A4C] hover:text-[#2A1F18]'
                          }`}
                        >
                          Today
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedDateKey(yesterdayKey)}
                          className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold transition-colors cursor-pointer ${
                            selectedDateKey === yesterdayKey
                              ? 'bg-[#7C2D36] text-[#FAF6EC]'
                              : 'bg-[#F5EFE2] text-[#6B5A4C] hover:text-[#2A1F18]'
                          }`}
                        >
                          Yesterday
                        </button>
                        {selectedDateKey !== todayKey && selectedDateKey !== yesterdayKey && (
                          <span className="px-2 py-0.5 rounded-full bg-[#7C2D36] text-[#FAF6EC] text-[9.5px] font-bold">
                            {formatShortDateLabel(selectedDateKey)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-end gap-2.5">
                      <div className="flex-1 min-w-[110px] sm:flex-none sm:w-36">
                        <label
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] font-bold uppercase text-[#6B5A4C] flex items-center justify-between mb-1"
                        >
                          <span>Reached Page</span>
                          {inlineDelta > 0 && (
                            <span className="text-[#7C2D36]">+{inlineDelta}p</span>
                          )}
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={activeTotalPages > 0 ? activeTotalPages : undefined}
                          value={inlinePage}
                          onChange={(e) => setInlinePage(e.target.value)}
                          placeholder={`p. ${activeCurrentPage}`}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-full h-10 px-3 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-sm font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all outline-none"
                        />
                      </div>

                      <div className="w-24 sm:w-28">
                        <label
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="text-[9px] font-bold uppercase text-[#6B5A4C] block mb-1"
                        >
                          Minutes
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={inlineMinutes}
                          onChange={(e) => setInlineMinutes(e.target.value)}
                          placeholder="15m"
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="w-full h-10 px-3 rounded-lg border border-[#D8CBB6] bg-[#FFFEFA] text-sm font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoggingInline}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="h-10 px-5 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all disabled:opacity-50 shrink-0"
                      >
                        {isLoggingInline ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Check size={14} strokeWidth={2.6} />
                        )}
                        <span>Log</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleOpenQuickLog(activeBook._id, selectedDateKey)}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="inline-flex items-center gap-1 text-[#6B5A4C] hover:text-[#7C2D36] underline underline-offset-4 cursor-pointer"
                      >
                        <Sparkles size={11} />
                        <span>Add reflection note, pick date, or mark finished</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* =============================================================== */}
        {/* STAGE 2 & 3: MONTHLY READING SPINE (INK PULSE) & DAY CHRONICLE  */}
        {/* =============================================================== */}
        <MonthlyPulse
          selectedDateKey={selectedDateKey}
          onSelectDateKey={setSelectedDateKey}
          onOpenQuickLog={handleOpenQuickLog}
          refreshTrigger={calendarRefreshTrigger}
          onLogsChanged={fetchCalendarData}
        />
      </main>

      <AddBookModal
        isOpen={isBookDrawerOpen}
        onClose={() => setIsBookDrawerOpen(false)}
        onSuccess={fetchCalendarData}
      />

      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => setIsQuickLogOpen(false)}
        entries={entries}
        initialBookEntryId={quickLogBookId}
        initialDateKey={quickLogDateKey}
        initialMinutes={quickLogMinutes}
        onSuccess={handleSessionLogged}
      />
    </div>
  );
};

export default Calendar;
