import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  Check,
  Loader2,
  CheckCircle2,
  BookMarked,
  Bookmark,
  PauseCircle,
  XCircle,
  BookOpen,
  ChevronDown,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const STATUS_OPTIONS = [
  { value: 'TO_READ', label: 'Backlog', icon: Bookmark },
  { value: 'READING', label: 'Reading', icon: BookMarked },
  { value: 'WISHLIST', label: 'Wishlist', icon: ShoppingBag },
  { value: 'ON_HOLD', label: 'On Hold', icon: PauseCircle },
  { value: 'DROPPED', label: 'Dropped', icon: XCircle },
  { value: 'READ', label: 'Finished', icon: CheckCircle2 }
];

const GENRE_OPTIONS = [
  { value: '', label: 'Select Genre' },
  { value: 'Fiction', label: 'Fiction' },
  { value: 'Fantasy', label: 'Fantasy' },
  { value: 'Sci-Fi', label: 'Sci-Fi' },
  { value: 'Mystery & Thriller', label: 'Mystery & Thriller' },
  { value: 'Classics', label: 'Classics' },
  { value: 'Biography & Memoir', label: 'Biography & Memoir' },
  { value: 'History', label: 'History' },
  { value: 'Self-Help', label: 'Self-Help' },
  { value: 'Finance & Business', label: 'Finance & Business' },
  { value: 'Psychology', label: 'Psychology' },
  { value: 'Philosophy', label: 'Philosophy' },
  { value: 'Science', label: 'Science' },
  { value: 'Non-Fiction', label: 'Non-Fiction' }
];

const POPULARITY_OPTIONS = [
  { value: '', label: 'Unspecified' },
  { value: 'Mega-Bestseller', label: 'Mega-Bestseller' },
  { value: 'Bestseller', label: 'Bestseller' },
  { value: 'Popular', label: 'Popular' },
  { value: 'Niche / Regional Hit', label: 'Niche / Regional Hit' }
];

const CustomFormDropdown = ({ value, options, onChange, placeholder = 'Select' }) => {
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
  const SelectedIcon = selected?.icon;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        style={{ fontFamily: "'Fira Code', monospace" }}
        className={`w-full h-10 px-3 rounded-lg bg-[#FFFEFA] border text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer outline-none ${
          open
            ? 'border-[#7C2D36] ring-2 ring-[#7C2D36]/15 text-[#2A1F18]'
            : 'border-[#D8CBB6] text-[#2A1F18] hover:border-[#7C2D36]'
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {SelectedIcon && (
            <SelectedIcon size={13} className="text-[#7C2D36] shrink-0" />
          )}
          <span className="truncate">{selected?.label || placeholder}</span>
        </span>
        <ChevronDown
          size={13}
          className={`text-[#6B5A4C] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#7C2D36]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] shadow-2xl p-1 z-50 max-h-52 overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            const OptIcon = opt.icon;
            return (
              <button
                key={opt.value || '__empty__'}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-xs text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#7C2D36] text-[#FAF6EC] font-bold'
                    : 'text-[#2A1F18] hover:bg-[#F5EFE2] font-medium'
                }`}
              >
                <span className="flex items-center gap-2 truncate pr-2">
                  {OptIcon && <OptIcon size={13} className="shrink-0" />}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check
                    size={12}
                    strokeWidth={2.8}
                    className="shrink-0"
                  />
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
  const [status, setStatus] = useState('WISHLIST');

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
      setStatus(initialEntry.status || 'WISHLIST');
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
      setStatus('WISHLIST');
    }
  }, [isOpen, initialEntry]);

  // Ensure AI-filled or existing genres not in the preset list still appear in the dropdown
  const genreOptions = useMemo(() => {
    if (!genre || GENRE_OPTIONS.some((o) => o.value === genre)) {
      return GENRE_OPTIONS;
    }
    return [...GENRE_OPTIONS, { value: genre, label: genre }];
  }, [genre]);

  if (!isOpen) return null;

  const handleDifficultyChange = (val) => {
    const num = Number(val);
    setDifficulty(num);
    if (num >= 7) setDifficultyTier('Advanced');
    else if (num >= 4) setDifficultyTier('Medium');
    else setDifficultyTier('Beginner');
  };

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

        toast.success('Book details filled!', {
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
      // Preserve existing progress/rating fields when editing
      currentPage: initialEntry?.currentPage ?? 0,
      currentChapter: initialEntry?.currentChapter ?? 0,
      rating: initialEntry?.rating ?? null,
      isFavorite: Boolean(initialEntry?.isFavorite),
      notes: initialEntry?.notes ?? ''
    };

    try {
      const res = isEditing
        ? await request(`/books/entries/${initialEntry._id}`, 'PUT', payload)
        : await request('/books', 'POST', payload);

      if (res?.success || res?.data || res?._id) {
        toast.success(isEditing ? 'Book updated' : 'Book added', {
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
      className="fixed inset-0 z-[100] flex items-end sm:items-stretch sm:justify-end bg-[#1F1510]/60 backdrop-blur-xs select-none animate-in fade-in duration-200"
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
      `}</style>
      <div
        className="w-full sm:w-[480px] md:w-[520px] bg-[#FCF8EE] border-t sm:border-t-0 sm:border-l border-[#2A1F18]/20 shadow-[0_-12px_40px_rgba(42,31,24,0.25)] sm:shadow-[-16px_0_48px_rgba(42,31,24,0.25)] flex flex-col max-h-[90dvh] sm:max-h-screen rounded-t-2xl sm:rounded-none text-[#2A1F18] overflow-hidden relative animate-[drawerRiseUp_260ms_cubic-bezier(0.22,1,0.36,1)_both] sm:animate-[drawerSlideRight_280ms_cubic-bezier(0.22,1,0.36,1)_both]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* OXBLOOD HEADER */}
        <div className="shrink-0 bg-[#7C2D36] text-[#FAF6EC] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-0.5">
            <div className="w-10 h-1 bg-white/35 rounded-full" />
          </div>

          <div className="px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center text-[#FAF6EC] shrink-0">
                <BookOpen size={17} strokeWidth={2.2} />
              </div>

              <div className="flex flex-col text-left min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold leading-none truncate">
                  {isEditing ? 'Edit Book' : 'Add a Book'}
                </h2>
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#EBDCD0] mt-1 truncate"
                >
                  {isEditing
                    ? 'Update book details and reading status'
                    : 'Enter a title and auto-fill details'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#FAF6EC] border border-white/25 active:scale-95 transition-all flex items-center justify-center cursor-pointer shrink-0"
              title="Close"
            >
              <X size={15} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-6 space-y-4 text-left"
        >
          {/* Title + Auto-Fill */}
          <div className="space-y-1.5">
            <label
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
            >
              Book Title *
            </label>

            <div className="flex items-stretch gap-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isEditing && !author.trim()) {
                    e.preventDefault();
                    handleAutoFill();
                  }
                }}
                placeholder="e.g. Project Hail Mary"
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all"
              />

              <button
                type="button"
                onClick={handleAutoFill}
                disabled={isAutoFilling || !title.trim()}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="h-10 px-3 sm:px-3.5 rounded-lg bg-[#FFFEFA] hover:bg-[#7C2D36] text-[#7C2D36] hover:text-[#FAF6EC] border border-[#7C2D36]/40 hover:border-[#7C2D36] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
              >
                {isAutoFilling ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Filling...</span>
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

          {/* Author & Genre (Custom Dropdown) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
                Author *
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Andy Weir"
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
                Genre
              </label>
              <CustomFormDropdown
                value={genre}
                options={genreOptions}
                onChange={setGenre}
                placeholder="Select Genre"
              />
            </div>
          </div>

          {/* Reading Status (Custom Dropdown) & Total Pages */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
                Reading Status
              </label>
              <CustomFormDropdown
                value={status}
                options={STATUS_OPTIONS}
                onChange={setStatus}
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
                Total Pages
              </label>
              <input
                type="number"
                min="0"
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                placeholder="e.g. 320"
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all"
              />
            </div>
          </div>

          {/* Series (Optional) */}
          <div className="space-y-1">
            <label
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
            >
              Series (Optional)
            </label>
            <input
              type="text"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="e.g. Harry Potter"
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="w-full h-10 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all"
            />
          </div>

          {/* AI Synopsis Preview (if populated) */}
          {overview && (
            <div className="p-3 rounded-lg bg-[#F5EFE2] border border-[#D8CBB6] text-sm italic text-[#5C493C] leading-relaxed">
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] not-italic font-bold uppercase tracking-wider text-[#7C2D36] block mb-0.5"
              >
                ✦ Summary
              </span>
              {overview}
            </div>
          )}

          {/* Goodreads, Popularity & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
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
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-3 rounded-lg bg-[#FFFEFA] border border-[#D8CBB6] text-xs font-semibold text-[#2A1F18] placeholder:text-[#9D8C78] outline-none focus:border-[#7C2D36] focus:ring-2 focus:ring-[#7C2D36]/15 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] block"
              >
                Popularity
              </label>
              <CustomFormDropdown
                value={popularityTier}
                options={POPULARITY_OPTIONS}
                onChange={setPopularityTier}
              />
            </div>

            <div className="space-y-1">
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex justify-between items-center gap-2"
              >
                <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C493C] shrink-0">
                  Difficulty
                </label>
                <span className="text-[10px] font-bold text-[#7C2D36] whitespace-nowrap">
                  {difficulty}/10 · {difficultyTier}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty || 3}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full h-2 mt-3 bg-[#DFD2BC] rounded-full appearance-none accent-[#7C2D36] cursor-pointer"
              />
            </div>
          </div>
        </form>

        {/* FOOTER */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#DFD2BC] bg-[#F5EFE2] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={onClose}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-4 py-2 rounded-lg text-xs font-bold text-[#6B5A4C] hover:text-[#2A1F18] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-lg bg-[#7C2D36] hover:bg-[#63222A] text-[#FAF6EC] text-xs font-bold uppercase tracking-wider active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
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
