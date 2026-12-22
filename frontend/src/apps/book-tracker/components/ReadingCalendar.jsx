import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { getLocalTodayKey } from '../utils/dateUtils';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Loader2,
  Clock,
  Hash,
  FileText,
  X,
  Pencil,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const WEEKDAYS_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const BOOK_DOT_PALETTES = [
  {
    dot: 'bg-[#7C2D36] dark:bg-[#E88B95]',
    text: 'text-[#7C2D36] dark:text-[#E88B95]'
  },
  {
    dot: 'bg-[#2B4C3F] dark:bg-[#6CA88E]',
    text: 'text-[#2B4C3F] dark:text-[#6CA88E]'
  },
  {
    dot: 'bg-[#8C6D46] dark:bg-[#D9B675]',
    text: 'text-[#6B5132] dark:text-[#D9B675]'
  },
  {
    dot: 'bg-[#23354D] dark:bg-[#7A9BC4]',
    text: 'text-[#23354D] dark:text-[#7A9BC4]'
  },
  {
    dot: 'bg-[#4D2C44] dark:bg-[#C08CB2]',
    text: 'text-[#4D2C44] dark:text-[#C08CB2]'
  }
];

const formatDisplayDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const ReadingCalendar = ({
  onOpenQuickLog,
  refreshTrigger = 0,
  onLogsChanged,
  onCalendarDataChange
}) => {
  const { request } = useApi();

  const todayKey = useMemo(() => getLocalTodayKey(), []);
  const [currentMonth, setCurrentMonth] = useState(() => todayKey.slice(0, 7));
  const [selectedDateKey, setSelectedDateKey] = useState(() => todayKey);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [calendarData, setCalendarData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [deletingLogId, setDeletingLogId] = useState(null);
  const [editingLogId, setEditingLogId] = useState(null);
  const [editForm, setEditForm] = useState({ minutesRead: '', pagesRead: '', note: '' });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await request(
        `/books/logs?month=${currentMonth}&todayKey=${todayKey}`,
        'GET'
      );
      if (res?.success && res?.data) {
        setCalendarData(res.data);
        if (typeof onCalendarDataChange === 'function') {
          onCalendarDataChange(res.data);
        }
      }
    } catch (err) {
      console.error('Failed to load reading logs:', err);
      toast.error('Could not load habit calendar');
    } finally {
      setIsLoading(false);
    }
  }, [request, currentMonth, todayKey, onCalendarDataChange]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, refreshTrigger]);

  const shiftMonth = useCallback(
    (delta) => {
      const [y, m] = currentMonth.split('-').map(Number);
      const dt = new Date(y, m - 1 + delta, 1);
      const nextMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      if (delta > 0 && nextMonth > todayKey.slice(0, 7)) return;
      setCurrentMonth(nextMonth);
      setEditingLogId(null);
      if (nextMonth === todayKey.slice(0, 7)) {
        setSelectedDateKey(todayKey);
      } else {
        setSelectedDateKey(`${nextMonth}-01`);
      }
    },
    [currentMonth, todayKey]
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowLeft') {
        shiftMonth(-1);
      } else if (e.key === 'ArrowRight') {
        shiftMonth(1);
      } else if (e.key === 't' || e.key === 'T') {
        setCurrentMonth(todayKey.slice(0, 7));
        setSelectedDateKey(todayKey);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shiftMonth, todayKey]);

  const monthTitle = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }, [currentMonth]);

  const monthShortName = useMemo(() => monthTitle.split(' ')[0], [monthTitle]);

  const byDate = calendarData?.byDate || {};
  const monthSummary = calendarData?.monthSummary || {
    activeDays: 0,
    totalSessions: 0,
    totalPages: 0,
    totalMinutes: 0,
    totalChapters: 0
  };

  // Deterministic color + monthly page/minute totals per book
  const { bookColorMap, monthBooksLegend } = useMemo(() => {
    const map = {};
    const legendMap = new Map();
    let idx = 0;
    const logs = calendarData?.logs || [];

    for (const log of logs) {
      const bId = String(log.book?._id || log.book || '');
      if (!bId) continue;
      if (map[bId] === undefined) {
        map[bId] = idx % BOOK_DOT_PALETTES.length;
        legendMap.set(bId, {
          bookId: bId,
          bookEntryId: log.bookEntry,
          title: log.book?.title || 'Book',
          paletteIdx: map[bId],
          totalPages: 0,
          totalMinutes: 0
        });
        idx += 1;
      }
      const entry = legendMap.get(bId);
      entry.totalPages += log.pagesRead || 0;
      entry.totalMinutes += log.minutesRead || 0;
    }
    return { bookColorMap: map, monthBooksLegend: Array.from(legendMap.values()) };
  }, [calendarData]);

  // Flat 7-column calendar cells
  const calendarCells = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    const firstWeekday = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ type: 'BLANK', key: `blank-start-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = `${currentMonth}-${String(day).padStart(2, '0')}`;
      cells.push({
        type: 'DAY',
        day,
        dateKey,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey
      });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ type: 'BLANK', key: `blank-end-${cells.length}` });
    }
    return cells;
  }, [currentMonth, todayKey]);

  const selectedDayRecord = selectedDateKey ? byDate[selectedDateKey] : null;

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

  const handleStartEdit = (session) => {
    setEditingLogId(session._id);
    setEditForm({
      minutesRead: session.minutesRead ? String(session.minutesRead) : '0',
      pagesRead: session.pagesRead ? String(session.pagesRead) : '0',
      note: session.note || ''
    });
  };

  const handleSaveEdit = async (logId) => {
    setIsSavingEdit(true);
    try {
      const res = await request(`/books/logs/${logId}`, 'PATCH', {
        minutesRead: Number(editForm.minutesRead) || 0,
        pagesRead: Number(editForm.pagesRead) || 0,
        note: editForm.note,
        todayKey
      });
      if (res?.success) {
        toast.success('Log entry updated');
        setEditingLogId(null);
        await fetchLogs();
        if (typeof onLogsChanged === 'function') onLogsChanged();
      }
    } catch (err) {
      console.error('Update log error:', err);
      toast.error(err.message || 'Could not update log entry');
    } finally {
      setIsSavingEdit(false);
    }
  };

  return (
    <div
      style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}
      className="w-full lining-nums tabular-nums"
    >
      <style>{`
        @keyframes lumosPulse {
          0%, 100% {
            box-shadow: inset 0 0 0 1px rgba(140,109,70,0.4), 0 0 10px rgba(217,182,117,0.16);
          }
          50% {
            box-shadow: inset 0 0 0 1px rgba(217,182,117,0.75), 0 0 16px rgba(217,182,117,0.34);
          }
        }
      `}</style>
      {/* Unified Open Ledger Spread (Marauder's Parchment & Brass Corners) */}
      <div className="relative rounded-sm bg-[#FAF6EC]/90 dark:bg-[#18110C]/90 border border-[#8C6D46]/40 dark:border-[#D9B675]/30 shadow-[0_12px_36px_rgba(30,20,10,0.08)] dark:shadow-[0_18px_42px_rgba(0,0,0,0.55)] grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] divide-y lg:divide-y-0 lg:divide-x divide-[#8C6D46]/25 dark:divide-[#D9B675]/20">
        {/* Brass Corner Flourishes */}
        <span className="pointer-events-none hidden sm:block absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#8C6D46]/55 dark:border-[#D9B675]/45" />
        <span className="pointer-events-none hidden sm:block absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#8C6D46]/55 dark:border-[#D9B675]/45" />
        <span className="pointer-events-none hidden sm:block absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#8C6D46]/55 dark:border-[#D9B675]/45" />
        <span className="pointer-events-none hidden sm:block absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#8C6D46]/55 dark:border-[#D9B675]/45" />
        {/* LEFT PAGE: Monthly Calendar */}
        <div className="p-3.5 sm:p-6 flex flex-col gap-3">
          {/* Month Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#8C6D46]/25 dark:border-[#D9B675]/20">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-[#8C6D46] dark:text-[#D9B675] text-sm select-none">✦</span>
              <h2 className="text-2xl sm:text-[28px] font-bold text-[#1E1915] dark:text-[#F7EAD2] truncate leading-none">
                {monthTitle}
              </h2>
              {(currentMonth !== todayKey.slice(0, 7) || selectedDateKey !== todayKey) && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentMonth(todayKey.slice(0, 7));
                    setSelectedDateKey(todayKey);
                  }}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] font-bold uppercase tracking-wider text-[#7C2D36] dark:text-[#D9B675] underline underline-offset-4 cursor-pointer"
                >
                  Today
                </button>
              )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="w-7 h-7 rounded-sm border border-[#8C6D46]/35 dark:border-[#D9B675]/25 hover:border-[#7C2D36] dark:hover:border-[#D9B675] flex items-center justify-center text-[#2A1F18] dark:text-[#E8E0D4] cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                disabled={currentMonth >= todayKey.slice(0, 7)}
                className="w-7 h-7 rounded-sm border border-[#8C6D46]/35 dark:border-[#D9B675]/25 hover:border-[#7C2D36] dark:hover:border-[#D9B675] flex items-center justify-center text-[#2A1F18] dark:text-[#E8E0D4] disabled:opacity-30 cursor-pointer"
                title="Next Month"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Mobile-only compact monthly stats line */}
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex lg:hidden items-center justify-between text-[10px] text-[#6B6054] dark:text-[#B8AA96]"
          >
            <span>{monthSummary.activeDays} days read</span>
            <span>
              {monthSummary.totalPages}p · {monthSummary.totalMinutes}m
            </span>
          </div>

          {/* Book Key with Monthly Pages Read */}
          {monthBooksLegend.length > 0 && (
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex items-center gap-x-3 gap-y-1 flex-wrap text-[10px]"
            >
              {monthBooksLegend.map((item) => {
                const palette = BOOK_DOT_PALETTES[item.paletteIdx] || BOOK_DOT_PALETTES[0];
                return (
                  <span
                    key={item.bookId}
                    className="inline-flex items-center gap-1.5 text-[#3A2E24] dark:text-[#E6CFA8]"
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
                    <span className="truncate max-w-[150px] font-semibold">{item.title}</span>
                    {(item.totalPages > 0 || item.totalMinutes > 0) && (
                      <span className={`font-bold ${palette.text}`}>
                        {item.totalPages > 0 ? `${item.totalPages}p` : `${item.totalMinutes}m`}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}

          {/* Weekday Headers */}
          <div
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="grid grid-cols-7 pt-1 pb-1 border-b border-[#8C6D46]/20 dark:border-[#D9B675]/15"
          >
            {WEEKDAYS_FULL.map((day, idx) => (
              <div
                key={day}
                className="text-center text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#7A6F62] dark:text-[#B8AA96]"
              >
                <span className="sm:hidden">{WEEKDAYS_SHORT[idx]}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}
          </div>

          {/* Ruled Ledger Calendar Grid (Hairline borders, per-book pages inside cells) */}
          {isLoading ? (
            <div className="h-60 flex items-center justify-center">
              <Loader2 size={24} className="animate-spin text-[#7C2D36] dark:text-[#D9B675]" />
            </div>
          ) : (
            <div className="grid grid-cols-7 border-t border-l border-[#8C6D46]/20 dark:border-[#D9B675]/15">
              {calendarCells.map((cell) => {
                if (cell.type === 'BLANK') {
                  return (
                    <div
                      key={cell.key}
                      className="min-h-[54px] sm:min-h-[68px] border-r border-b border-[#8C6D46]/20 dark:border-[#D9B675]/15 bg-[#EFE9DC]/25 dark:bg-black/15"
                    />
                  );
                }

                const summary = byDate[cell.dateKey];
                const hasLogs = Boolean(summary && summary.sessions?.length > 0);
                const isSelected = selectedDateKey === cell.dateKey;

                // Aggregate pages & minutes per book for this day
                const dayBooks = [];
                if (hasLogs) {
                  const seen = new Map();
                  for (const s of summary.sessions) {
                    const bId = String(s.book?._id || s.book || '');
                    if (!bId) continue;
                    if (!seen.has(bId)) {
                      seen.set(bId, { bookId: bId, pages: 0, minutes: 0 });
                    }
                    const agg = seen.get(bId);
                    agg.pages += s.pagesRead || 0;
                    agg.minutes += s.minutesRead || 0;
                  }
                  dayBooks.push(...seen.values());
                }

                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    disabled={cell.isFuture}
                    onClick={() => {
                      setSelectedDateKey(cell.dateKey);
                      setEditingLogId(null);
                      if (window.innerWidth < 1024) {
                        setIsMobileSheetOpen(true);
                      }
                    }}
                    style={{
                      fontFamily: "'Fira Code', monospace",
                      animation:
                        cell.isToday && !hasLogs ? 'lumosPulse 3s ease-in-out infinite' : undefined
                    }}
                    className={`min-h-[54px] sm:min-h-[68px] p-1 sm:p-1.5 border-r border-b border-[#8C6D46]/20 dark:border-[#D9B675]/15 flex flex-col items-start justify-between text-left transition-colors select-none ${
                      cell.isFuture
                        ? 'bg-transparent text-[#B8A994]/70 dark:text-[#4F473E] cursor-default'
                        : isSelected
                        ? 'bg-[#7C2D36]/[0.11] dark:bg-[#D9B675]/[0.14] ring-1 ring-inset ring-[#7C2D36] dark:ring-[#D9B675] cursor-pointer'
                        : hasLogs
                        ? 'bg-[#7C2D36]/[0.04] dark:bg-[#D9B675]/[0.05] hover:bg-[#7C2D36]/[0.08] dark:hover:bg-[#D9B675]/[0.09] cursor-pointer'
                        : 'hover:bg-[#8C6D46]/[0.06] cursor-pointer'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between">
                      <span
                        className={`text-[10px] sm:text-xs font-bold leading-none ${
                          cell.isToday
                            ? 'px-1 py-0.5 rounded-xs bg-[#8C6D46] dark:bg-[#D9B675] text-[#FAF6EC] dark:text-[#1A100B]'
                            : hasLogs
                            ? 'text-[#7C2D36] dark:text-[#E88B95]'
                            : 'text-[#5C5146] dark:text-[#B8AA96]'
                        }`}
                      >
                        {cell.day}
                      </span>
                      {cell.isToday && (
                        <span className="text-[8px] text-[#8C6D46] dark:text-[#D9B675]">✦</span>
                      )}
                    </div>

                    {/* Per-book pages / minutes inside the day cell */}
                    {dayBooks.length > 0 && (
                      <div className="w-full flex flex-col gap-0.5 mt-auto">
                        {dayBooks.slice(0, 2).map((b) => {
                          const palette =
                            BOOK_DOT_PALETTES[bookColorMap[b.bookId] ?? 0] ||
                            BOOK_DOT_PALETTES[0];
                          const label =
                            b.pages > 0 ? `${b.pages}p` : b.minutes > 0 ? `${b.minutes}m` : '•';
                          return (
                            <div
                              key={b.bookId}
                              className="flex items-center gap-1 text-[8px] sm:text-[9px] font-bold leading-none truncate"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${palette.dot}`} />
                              <span className={`${palette.text} truncate`}>{label}</span>
                            </div>
                          );
                        })}
                        {dayBooks.length > 2 && (
                          <span className="text-[7px] text-[#7A6F62] dark:text-[#9E9180] leading-none">
                            +{dayBooks.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT PAGE (Desktop): Monthly Stats + Selected Day Ruled Ledger */}
        <div className="hidden lg:flex p-6 flex-col gap-5">
          {/* Monthly Stats Summary (Clean editorial ledger block, not KPI boxes) */}
          <div className="pb-4 border-b border-[#8C6D46]/25 dark:border-[#D9B675]/20 flex flex-col gap-2">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8C6D46] dark:text-[#D9B675]"
            >
              ✦ {monthShortName} Chronicle
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <div className="text-2xl font-bold text-[#1E1915] dark:text-[#F7EAD2] leading-none">
                  {monthSummary.activeDays}
                </div>
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] uppercase tracking-wider text-[#7A6F62] dark:text-[#B8AA96] mt-1"
                >
                  Days Read
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#7C2D36] dark:text-[#E88B95] leading-none">
                  {monthSummary.totalPages}
                </div>
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] uppercase tracking-wider text-[#7A6F62] dark:text-[#B8AA96] mt-1"
                >
                  Pages
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#2B4C3F] dark:text-[#6CA88E] leading-none">
                  {monthSummary.totalMinutes}m
                </div>
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] uppercase tracking-wider text-[#7A6F62] dark:text-[#B8AA96] mt-1"
                >
                  Time Read
                </div>
              </div>
            </div>
          </div>

          {/* Selected Day Header */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] block"
              >
                {selectedDateKey === todayKey ? 'Today’s Entries' : 'Day Entries'}
              </span>
              <h3 className="text-2xl font-bold text-[#1E1915] dark:text-[#F7EAD2] leading-tight">
                {formatDisplayDate(selectedDateKey)}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                const firstBookEntry = selectedDayRecord?.sessions?.[0]?.bookEntry || null;
                onOpenQuickLog(firstBookEntry, selectedDateKey);
              }}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="inline-flex items-center gap-1 h-8 px-3 rounded-sm bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#D9B675] dark:hover:bg-[#E8C98A] text-[#FAF6EC] dark:text-[#1A100B] text-[10px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all shrink-0"
            >
              <Plus size={12} strokeWidth={2.8} />
              <span>Log</span>
            </button>
          </div>

          {/* Ruled Ledger Entries (No nested boxes) */}
          {!selectedDayRecord || selectedDayRecord.sessions.length === 0 ? (
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="py-8 text-center space-y-2.5 border-t border-dashed border-[#8C6D46]/30 dark:border-[#D9B675]/20"
            >
              <p className="text-xs text-[#6B6054] dark:text-[#B8AA96]">
                No reading logged on {formatDisplayDate(selectedDateKey)}.
              </p>
              <button
                type="button"
                onClick={() => onOpenQuickLog(null, selectedDateKey)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#7C2D36] text-[#FAF6EC] dark:bg-[#D9B675] dark:text-[#1A100B] text-[10px] font-bold uppercase cursor-pointer"
              >
                <Plus size={12} />
                <span>Log for This Day</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#8C6D46]/20 dark:divide-[#D9B675]/15 border-t border-[#8C6D46]/20 dark:border-[#D9B675]/15">
              {selectedDayRecord.sessions.map((session) => {
                const isEditing = editingLogId === session._id;
                const bId = String(session.book?._id || session.book || '');
                const palette =
                  BOOK_DOT_PALETTES[bookColorMap[bId] ?? 0] || BOOK_DOT_PALETTES[0];

                return (
                  <div key={session._id} className="py-3 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
                          <div className="text-lg font-bold text-[#1E1915] dark:text-[#F7EAD2] truncate leading-tight">
                            {session.book?.title || 'Book'}
                          </div>
                        </div>

                        {!isEditing && (
                          <>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="flex items-center gap-3 text-[11px] font-bold pl-4 text-[#6B6054] dark:text-[#C8B28E]"
                            >
                              {session.minutesRead > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock size={11} />
                                  {session.minutesRead}m
                                </span>
                              )}
                              {session.pagesRead > 0 && (
                                <span className={`inline-flex items-center gap-1 ${palette.text}`}>
                                  <FileText size={11} />
                                  +{session.pagesRead}p
                                  {session.endProgress !== null && ` (p.${session.endProgress})`}
                                </span>
                              )}
                              {session.chaptersRead > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Hash size={11} />
                                  +{session.chaptersRead} ch
                                </span>
                              )}
                            </div>

                            {session.note && (
                              <p className="text-sm italic text-[#5C5146] dark:text-[#C8BCA9] pl-4">
                                “{session.note}”
                              </p>
                            )}
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? setEditingLogId(null) : handleStartEdit(session)
                          }
                          className="p-1.5 text-[#6B5132] hover:text-[#1E1915] dark:text-[#D9B675] dark:hover:text-white cursor-pointer"
                          title={isEditing ? 'Cancel Edit' : 'Edit Session'}
                        >
                          {isEditing ? <X size={13} /> : <Pencil size={13} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(session._id)}
                          disabled={deletingLogId === session._id}
                          className="p-1.5 text-rose-700/75 hover:text-rose-700 dark:text-rose-400/75 dark:hover:text-rose-300 cursor-pointer"
                          title="Delete Session"
                        >
                          {deletingLogId === session._id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Trash2 size={13} />
                          )}
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="pl-4 pt-1 space-y-2"
                      >
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96]">
                              Minutes
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={editForm.minutesRead}
                              onChange={(e) =>
                                setEditForm((f) => ({ ...f, minutesRead: e.target.value }))
                              }
                              className="px-2 py-1 rounded-sm bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] outline-none"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96]">
                              Pages Read
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={editForm.pagesRead}
                              onChange={(e) =>
                                setEditForm((f) => ({ ...f, pagesRead: e.target.value }))
                              }
                              className="px-2 py-1 rounded-sm bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] outline-none"
                            />
                          </label>
                        </div>
                        <label className="flex flex-col gap-1">
                          <span className="text-[9px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96]">
                            Note
                          </span>
                          <input
                            type="text"
                            maxLength={500}
                            value={editForm.note}
                            onChange={(e) => setEditForm((f) => ({ ...f, note: e.target.value }))}
                            className="px-2 py-1 rounded-sm bg-[#F3EFE6] dark:bg-[#141210] border border-[#CBBFA8] dark:border-[#3A322B] text-xs text-[#1E1915] dark:text-[#F4EFE6] outline-none"
                          />
                        </label>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingLogId(null)}
                            className="px-2.5 py-1 text-[10px] font-bold uppercase text-[#6B6054] dark:text-[#B8AA96] cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={isSavingEdit}
                            onClick={() => handleSaveEdit(session._id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-[#2B4C3F] dark:bg-[#6CA88E] text-[#FAF6EC] dark:text-zinc-950 text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50"
                          >
                            {isSavingEdit ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <Check size={11} />
                            )}
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET: Selected Day Ledger (only on < lg when a date is tapped) */}
      {isMobileSheetOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[95] lg:hidden flex items-end justify-center bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setIsMobileSheetOpen(false)}
          >
            <div
              className="w-full max-h-[82dvh] bg-[#FAF6EC] dark:bg-[#18110C] border-t border-[#8C6D46]/40 dark:border-[#D9B675]/30 rounded-t-2xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-[#CBBFA8] dark:bg-[#4A3F35]" />
              </div>

              <div className="px-4 py-2.5 border-b border-[#8C6D46]/25 dark:border-[#D9B675]/20 flex items-center justify-between gap-2 shrink-0">
                <div>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] block"
                  >
                    {selectedDateKey === todayKey ? 'Today’s Entries' : 'Day Entries'}
                  </span>
                  <h3 className="text-lg font-bold text-[#1E1915] dark:text-[#F7EAD2] leading-tight">
                    {formatDisplayDate(selectedDateKey)}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const firstBookEntry = selectedDayRecord?.sessions?.[0]?.bookEntry || null;
                      setIsMobileSheetOpen(false);
                      onOpenQuickLog(firstBookEntry, selectedDateKey);
                    }}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="inline-flex items-center gap-1 h-8 px-3 rounded-sm bg-[#7C2D36] dark:bg-[#D9B675] text-[#FAF6EC] dark:text-[#1A100B] text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <Plus size={12} strokeWidth={2.8} />
                    <span>Log</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMobileSheetOpen(false)}
                    className="w-8 h-8 rounded-full border border-[#CBBFA8] dark:border-[#3A322B] flex items-center justify-center text-[#6B6054] dark:text-[#B8AA96] cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="px-4 py-2 overflow-y-auto divide-y divide-[#8C6D46]/20 dark:divide-[#D9B675]/15 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
                {!selectedDayRecord || selectedDayRecord.sessions.length === 0 ? (
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="py-8 text-center space-y-2.5"
                  >
                    <p className="text-xs text-[#6B6054] dark:text-[#B8AA96]">
                      No reading logged on {formatDisplayDate(selectedDateKey)}.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileSheetOpen(false);
                        onOpenQuickLog(null, selectedDateKey);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#7C2D36] text-[#FAF6EC] dark:bg-[#D9B675] dark:text-[#1A100B] text-[10px] font-bold uppercase cursor-pointer"
                    >
                      <Plus size={12} />
                      <span>Log for This Day</span>
                    </button>
                  </div>
                ) : (
                  selectedDayRecord.sessions.map((session) => {
                    const bId = String(session.book?._id || session.book || '');
                    const palette =
                      BOOK_DOT_PALETTES[bookColorMap[bId] ?? 0] || BOOK_DOT_PALETTES[0];
                    return (
                      <div key={session._id} className="py-3 flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${palette.dot}`} />
                            <div className="text-base font-bold text-[#1E1915] dark:text-[#F7EAD2] truncate">
                              {session.book?.title || 'Book'}
                            </div>
                          </div>
                          <div
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="flex items-center gap-3 text-[10px] font-bold pl-4 text-[#6B6054] dark:text-[#C8B28E]"
                          >
                            {session.minutesRead > 0 && (
                              <span className="inline-flex items-center gap-1">
                                <Clock size={10} />
                                {session.minutesRead}m
                              </span>
                            )}
                            {session.pagesRead > 0 && (
                              <span className={`inline-flex items-center gap-1 ${palette.text}`}>
                                <FileText size={10} />
                                +{session.pagesRead}p
                                {session.endProgress !== null && ` (p.${session.endProgress})`}
                              </span>
                            )}
                          </div>
                          {session.note && (
                            <p className="text-sm italic text-[#5C5146] dark:text-[#C8BCA9] pl-4">
                              “{session.note}”
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteLog(session._id)}
                          disabled={deletingLogId === session._id}
                          className="p-1.5 text-rose-700/75 dark:text-rose-400/75 cursor-pointer shrink-0"
                        >
                          {deletingLogId === session._id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Trash2 size={12} />
                          )}
                        </button>
                      </div>
                    );
                  })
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
