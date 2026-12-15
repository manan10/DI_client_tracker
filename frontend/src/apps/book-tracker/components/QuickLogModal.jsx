import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  Check,
  Loader2,
  Flame,
  Clock,
  FileText,
  ChevronDown,
  CheckCircle2,
  Calendar,
  BookMarked
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const MINUTE_PRESETS = [10, 15, 20, 30, 45, 60];

const getLocalTodayKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const QuickLogModal = ({
  isOpen,
  onClose,
  entries = [],
  initialBookEntryId = null,
  initialDateKey = null,
  onLogged
}) => {
  const { request, loading } = useApi();

  const [selectedEntryId, setSelectedEntryId] = useState('');
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const pickerRef = useRef(null);

  const [dateKey, setDateKey] = useState(getLocalTodayKey());
  const [minutes, setMinutes] = useState('20');
  const [reachedPage, setReachedPage] = useState('');
  const [note, setNote] = useState('');
  const [markFinished, setMarkFinished] = useState(false);

  // Strictly filter to books currently marked as READING
  const readingBooks = useMemo(() => {
    return entries
      .filter((e) => e.status === 'READING')
      .sort((a, b) => (a.book?.title || '').localeCompare(b.book?.title || ''));
  }, [entries]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setIsBookPickerOpen(false);
      }
    };
    if (isBookPickerOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isBookPickerOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const today = getLocalTodayKey();
    setDateKey(initialDateKey || today);
    setNote('');
    setMarkFinished(false);
    setMinutes('20');

    const validInitial = readingBooks.find((e) => e._id === initialBookEntryId);
    const defaultBook = validInitial || readingBooks[0] || null;
    setSelectedEntryId(defaultBook?._id || '');
    setReachedPage(defaultBook?.currentPage ? String(defaultBook.currentPage) : '');
  }, [isOpen, initialBookEntryId, initialDateKey, readingBooks]);

  const selectedEntry = useMemo(
    () => readingBooks.find((e) => e._id === selectedEntryId) || null,
    [readingBooks, selectedEntryId]
  );

  const handleSelectBook = (entry) => {
    setSelectedEntryId(entry._id);
    setReachedPage(entry.currentPage ? String(entry.currentPage) : '');
    setIsBookPickerOpen(false);
  };

  // Calculate live pages gained from reachedPage vs previous currentPage
  const pageDeltaPreview = useMemo(() => {
    if (!selectedEntry) return null;
    const prevPage = selectedEntry.currentPage || 0;
    const targetPage = Number(reachedPage);
    if (!reachedPage || isNaN(targetPage) || targetPage <= 0) return null;
    if (targetPage > prevPage) {
      return `p. ${prevPage} → p. ${targetPage} (+${targetPage - prevPage} pages)`;
    }
    if (targetPage === prevPage) {
      return `Staying at p. ${prevPage}`;
    }
    return `Updating to p. ${targetPage}`;
  }, [selectedEntry, reachedPage]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEntryId || !selectedEntry) {
      toast.error('Select a Currently Reading book first');
      return;
    }

    const minsNum = Number(minutes) || 0;
    const targetPageNum = Number(reachedPage) || 0;
    const prevPage = selectedEntry.currentPage || 0;
    const hasPageProgress = targetPageNum > prevPage;

    if (minsNum <= 0 && !hasPageProgress && !markFinished) {
      toast.error('Enter minutes read or a new page number reached');
      return;
    }

    const todayKey = getLocalTodayKey();

    try {
      // 1. If a new page number was reached, log via PAGES + ABSOLUTE so currentPage & pagesRead sync cleanly
      // 2. If only minutes were entered, log via MINUTES
      let primaryRes = null;

      if (hasPageProgress) {
        primaryRes = await request('/books/logs', 'POST', {
          bookEntryId: selectedEntryId,
          dateKey: dateKey || todayKey,
          todayKey,
          unit: 'PAGES',
          entryMode: 'ABSOLUTE',
          value: targetPageNum,
          note: note.trim(),
          markFinished
        });

        // Also record minutes on the same session if entered
        if (minsNum > 0 && primaryRes?.success) {
          await request('/books/logs', 'POST', {
            bookEntryId: selectedEntryId,
            dateKey: dateKey || todayKey,
            todayKey,
            unit: 'MINUTES',
            entryMode: 'DELTA',
            value: minsNum,
            note: ''
          });
        }
      } else {
        primaryRes = await request('/books/logs', 'POST', {
          bookEntryId: selectedEntryId,
          dateKey: dateKey || todayKey,
          todayKey,
          unit: 'MINUTES',
          entryMode: 'DELTA',
          value: Math.max(1, minsNum),
          note: note.trim(),
          markFinished
        });
      }

      if (primaryRes?.success && primaryRes?.data) {
        const streakCount = primaryRes.data.streak?.currentStreak || 1;
        const summaryParts = [];
        if (minsNum > 0) summaryParts.push(`${minsNum} mins`);
        if (hasPageProgress) summaryParts.push(`Reached p.${targetPageNum}`);

        toast.success(`Streak active: ${streakCount} day${streakCount === 1 ? '' : 's'}!`, {
          description: `${selectedEntry.book?.title} • ${summaryParts.join(' • ')}`
        });

        if (primaryRes.data.reachedTotalPages && !markFinished) {
          toast.info(`You reached the end of "${selectedEntry.book?.title}"! Open Edit to mark Finished & rate it.`);
        }

        if (typeof onLogged === 'function') onLogged(primaryRes.data);
        if (typeof onClose === 'function') onClose();
      } else {
        toast.error(primaryRes?.message || 'Could not log reading session');
      }
    } catch (err) {
      console.error('Quick log failed:', err);
      toast.error(err.message || 'Failed to log reading');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-stretch sm:justify-end bg-[#120D09]/70 dark:bg-black/80 backdrop-blur-sm select-none animate-in fade-in duration-200"
      style={{
        '--font-sans': "'Cormorant Garamond', Georgia, serif",
        '--font-mono': "'Fira Code', monospace",
        fontFamily: "'Cormorant Garamond', Georgia, serif"
      }}
      onClick={onClose}
    >
      <style>{`
        @keyframes drawerSlideRight {
          0% { opacity: 0; transform: translateX(28px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes drawerRiseUp {
          0% { opacity: 0; transform: translateY(28px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes folioSection {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div
        className="w-full sm:w-[460px] bg-[#FAF6EC] dark:bg-[#191613] border-t sm:border-t-0 sm:border-l border-[#CBBFA8] dark:border-[#3A322B] shadow-[0_-12px_40px_rgba(0,0,0,0.3)] sm:shadow-[-16px_0_48px_rgba(18,12,6,0.35)] flex flex-col max-h-[92dvh] sm:max-h-screen rounded-t-xl sm:rounded-none text-[#1E1915] dark:text-[#F4EFE6] overflow-hidden relative animate-[drawerRiseUp_260ms_cubic-bezier(0.22,1,0.36,1)_both] sm:animate-[drawerSlideRight_280ms_cubic-bezier(0.22,1,0.36,1)_both]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#7C2D36] dark:via-[#E88B95] to-transparent pointer-events-none z-30" />

        {/* HEADER */}
        <div className="shrink-0 border-b border-[#E5DEC9] dark:border-[#2C2722] bg-[#F3EFE6] dark:bg-[#141210] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-1">
            <div className="w-12 h-1.5 bg-[#CBBFA8] dark:bg-[#4A3F35] rounded-full" />
          </div>

          <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 border border-[#7C2D36]/30 dark:border-[#E88B95]/30 flex items-center justify-center text-[#7C2D36] dark:text-[#E88B95] shrink-0 shadow-[0_0_12px_rgba(124,45,54,0.12)]">
                <Flame size={17} strokeWidth={2.2} className="animate-pulse" />
              </div>

              <div className="flex flex-col text-left min-w-0">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8C6D46] dark:text-[#D9B675] leading-none"
                >
                  ✦ Enchanted Chronicle
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-tight truncate mt-0.5">
                  Quick Check-In
                </h2>
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                >
                  Log minutes &amp; page reached to lock your streak
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FAF6EC] dark:bg-[#191613] text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-white border border-[#CBBFA8] dark:border-[#3A322B] active:scale-95 transition-all flex items-center justify-center cursor-pointer shrink-0"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* FORM BODY */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-5 space-y-4 text-left"
        >
          {/* 1. Currently Reading Book Selector */}
          <div
            style={{ animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 40ms both' }}
            className="space-y-1.5 relative z-30"
            ref={pickerRef}
          >
            <div className="flex items-center justify-between gap-2">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] flex items-center gap-1.5"
              >
                <BookMarked size={12} className="text-[#7C2D36] dark:text-[#E88B95]" />
                <span>Currently Reading ({readingBooks.length})</span>
              </label>
              {selectedEntry && (
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#7C2D36] dark:text-[#E88B95] font-bold shrink-0"
                >
                  Last at p. {selectedEntry.currentPage || 0}
                  {selectedEntry.book?.totalPages ? ` / ${selectedEntry.book.totalPages}` : ''}
                </span>
              )}
            </div>

            {readingBooks.length === 0 ? (
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="p-3.5 rounded-lg bg-[#8C6D46]/10 border border-[#8C6D46]/35 text-xs text-[#6B5132] dark:text-[#D9B675] space-y-1"
              >
                <div className="font-bold uppercase">No books in &ldquo;Currently Reading&rdquo;</div>
                <p className="text-[11px] opacity-90">
                  Move a book from Backlog to Reading first so you can log daily sessions on it.
                </p>
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsBookPickerOpen((prev) => !prev)}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-lg bg-[#FBF7EE] dark:bg-[#12100E] border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isBookPickerOpen
                      ? 'border-[#7C2D36] dark:border-[#E88B95]'
                      : 'border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#8C6D46] dark:hover:border-[#D9B675]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-base sm:text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6] truncate leading-tight">
                      {selectedEntry?.book?.title}
                    </div>
                    <div
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="text-[10px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                    >
                      {selectedEntry?.book?.author}
                    </div>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`text-[#8C6D46] dark:text-[#D9B675] shrink-0 transition-transform ${
                      isBookPickerOpen ? 'rotate-180 text-[#7C2D36] dark:text-[#E88B95]' : ''
                    }`}
                  />
                </button>

                {isBookPickerOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] max-h-52 overflow-y-auto no-scrollbar rounded-lg bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] shadow-2xl p-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {readingBooks.map((entry) => {
                      const isSelected = entry._id === selectedEntryId;
                      return (
                        <button
                          key={entry._id}
                          type="button"
                          onClick={() => handleSelectBook(entry)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95]'
                              : 'hover:bg-[#F3EFE6] dark:hover:bg-[#141210] text-[#1E1915] dark:text-[#F4EFE6]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm sm:text-base font-bold truncate leading-tight">
                              {entry.book?.title}
                            </div>
                            <div
                              style={{ fontFamily: "'Fira Code', monospace" }}
                              className="text-[10px] text-[#6B6054] dark:text-[#B8AA96] truncate"
                            >
                              {entry.book?.author} • p.{entry.currentPage || 0}
                            </div>
                          </div>
                          {isSelected && (
                            <Check size={13} strokeWidth={3} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 2. Side-by-Side Inputs: Minutes Read & Reached Page # */}
          <div
            style={{ animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 90ms both' }}
            className="p-3.5 rounded-lg bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] space-y-3.5 relative z-10"
          >
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {/* Minutes Input */}
              <div className="space-y-1">
                <label
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] flex items-center gap-1"
                >
                  <Clock size={11} className="text-[#8C6D46] dark:text-[#D9B675]" />
                  <span>Minutes Read</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  placeholder="20"
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-full h-11 px-3 rounded-md bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] focus:border-[#7C2D36] dark:focus:border-[#E88B95] text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6] outline-none transition-colors"
                />
              </div>

              {/* Reached Page Input */}
              <div className="space-y-1">
                <label
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] flex items-center gap-1"
                >
                  <FileText size={11} className="text-[#7C2D36] dark:text-[#E88B95]" />
                  <span>Reached Page #</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={reachedPage}
                  onChange={(e) => setReachedPage(e.target.value)}
                  placeholder={String((selectedEntry?.currentPage || 0) + 15)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="w-full h-11 px-3 rounded-md bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] focus:border-[#7C2D36] dark:focus:border-[#E88B95] text-lg font-bold text-[#1E1915] dark:text-[#F4EFE6] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Live Page Delta Preview */}
            {pageDeltaPreview && (
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[11px] font-bold text-[#2B4C3F] dark:text-[#6CA88E]"
              >
                ✦ {pageDeltaPreview}
              </div>
            )}

            {/* 1-Tap Minute Presets */}
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-[#E5DEC9] dark:border-[#2C2722]"
            >
              <span className="text-[9px] uppercase font-bold text-[#8E8273] dark:text-[#968978] mr-0.5">
                Mins:
              </span>
              {MINUTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMinutes(String(preset))}
                  className={`px-2 py-1 rounded text-[10px] sm:text-[11px] font-bold border transition-all cursor-pointer active:scale-95 ${
                    Number(minutes) === preset
                      ? 'bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 border-[#7C2D36] dark:border-[#E88B95]'
                      : 'bg-[#FAF6EC] dark:bg-[#191613] text-[#5C5146] dark:text-[#C8BCA9] border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#7C2D36] dark:hover:border-[#E88B95]'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>

          {/* 3. Date & 1-Line Note */}
          <div
            style={{ animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 140ms both' }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] flex items-center gap-1"
              >
                <Calendar size={11} className="text-[#7C2D36] dark:text-[#E88B95]" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={dateKey}
                max={getLocalTodayKey()}
                onChange={(e) => setDateKey(e.target.value)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-bold text-[#1E1915] dark:text-[#F4EFE6] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
              >
                Quick Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Finished Ch. 4..."
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>
          </div>

          {/* 4. Mark Finished Toggle */}
          {selectedEntry && (
            <button
              type="button"
              onClick={() => setMarkFinished((prev) => !prev)}
              style={{
                fontFamily: "'Fira Code', monospace",
                animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 180ms both'
              }}
              className={`w-full flex items-center justify-between p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer active:scale-[0.99] ${
                markFinished
                  ? 'bg-[#2B4C3F]/15 dark:bg-[#6CA88E]/15 border-[#2B4C3F]/50 dark:border-[#6CA88E]/50 text-[#2B4C3F] dark:text-[#6CA88E]'
                  : 'bg-[#FBF7EE] dark:bg-[#12100E] border-[#CBBFA8] dark:border-[#3A322B] text-[#5C5146] dark:text-[#C8BCA9] hover:border-[#8C6D46]'
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} />
                <span>Finished entire book today</span>
              </span>
              <span className="uppercase text-[10px]">{markFinished ? 'Yes' : 'No'}</span>
            </button>
          )}
        </form>

        {/* FOOTER */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-[#E5DEC9] dark:border-[#2C2722] bg-[#F3EFE6] dark:bg-[#141210] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={onClose}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-4 py-2 rounded-md text-xs font-bold text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-white cursor-pointer transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !selectedEntryId}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-xs font-bold uppercase tracking-wider active:scale-95 transition-all disabled:opacity-40 cursor-pointer shadow-[0_4px_14px_rgba(124,45,54,0.28)]"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={15} strokeWidth={3} />
                <span>Lock In</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuickLogModal;