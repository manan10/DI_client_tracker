import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
    bar: 'bg-pink-500 text-white border-pink-600 shadow-[0_2px_0_0_#be185d]',
    dot: 'bg-pink-500',
    chip: 'bg-pink-500/15 text-pink-700 dark:text-pink-300 border-pink-500/40'
  },
  {
    bar: 'bg-emerald-600 text-white border-emerald-700 shadow-[0_2px_0_0_#047857]',
    dot: 'bg-emerald-600',
    chip: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
  },
  {
    bar: 'bg-amber-500 text-slate-950 border-amber-600 shadow-[0_2px_0_0_#b45309]',
    dot: 'bg-amber-500',
    chip: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40'
  },
  {
    bar: 'bg-sky-600 text-white border-sky-700 shadow-[0_2px_0_0_#0369a1]',
    dot: 'bg-sky-600',
    chip: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40'
  },
  {
    bar: 'bg-purple-600 text-white border-purple-700 shadow-[0_2px_0_0_#6d28d9]',
    dot: 'bg-purple-600',
    chip: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40'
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
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* =================================================================== */}
      {/* 1. HABIT STREAK & MONTHLY ACCOUNTABILITY STRIP                      */}
      {/* =================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div
          className={`p-3 sm:p-4 rounded-xs border-2 transition-all ${
            streak.currentStreak > 0
              ? 'bg-pink-500/10 border-pink-500/50'
              : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545]'
          }`}
        >
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
            <span>Current Streak</span>
            <Flame
              size={13}
              className={streak.currentStreak > 0 ? 'text-pink-500 fill-pink-500' : 'text-slate-400'}
            />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl sm:text-3xl font-mono font-bold text-slate-950 dark:text-white leading-none">
              {streak.currentStreak}
            </span>
            <span className="text-[11px] sm:text-xs font-mono font-bold text-pink-600 dark:text-pink-400 uppercase">
              {streak.currentStreak === 1 ? 'Day' : 'Days'}
            </span>
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono mt-1 truncate">
            {streak.readToday ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                ✓ Locked for today
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                • Tap today to log
              </span>
            )}
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545]">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
            <span>Best Streak</span>
            <Trophy size={13} className="text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl sm:text-3xl font-mono font-bold text-slate-950 dark:text-white leading-none">
              {streak.longestStreak}
            </span>
            <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-500 dark:text-stone-400 uppercase">
              Days
            </span>
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1 truncate">
            {streak.totalActiveDays} active days
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545]">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
            <span>Days Read ({monthTitle.split(' ')[0].slice(0, 3)})</span>
            <CalendarIcon size={13} className="text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-xl sm:text-3xl font-mono font-bold text-emerald-600 dark:text-emerald-400 leading-none">
              {monthSummary.activeDays}
            </span>
            <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-500 dark:text-stone-400">
              / {new Date(Number(currentMonth.split('-')[0]), Number(currentMonth.split('-')[1]), 0).getDate()}d
            </span>
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1 truncate">
            {monthSummary.totalSessions} check-in{monthSummary.totalSessions === 1 ? '' : 's'}
          </div>
        </div>

        <div className="p-3 sm:p-4 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545]">
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
            <span>Month Output</span>
            <BookOpen size={13} className="text-pink-500" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-1 font-mono font-bold text-sm sm:text-base text-slate-950 dark:text-white">
            <span>{monthSummary.totalMinutes}m</span>
            {monthSummary.totalPages > 0 && (
              <span className="text-pink-600 dark:text-pink-400">
                • {monthSummary.totalPages}p
              </span>
            )}
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono text-slate-400 mt-1 truncate">
            Minutes • Pages
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. FULL-WIDTH CALENDAR WITH CONTINUOUS RIBBONS & MOBILE OPTIMIZATION */}
      {/* =================================================================== */}
      <div className="w-full p-2.5 sm:p-6 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] shadow-[3px_3px_0px_0px_rgba(15,23,42,0.85)] sm:shadow-[4px_4px_0px_0px_rgba(15,23,42,0.85)]">
        {/* Month Header */}
        <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-200 dark:border-[#262E3B]">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              style={{ fontFamily: "'Bungee', sans-serif" }}
              className="text-sm sm:text-xl font-normal uppercase tracking-wide text-slate-950 dark:text-white truncate"
            >
              {monthTitle}
            </h2>
            {currentMonth !== todayKey.slice(0, 7) && (
              <button
                type="button"
                onClick={() => setCurrentMonth(todayKey.slice(0, 7))}
                className="px-2 py-0.5 rounded-2xs bg-pink-500/15 text-pink-600 dark:text-pink-400 text-[9px] sm:text-[10px] font-mono font-bold uppercase shrink-0 cursor-pointer"
              >
                Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickLog(null, todayKey)}
              className="inline-flex items-center gap-1 h-7 sm:h-8 px-2.5 sm:px-3 rounded-xs bg-pink-500 hover:bg-pink-600 text-white text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors shadow-xs"
            >
              <Plus size={12} strokeWidth={3} />
              <span>Log</span>
              <span className="hidden sm:inline">Session</span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xs bg-slate-100 dark:bg-[#161B22] border border-slate-300 dark:border-[#2C3545] hover:border-pink-500 flex items-center justify-center text-slate-700 dark:text-stone-300 cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                disabled={currentMonth >= todayKey.slice(0, 7)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-xs bg-slate-100 dark:bg-[#161B22] border border-slate-300 dark:border-[#2C3545] hover:border-pink-500 flex items-center justify-center text-slate-700 dark:text-stone-300 disabled:opacity-30 cursor-pointer"
                title="Next Month"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Active Month Book Ribbon Key */}
        {monthBooksLegend.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-2.5 pb-1">
            {monthBooksLegend.map((item) => {
              const palette =
                BOOK_RIBBON_PALETTES[item.paletteIdx] || BOOK_RIBBON_PALETTES[0];
              return (
                <button
                  key={item.bookId}
                  type="button"
                  onClick={() => onOpenQuickLog(item.bookEntryId, todayKey)}
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-2xs border text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-tight cursor-pointer transition-transform active:scale-95 ${palette.chip}`}
                  title={`Log session for ${item.title}`}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
                  <span className="truncate max-w-[160px] sm:max-w-xs">{item.title}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-2.5 sm:pt-3.5 pb-1.5 sm:pb-2">
          {WEEKDAYS_FULL.map((day, idx) => (
            <div
              key={day}
              className="text-center text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-stone-400"
            >
              <span className="sm:hidden">{WEEKDAYS_SHORT[idx]}</span>
              <span className="hidden sm:inline">{day}</span>
            </div>
          ))}
        </div>

        {/* Week Rows with Continuous Edge-to-Edge Ribbons */}
        {isLoading ? (
          <div className="h-72 sm:h-80 flex items-center justify-center">
            <Loader2 size={28} className="animate-spin text-pink-500" />
          </div>
        ) : (
          <div className="flex flex-col gap-1 sm:gap-2">
            {calendarWeeks.map((week) => {
              const minHeightClass =
                week.laneCount >= 2
                  ? 'min-h-[78px] sm:min-h-[126px]'
                  : 'min-h-[64px] sm:min-h-[108px]';

              return (
                <div key={week.weekIndex} className="relative">
                  {/* 7-Day Base Card Row */}
                  <div className="grid grid-cols-7 gap-1 sm:gap-2 [--cal-gap:4px] sm:[--cal-gap:8px]">
                    {week.cells.map((cell) => {
                      if (cell.type === 'BLANK') {
                        return (
                          <div
                            key={cell.key}
                            className={`${minHeightClass} rounded-xs bg-slate-50/40 dark:bg-[#0D1117]/25`}
                          />
                        );
                      }

                      const summary = byDate[cell.dateKey];
                      const hasLogs = Boolean(summary && summary.sessions?.length > 0);

                      return (
                        <div
                          key={cell.dateKey}
                          onClick={() => handleCalendarCellClick(cell)}
                          className={`${minHeightClass} rounded-xs p-1 sm:p-2 flex flex-col justify-between transition-all select-none overflow-hidden ${
                            cell.isFuture
                              ? 'bg-slate-50/60 dark:bg-[#0D1117]/40 border border-slate-200/70 dark:border-[#262E3B]/60 text-slate-300 dark:text-stone-600 cursor-default'
                              : hasLogs
                              ? 'bg-pink-500/[0.05] dark:bg-pink-500/[0.07] border border-pink-500/45 sm:border-2 hover:border-pink-500 text-slate-900 dark:text-white cursor-pointer'
                              : cell.isToday
                              ? 'bg-amber-500/10 border border-dashed sm:border-2 border-amber-500 hover:bg-amber-500/15 text-amber-800 dark:text-amber-300 cursor-pointer'
                              : 'bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-[#262E3B] hover:border-pink-500/60 text-slate-500 dark:text-stone-400 cursor-pointer group'
                          }`}
                        >
                          {/* Top of Day Card */}
                          <div className="flex items-center justify-between gap-0.5">
                            <span
                              className={`text-[10px] sm:text-sm font-mono font-bold leading-none ${
                                cell.isToday
                                  ? 'px-1 sm:px-1.5 py-0.5 rounded-2xs bg-amber-500 text-slate-950'
                                  : hasLogs
                                  ? 'text-pink-600 dark:text-pink-400'
                                  : ''
                              }`}
                            >
                              {cell.day}
                            </span>

                            {hasLogs ? (
                              <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-2xs bg-pink-500/15 text-pink-700 dark:text-pink-300 truncate">
                                {summary.totalMinutes > 0 ? `${summary.totalMinutes}m` : ''}
                                {summary.totalMinutes > 0 && summary.totalPages > 0 ? ' • ' : ''}
                                {summary.totalPages > 0 ? `+${summary.totalPages}p` : ''}
                              </span>
                            ) : !cell.isFuture ? (
                              <span className="text-[9px] font-mono font-bold uppercase opacity-50 sm:opacity-0 sm:group-hover:opacity-100 text-pink-600 dark:text-pink-400 transition-opacity">
                                +
                              </span>
                            ) : null}
                          </div>

                          {/* Bottom of Day Card */}
                          {hasLogs && (
                            <div className="mt-auto pt-0.5">
                              <div className="sm:hidden text-[8px] font-mono font-bold text-slate-600 dark:text-stone-300 truncate leading-none">
                                {summary.totalMinutes > 0
                                  ? `${summary.totalMinutes}m`
                                  : summary.totalPages > 0
                                  ? `+${summary.totalPages}p`
                                  : `${summary.sessions.length}x`}
                              </div>

                              <div className="hidden sm:block">
                                {summary.sessions.find((s) => s.note)?.note ? (
                                  <p className="text-[9px] font-mono text-slate-500 dark:text-stone-400 truncate">
                                    "{summary.sessions.find((s) => s.note).note}"
                                  </p>
                                ) : (
                                  <p className="text-[9px] font-mono text-slate-400 dark:text-stone-500 truncate">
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
                    <div className="pointer-events-none absolute inset-x-0 top-6 sm:top-9 z-10 [--cal-gap:4px] sm:[--cal-gap:8px]">
                      {week.spans.slice(0, 2).map((span) => {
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
                              left: leftExpr,
                              width: widthExpr,
                              top: `calc(${span.lane} * var(--lane-step, 18px))`
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDayModalKey(span.startDateKey);
                            }}
                            className={`pointer-events-auto absolute h-4 sm:h-6 px-1 sm:px-2 rounded-2xs border text-[8px] sm:text-[10px] font-mono font-bold uppercase tracking-tight flex items-center justify-between gap-1.5 overflow-hidden transition-transform hover:brightness-110 cursor-pointer [--lane-step:18px] sm:[--lane-step:26px] ${palette.bar}`}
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
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-3 sm:pt-4 mt-3 sm:mt-4 border-t border-slate-200 dark:border-[#262E3B] text-[9px] sm:text-[10px] font-mono text-slate-500 dark:text-stone-400">
          <span>Tap any ribbon or day card to inspect or log</span>
          <span className="font-bold text-pink-600 dark:text-pink-400">
            Connected ribbons = unbroken streak
          </span>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. DAY & BOOK PROGRESS BOTTOM DRAWER (Mobile) / MODAL (Desktop)     */}
      {/* =================================================================== */}
      {activeDayModalKey && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/75 dark:bg-black/85 backdrop-blur-sm animate-in fade-in duration-150 select-none"
          onClick={() => setActiveDayModalKey(null)}
        >
          <div
            className="w-full sm:max-w-lg bg-white dark:bg-[#161B22] border-t-2 sm:border-2 border-slate-300 dark:border-[#2C3545] rounded-t-xl sm:rounded-xs shadow-[0_-10px_40px_rgba(0,0,0,0.3)] sm:shadow-2xl flex flex-col max-h-[85dvh] overflow-hidden text-left relative animate-in slide-in-from-bottom-6 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Pink Accent Line */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent pointer-events-none z-30" />

            {/* Mobile Grab Handle + Header */}
            <div className="shrink-0 bg-slate-50 dark:bg-[#12171F] border-b-2 border-slate-200 dark:border-[#262E3B]">
              <div className="w-full flex sm:hidden items-center justify-center pt-2.5 pb-1">
                <div className="w-12 h-1.5 bg-slate-300 dark:bg-stone-600 rounded-full" />
              </div>

              <div className="px-4 sm:px-5 pt-2 pb-3.5 sm:py-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block">
                    {activeDayModalKey === todayKey ? 'Today’s Reading Log' : 'Daily Reading Log'}
                  </span>
                  <h3
                    style={{ fontFamily: "'Bungee', sans-serif" }}
                    className="text-sm sm:text-base font-normal uppercase text-slate-950 dark:text-white mt-0.5"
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
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-xs bg-pink-500 hover:bg-pink-600 text-white text-[10px] font-mono font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all shadow-xs"
                  >
                    <Plus size={12} strokeWidth={3} />
                    <span>Add Log</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveDayModalKey(null)}
                    className="w-8 h-8 rounded-full bg-white dark:bg-[#161B22] border border-slate-300 dark:border-[#2C3545] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer active:scale-95 transition-all"
                  >
                    <X size={14} strokeWidth={2.4} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 p-4 sm:p-5 overflow-y-auto no-scrollbar space-y-3 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-5">
              {!activeModalRecord || activeModalRecord.sessions.length === 0 ? (
                <div className="py-8 text-center space-y-2.5 border border-dashed border-slate-300 dark:border-[#2C3545] rounded-xs">
                  <p className="text-xs font-mono font-bold text-slate-700 dark:text-stone-300">
                    No sessions recorded on this date
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const targetDate = activeDayModalKey;
                      setActiveDayModalKey(null);
                      onOpenQuickLog(null, targetDate);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs bg-pink-500 text-white text-xs font-mono font-bold uppercase cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Log Progress Now</span>
                  </button>
                </div>
              ) : (
                activeModalRecord.sessions.map((session) => (
                  <div
                    key={session._id}
                    className="p-3.5 rounded-xs bg-slate-50 dark:bg-[#12171F] border-2 border-slate-200 dark:border-[#2C3545] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="text-xs sm:text-sm font-bold uppercase text-slate-950 dark:text-white break-words">
                        {session.book?.title || 'Book'}
                      </div>
                      {session.book?.author && (
                        <div className="text-[11px] font-mono text-slate-500 dark:text-stone-400">
                          by {session.book.author}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 flex-wrap text-[10px] font-mono font-bold pt-0.5">
                        {session.minutesRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-2xs bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                            <Clock size={11} />
                            {session.minutesRead} mins
                          </span>
                        )}

                        {session.pagesRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-2xs bg-pink-500/15 text-pink-700 dark:text-pink-400 border border-pink-500/30">
                            <FileText size={11} />
                            +{session.pagesRead} pages
                            {session.endProgress !== null && ` (Reached p.${session.endProgress})`}
                          </span>
                        )}

                        {session.chaptersRead > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-2xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                            <Hash size={11} />
                            +{session.chaptersRead} ch
                            {session.endProgress !== null && ` (Reached Ch.${session.endProgress})`}
                          </span>
                        )}
                      </div>

                      {session.note && (
                        <p className="text-xs font-mono text-slate-600 dark:text-stone-300 pt-1.5 border-t border-slate-200/70 dark:border-[#262E3B]">
                          "{session.note}"
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteLog(session._id)}
                      disabled={deletingLogId === session._id}
                      className="p-2 rounded-xs bg-rose-50 hover:bg-rose-600 dark:bg-rose-500/10 dark:hover:bg-rose-600 text-rose-600 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-200 dark:border-rose-500/30 transition-colors cursor-pointer shrink-0"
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
        </div>
      )}
    </div>
  );
};

export default ReadingCalendar;