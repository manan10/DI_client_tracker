import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Flame, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';
import BookNavbar from '../components/BookNavbar';
import ReadingCalendar from '../components/ReadingCalendar';
import QuickLogModal from '../components/QuickLogModal';
import AddBookModal from '../components/AddBookModal';

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const Calendar = () => {
  const { request } = useApi();
  const todayKey = useMemo(() => getLocalTodayKey(), []);

  const [entries, setEntries] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);
  const [calendarRefreshTrigger, setCalendarRefreshTrigger] = useState(0);

  const fetchCalendarData = useCallback(async () => {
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
      console.error('Failed to load calendar data:', err);
      toast.error('Could not load reading calendar');
    } finally {
      setIsLoading(false);
    }
  }, [request, todayKey]);

  useEffect(() => {
    fetchCalendarData();
  }, [fetchCalendarData]);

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
    fetchCalendarData();
  };

  const streak = stats?.streak || {
    currentStreak: 0,
    longestStreak: 0,
    readToday: false
  };

  return (
    <div
      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
      className="min-h-screen bg-[#FAF9F6] dark:bg-[#121316] text-zinc-950 dark:text-zinc-100 selection:bg-[#7C2D36]/15 selection:text-zinc-950 dark:selection:bg-[#D97782]/25 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-16"
    >
      <BookNavbar
        onOpenAddBook={() => setIsBookDrawerOpen(true)}
        onOpenQuickLog={() => handleOpenQuickLog(null, todayKey)}
        primaryActionLabel="Add Book"
      />

      <main className="w-full max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-12 pt-4 sm:pt-6 flex flex-col gap-5 sm:gap-6">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2 sm:pt-4 pb-3 border-b border-zinc-300/90 dark:border-zinc-800">
          <div className="space-y-1.5 max-w-2xl min-w-0">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.02em] leading-none text-zinc-950 dark:text-zinc-50">
              Reading{' '}
              <span className="italic font-semibold text-[#7C2D36] dark:text-[#D97782]">
                Calendar
              </span>
            </h1>
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl"
            >
              Daily reading log and habit ledger to keep your streak unbroken.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 self-start md:self-end">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    streak.readToday ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-amber-500 animate-pulse'
                  }`}
                />
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Streak
                </span>
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-sm font-bold tabular-nums text-zinc-950 dark:text-zinc-50"
                >
                  {streak.currentStreak}d
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#7C2D36] dark:bg-[#D97782]" />
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
                >
                  Best
                </span>
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-sm font-bold tabular-nums text-[#7C2D36] dark:text-[#D97782]"
                >
                  {streak.longestStreak}d
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleOpenQuickLog(null, todayKey)}
              style={{ fontFamily: "'Fira Code', monospace" }}
              className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                streak.readToday
                  ? 'bg-emerald-500/10 border-emerald-600/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white'
                  : 'bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#D97782] dark:hover:bg-[#E28A94] border-[#7C2D36] dark:border-[#D97782] text-[#FAF9F6] dark:text-zinc-950 shadow-xs'
              }`}
            >
              <Flame size={13} />
              <span>{streak.readToday ? 'Logged Today' : 'Log Today'}</span>
            </button>
          </div>
        </div>

        {/* Habit Calendar Content */}
        {isLoading && entries.length === 0 ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="text-[#7C2D36] dark:text-[#D97782] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-zinc-600 dark:text-zinc-400"
            >
              Loading Reading Calendar...
            </p>
          </div>
        ) : (
          <ReadingCalendar
            onOpenQuickLog={handleOpenQuickLog}
            refreshTrigger={calendarRefreshTrigger}
            onLogsChanged={fetchCalendarData}
          />
        )}
      </main>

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
        onClose={() => setIsBookDrawerOpen(false)}
        initialEntry={null}
        onSaved={fetchCalendarData}
      />
    </div>
  );
};

export default Calendar;
