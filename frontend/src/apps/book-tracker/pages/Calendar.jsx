import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Loader2,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Flame
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import { useNavbarActions } from '../../../shared/components/navbar/NavbarActionContext';
import ReadingCalendar from '../components/ReadingCalendar';
import QuickLogModal from '../components/QuickLogModal';
import AddBookModal from '../components/AddBookModal';
import { getLocalTodayKey } from '../utils/dateUtils';

const TIMER_STORAGE_KEY = 'bookTracker_readingTimer_v2';

const COVER_THEMES = [
  {
    cover: 'bg-gradient-to-br from-[#6E262F] via-[#551B22] to-[#360F14]',
    spine: 'from-[#3E1116] via-[#7C2D36] to-[#2E0B0F]',
    text: 'text-[#F6E8CE]',
    sub: 'text-[#E6CFA8]/85',
    foil: 'bg-[#E6CFA8]',
    foilBorder: 'border-[#E6CFA8]/35'
  },
  {
    cover: 'bg-gradient-to-br from-[#27463A] via-[#1C342B] to-[#11221B]',
    spine: 'from-[#14261E] via-[#2B4C3F] to-[#0D1A14]',
    text: 'text-[#F2EAD9]',
    sub: 'text-[#DFC99B]/85',
    foil: 'bg-[#DFC99B]',
    foilBorder: 'border-[#DFC99B]/35'
  },
  {
    cover: 'bg-gradient-to-br from-[#22344C] via-[#19273A] to-[#0F1825]',
    spine: 'from-[#101A27] via-[#23354D] to-[#0A111A]',
    text: 'text-[#F2ECE1]',
    sub: 'text-[#DFC99B]/85',
    foil: 'bg-[#DFC99B]',
    foilBorder: 'border-[#DFC99B]/35'
  },
  {
    cover: 'bg-gradient-to-br from-[#633F20] via-[#4C2F16] to-[#321E0D]',
    spine: 'from-[#39220E] via-[#6B4423] to-[#241407]',
    text: 'text-[#F7EBDC]',
    sub: 'text-[#E8D2A6]/85',
    foil: 'bg-[#E8D2A6]',
    foilBorder: 'border-[#E8D2A6]/35'
  },
  {
    cover: 'bg-gradient-to-br from-[#48283F] via-[#371D30] to-[#22111D]',
    spine: 'from-[#281423] via-[#4D2C44] to-[#1A0C16]',
    text: 'text-[#F4E9F0]',
    sub: 'text-[#E6CFA8]/85',
    foil: 'bg-[#E6CFA8]',
    foilBorder: 'border-[#E6CFA8]/35'
  }
];

const DUST_MOTES = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${((i * 19 + 7) % 90) + 5}%`,
  top: `${((i * 23 + 11) % 80) + 8}%`,
  size: i % 3 === 0 ? 3 : 2,
  duration: `${7 + (i % 5) * 1.5}s`,
  delay: `${(i % 7) * 0.6}s`
}));

const getHashIndex = (str = '', mod = 1) => {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % mod;
};

const formatTimerDisplay = (totalSeconds) => {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const Calendar = () => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [streakInfo, setStreakInfo] = useState({ currentStreak: 0, longestStreak: 0 });

  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);
  const [quickLogMinutes, setQuickLogMinutes] = useState(null);
  const [calendarRefreshTrigger, setCalendarRefreshTrigger] = useState(0);

  // Per-book persistent reading timer: { isRunning, startedAt, accumulatedSec, bookEntryId }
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
      console.error('Failed to load calendar data:', err);
      toast.error('Could not load reading almanac');
    } finally {
      setIsLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

  const handleOpenQuickLog = useCallback(
    (bookEntryId = null, customDateKey = null, customMinutes = null) => {
      setQuickLogBookId(bookEntryId);
      setQuickLogDateKey(customDateKey);
      setQuickLogMinutes(customMinutes);
      setIsQuickLogOpen(true);
    },
    []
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
    handleOpenQuickLog(entryId, todayKey, mins);
  };

  const handleCalendarDataChange = useCallback((data) => {
    if (data?.streak) setStreakInfo(data.streak);
  }, []);

  useNavbarActions({
    onPrimary: () => setIsBookDrawerOpen(true),
    onSecondary: () => handleOpenQuickLog(readingBooks[0]?._id || null, todayKey),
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
      className="min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-64px)] lining-nums tabular-nums bg-[var(--book-bg)] dark:bg-[#110B07] text-[var(--book-ink)] dark:text-[#F2E6D0] selection:bg-[var(--book-accent-glow)] selection:text-[var(--book-ink)] transition-colors duration-300 pb-24 lg:pb-12 relative overflow-x-clip"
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
        @keyframes inkReveal {
          0% {
            opacity: 0;
            transform: translateY(8px) scale(0.985);
            filter: blur(2px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }
        @keyframes bookSummon {
          0% {
            opacity: 0;
            transform: perspective(900px) rotateY(-18deg) translateY(14px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: perspective(900px) rotateY(-8deg) rotateX(2deg) translateY(0) scale(1);
          }
        }
        .book-3d-wrap {
          perspective: 1000px;
        }
        .book-3d-volume {
          transform-style: preserve-3d;
          transform: rotateY(-8deg) rotateX(2deg);
          transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .book-3d-wrap:hover .book-3d-volume {
          transform: rotateY(-1deg) rotateX(0deg) translateY(-6px) scale(1.02);
        }
        .book-3d-pages {
          position: absolute;
          top: 4px;
          bottom: 4px;
          right: -6px;
          width: 8px;
          background: repeating-linear-gradient(
            to right,
            #e8dec8 0px,
            #e8dec8 1px,
            #d4c7ac 1px,
            #d4c7ac 2px
          );
          border-radius: 0 2px 2px 0;
          transform: rotateY(52deg);
          transform-origin: left center;
          box-shadow: inset -1px 0 3px rgba(0, 0, 0, 0.25);
        }
        @media (prefers-reduced-motion: reduce) {
          .ambient-motion, .book-3d-volume {
            animation: none !important;
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Dual-Theme Library Atmosphere (matching Books.jsx) */}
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
            className="ambient-motion absolute rounded-full bg-[#B8893A]/45 dark:bg-[#F5D996]/80 shadow-[0_0_6px_rgba(217,182,117,0.5)]"
          />
        ))}
      </div>

      <main className="relative z-10 w-full max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 flex flex-col gap-5 sm:gap-7">
        {/* 1. LITERARY MASTHEAD */}
        <header
          style={{ animation: 'inkReveal 650ms cubic-bezier(0.22, 1, 0.36, 1) both' }}
          className="w-full max-w-xl mx-auto text-center flex flex-col items-center gap-1 pt-0.5 select-none"
        >
          <div className="flex items-center justify-center gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-[260px] sm:max-w-xs">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-65" />
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.24em] shrink-0"
            >
              ❦ Ex Libris ❦
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-65" />
          </div>

          <h1 className="text-[26px] sm:text-[38px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] leading-none text-[var(--book-ink)] dark:text-[#F7EAD2]">
            The Reading Almanac
          </h1>

          <p className="text-[12px] sm:text-[15px] italic text-[var(--book-ink-muted)] dark:text-[#C8B28E] leading-snug">
            Daily Pages, Streaks &amp; Enchanted Chronicle
          </p>
        </header>

        {/* 2. ON YOUR DESK — LEFT-ALIGNED PORTRAIT BOOKS WITH BUILT-IN TIMER */}
        <section className="w-full flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#1E1915] dark:text-[#F7EAD2] tracking-wide">
              Currently Reading
            </h2>

            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex items-center gap-2 text-[10px] sm:text-[11px]"
            >
              <span className="inline-flex items-center gap-1 font-bold text-[#7C2D36] dark:text-[#E88B95]">
                <Flame size={12} />
                <span>{streakInfo.currentStreak}d Streak</span>
              </span>
              {streakInfo.longestStreak > 0 && (
                <span className="text-[#7A6F62] dark:text-[#9E9180]">
                  · Best {streakInfo.longestStreak}d
                </span>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="w-full h-56 flex flex-col items-center justify-center gap-3">
              <Loader2 size={28} className="text-[var(--book-accent-text)] animate-spin" />
              <p
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-xs font-semibold uppercase tracking-widest text-[var(--book-ink-muted)]"
              >
                Opening Reading Desk...
              </p>
            </div>
          ) : readingBooks.length > 0 ? (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-start gap-4 sm:gap-7">
              {readingBooks.map((entry, bookIdx) => {
                const theme =
                  COVER_THEMES[
                    getHashIndex(entry.book?.title || entry._id, COVER_THEMES.length)
                  ];
                const total = entry.book?.totalPages || 0;
                const curr = entry.currentPage || 0;
                const pct = total > 0 ? Math.min(100, Math.round((curr / total) * 100)) : null;

                const isThisBookTimer = timerState.bookEntryId === entry._id;
                const isRunningHere = isThisBookTimer && timerState.isRunning;
                const hasTimeHere = isThisBookTimer && elapsedSec > 0;

                return (
                  <article
                    key={entry._id}
                    onClick={() => handleOpenQuickLog(entry._id, null)}
                    style={{ animation: `bookSummon 520ms cubic-bezier(0.22, 1, 0.36, 1) ${bookIdx * 90}ms both` }}
                    className="book-3d-wrap group w-full sm:w-[196px] flex flex-col cursor-pointer"
                    title={`Log progress for ${entry.book?.title}`}
                  >
                    {/* 3D Portrait Hardcover Book */}
                    <div
                      className={`book-3d-volume relative aspect-[2/3] w-full rounded-r-lg rounded-l-[3px] ${theme.cover} border border-black/25 dark:border-white/10 flex ${
                        isRunningHere
                          ? 'shadow-[0_0_0_2px_rgba(217,182,117,0.85),12px_18px_32px_rgba(124,45,54,0.4)]'
                          : 'shadow-[10px_16px_28px_rgba(24,14,6,0.35)] dark:shadow-[12px_20px_38px_rgba(0,0,0,0.88)]'
                      }`}
                    >
                        {/* 3D Page Block on Right Edge */}
                        <div className="book-3d-pages pointer-events-none" aria-hidden="true" />

                        {/* Left Bound Spine Ridge */}
                        <div
                          className={`w-3.5 sm:w-4 shrink-0 rounded-l-[3px] bg-gradient-to-r ${theme.spine} border-r border-black/40 flex flex-col justify-between py-4 items-center shadow-[inset_-2px_0_4px_rgba(0,0,0,0.4)]`}
                        >
                          <span className={`w-full h-[1.5px] ${theme.foil} opacity-55`} />
                          <span className={`w-full h-[1.5px] ${theme.foil} opacity-55`} />
                        </div>

                        {/* Gold-Foil Inner Cover Frame */}
                        <div className="relative flex-1 p-2.5 sm:p-3.5 flex flex-col justify-between min-w-0 overflow-hidden rounded-r-lg">
                          <div
                            className={`pointer-events-none absolute inset-2 border ${theme.foilBorder} rounded-[2px]`}
                          />

                          {/* Subtle Sheen on Hover */}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12] opacity-0 group-hover:opacity-100 transition-opacity" />

                          {/* Dangling Silk Ribbon Bookmark */}
                          {(curr > 0 || pct !== null) && (
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="absolute top-0 right-3 px-1.5 pt-1.5 pb-2.5 bg-[#9E2A36] text-[#FAF0DC] text-[8px] sm:text-[9px] font-bold tracking-wider shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)] z-10"
                            >
                              {pct !== null ? `${pct}%` : `p.${curr}`}
                            </div>
                          )}

                          {/* Top Ornament & Title */}
                          <div className="relative z-10 pt-4 sm:pt-5 px-1 text-center flex flex-col items-center gap-1.5">
                            <span className={`text-[10px] tracking-[0.2em] ${theme.sub} opacity-75`}>
                              ✦
                            </span>
                            <h3
                              className={`text-[15px] sm:text-[18px] font-bold leading-snug ${theme.text} line-clamp-3`}
                            >
                              {entry.book?.title}
                            </h3>
                            {entry.book?.author && (
                              <p
                                className={`text-[11px] sm:text-xs italic ${theme.sub} truncate max-w-full`}
                              >
                                {entry.book.author}
                              </p>
                            )}
                          </div>

                          {/* Middle Progress Bar Only (no duplicate page text) */}
                          <div className="relative z-10 px-2">
                            {pct !== null && (
                              <div className="w-full h-[3px] rounded-full bg-black/35 overflow-hidden">
                                <div
                                  className={`h-full ${theme.foil} transition-all duration-500`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            )}
                          </div>

                          {/* Bottom Cover Action: Minimal Per-Book Timer */}
                          <div
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="relative z-10 flex items-center justify-center gap-1.5 px-0.5 pb-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {isRunningHere || hasTimeHere ? (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleBookTimer(entry._id);
                                  }}
                                  title={isRunningHere ? 'Pause' : 'Resume'}
                                  className="h-7 px-2 rounded-sm bg-[#D9B675] text-[#1A100B] text-[9px] font-bold tabular-nums inline-flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-all"
                                >
                                  {isRunningHere ? <Pause size={10} /> : <Play size={10} />}
                                  <span>{formatTimerDisplay(elapsedSec)}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSaveBookTimer(entry._id);
                                  }}
                                  className="h-7 px-2.5 rounded-sm bg-[#2B4C3F] text-[#FAF6EC] text-[9px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResetTimer();
                                  }}
                                  title="Reset timer"
                                  className="h-7 w-7 rounded-sm bg-black/30 text-[#F5E6CC] flex items-center justify-center shrink-0 cursor-pointer"
                                >
                                  <RotateCcw size={10} />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleBookTimer(entry._id);
                                }}
                                title="Start reading timer for this book"
                                className="h-7 px-3 rounded-full bg-black/25 hover:bg-black/40 border border-[#E6CFA8]/30 text-[#E6CFA8] text-[9px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                              >
                                <Play size={10} />
                                <span>Timer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="p-6 rounded-xl border border-dashed border-[#8C6D46]/45 dark:border-[#D9B675]/35 text-center space-y-2.5"
            >
              <p className="text-xs text-[var(--book-ink-muted)] dark:text-[#C8B28E]">
                No books currently on your desk.
              </p>
              <button
                type="button"
                onClick={() => setIsBookDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#7C2D36] text-[#FAF6EC] dark:bg-[#D9B675] dark:text-[#1A100B] text-[10px] font-bold uppercase cursor-pointer"
              >
                <Plus size={12} />
                <span>Start a Book</span>
              </button>
            </div>
          )}
        </section>

        {/* 3. READING CALENDAR (Single Calendar, No KPI Cards) */}
        <section className="w-full">
          <ReadingCalendar
            hideStats
            onOpenQuickLog={handleOpenQuickLog}
            refreshTrigger={calendarRefreshTrigger}
            onLogsChanged={fetchCalendarData}
            onCalendarDataChange={handleCalendarDataChange}
          />
        </section>
      </main>

      <QuickLogModal
        isOpen={isQuickLogOpen}
        onClose={() => {
          setIsQuickLogOpen(false);
          setQuickLogBookId(null);
          setQuickLogDateKey(null);
          setQuickLogMinutes(null);
        }}
        entries={entries}
        initialBookEntryId={quickLogBookId}
        initialDateKey={quickLogDateKey}
        initialMinutes={quickLogMinutes}
        onLogged={handleSessionLogged}
      />

      <AddBookModal
        isOpen={isBookDrawerOpen}
        onClose={() => setIsBookDrawerOpen(false)}
        initialEntry={null}
        onSaved={fetchCalendarData}
      />
    </div>
  );
};

export default Calendar;
