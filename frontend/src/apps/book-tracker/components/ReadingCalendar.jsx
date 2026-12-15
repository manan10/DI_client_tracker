import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Trophy,
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Loader2,
  BookOpen,
  Clock,
  Hash,
  FileText,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const WEEKDAYS_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const BOOK_RIBBON_PALETTES = [
  {
    bar: 'bg-[#7C2D36] text-[#FAF6EC] border-[#5E1F27] shadow-[0_2px_0_0_#4A171D]',
    dot: 'bg-[#7C2D36] dark:bg-[#E88B95]',
    chip: 'bg-[#7C2D36]/10 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] border-[#7C2D36]/30 dark:border-[#E88B95]/35'
  },
  {
    bar: 'bg-[#2B4C3F] text-[#F2EAD9] border-[#1E362C] shadow-[0_2px_0_0_#14241E]',
    dot: 'bg-[#2B4C3F] dark:bg-[#6CA88E]',
    chip: 'bg-[#2B4C3F]/10 dark:bg-[#6CA88E]/15 text-[#2B4C3F] dark:text-[#6CA88E] border-[#2B4C3F]/30 dark:border-[#6CA88E]/35'
  },
  {
    bar: 'bg-[#8C6D46] text-[#FAF6EC] border-[#6B5132] shadow-[0_2px_0_0_#4D3922]',
    dot: 'bg-[#8C6D46] dark:bg-[#D9B675]',
    chip: 'bg-[#8C6D46]/12 dark:bg-[#D9B675]/15 text-[#6B5132] dark:text-[#D9B675] border-[#8C6D46]/35 dark:border-[#D9B675]/35'
  },
  {
    bar: 'bg-[#23354D] text-[#F2ECE1] border-[#182537] shadow-[0_2px_0_0_#101926]',
    dot: 'bg-[#23354D] dark:bg-[#7A9BC4]',
    chip: 'bg-[#23354D]/10 dark:bg-[#7A9BC4]/15 text-[#23354D] dark:text-[#7A9BC4] border-[#23354D]/30 dark:border-[#7A9BC4]/35'
  },
  {
    bar: 'bg-[#4D2C44] text-[#F4E9F0] border-[#351D2F] shadow-[0_2px_0_0_#241320]',
    dot: 'bg-[#4D2C44] dark:bg-[#C08CB2]',
    chip: 'bg-[#4D2C44]/10 dark:bg-[#C08CB2]/15 text-[#4D2C44] dark:text-[#C08CB2] border-[#4D2C44]/30 dark:border-[#C08CB2]/35'
  }
];

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const ReadingCalendar = ({ onOpenQuickLog, refreshTrigger = 0, onLogsChanged }) => {
  const { request } = useApi();

  const todayKey = useMemo(() => getLocalTodayKey(), []);
  const [currentMonth, setCurrentMonth] = useState(() => todayKey.slice(0, 7)); // "YYYY-MM"
  const [calendarData, setCalendarData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [activeDayModalKey, setActiveDayModalKey] = useState(null);
  const [deletingLogId, setDeletingLogId] = useState(null);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await request(
        `/books/logs?month=${currentMonth}&todayKey=${todayKey}`,
        'GET'
      );
      if (res?.success && res?.data) {
        setCalendarData(res.data);
      }
    } catch (err) {
      console.error('Failed to load reading logs:', err);
      toast.error('Could not load habit calendar');
    } finally {
      setIsLoading(false);
    }
  }, [request, currentMonth, todayKey]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, refreshTrigger]);

  const shiftMonth = (delta) => {
    const [y, m] = currentMonth.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    const nextMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    setCurrentMonth(nextMonth);
    setActiveDayModalKey(null);
  };

  const monthTitle = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }, [currentMonth]);

  const byDate = calendarData?.byDate || {};
  const streak = calendarData?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    totalActiveDays: 0,
    readToday: false
  };
  const monthSummary = calendarData?.monthSummary || {
    activeDays: 0,
    totalSessions: 0,
    totalPages: 0,
    totalMinutes: 0,
    totalChapters: 0
  };

  // Assign deterministic palette index per bookId + build month book legend
  const { bookColorMap, monthBooksLegend } = useMemo(() => {
    const map = {};
    const legend = [];
    let idx = 0;
    const logs = calendarData?.logs || [];

    for (const log of logs) {
      const bId = String(log.book?._id || log.book || '');
      if (bId && map[bId] === undefined) {
        const paletteIdx = idx % BOOK_RIBBON_PALETTES.length;
        map[bId] = paletteIdx;
        legend.push({
          bookId: bId,
          bookEntryId: log.bookEntry,
          title: log.book?.title || 'Book',
          paletteIdx
        });
        idx += 1;
      }
    }
    return { bookColorMap: map, monthBooksLegend: legend };
  }, [calendarData]);

  // Build week-by-week calendar matrix + continuous horizontal book spans
  const calendarWeeks = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    const firstWeekday = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();

    const flatCells = [];
    for (let i = 0; i < firstWeekday; i++) {
      flatCells.push({ type: 'BLANK', key: `blank-start-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${currentMonth}-${String(day).padStart(2, '0')}`;
      flatCells.push({
        type: 'DAY',
        day,
        dateKey,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey
      });
    }
    while (flatCells.length % 7 !== 0) {
      flatCells.push({ type: 'BLANK', key: `blank-end-${flatCells.length}` });
    }

    const weeks = [];
    for (let w = 0; w < flatCells.length; w += 7) {
      const weekCells = flatCells.slice(w, w + 7);

      const colBooks = weekCells.map((cell) => {
        if (cell.type !== 'DAY' || !byDate[cell.dateKey]) return [];
        const sessions = byDate[cell.dateKey].sessions || [];
        const seen = new Map();
        for (const s of sessions) {
          const bId = String(s.book?._id || s.book || 'unknown');
          if (!seen.has(bId)) {
            seen.set(bId, {
              bookId: bId,
              bookEntryId: s.bookEntry,
              title: s.book?.title || 'Book',
              pages: 0,
              chapters: 0,
              minutes: 0,
              latestEnd: null
            });
          }
          const agg = seen.get(bId);
          agg.pages += s.pagesRead || 0;
          agg.chapters += s.chaptersRead || 0;
          agg.minutes += s.minutesRead || 0;
          if (s.endProgress !== null && s.endProgress !== undefined) {
            agg.latestEnd = s.endProgress;
          }
        }
        return Array.from(seen.values());
      });

      const allWeekBookIds = Array.from(
        new Set(colBooks.flatMap((list) => list.map((b) => b.bookId)))
      );

      const rawSpans = [];
      for (const bookId of allWeekBookIds) {
        let startCol = null;
        let accPages = 0;
        let accChapters = 0;
        let accMinutes = 0;
        let title = '';
        let bookEntryId = null;
        let latestEnd = null;
        let startDateKey = null;

        for (let col = 0; col <= 7; col++) {
          const match = col < 7 ? colBooks[col].find((b) => b.bookId === bookId) : null;
          if (match) {
            if (startCol === null) {
              startCol = col;
              startDateKey = weekCells[col].dateKey;
              title = match.title;
              bookEntryId = match.bookEntryId;
            }
            accPages += match.pages;
            accChapters += match.chapters;
            accMinutes += match.minutes;
            if (match.latestEnd !== null) latestEnd = match.latestEnd;
          } else if (startCol !== null) {
            rawSpans.push({
              key: `${w}-${bookId}-${startCol}`,
              bookId,
              bookEntryId,
              title,
              startCol,
              endCol: col - 1,
              spanCols: col - startCol,
              startDateKey,
              totalPages: accPages,
              totalChapters: accChapters,
              totalMinutes: accMinutes,
              latestEnd,
              paletteIdx: bookColorMap[bookId] ?? 0
            });
            startCol = null;
            accPages = 0;
            accChapters = 0;
            accMinutes = 0;
            latestEnd = null;
          }
        }
      }

      rawSpans.sort((a, b) => a.startCol - b.startCol || b.spanCols - a.spanCols);
      const laneEndCols = [];
      const spansWithLanes = rawSpans.map((span) => {
        let assignedLane = 0;
        while (laneEndCols[assignedLane] !== undefined && laneEndCols[assignedLane] >= span.startCol) {
          assignedLane += 1;
        }
        laneEndCols[assignedLane] = span.endCol;
        return { ...span, lane: assignedLane };
      });

      weeks.push({
        weekIndex: w / 7,
        cells: weekCells,
        spans: spansWithLanes,
        laneCount: Math.max(1, laneEndCols.length)
      });
    }

    return weeks;
  }, [currentMonth, todayKey, byDate, bookColorMap]);

  const activeModalRecord = activeDayModalKey ? byDate[activeDayModalKey] : null;

  const handleDeleteLog = async (logId) => {
    setDeletingLogId(logId);
    try {
      const res = await request(`/books/logs/${logId}?todayKey=${todayKey}`, 'DELETE');
      if (res?.success) {
        toast.success('Log entry removed');
        await fetchLogs();
        if (typeof onLogsChanged === 'function') onLogsChanged();
      }
    } catch (err) {
      console.error('Delete log error:', err);
      toast.error('Could not delete log entry');
    } finally {
      setDeletingLogId(null);
    }
  };

  const handleCalendarCellClick = (cell) => {
    if (cell.type !== 'DAY' || cell.isFuture) return;
    const summary = byDate[cell.dateKey];
    if (summary && summary.sessions?.length > 0) {
      setActiveDayModalKey(cell.dateKey);
    } else {
      onOpenQuickLog(null, cell.dateKey);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-5">
      <style>{`
        @keyframes almanacCardRise {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes almanacPageTurn {
          0% {
            opacity: 0;
            transform: perspective(900px) rotateX(4deg) translateY(6px);
          }
          100% {
            opacity: 1;
            transform: perspective(900px) rotateX(0deg) translateY(0);
          }
        }
        @keyframes lumosGlow {
          0%, 100% {
            box-shadow: 0 0 0 1px rgba(140,109,70,0.35), 0 0 10px rgba(217,182,117,0.18);
          }
          50% {
            box-shadow: 0 0 0 1px rgba(140,109,70,0.6), 0 0 18px rgba(217,182,117,0.38);
          }
        }
        @keyframes ribbonUnfurl {
          0% {
            opacity: 0;
            transform: scaleX(0.84);
            transform-origin: left center;
          }
          100% {
            opacity: 1;
            transform: scaleX(1);
            transform-origin: left center;
          }
        }
        @keyframes scrollUnfold {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.96);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      {/* =================================================================== */}
      {/* 1. HABIT STREAK & MONTHLY ACCOUNTABILITY STRIP                      */}
      {/* =================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        <div
          style={{ animation: 'almanacCardRise 420ms cubic-bezier(0.22,1,0.36,1) 0ms both' }}
          className={`relative overflow-hidden p-3 sm:p-4 rounded-lg border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_6px_18px_rgba(124,45,54,0.12)] ${
            streak.currentStreak > 0
              ? 'bg-[#7C2D36]/[0.06] dark:bg-[#E88B95]/[0.08] border-[#7C2D36]/35 dark:border-[#E88B95]/35'
              : 'bg-[#FAF6EC] dark:bg-[#191613] border-[#CBBFA8] dark:border-[#3A322B]'
          }`}
        >
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
          >
            <span className="truncate">Current Streak</span>
            <Flame
              size={13}
              className={`shrink-0 ${
                streak.currentStreak > 0
                  ? 'text-[#7C2D36] dark:text-[#E88B95] animate-pulse'
                  : 'text-[#8E8273]'
              }`}
            />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1 sm:mt-1.5">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
            >
              {streak.currentStreak}
            </span>
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-xs font-bold text-[#7C2D36] dark:text-[#E88B95] uppercase"
            >
              {streak.currentStreak === 1 ? 'Day' : 'Days'}
            </span>
          </div>
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[9px] sm:text-[10px] mt-1 sm:mt-1.5 truncate"
          >
            {streak.readToday ? (
              <span className="text-[#2B4C3F] dark:text-[#6CA88E] font-bold">
                ✦ Locked for today
              </span>
            ) : (
              <span className="text-[#8C6D46] dark:text-[#D9B675] font-bold">
                • Tap today to log
              </span>
            )}
          </div>
        </div>

        <div
          style={{ animation: 'almanacCardRise 420ms cubic-bezier(0.22,1,0.36,1) 60ms both' }}
          className="relative overflow-hidden p-3 sm:p-4 rounded-lg bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8C6D46]/60 hover:shadow-[0_6px_18px_rgba(140,109,70,0.12)]"
        >
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
          >
            <span className="truncate">Best Streak</span>
            <Trophy size={13} className="shrink-0 text-[#8C6D46] dark:text-[#D9B675]" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1 sm:mt-1.5">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none"
            >
              {streak.longestStreak}
            </span>
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-xs font-bold text-[#7A6F62] dark:text-[#A89C8E] uppercase"
            >
              Days
            </span>
          </div>
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[9px] sm:text-[10px] text-[#8E8273] dark:text-[#968978] mt-1 sm:mt-1.5 truncate"
          >
            {streak.totalActiveDays} active days
          </div>
        </div>

        <div
          style={{ animation: 'almanacCardRise 420ms cubic-bezier(0.22,1,0.36,1) 120ms both' }}
          className="relative overflow-hidden p-3 sm:p-4 rounded-lg bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2B4C3F]/50 hover:shadow-[0_6px_18px_rgba(43,76,63,0.12)]"
        >
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
          >
            <span className="truncate">Days Read ({monthTitle.split(' ')[0].slice(0, 3)})</span>
            <CalendarIcon size={13} className="shrink-0 text-[#2B4C3F] dark:text-[#6CA88E]" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1 sm:mt-1.5">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xl sm:text-3xl font-bold text-[#2B4C3F] dark:text-[#6CA88E] leading-none"
            >
              {monthSummary.activeDays}
            </span>
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-xs font-bold text-[#7A6F62] dark:text-[#A89C8E]"
            >
              / {new Date(Number(currentMonth.split('-')[0]), Number(currentMonth.split('-')[1]), 0).getDate()}d
            </span>
          </div>
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[9px] sm:text-[10px] text-[#8E8273] dark:text-[#968978] mt-1 sm:mt-1.5 truncate"
          >
            {monthSummary.totalSessions} check-in{monthSummary.totalSessions === 1 ? '' : 's'}
          </div>
        </div>

        <div
          style={{ animation: 'almanacCardRise 420ms cubic-bezier(0.22,1,0.36,1) 180ms both' }}
          className="relative overflow-hidden p-3 sm:p-4 rounded-lg bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#7C2D36]/50 hover:shadow-[0_6px_18px_rgba(124,45,54,0.1)]"
        >
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#6B6054] dark:text-[#B8AA96]"
          >
            <span className="truncate">Month Output</span>
            <BookOpen size={13} className="shrink-0 text-[#7C2D36] dark:text-[#E88B95]" />
          </div>
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2 gap-y-0.5 mt-1.5 sm:mt-2 font-bold text-sm sm:text-base text-[#1E1915] dark:text-[#F4EFE6]"
          >
            <span>{monthSummary.totalMinutes}m</span>
            {monthSummary.totalPages > 0 && (
              <span className="text-[#7C2D36] dark:text-[#E88B95]">
                • {monthSummary.totalPages}p
              </span>
            )}
          </div>
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[9px] sm:text-[10px] text-[#8E8273] dark:text-[#968978] mt-1 sm:mt-1.5 truncate"
          >
            Minutes • Pages
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. FULL-WIDTH ARCHIVAL CALENDAR WITH CONTINUOUS BOOK RIBBONS        */}
      {/* =================================================================== */}
      <div className="relative w-full p-2.5 sm:p-6 rounded-xl bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] shadow-[0_8px_28px_rgba(30,20,10,0.06)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Subtle Brass Corner Flourishes */}
        <span className="pointer-events-none hidden sm:block absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-[#8C6D46]/45 dark:border-[#D9B675]/35" />
        <span className="pointer-events-none hidden sm:block absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-[#8C6D46]/45 dark:border-[#D9B675]/35" />
        <span className="pointer-events-none hidden sm:block absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-[#8C6D46]/45 dark:border-[#D9B675]/35" />
        <span className="pointer-events-none hidden sm:block absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-[#8C6D46]/45 dark:border-[#D9B675]/35" />

        {/* Month Header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 sm:pb-4 border-b border-[#E5DEC9] dark:border-[#2C2722]">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              key={`title-${currentMonth}`}
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                animation: 'almanacPageTurn 360ms cubic-bezier(0.22,1,0.36,1) both'
              }}
              className="text-xl sm:text-3xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6] truncate leading-none"
            >
              {monthTitle}
            </h2>
            {currentMonth !== todayKey.slice(0, 7) && (
              <button
                type="button"
                onClick={() => setCurrentMonth(todayKey.slice(0, 7))}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="px-1.5 sm:px-2 py-0.5 rounded bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] text-[8px] sm:text-[10px] font-bold uppercase shrink-0 cursor-pointer hover:bg-[#7C2D36]/20 transition-colors"
              >
                Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickLog(null, todayKey)}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="inline-flex items-center gap-1 h-7 sm:h-8 px-2 sm:px-3 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all active:scale-95 shadow-xs"
            >
              <Plus size={12} strokeWidth={2.8} />
              <span>Log</span>
              <span className="hidden sm:inline">Session</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#7C2D36] dark:hover:border-[#E88B95] flex items-center justify-center text-[#2A1F18] dark:text-[#E8E0D4] cursor-pointer transition-all active:scale-95"
                title="Previous Month"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                disabled={currentMonth >= todayKey.slice(0, 7)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#7C2D36] dark:hover:border-[#E88B95] flex items-center justify-center text-[#2A1F18] dark:text-[#E8E0D4] disabled:opacity-30 cursor-pointer transition-all active:scale-95"
                title="Next Month"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Active Month Book Ribbon Key */}
        {monthBooksLegend.length > 0 && (
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center gap-1.5 flex-wrap pt-2.5 pb-1"
          >
            {monthBooksLegend.map((item) => {
              const palette =
                BOOK_RIBBON_PALETTES[item.paletteIdx] || BOOK_RIBBON_PALETTES[0];
              return (
                <button
                  key={item.bookId}
                  type="button"
                  onClick={() => onOpenQuickLog(item.bookEntryId, todayKey)}
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[9px] sm:text-[10px] font-bold uppercase tracking-tight cursor-pointer transition-all hover:brightness-105 active:scale-95 ${palette.chip}`}
                  title={`Log session for ${item.title}`}
                >
                  <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${palette.dot}`} />
                  <span className="truncate max-w-[125px] sm:max-w-xs">{item.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Weekday Headers */}
        <div
          style={{ fontFamily: "'Fira Code', monospace" }}
          className="grid grid-cols-7 gap-1 sm:gap-2 pt-2.5 sm:pt-3 pb-1.5 sm:pb-2"
        >
          {WEEKDAYS_FULL.map((day, idx) => (
            <div
              key={day}
              className="text-center text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-[#7A6F62] dark:text-[#B8AA96]"
            >
              <span className="sm:hidden">{WEEKDAYS_SHORT[idx]}</span>
              <span className="hidden sm:inline">{day}</span>
            </div>
          ))}
        </div>

        {/* Week Rows with Continuous Edge-to-Edge Ribbons */}
        {isLoading ? (
          <div className="h-64 sm:h-80 flex items-center justify-center">
            <Loader2 size={28} className="animate-spin text-[#7C2D36] dark:text-[#E88B95]" />
          </div>
        ) : (
          <div
            key={`grid-${currentMonth}`}
            style={{ animation: 'almanacPageTurn 420ms cubic-bezier(0.22,1,0.36,1) both' }}
            className="flex flex-col gap-1 sm:gap-2"
          >
            {calendarWeeks.map((week) => {
              const minHeightClass =
                week.laneCount >= 2
                  ? 'min-h-[76px] sm:min-h-[126px]'
                  : 'min-h-[60px] sm:min-h-[108px]';

              return (
                <div key={week.weekIndex} className="relative">
                  {/* 7-Day Base Card Row */}
                  <div className="grid grid-cols-7 gap-1 sm:gap-2 [--cal-gap:4px] sm:[--cal-gap:8px]">
                    {week.cells.map((cell) => {
                      if (cell.type === 'BLANK') {
                        return (
                          <div
                            key={cell.key}
                            className={`${minHeightClass} rounded-md bg-[#EFE9DC]/45 dark:bg-[#141210]/40`}
                          />
                        );
                      }

                      const summary = byDate[cell.dateKey];
                      const hasLogs = Boolean(summary && summary.sessions?.length > 0);

                      return (
                        <div
                          key={cell.dateKey}
                          onClick={() => handleCalendarCellClick(cell)}
                          style={
                            cell.isToday && !hasLogs
                              ? { animation: 'lumosGlow 3.2s ease-in-out infinite' }
                              : undefined
                          }
                          className={`${minHeightClass} rounded-md p-1 sm:p-2 flex flex-col justify-between transition-all duration-200 select-none overflow-hidden ${
                            cell.isFuture
                              ? 'bg-[#F3EFE6]/60 dark:bg-[#141210]/45 border border-[#E5DEC9]/70 dark:border-[#2A2520]/60 text-[#B8A994] dark:text-[#5E5449] cursor-default'
                              : hasLogs
                              ? 'bg-[#7C2D36]/[0.05] dark:bg-[#E88B95]/[0.07] border border-[#7C2D36]/40 dark:border-[#E88B95]/40 hover:border-[#7C2D36] dark:hover:border-[#E88B95] hover:shadow-[0_4px_14px_rgba(124,45,54,0.12)] text-[#1E1915] dark:text-[#F4EFE6] cursor-pointer'
                              : cell.isToday
                              ? 'bg-[#8C6D46]/10 border border-dashed sm:border-2 border-[#8C6D46] dark:border-[#D9B675] hover:bg-[#8C6D46]/15 text-[#6B5132] dark:text-[#D9B675] cursor-pointer'
                              : 'bg-[#FBF7EE] dark:bg-[#141210] border border-[#DDD4C2] dark:border-[#2C2722] hover:border-[#8C6D46] dark:hover:border-[#D9B675] hover:bg-[#FAF3E3] dark:hover:bg-[#191613] text-[#6B6054] dark:text-[#B8AA96] cursor-pointer group'
                          }`}
                        >
                          {/* Top of Day Card */}
                          <div
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="flex items-center justify-between gap-0.5"
                          >
                            <span
                              className={`text-[10px] sm:text-sm font-bold leading-none ${
                                cell.isToday
                                  ? 'px-1 sm:px-1.5 py-0.5 rounded bg-[#8C6D46] dark:bg-[#D9B675] text-[#FAF6EC] dark:text-[#1E1915]'
                                  : hasLogs
                                  ? 'text-[#7C2D36] dark:text-[#E88B95]'
                                  : ''
                              }`}
                            >
                              {cell.day}
                            </span>

                            {hasLogs ? (
                              <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] truncate">
                                {summary.totalMinutes > 0 ? `${summary.totalMinutes}m` : ''}
                                {summary.totalMinutes > 0 && summary.totalPages > 0 ? ' • ' : ''}
                                {summary.totalPages > 0 ? `+${summary.totalPages}p` : ''}
                              </span>
                            ) : !cell.isFuture ? (
                              <span className="text-[9px] font-bold uppercase opacity-50 sm:opacity-0 sm:group-hover:opacity-100 text-[#7C2D36] dark:text-[#E88B95] transition-opacity">
                                +
                              </span>
                            ) : null}
                          </div>

                          {/* Bottom of Day Card */}
                          {hasLogs && (
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="mt-auto pt-0.5"
                            >
                              <div className="sm:hidden text-[8px] font-bold text-[#2A1F18] dark:text-[#E8E0D4] truncate leading-none">
                                {summary.totalMinutes > 0
                                  ? `${summary.totalMinutes}m`
                                  : summary.totalPages > 0
                                  ? `+${summary.totalPages}p`
                                  : `${summary.sessions.length}x`}
                              </div>

                              <div className="hidden sm:block">
                                {summary.sessions.find((s) => s.note)?.note ? (
                                  <p
                                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                                    className="text-[12px] italic text-[#5C5146] dark:text-[#B8AA96] truncate"
                                  >
                                    “{summary.sessions.find((s) => s.note).note}”
                                  </p>
                                ) : (
                                  <p className="text-[9px] text-[#8E8273] dark:text-[#968978] truncate">
                                    {summary.sessions.length}{' '}
                                    {summary.sessions.length === 1 ? 'session' : 'sessions'}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Continuous Horizontal Book Ribbons */}
                  {week.spans.length > 0 && (
                    <div className="pointer-events-none absolute inset-x-0 top-5 sm:top-9 z-10 [--cal-gap:4px] sm:[--cal-gap:8px]">
                      {week.spans.slice(0, 2).map((span, spanIdx) => {
                        const palette =
                          BOOK_RIBBON_PALETTES[span.paletteIdx] || BOOK_RIBBON_PALETTES[0];

                        const leftExpr = `calc(${span.startCol} * ((100% - 6 * var(--cal-gap)) / 7 + var(--cal-gap)) + 2px)`;
                        const widthExpr = `calc(${span.spanCols} * ((100% - 6 * var(--cal-gap)) / 7) + ${
                          span.spanCols - 1
                        } * var(--cal-gap) - 4px)`;

                        const metricText = [
                          span.totalMinutes > 0 ? `${span.totalMinutes}m` : null,
                          span.latestEnd !== null ? `p.${span.latestEnd}` : null
                        ]
                          .filter(Boolean)
                          .join(' • ');

                        return (
                          <button
                            key={span.key}
                            type="button"
                            style={{
                              fontFamily: "'Fira Code', monospace",
                              left: leftExpr,
                              width: widthExpr,
                              top: `calc(${span.lane} * var(--lane-step, 17px))`,
                              animation: `ribbonUnfurl 380ms cubic-bezier(0.22,1,0.36,1) ${
                                (week.weekIndex * 40 + spanIdx * 55)
                              }ms both`
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDayModalKey(span.startDateKey);
                            }}
                            className={`pointer-events-auto absolute h-4 sm:h-6 px-1 sm:px-2 rounded border text-[8px] sm:text-[10px] font-bold uppercase tracking-tight flex items-center justify-between gap-1.5 overflow-hidden transition-all hover:brightness-110 hover:-translate-y-0.5 cursor-pointer [--lane-step:17px] sm:[--lane-step:26px] ${palette.bar}`}
                            title={`${span.title}${metricText ? ` (${metricText})` : ''} — Click for details`}
                          >
                            <span className="truncate">
                              <span className={span.spanCols === 1 ? 'hidden sm:inline' : ''}>
                                {span.title}
                              </span>
                              {span.spanCols === 1 && (
                                <span className="sm:hidden">
                                  {span.totalMinutes > 0
                                    ? `${span.totalMinutes}m`
                                    : span.latestEnd
                                    ? `p.${span.latestEnd}`
                                    : span.title.slice(0, 4)}
                                </span>
                              )}
                            </span>

                            {metricText && span.spanCols >= 2 && (
                              <span className="shrink-0 opacity-90 text-[8px] sm:text-[9px] hidden sm:inline">
                                {metricText}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Hint */}
        <div
          style={{ fontFamily: "'Fira Code', monospace" }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-1.5 pt-2.5 sm:pt-4 mt-2.5 sm:mt-4 border-t border-[#E5DEC9] dark:border-[#2C2722] text-[9px] sm:text-[10px] text-[#7A6F62] dark:text-[#9E9180]"
        >
          <span>Tap any ribbon or day card to inspect or log</span>
          <span className="font-bold text-[#7C2D36] dark:text-[#E88B95]">
            ✦ Connected ribbons = unbroken streak
          </span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. DAY & BOOK PROGRESS BOTTOM DRAWER (Mobile) / MODAL (Desktop)     */}
      {/* =================================================================== */}
      {activeDayModalKey &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-150 select-none"
            onClick={() => setActiveDayModalKey(null)}
          >
          <div
            style={{ animation: 'scrollUnfold 280ms cubic-bezier(0.22,1,0.36,1) both' }}
            className="w-full sm:max-w-lg bg-[#FAF6EC] dark:bg-[#191613] border-t sm:border border-[#CBBFA8] dark:border-[#3A322B] rounded-t-xl sm:rounded-xl shadow-[0_-10px_40px_rgba(0,0,0,0.3)] sm:shadow-2xl flex flex-col max-h-[85dvh] overflow-hidden text-left relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Oxblood & Brass Accent Line */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#7C2D36] dark:via-[#E88B95] to-transparent pointer-events-none z-30" />

            {/* Mobile Grab Handle + Header */}
            <div className="shrink-0 bg-[#F3EFE6] dark:bg-[#141210] border-b border-[#E5DEC9] dark:border-[#2C2722]">
              <div className="w-full flex sm:hidden items-center justify-center pt-2.5 pb-1">
                <div className="w-12 h-1.5 bg-[#CBBFA8] dark:bg-[#4A3F35] rounded-full" />
              </div>

              <div className="px-4 sm:px-5 pt-2 pb-3.5 sm:py-3.5 flex items-center justify-between gap-3">
                <div>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#E88B95] block"
                  >
                    {activeDayModalKey === todayKey ? 'Today’s Reading Log' : 'Daily Reading Log'}
                  </span>
                  <h3
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] mt-0.5 leading-none"
                  >
                    {formatDisplayDate(activeDayModalKey)}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const targetDate = activeDayModalKey;
                      const firstBookEntry = activeModalRecord?.sessions?.[0]?.bookEntry || null;
                      setActiveDayModalKey(null);
                      onOpenQuickLog(firstBookEntry, targetDate);
                    }}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all shadow-xs"
                  >
                    <Plus size={12} strokeWidth={2.8} />
                    <span>Add Log</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDayModalKey(null)}
                    className="w-8 h-8 rounded-full bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] flex items-center justify-center text-[#6B6054] hover:text-[#1E1915] dark:text-[#B8AA96] dark:hover:text-white cursor-pointer active:scale-95 transition-all"
                  >
                    <X size={14} strokeWidth={2.4} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto no-scrollbar space-y-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-5">
              {!activeModalRecord || activeModalRecord.sessions.length === 0 ? (
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="py-8 text-center space-y-2.5 border border-dashed border-[#CBBFA8] dark:border-[#3A322B] rounded-lg"
                >
                  <p className="text-xs font-bold text-[#5C5146] dark:text-[#C8BCA9]">
                    No sessions recorded on this date
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const targetDate = activeDayModalKey;
                      setActiveDayModalKey(null);
                      onOpenQuickLog(null, targetDate);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#7C2D36] text-[#FAF6EC] dark:bg-[#E88B95] dark:text-zinc-950 text-xs font-bold uppercase cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Log Progress Now</span>
                  </button>
                </div>
              ) : (
                activeModalRecord.sessions.map((session) => (
                  <div
                    key={session._id}
                    className="p-3.5 rounded-lg bg-[#F3EFE6]/70 dark:bg-[#141210] border border-[#D8D0BE] dark:border-[#2C2722] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div
                        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                        className="text-lg sm:text-xl font-bold text-[#1E1915] dark:text-[#F4EFE6] break-words leading-tight"
                      >
                        {session.book?.title || 'Book'}
                      </div>
                      {session.book?.author && (
                        <div
                          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                          className="text-sm italic text-[#6B6054] dark:text-[#B8AA96]"
                        >
                          by {session.book.author}
                        </div>
                      )}

                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="flex items-center gap-1.5 flex-wrap text-[10px] font-bold pt-0.5"
                      >
                        {session.minutesRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#8C6D46]/15 text-[#6B5132] dark:text-[#D9B675] border border-[#8C6D46]/30">
                            <Clock size={11} />
                            {session.minutesRead} mins
                          </span>
                        )}

                        {session.pagesRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] border border-[#7C2D36]/30 dark:border-[#E88B95]/30">
                            <FileText size={11} />
                            +{session.pagesRead} pages
                            {session.endProgress !== null && ` (Reached p.${session.endProgress})`}
                          </span>
                        )}

                        {session.chaptersRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#2B4C3F]/12 dark:bg-[#6CA88E]/15 text-[#2B4C3F] dark:text-[#6CA88E] border border-[#2B4C3F]/30 dark:border-[#6CA88E]/30">
                            <Hash size={11} />
                            +{session.chaptersRead} ch
                            {session.endProgress !== null && ` (Reached Ch.${session.endProgress})`}
                          </span>
                        )}
                      </div>

                      {session.note && (
                        <p
                          style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                          className="text-base italic text-[#5C5146] dark:text-[#C8BCA9] pt-1.5 border-t border-[#E5DEC9] dark:border-[#2C2722]"
                        >
                          “{session.note}”
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteLog(session._id)}
                      disabled={deletingLogId === session._id}
                      className="p-2 rounded-md bg-rose-500/10 hover:bg-rose-600 text-rose-700 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-500/30 transition-colors cursor-pointer shrink-0"
                      title="Delete Session"
                    >
                      {deletingLogId === session._id ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Trash2 size={13} />
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default ReadingCalendar;