import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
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
  const [isLoading, setIsLoading] = useState(true);

  const [isBookDrawerOpen, setIsBookDrawerOpen] = useState(false);
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [quickLogBookId, setQuickLogBookId] = useState(null);
  const [quickLogDateKey, setQuickLogDateKey] = useState(null);
  const [calendarRefreshTrigger, setCalendarRefreshTrigger] = useState(0);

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
      toast.error('Could not load reading calendar');
    } finally {
      setIsLoading(false);
    }
  }, [request]);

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
    setCalendarRefreshTrigger((n) => n + 1);
    fetchCalendarData();
  };

  return (
    <div
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      className="min-h-screen bg-[#F3EFE6] dark:bg-[#11100F] text-[#1E1915] dark:text-[#F4EFE6] selection:bg-[#7C2D36]/15 selection:text-[#1E1915] dark:selection:bg-[#E88B95]/25 dark:selection:text-white transition-colors duration-300 pb-28 lg:pb-16 relative overflow-x-hidden"
    >
      {/* Enchanted Candlelight Glow, Ink Reveal & Floating Library Dust Motes */}
      <style>{`
        @keyframes floatMote {
          0%, 100% {
            transform: translateY(0px) translateX(0px) scale(0.85);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-28px) translateX(10px) scale(1.25);
            opacity: 0.85;
          }
        }
        @keyframes candlePulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 0.8; }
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
        @keyframes starTwinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.8) rotate(0deg); }
          50% { opacity: 0.9; transform: scale(1.15) rotate(15deg); }
        }
      `}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          style={{ animation: 'candlePulse 6s ease-in-out infinite' }}
          className="absolute -top-32 left-1/4 w-[320px] sm:w-[520px] h-[260px] sm:h-[360px] rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.18)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,182,117,0.11)_0%,transparent_70%)] blur-2xl"
        />
        <div
          style={{ animation: 'candlePulse 7.5s ease-in-out 1.5s infinite' }}
          className="absolute top-1/3 right-1/6 w-[280px] sm:w-[440px] h-[240px] sm:h-[320px] rounded-full bg-[radial-gradient(circle,rgba(124,45,54,0.09)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(217,119,130,0.08)_0%,transparent_70%)] blur-2xl"
        />
        {[
          { left: '8%', top: '18%', size: 'w-1.5 h-1.5', dur: '6.5s', delay: '0s' },
          { left: '19%', top: '52%', size: 'w-1 h-1', dur: '8.5s', delay: '1.2s' },
          { left: '34%', top: '26%', size: 'w-1 h-1', dur: '7.2s', delay: '2.1s' },
          { left: '48%', top: '34%', size: 'w-1.5 h-1.5', dur: '8s', delay: '0.8s' },
          { left: '64%', top: '20%', size: 'w-1 h-1', dur: '9s', delay: '0.4s' },
          { left: '72%', top: '54%', size: 'w-1.5 h-1.5', dur: '7s', delay: '1.6s' },
          { left: '88%', top: '28%', size: 'w-1.5 h-1.5', dur: '7.5s', delay: '1.1s' },
          { left: '92%', top: '68%', size: 'w-1 h-1', dur: '8.2s', delay: '2.4s' }
        ].map((mote, i) => (
          <span
            key={i}
            style={{
              left: mote.left,
              top: mote.top,
              animation: `floatMote ${mote.dur} ease-in-out ${mote.delay} infinite`
            }}
            className={`absolute ${mote.size} rounded-full bg-[#D9B675]/70 dark:bg-[#E6CFA8]/50 shadow-[0_0_8px_rgba(217,182,117,0.75)]`}
          />
        ))}
      </div>

      <BookNavbar
        onOpenAddBook={() => setIsBookDrawerOpen(true)}
        onOpenQuickLog={() => handleOpenQuickLog(null, todayKey)}
        primaryActionLabel="Add Book"
      />

      <main className="relative z-10 w-full max-w-[1440px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-2.5 sm:pt-6 flex flex-col gap-4 sm:gap-6">
        {/* Centered Bookplate Title Masthead */}
        <div
          style={{ animation: 'inkReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) both' }}
          className="w-full max-w-2xl mx-auto text-center flex flex-col items-center gap-1.5 sm:gap-2 pt-2 sm:pt-4 select-none px-2"
        >
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-[260px] sm:max-w-xs">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-60" />
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] sm:tracking-[0.24em] shrink-0 flex items-center gap-1.5"
            >
              <span style={{ animation: 'starTwinkle 4s ease-in-out infinite' }}>✦</span>
              <span>Ex Libris</span>
              <span style={{ animation: 'starTwinkle 4s ease-in-out 2s infinite' }}>✦</span>
            </span>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-60" />
          </div>

          <h1 className="text-[26px] sm:text-[42px] font-bold uppercase tracking-[0.05em] sm:tracking-[0.06em] leading-tight sm:leading-none text-[#2A1F18] dark:text-[#F4EFE6]">
            The Reading Almanac
          </h1>

          <div className="flex items-center justify-center gap-2.5 sm:gap-3 text-[#8C6D46] dark:text-[#D9B675] w-full max-w-md pt-0.5">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-current opacity-50" />
            <p
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className="text-[13px] sm:text-[16px] italic text-[#6B6054] dark:text-[#C8BCA9] leading-snug"
            >
              Daily Pages, Streaks &amp; Enchanted Chronicle
            </p>
            <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-current opacity-50" />
          </div>
        </div>

        {/* Habit Calendar Content */}
        {isLoading && entries.length === 0 ? (
          <div className="w-full h-72 flex flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="text-[#7C2D36] dark:text-[#E88B95] animate-spin" />
            <p
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-xs font-semibold uppercase tracking-widest text-[#6B6054] dark:text-[#C8BCA9]"
            >
              Opening Reading Ledger...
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
