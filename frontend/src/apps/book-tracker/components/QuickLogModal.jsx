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
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-slate-900/65 dark:bg-black/80 backdrop-blur-sm select-none font-sans"
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif"
      }}
      onClick={onClose}
    >
      <div
        className="w-full sm:w-[460px] bg-white dark:bg-[#161B22] border-t-2 sm:border-t-0 sm:border-l-2 border-slate-300 dark:border-[#2C3545] shadow-2xl flex flex-col max-h-[92dvh] sm:max-h-screen rounded-t-xs sm:rounded-none text-slate-800 dark:text-stone-200 overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent pointer-events-none z-30" />

        {/* HEADER */}
        <div className="shrink-0 border-b-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-1">
            <div className="w-12 h-1.5 bg-slate-400 dark:bg-stone-600 rounded-full" />
          </div>

          <div className="px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xs bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-400">
                <Flame size={18} strokeWidth={2.4} />
              </div>

              <div className="flex flex-col text-left">
                <h2
                  className="text-sm sm:text-base font-normal uppercase tracking-[0.02em] text-slate-900 dark:text-white leading-none"
                  style={{ fontFamily: "'Bungee', sans-serif" }}
                >
                  Quick Check-In
                </h2>
                <p className="text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1 font-medium">
                  Log minutes & page reached to lock today's streak
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#161B22] text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-[#2C3545] active:scale-95 transition-all flex items-center justify-center cursor-pointer font-mono"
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
          <div className="space-y-1.5" ref={pickerRef}>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
                <BookMarked size={12} className="text-pink-500" />
                <span>Currently Reading ({readingBooks.length})</span>
              </label>
              {selectedEntry && (
                <span className="text-[10px] font-mono text-pink-600 dark:text-pink-400 font-bold">
                  Last at p. {selectedEntry.currentPage || 0}
                  {selectedEntry.book?.totalPages ? ` / ${selectedEntry.book.totalPages}` : ''}
                </span>
              )}
            </div>

            {readingBooks.length === 0 ? (
              <div className="p-3.5 rounded-xs bg-amber-500/10 border-2 border-amber-500/30 text-xs font-mono text-amber-800 dark:text-amber-300 space-y-1">
                <div className="font-bold uppercase">No books in "Currently Reading"</div>
                <p className="text-[11px] opacity-90">
                  Move a book from Backlog to Reading first so you can log daily sessions on it.
                </p>
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsBookPickerOpen((prev) => !prev)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xs bg-white dark:bg-[#12171F] border-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isBookPickerOpen
                      ? 'border-pink-500'
                      : 'border-slate-300 dark:border-[#2C3545] hover:border-pink-500/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold uppercase text-slate-950 dark:text-white truncate">
                      {selectedEntry?.book?.title}
                    </div>
                    <div className="text-[10px] font-mono text-slate-500 dark:text-stone-400 truncate">
                      {selectedEntry?.book?.author}
                    </div>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`text-slate-400 shrink-0 transition-transform ${
                      isBookPickerOpen ? 'rotate-180 text-pink-500' : ''
                    }`}
                  />
                </button>

                {isBookPickerOpen && (
                  <div className="absolute left-0 right-0 top-[calc(100%+4px)] max-h-52 overflow-y-auto no-scrollbar rounded-xs bg-white dark:bg-[#161B22] border-2 border-slate-300 dark:border-[#2C3545] shadow-2xl p-1 z-50">
                    {readingBooks.map((entry) => {
                      const isSelected = entry._id === selectedEntryId;
                      return (
                        <button
                          key={entry._id}
                          type="button"
                          onClick={() => handleSelectBook(entry)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xs text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-pink-500/15 text-pink-600 dark:text-pink-400'
                              : 'hover:bg-slate-100 dark:hover:bg-white/5 text-slate-800 dark:text-stone-200'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold uppercase truncate">
                              {entry.book?.title}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-stone-400 truncate">
                              {entry.book?.author} • p.{entry.currentPage || 0}
                            </div>
                          </div>
                          {isSelected && (
                            <Check size={13} strokeWidth={3} className="text-pink-500 shrink-0" />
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
          <div className="p-3.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              {/* Minutes Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 flex items-center gap-1">
                  <Clock size={11} className="text-amber-500" />
                  <span>Minutes Read</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  placeholder="20"
                  className="w-full h-11 px-3 rounded-xs bg-slate-50 dark:bg-[#0D1117] border-2 border-slate-300 dark:border-[#2C3545] focus:border-pink-500 text-lg font-mono font-bold text-slate-950 dark:text-white outline-none"
                />
              </div>

              {/* Reached Page Input */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 flex items-center gap-1">
                  <FileText size={11} className="text-pink-500" />
                  <span>Reached Page #</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={reachedPage}
                  onChange={(e) => setReachedPage(e.target.value)}
                  placeholder={String((selectedEntry?.currentPage || 0) + 15)}
                  className="w-full h-11 px-3 rounded-xs bg-slate-50 dark:bg-[#0D1117] border-2 border-slate-300 dark:border-[#2C3545] focus:border-pink-500 text-lg font-mono font-bold text-slate-950 dark:text-white outline-none"
                />
              </div>
            </div>

            {/* Live Page Delta Preview */}
            {pageDeltaPreview && (
              <div className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {pageDeltaPreview}
              </div>
            )}

            {/* 1-Tap Minute Presets */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-200/80 dark:border-[#262E3B]">
              <span className="text-[9px] font-mono uppercase font-bold text-slate-400 mr-0.5">
                Mins:
              </span>
              {MINUTE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setMinutes(String(preset))}
                  className={`px-2 py-1 rounded-2xs text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                    Number(minutes) === preset
                      ? 'bg-pink-500 text-white border-pink-600'
                      : 'bg-slate-50 dark:bg-[#161B22] text-slate-700 dark:text-stone-300 border-slate-300 dark:border-[#2C3545] hover:border-pink-500'
                  }`}
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>

          {/* 3. Date & 1-Line Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 flex items-center gap-1">
                <Calendar size={11} className="text-pink-500" />
                <span>Date</span>
              </label>
              <input
                type="date"
                value={dateKey}
                max={getLocalTodayKey()}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Quick Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Finished Ch. 4..."
                className="w-full h-9 px-2.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* 4. Mark Finished Toggle */}
          {selectedEntry && (
            <button
              type="button"
              onClick={() => setMarkFinished((prev) => !prev)}
              className={`w-full flex items-center justify-between p-2.5 rounded-xs border-2 text-xs font-mono font-bold transition-all cursor-pointer ${
                markFinished
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-400'
                  : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-600 dark:text-stone-300'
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
        <div className="px-5 py-3.5 border-t-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xs text-xs font-mono font-bold text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !selectedEntryId}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xs bg-pink-500 hover:bg-pink-600 text-white text-xs font-mono font-bold uppercase tracking-wider border border-pink-600 border-b-[3px] border-b-pink-700 active:border-b active:translate-y-[2px] transition-all disabled:opacity-40 cursor-pointer shadow-[0_4px_12px_rgba(236,72,153,0.3)]"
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