import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Loader2,
  Heart,
  Minus,
  Plus,
  CheckCircle2,
  BookMarked,
  Bookmark,
  PauseCircle,
  XCircle,
  BookOpen,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const STATUS_OPTIONS = [
  {
    value: 'READ',
    label: 'Finished',
    icon: CheckCircle2,
    active:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/50 shadow-[0_2px_0_0_rgba(16,185,129,0.3)]'
  },
  {
    value: 'READING',
    label: 'Reading',
    icon: BookMarked,
    active:
      'bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/50 shadow-[0_2px_0_0_rgba(236,72,153,0.3)]'
  },
  {
    value: 'TO_READ',
    label: 'To Read',
    icon: Bookmark,
    active:
      'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/50 shadow-[0_2px_0_0_rgba(245,158,11,0.3)]'
  },
  {
    value: 'ON_HOLD',
    label: 'On Hold',
    icon: PauseCircle,
    active:
      'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/50 shadow-[0_2px_0_0_rgba(168,85,247,0.3)]'
  },
  {
    value: 'DROPPED',
    label: 'Dropped',
    icon: XCircle,
    active:
      'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/50 shadow-[0_2px_0_0_rgba(244,63,94,0.3)]'
  }
];

const QUICK_SCORES = [6.0, 7.0, 8.0, 8.5, 9.0, 10.0];

const POPULARITY_OPTIONS = [
  { value: '', label: 'None / Unspecified' },
  { value: 'Mega-Bestseller', label: 'Mega-Bestseller' },
  { value: 'Bestseller', label: 'Bestseller' },
  { value: 'Popular', label: 'Popular' },
  { value: 'Niche / Regional Hit', label: 'Niche / Regional Hit' }
];

const CustomFormDropdown = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full h-9 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 text-xs font-mono font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer outline-none ${
          open
            ? 'border-pink-500 text-slate-950 dark:text-white'
            : 'border-slate-300 dark:border-[#2C3545] text-slate-900 dark:text-white hover:border-slate-400 dark:hover:border-stone-500'
        }`}
      >
        <span className="truncate">{selected?.label || 'Select'}</span>
        <ChevronDown
          size={13}
          className={`text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-pink-500' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] rounded-xs bg-white dark:bg-[#161B22] border-2 border-slate-300 dark:border-[#2C3545] shadow-[0_12px_32px_rgba(0,0,0,0.25)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.85)] p-1 z-50 max-h-52 overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-2xs text-xs font-mono text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-pink-500/15 text-pink-600 dark:text-pink-400 font-bold'
                    : 'text-slate-700 dark:text-stone-300 hover:bg-slate-100 dark:hover:bg-white/5 font-medium'
                }`}
              >
                <span className="truncate pr-2">{opt.label}</span>
                {isSelected && (
                  <Check size={12} strokeWidth={2.8} className="text-pink-500 dark:text-pink-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AddBookModal = ({ isOpen, onClose, onSaved, initialEntry = null }) => {
  const { request, loading } = useApi();
  const isEditing = Boolean(initialEntry);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [series, setSeries] = useState('');
  const [seriesOrder, setSeriesOrder] = useState(null);
  const [overview, setOverview] = useState('');
  const [difficulty, setDifficulty] = useState(3);
  const [difficultyTier, setDifficultyTier] = useState('Beginner');
  const [goodreadsRating, setGoodreadsRating] = useState('');
  const [popularityTier, setPopularityTier] = useState('Bestseller');
  const [totalPages, setTotalPages] = useState('');

  const [status, setStatus] = useState('TO_READ');
  const [currentPage, setCurrentPage] = useState(0);
  const [currentChapter, setCurrentChapter] = useState(0);
  const [hasPersonalRating, setHasPersonalRating] = useState(false);
  const [rating, setRating] = useState(8.5);
  const [isFavorite, setIsFavorite] = useState(false);
  const [notes, setNotes] = useState('');

  const [isAutoFilling, setIsAutoFilling] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (initialEntry) {
      const b = initialEntry.book || {};
      setTitle(b.title || '');
      setAuthor(b.author || '');
      setGenre(b.genre || '');
      setSeries(b.series || '');
      setSeriesOrder(b.seriesOrder ?? null);
      setOverview(b.overview || '');
      setDifficulty(b.difficulty ?? 3);
      setDifficultyTier(b.difficultyTier || 'Beginner');
      setGoodreadsRating(b.goodreadsRating ?? '');
      setPopularityTier(b.popularityTier || '');
      setTotalPages(b.totalPages ?? '');

      setStatus(initialEntry.status || 'TO_READ');
      setCurrentPage(initialEntry.currentPage ?? 0);
      setCurrentChapter(initialEntry.currentChapter ?? 0);
      const existingScore = initialEntry.rating;
      setHasPersonalRating(existingScore !== null && existingScore !== undefined);
      setRating(existingScore !== null && existingScore !== undefined ? Number(existingScore) : 8.5);
      setIsFavorite(Boolean(initialEntry.isFavorite));
      setNotes(initialEntry.notes || '');
    } else {
      setTitle('');
      setAuthor('');
      setGenre('');
      setSeries('');
      setSeriesOrder(null);
      setOverview('');
      setDifficulty(3);
      setDifficultyTier('Beginner');
      setGoodreadsRating('');
      setPopularityTier('Bestseller');
      setTotalPages('');

      setStatus('TO_READ');
      setCurrentPage(0);
      setCurrentChapter(0);
      setHasPersonalRating(false);
      setRating(8.5);
      setIsFavorite(false);
      setNotes('');
    }
  }, [isOpen, initialEntry]);

  if (!isOpen) return null;

  const handleDifficultyChange = (val) => {
    const num = Number(val);
    setDifficulty(num);
    if (num >= 7) setDifficultyTier('Advanced');
    else if (num >= 4) setDifficultyTier('Medium');
    else setDifficultyTier('Beginner');
  };

  const adjustScore = (delta) => {
    setHasPersonalRating(true);
    setRating((prev) => Math.min(10, Math.max(0, parseFloat((prev + delta).toFixed(1)))));
  };

  // Fetch Author, Genre, Series, Goodreads Rating, Popularity, Total Pages & Difficulty via Gemini
  const handleAutoFill = async () => {
    if (!title.trim()) {
      toast.error('Enter a book title first');
      return;
    }

    setIsAutoFilling(true);
    try {
      const res = await request('/books/autofill', 'POST', {
        title: title.trim(),
        author: author.trim()
      });

      if (res?.success && res?.data) {
        const info = res.data;
        if (info.title) setTitle(info.title);
        if (info.author) setAuthor(info.author);
        if (info.genre) setGenre(info.genre);
        setSeries(info.series || '');
        setSeriesOrder(info.seriesOrder ?? null);
        if (info.goodreadsRating !== null && info.goodreadsRating !== undefined) {
          setGoodreadsRating(String(info.goodreadsRating));
        }
        if (info.popularityTier) setPopularityTier(info.popularityTier);
        if (info.totalPages) setTotalPages(String(info.totalPages));
        if (info.difficulty) {
          handleDifficultyChange(info.difficulty);
        }
        if (info.overview) setOverview(info.overview);

        toast.success('Book details auto-filled!', {
          description: `${info.title} by ${info.author}`
        });
      } else {
        toast.error(res?.message || 'Could not auto-fill book details');
      }
    } catch (err) {
      console.error('Auto-fill error:', err);
      toast.error(err.message || 'Auto-fill failed');
    } finally {
      setIsAutoFilling(false);
    }
  };

  const getTierDetails = (val) => {
    if (val >= 9.0) {
      return {
        label: 'Masterpiece',
        badge:
          'text-pink-600 dark:text-pink-400 bg-pink-500/15 border-pink-500/40 shadow-[0_2px_0_0_rgba(236,72,153,0.3)]'
      };
    }
    if (val >= 8.0) {
      return {
        label: 'Great Read',
        badge:
          'text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/40 shadow-[0_2px_0_0_rgba(16,185,129,0.3)]'
      };
    }
    if (val >= 6.5) {
      return {
        label: 'Solid',
        badge:
          'text-amber-700 dark:text-amber-400 bg-amber-500/15 border-amber-500/40 shadow-[0_2px_0_0_rgba(245,158,11,0.3)]'
      };
    }
    return {
      label: 'Casual',
      badge:
        'text-slate-600 dark:text-stone-300 bg-slate-200 dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] shadow-[0_2px_0_0_rgba(0,0,0,0.15)]'
    };
  };

  const tier = getTierDetails(rating);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) {
      toast.error('Book Title and Author are required');
      return;
    }

    const payload = {
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim() || 'Uncategorized',
      series: series.trim(),
      seriesOrder,
      overview: overview.trim(),
      difficulty: Number(difficulty) || null,
      difficultyTier,
      goodreadsRating: goodreadsRating !== '' ? parseFloat(goodreadsRating) : null,
      popularityTier,
      totalPages: totalPages !== '' ? Number(totalPages) : null,
      status,
      currentPage: Number(currentPage) || 0,
      currentChapter: Number(currentChapter) || 0,
      rating: hasPersonalRating ? parseFloat(rating) : null,
      isFavorite: Boolean(isFavorite),
      notes: notes.trim()
    };

    try {
      const res = isEditing
        ? await request(`/books/entries/${initialEntry._id}`, 'PUT', payload)
        : await request('/books', 'POST', payload);

      if (res?.success || res?.data || res?._id) {
        toast.success(isEditing ? 'Book updated successfully' : 'Book added to shelf', {
          description: `${payload.title} (${payload.author})`
        });
        if (typeof onSaved === 'function') onSaved();
        if (typeof onClose === 'function') onClose();
      } else {
        toast.error(res?.message || 'Failed to save book');
      }
    } catch (err) {
      console.error('Save book failure:', err);
      toast.error(err.message || 'Submission failed');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm select-none font-sans"
      style={{
        '--font-sans': "'Space Grotesk', sans-serif",
        '--font-mono': "'Space Mono', monospace",
        fontFamily: "'Space Grotesk', sans-serif"
      }}
      onClick={onClose}
    >
      <div
        className="w-full sm:w-[520px] md:w-[560px] bg-white dark:bg-[#161B22] border-t-2 sm:border-t-0 sm:border-l-2 border-slate-300 dark:border-[#2C3545] shadow-[0_15px_45px_rgba(0,0,0,0.25)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.85)] flex flex-col max-h-[94dvh] sm:max-h-screen rounded-t-xs sm:rounded-none text-slate-800 dark:text-stone-200 overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent pointer-events-none z-30" />

        {/* HEADER */}
        <div className="shrink-0 border-b-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] shadow-[0_2px_8px_rgba(0,0,0,0.05)] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-1">
            <div className="w-12 h-1.5 bg-slate-400 dark:bg-stone-600 rounded-full" />
          </div>

          <div className="px-5 sm:px-6 pt-3 pb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xs bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-600 dark:text-pink-400">
                <BookOpen size={18} strokeWidth={2.4} />
              </div>

              <div className="flex flex-col text-left">
                <div className="flex items-center gap-2">
                  <h2
                    className="text-sm sm:text-base font-normal uppercase tracking-[0.02em] text-slate-900 dark:text-white leading-none"
                    style={{ fontFamily: "'Bungee', sans-serif" }}
                  >
                    {isEditing ? 'Edit Book' : 'Log a Book'}
                  </h2>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 bg-pink-500/10 border border-pink-500/30 px-2 py-0.5 rounded-2xs">
                    {isEditing ? 'Update' : 'AI Auto-Fill'}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-500 dark:text-stone-400 mt-1 font-medium">
                  {isEditing
                    ? 'Modify status, progress, score, or notes'
                    : 'Enter a book title & click Auto-Fill to fetch details'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#161B22] text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-[#2C3545] active:scale-95 transition-all flex items-center justify-center cursor-pointer font-mono"
              title="Close"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* FORM WORKSPACE */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-6 space-y-4 text-left"
        >
          {/* Book Title + Magic Auto-Fill Button */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300">
                Book Title *
              </label>
              <span className="text-[10px] font-mono text-slate-400 dark:text-stone-400">
                Press Auto-Fill to fetch Author, GR & Genre
              </span>
            </div>

            <div className="flex items-stretch gap-2">
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isEditing && !author.trim()) {
                    e.preventDefault();
                    handleAutoFill();
                  }
                }}
                placeholder="e.g. Project Hail Mary, Atomic Habits..."
                className="flex-1 min-w-0 h-10 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14] transition-colors"
              />

              <button
                type="button"
                onClick={handleAutoFill}
                disabled={isAutoFilling || !title.trim()}
                className="h-10 px-3.5 rounded-xs bg-pink-500/15 hover:bg-pink-500 text-pink-600 dark:text-pink-400 hover:text-white border-2 border-pink-500/50 hover:border-pink-500 text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_2px_0_0_rgba(236,72,153,0.25)]"
                title="Fetch Author, Genre, Series & Goodreads Rating with Gemini"
              >
                {isAutoFilling ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Fetching...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    <span>Auto-Fill</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Author & Genre */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Author *
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Andy Weir"
                className="w-full h-10 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14] transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Genre
              </label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g. Sci-Fi, Finance & Business"
                className="w-full h-10 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14] transition-colors"
              />
            </div>
          </div>

          {/* Series (Optional) */}
          <div className="space-y-1">
            <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
              Series (Optional)
            </label>
            <input
              type="text"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="e.g. Harry Potter, The Shiva Trilogy"
              className="w-full h-10 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14] transition-colors"
            />
          </div>

          {/* Reading Progress Row (Current Page / Total Pages / Current Chapter) */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Current Page
              </label>
              <input
                type="number"
                min="0"
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Total Pages
              </label>
              <input
                type="number"
                min="0"
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                placeholder="e.g. 320"
                className="w-full h-9 px-2.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Current Ch.
              </label>
              <input
                type="number"
                min="0"
                value={currentChapter}
                onChange={(e) => setCurrentChapter(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* AI Synopsis Preview (if populated) */}
          {overview && (
            <div className="p-2.5 rounded-xs bg-pink-500/5 border border-pink-500/25 text-[11px] font-mono text-slate-600 dark:text-stone-300 leading-relaxed">
              <span className="text-[9px] font-bold uppercase tracking-wider text-pink-600 dark:text-pink-400 block mb-0.5">
                Synopsis
              </span>
              {overview}
            </div>
          )}

          {/* Reading Status Selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
              Reading Status
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((opt, idx) => {
                const Icon = opt.icon;
                const isSelected = status === opt.value;
                const isLastOnMobile = idx === STATUS_OPTIONS.length - 1;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xs border-2 text-xs font-mono font-bold transition-all cursor-pointer text-left active:translate-y-[1px] ${
                      isLastOnMobile ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      isSelected
                        ? opt.active
                        : 'bg-white dark:bg-[#12171F] border-slate-300 dark:border-[#2C3545] text-slate-600 dark:text-stone-300 hover:border-slate-400 dark:hover:border-stone-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14]'
                    }`}
                  >
                    <Icon size={14} className="shrink-0" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Score Console */}
          <div className="p-3.5 sm:p-4 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] shadow-[0_3px_0_0_#CBD5E1] dark:shadow-[0_3px_0_0_#0B0E14] space-y-3 relative">
            <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-[#262E3B] pb-2.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300">
                    Your Score
                  </span>
                  <button
                    type="button"
                    onClick={() => setHasPersonalRating((prev) => !prev)}
                    className={`px-2 py-0.5 rounded-2xs text-[9px] font-mono font-bold uppercase border cursor-pointer ${
                      hasPersonalRating
                        ? 'bg-pink-500 text-white border-pink-600'
                        : 'bg-slate-100 dark:bg-[#161B22] text-slate-500 dark:text-stone-400 border-slate-300 dark:border-[#2C3545]'
                    }`}
                  >
                    {hasPersonalRating ? 'Scored' : 'Unrated'}
                  </button>
                </div>
                <span className="text-[10px] font-mono text-slate-400 dark:text-stone-400">
                  Scale of 0.0 to 10.0
                </span>
              </div>

              <div className="flex items-center gap-2">
                {hasPersonalRating && (
                  <span
                    className={`px-2.5 py-0.5 rounded-2xs text-[10px] font-mono font-bold uppercase tracking-wider border transition-all ${tier.badge}`}
                  >
                    {tier.label}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setIsFavorite((prev) => !prev)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xs text-xs font-mono font-bold border transition-all cursor-pointer active:translate-y-[1px] ${
                    isFavorite
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400 shadow-[0_2px_0_0_rgba(244,63,94,0.3)]'
                      : 'bg-slate-100 dark:bg-[#161B22] border-slate-300 dark:border-[#2C3545] text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14]'
                  }`}
                >
                  <Heart
                    size={12}
                    className={`transition-colors ${
                      isFavorite
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-slate-400 dark:text-stone-400'
                    }`}
                  />
                  <span>Favorite</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xs bg-slate-50 dark:bg-[#0D1117] border border-slate-300 dark:border-[#2C3545] shadow-inner">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-mono leading-none">
                  {hasPersonalRating ? rating.toFixed(1) : '—'}
                </span>
                <span className="text-xs font-mono font-bold text-slate-400 dark:text-stone-400">
                  / 10
                </span>
              </div>

              <div className="grid grid-cols-6 gap-1 w-full sm:w-auto">
                {QUICK_SCORES.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setHasPersonalRating(true);
                      setRating(val);
                    }}
                    className={`h-8 sm:h-auto px-1 sm:px-2.5 py-1 text-center rounded-2xs text-xs font-mono font-bold border transition-all cursor-pointer active:translate-y-[1px] ${
                      hasPersonalRating && Math.abs(rating - val) < 0.05
                        ? 'bg-pink-500 text-white border-pink-600 font-bold shadow-[0_2px_0_0_#be185d]'
                        : 'bg-white dark:bg-[#161B22] text-slate-700 dark:text-stone-300 border-slate-300 dark:border-[#2C3545] hover:border-slate-400 dark:hover:border-stone-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14]'
                    }`}
                  >
                    {val === 10 ? '10' : val.toFixed(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => adjustScore(-0.1)}
                className="w-8 h-8 rounded-xs bg-slate-100 dark:bg-[#161B22] hover:bg-slate-200 dark:hover:bg-[#1E242E] border border-slate-300 dark:border-[#2C3545] flex items-center justify-center text-slate-700 dark:text-stone-300 font-mono transition-all cursor-pointer shrink-0"
              >
                <Minus size={13} strokeWidth={2.5} />
              </button>

              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={rating}
                onChange={(e) => {
                  setHasPersonalRating(true);
                  setRating(parseFloat(e.target.value));
                }}
                className="flex-1 h-2 bg-slate-200 dark:bg-[#0D1117] rounded-xs appearance-none accent-pink-500 cursor-pointer"
              />

              <button
                type="button"
                onClick={() => adjustScore(0.1)}
                className="w-8 h-8 rounded-xs bg-slate-100 dark:bg-[#161B22] hover:bg-slate-200 dark:hover:bg-[#1E242E] border border-slate-300 dark:border-[#2C3545] flex items-center justify-center text-slate-700 dark:text-stone-300 font-mono transition-all cursor-pointer shrink-0"
              >
                <Plus size={13} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Metadata: Goodreads Score, Custom Popularity Dropdown & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Goodreads (0 - 5)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5"
                value={goodreadsRating}
                onChange={(e) => setGoodreadsRating(e.target.value)}
                placeholder="e.g. 4.35"
                className="w-full h-9 px-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-semibold text-slate-900 dark:text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
                Popularity Tier
              </label>
              <CustomFormDropdown
                value={popularityTier}
                options={POPULARITY_OPTIONS}
                onChange={setPopularityTier}
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300">
                  Difficulty
                </label>
                <span className="text-[10px] font-mono font-bold text-pink-600 dark:text-pink-400">
                  {difficulty}/10 ({difficultyTier})
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty || 3}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full h-2 mt-2.5 bg-slate-200 dark:bg-[#0D1117] rounded-xs appearance-none accent-pink-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700 dark:text-stone-300 block">
              Review & Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Takeaways, favorite quotes, or why it's on your list..."
              className="w-full p-3 rounded-xs bg-white dark:bg-[#12171F] border-2 border-slate-300 dark:border-[#2C3545] text-xs font-mono font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-stone-500 outline-none focus:border-pink-500 shadow-[0_2px_0_0_#CBD5E1] dark:shadow-[0_2px_0_0_#0B0E14] transition-colors resize-none"
            />
          </div>
        </form>

        {/* FOOTER */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t-2 border-slate-200/90 dark:border-[#262E3B] bg-slate-50 dark:bg-[#12171F] flex items-center justify-between gap-3 shrink-0 shadow-[0_-2px_6px_rgba(0,0,0,0.03)] dark:shadow-[0_-2px_10px_rgba(0,0,0,0.25)] pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xs text-xs font-mono font-bold text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-xs bg-pink-500 hover:bg-pink-600 text-white text-xs font-mono font-bold uppercase tracking-wider border border-pink-600 border-b-[3px] border-b-pink-700 active:border-b active:translate-y-[2px] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[0_4px_12px_rgba(236,72,153,0.3)]"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin text-white" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={15} strokeWidth={3} />
                <span>{isEditing ? 'Save Changes' : 'Save Book'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddBookModal;