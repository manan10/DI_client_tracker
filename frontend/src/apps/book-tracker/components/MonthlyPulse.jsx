import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import { getLocalTodayKey } from '../utils/dateUtils';

const formatDisplayDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });
};

const formatShortDate = (dateKey) => {
  if (!dateKey) return '';
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
};

const MonthlyPulse = ({
  selectedDateKey,
  onSelectDateKey,
  onOpenQuickLog,
  refreshTrigger = 0,
  onLogsChanged,
  onCalendarDataChange
}) => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);
  const [currentMonth, setCurrentMonth] = useState(() => todayKey.slice(0, 7));
  const [calendarData, setCalendarData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [deletingLogId, setDeletingLogId] = useState(null);
  const [editingLogId, setEditingLogId] = useState(null);
  const [editForm, setEditForm] = useState({ minutesRead: '', pagesRead: '', note: '' });
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const rulerRef = useRef(null);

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
      toast.error('Could not load reading chronicle');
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
        onSelectDateKey(todayKey);
      } else {
        onSelectDateKey(`${nextMonth}-01`);
      }
    },
    [currentMonth, todayKey, onSelectDateKey]
  );

  const monthTitle = useMemo(() => {
    const [y, m] = currentMonth.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }, [currentMonth]);

  const byDate = calendarData?.byDate || {};
  const monthSummary = calendarData?.monthSummary || {
    activeDays: 0,
    totalSessions: 0,
    totalPages: 0,
    totalMinutes: 0
  };
  const streak = calendarData?.streak || { currentStreak: 0, longestStreak: 0 };

  // Build every day of the active month for the Ink-Bar Ruler
  const monthDays = useMemo(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();
    const list = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateKey = `${currentMonth}-${String(d).padStart(2, '0')}`;
      const weekday = new Date(year, month - 1, d).toLocaleDateString('en-US', {
        weekday: 'narrow'
      });
      const record = byDate[dateKey] || null;
      const pages = record?.totalPages || 0;
      const mins = record?.totalMinutes || 0;
      list.push({
        day: d,
        dateKey,
        weekday,
        isToday: dateKey === todayKey,
        isFuture: dateKey > todayKey,
        pages,
        mins,
        hasLogs: Boolean(record && record.sessions?.length > 0)
      });
    }
    return list;
  }, [currentMonth, byDate, todayKey]);

  const maxDayPages = useMemo(() => {
    const maxVal = monthDays.reduce((acc, item) => Math.max(acc, item.pages || 0), 0);
    return Math.max(maxVal, 20);
  }, [monthDays]);

  const recentActiveDays = useMemo(() => {
    return Object.entries(byDate)
      .filter(([, rec]) => rec?.sessions?.length > 0)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 4);
  }, [byDate]);

  // Auto-center selected day in mobile/horizontal ruler
  useEffect(() => {
    const container = rulerRef.current;
    if (!container) return;
    const activeEl = container.querySelector('[data-selected="true"]');
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedDateKey, currentMonth, isLoading]);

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
    <section className="w-full flex flex-col gap-6">
      {/* 1. EDITORIAL MONTH HEADER + SHARP INK LEDGER RULE */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#2A1F18] tracking-tight truncate">
              {monthTitle}
            </h2>
            {(currentMonth !== todayKey.slice(0, 7) || selectedDateKey !== todayKey) && (
              <button
                type="button"
                onClick={() => {
                  setCurrentMonth(todayKey.slice(0, 7));
                  onSelectDateKey(todayKey);
                }}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-wider text-[#7C2D36] underline underline-offset-4 cursor-pointer shrink-0"
              >
                Jump to Today
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="w-8 h-8 rounded-full border border-[#2A1F18]/20 bg-[#FFFEFA] hover:border-[#7C2D36] flex items-center justify-center text-[#2A1F18] cursor-pointer transition-colors"
              title="Previous Month"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              disabled={currentMonth >= todayKey.slice(0, 7)}
              className="w-8 h-8 rounded-full border border-[#2A1F18]/20 bg-[#FFFEFA] hover:border-[#7C2D36] flex items-center justify-center text-[#2A1F18] disabled:opacity-30 cursor-pointer transition-colors"
              title="Next Month"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Sharp Editorial Stats Strip */}
        <div
          style={{ fontFamily: "'Fira Code', monospace" }}
          className="grid grid-cols-4 gap-2 py-3 border-y border-[#2A1F18]/20"
        >
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C]">Streak</span>
            <span className="text-sm sm:text-base font-bold text-[#7C2D36] inline-flex items-center gap-1">
              <Flame size={12} />
              {streak.currentStreak}d
              {streak.longestStreak > 0 && (
                <span className="hidden sm:inline text-xs font-normal text-[#6B5A4C]">
                  / {streak.longestStreak}d
                </span>
              )}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C]">Days Read</span>
            <span className="text-sm sm:text-base font-bold text-[#2A1F18]">
              {monthSummary.activeDays}d
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C]">Pages</span>
            <span className="text-sm sm:text-base font-bold text-[#2A1F18]">
              {monthSummary.totalPages}p
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-wider text-[#6B5A4C]">Time</span>
            <span className="text-sm sm:text-base font-bold text-[#2A1F18]">
              {monthSummary.totalMinutes}m
            </span>
          </div>
        </div>
      </div>

      {/* 2. THE READING SPINE — 31-DAY INK-BAR RULER */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#6B5A4C]"
          >
            Daily Ink Pulse · Tap any day
          </span>
          {isLoading && <Loader2 size={13} className="text-[#7C2D36] animate-spin" />}
        </div>

        <div
          ref={rulerRef}
          className="flex lg:grid lg:grid-cols-[repeat(auto-fit,minmax(24px,1fr))] items-end gap-1.5 sm:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar pt-3 pb-2 px-1 border-b border-[#2A1F18]/20"
        >
          {monthDays.map((cell) => {
            const isSelected = selectedDateKey === cell.dateKey;
            const heightPct = cell.hasLogs
              ? Math.max(26, Math.min(100, Math.round((cell.pages / maxDayPages) * 100)))
              : cell.isToday
              ? 18
              : 10;

            return (
              <button
                key={cell.dateKey}
                type="button"
                data-selected={isSelected ? 'true' : 'false'}
                disabled={cell.isFuture}
                onClick={() => {
                  if (!cell.isFuture) {
                    onSelectDateKey(cell.dateKey);
                    setEditingLogId(null);
                  }
                }}
                className={`group relative flex flex-col items-center shrink-0 w-9 lg:w-auto gap-1 select-none transition-all ${
                  cell.isFuture ? 'opacity-25 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                {/* Floating page count on active days */}
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className={`text-[8.5px] font-bold leading-none h-3 flex items-center ${
                    isSelected
                      ? 'text-[#7C2D36]'
                      : cell.hasLogs
                      ? 'text-[#7C2D36]/85'
                      : 'text-transparent'
                  }`}
                >
                  {cell.hasLogs ? (cell.pages > 0 ? `${cell.pages}p` : `${cell.mins}m`) : ''}
                </span>

                {/* Vertical Ink Bar */}
                <div className="w-full h-11 sm:h-14 flex items-end justify-center">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-3 sm:w-3.5 rounded-t-sm transition-all duration-300 ${
                      isSelected
                        ? 'bg-[#2A1F18] ring-2 ring-[#7C2D36] ring-offset-2 ring-offset-[#FCF8EE]'
                        : cell.hasLogs
                        ? 'bg-[#7C2D36] group-hover:bg-[#5A1D24]'
                        : cell.isToday
                        ? 'bg-[#2A1F18]/40'
                        : 'bg-[#D8CBB6] group-hover:bg-[#7C2D36]/50'
                    }`}
                  />
                </div>

                {/* Day Number + Weekday */}
                <div className="flex flex-col items-center leading-none">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isSelected
                        ? 'bg-[#7C2D36] text-[#FAF6EC]'
                        : cell.isToday
                        ? 'text-[#7C2D36] underline underline-offset-2'
                        : 'text-[#2A1F18]'
                    }`}
                  >
                    {cell.day}
                  </span>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[8px] text-[#8C7A68] mt-0.5"
                  >
                    {cell.weekday}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. THE DAY'S CHRONICLE */}
      <div className="relative pl-4 sm:pl-6 py-1 border-l-2 border-[#7C2D36] flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7C2D36] block"
            >
              {selectedDateKey === todayKey ? 'Today’s Chronicle' : 'Past Day Chronicle'}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#2A1F18] leading-tight">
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
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-[10px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all shrink-0"
          >
            <Plus size={12} strokeWidth={2.8} />
            <span>Log for {formatShortDate(selectedDateKey)}</span>
          </button>
        </div>

        {!selectedDayRecord || selectedDayRecord.sessions.length === 0 ? (
          <div className="py-3 flex flex-col gap-4">
            <p className="text-base italic text-[#6B5A4C]">
              No reading sessions recorded on {formatShortDate(selectedDateKey)}.
            </p>

            {recentActiveDays.length > 0 && (
              <div className="flex flex-col gap-2">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8C7A68]"
                >
                  Recent Active Days
                </span>
                <div className="flex flex-wrap gap-2">
                  {recentActiveDays.map(([dateKey, rec]) => (
                    <button
                      key={dateKey}
                      type="button"
                      onClick={() => onSelectDateKey(dateKey)}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFEFA] border border-[#2A1F18]/20 hover:border-[#7C2D36] text-[10.5px] text-[#2A1F18] cursor-pointer transition-colors"
                    >
                      <span className="font-bold text-[#7C2D36]">{formatShortDate(dateKey)}</span>
                      <span className="text-[#6B5A4C]">
                        {rec.totalPages > 0
                          ? `${rec.totalPages}p`
                          : `${rec.totalMinutes || 0}m`}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[#D8CBB6]">
            {selectedDayRecord.sessions.map((session) => {
              const isEditing = editingLogId === session._id;

              return (
                <div key={session._id} className="py-3.5 first:pt-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-lg font-bold text-[#2A1F18] truncate">
                        {session.book?.title || 'Book'}
                      </div>

                      <div
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="flex items-center gap-2 flex-wrap text-[10.5px] text-[#6B5A4C]"
                      >
                        {session.pagesRead > 0 && (
                          <span className="font-bold text-[#7C2D36]">
                            +{session.pagesRead} pages
                          </span>
                        )}
                        {session.endProgress != null && (
                          <span>(p. {session.endProgress})</span>
                        )}
                        {session.minutesRead > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={10} />
                            {session.minutesRead}m
                          </span>
                        )}
                      </div>

                      {session.note && (
                        <p className="text-sm italic text-[#5C493C] leading-snug pt-0.5">
                          “{session.note}”
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingLogId(null) : handleStartEdit(session)
                        }
                        className="p-1.5 rounded-md text-[#6B5A4C] hover:text-[#7C2D36] hover:bg-[#FCF8EE] cursor-pointer"
                        title="Edit entry"
                      >
                        {isEditing ? <X size={14} /> : <Pencil size={13} />}
                      </button>
                      <button
                        type="button"
                        disabled={deletingLogId === session._id}
                        onClick={() => handleDeleteLog(session._id)}
                        className="p-1.5 rounded-md text-[#6B5A4C] hover:text-[#7C2D36] hover:bg-[#FCF8EE] cursor-pointer disabled:opacity-40"
                        title="Delete entry"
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
                    <div className="p-3 rounded-xl bg-[#FCF8EE] border border-[#D8CBB6] flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] font-bold uppercase text-[#6B5A4C] block mb-1"
                          >
                            Pages Read
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={editForm.pagesRead}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, pagesRead: e.target.value }))
                            }
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="w-full h-9 px-3 text-xs bg-[#FFFEFA] border border-[#D8CBB6] rounded-lg text-[#2A1F18] focus:outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15"
                          />
                        </div>
                        <div>
                          <label
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="text-[9px] font-bold uppercase text-[#6B5A4C] block mb-1"
                          >
                            Minutes
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={editForm.minutesRead}
                            onChange={(e) =>
                              setEditForm((prev) => ({ ...prev, minutesRead: e.target.value }))
                            }
                            style={{ fontFamily: "'Fira Code', monospace" }}
                            className="w-full h-9 px-3 text-xs bg-[#FFFEFA] border border-[#D8CBB6] rounded-lg text-[#2A1F18] focus:outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15"
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Session note..."
                        value={editForm.note}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, note: e.target.value }))
                        }
                        className="w-full h-9 px-3 text-xs bg-[#FFFEFA] border border-[#D8CBB6] rounded-lg text-[#2A1F18] focus:outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingLogId(null)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="px-2.5 py-1 text-[10px] font-bold uppercase text-[#6B5A4C] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isSavingEdit}
                          onClick={() => handleSaveEdit(session._id)}
                          style={{ fontFamily: "'Fira Code', monospace" }}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#7C2D36] text-[#FAF6EC] text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50"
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
    </section>
  );
};

export default MonthlyPulse;
