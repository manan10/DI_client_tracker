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
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { toast } from 'sonner';
import { useApi } from '../../../shared/hooks/useApi';

const STATUS_OPTIONS = [
  {
    value: 'READ',
    label: 'Finished',
    icon: CheckCircle2,
    active:
      'bg-[#2B4C3F]/15 dark:bg-[#6CA88E]/15 text-[#2B4C3F] dark:text-[#6CA88E] border-[#2B4C3F]/50 dark:border-[#6CA88E]/50 shadow-[0_2px_8px_rgba(43,76,63,0.18)]'
  },
  {
    value: 'READING',
    label: 'Reading',
    icon: BookMarked,
    active:
      'bg-[#7C2D36]/15 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] border-[#7C2D36]/50 dark:border-[#E88B95]/50 shadow-[0_2px_8px_rgba(124,45,54,0.18)]'
  },
  {
    value: 'TO_READ',
    label: 'Backlog',
    icon: Bookmark,
    active:
      'bg-[#8C6D46]/15 dark:bg-[#D9B675]/15 text-[#6B5132] dark:text-[#D9B675] border-[#8C6D46]/50 dark:border-[#D9B675]/50 shadow-[0_2px_8px_rgba(140,109,70,0.18)]'
  },
  {
    value: 'WISHLIST',
    label: 'Wishlist',
    icon: ShoppingBag,
    active:
      'bg-[#23354D]/15 dark:bg-[#7A9BC4]/15 text-[#23354D] dark:text-[#7A9BC4] border-[#23354D]/50 dark:border-[#7A9BC4]/50 shadow-[0_2px_8px_rgba(35,53,77,0.18)]'
  },
  {
    value: 'ON_HOLD',
    label: 'On Hold',
    icon: PauseCircle,
    active:
      'bg-[#4D2C44]/15 dark:bg-[#C08CB2]/15 text-[#4D2C44] dark:text-[#C08CB2] border-[#4D2C44]/50 dark:border-[#C08CB2]/50 shadow-[0_2px_8px_rgba(77,44,68,0.18)]'
  },
  {
    value: 'DROPPED',
    label: 'Dropped',
    icon: XCircle,
    active:
      'bg-rose-500/12 text-rose-700 dark:text-rose-400 border-rose-500/45 shadow-[0_2px_8px_rgba(244,63,94,0.15)]'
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
        style={{ fontFamily: "'Fira Code', monospace" }}
        className={`w-full h-9 px-3 rounded-md bg-[#FAF6EC] dark:bg-[#191613] border text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer outline-none ${
          open
            ? 'border-[#7C2D36] dark:border-[#E88B95] text-[#1E1915] dark:text-[#F4EFE6]'
            : 'border-[#CBBFA8] dark:border-[#3A322B] text-[#1E1915] dark:text-[#F4EFE6] hover:border-[#8C6D46] dark:hover:border-[#D9B675]'
        }`}
      >
        <span className="truncate">{selected?.label || 'Select'}</span>
        <ChevronDown
          size={13}
          className={`text-[#8C6D46] dark:text-[#D9B675] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#7C2D36] dark:text-[#E88B95]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] rounded-lg bg-[#FAF6EC] dark:bg-[#191613] border border-[#CBBFA8] dark:border-[#3A322B] shadow-[0_12px_32px_rgba(0,0,0,0.22)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.85)] p-1 z-50 max-h-52 overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-100">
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
                style={{ fontFamily: "'Fira Code', monospace" }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 text-[#7C2D36] dark:text-[#E88B95] font-bold'
                    : 'text-[#5C5146] dark:text-[#C8BCA9] hover:bg-[#F3EFE6] dark:hover:bg-[#141210] font-medium'
                }`}
              >
                <span className="truncate pr-2">{opt.label}</span>
                {isSelected && (
                  <Check size={12} strokeWidth={2.8} className="text-[#7C2D36] dark:text-[#E88B95] shrink-0" />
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
          'text-[#7C2D36] dark:text-[#E88B95] bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 border-[#7C2D36]/35 dark:border-[#E88B95]/40'
      };
    }
    if (val >= 8.0) {
      return {
        label: 'Great Read',
        badge:
          'text-[#2B4C3F] dark:text-[#6CA88E] bg-[#2B4C3F]/12 dark:bg-[#6CA88E]/15 border-[#2B4C3F]/35 dark:border-[#6CA88E]/40'
      };
    }
    if (val >= 6.5) {
      return {
        label: 'Solid',
        badge:
          'text-[#6B5132] dark:text-[#D9B675] bg-[#8C6D46]/12 dark:bg-[#D9B675]/15 border-[#8C6D46]/35 dark:border-[#D9B675]/40'
      };
    }
    return {
      label: 'Casual',
      badge:
        'text-[#5C5146] dark:text-[#C8BCA9] bg-[#F3EFE6] dark:bg-[#141210] border-[#CBBFA8] dark:border-[#3A322B]'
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
        className="w-full sm:w-[520px] md:w-[560px] bg-[#FAF6EC] dark:bg-[#191613] border-t sm:border-t-0 sm:border-l border-[#CBBFA8] dark:border-[#3A322B] shadow-[0_-12px_40px_rgba(0,0,0,0.3)] sm:shadow-[-16px_0_48px_rgba(18,12,6,0.35)] flex flex-col max-h-[94dvh] sm:max-h-screen rounded-t-xl sm:rounded-none text-[#1E1915] dark:text-[#F4EFE6] overflow-hidden relative animate-[drawerRiseUp_260ms_cubic-bezier(0.22,1,0.36,1)_both] sm:animate-[drawerSlideRight_280ms_cubic-bezier(0.22,1,0.36,1)_both]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#7C2D36] dark:via-[#E88B95] to-transparent pointer-events-none z-30" />

        {/* HEADER */}
        <div className="shrink-0 border-b border-[#E5DEC9] dark:border-[#2C2722] bg-[#F3EFE6] dark:bg-[#141210] relative z-20">
          <div className="w-full flex sm:hidden items-center justify-center pt-2 pb-1">
            <div className="w-12 h-1.5 bg-[#CBBFA8] dark:bg-[#4A3F35] rounded-full" />
          </div>

          <div className="px-4 sm:px-6 pt-2.5 sm:pt-3 pb-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#7C2D36]/12 dark:bg-[#E88B95]/15 border border-[#7C2D36]/30 dark:border-[#E88B95]/30 flex items-center justify-center text-[#7C2D36] dark:text-[#E88B95] shrink-0">
                <BookOpen size={17} strokeWidth={2.2} />
              </div>

              <div className="flex flex-col text-left min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1E1915] dark:text-[#F4EFE6] leading-none truncate">
                    {isEditing ? 'Edit Volume' : 'Catalog Volume'}
                  </h2>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[9px] font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] bg-[#8C6D46]/12 dark:bg-[#D9B675]/15 border border-[#8C6D46]/30 dark:border-[#D9B675]/35 px-1.5 py-0.5 rounded shrink-0"
                  >
                    {isEditing ? 'Update' : '✦ AI Fill'}
                  </span>
                </div>
                <p
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#6B6054] dark:text-[#B8AA96] mt-1 truncate"
                >
                  {isEditing
                    ? 'Modify status, progress, score, or notes'
                    : 'Enter a book title & summon details automatically'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FAF6EC] dark:bg-[#191613] text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-white border border-[#CBBFA8] dark:border-[#3A322B] active:scale-95 transition-all flex items-center justify-center cursor-pointer shrink-0"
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
          <div
            style={{ animation: 'folioSection 300ms cubic-bezier(0.22,1,0.36,1) 40ms both' }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9]"
              >
                Book Title *
              </label>
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] text-[#8E8273] dark:text-[#968978] hidden sm:inline"
              >
                Auto-Fill fetches Author, GR &amp; Genre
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
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex-1 min-w-0 h-10 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95] transition-colors"
              />

              <button
                type="button"
                onClick={handleAutoFill}
                disabled={isAutoFilling || !title.trim()}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="h-10 px-3 sm:px-3.5 rounded-md bg-[#8C6D46]/15 hover:bg-[#8C6D46] text-[#6B5132] dark:text-[#D9B675] hover:text-[#FAF6EC] dark:hover:text-zinc-950 border border-[#8C6D46]/45 hover:border-[#8C6D46] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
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
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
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
                className="w-full h-10 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95] transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
              >
                Genre
              </label>
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g. Sci-Fi, Finance & Business"
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-10 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95] transition-colors"
              />
            </div>
          </div>

          {/* Series (Optional) */}
          <div className="space-y-1">
            <label
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
            >
              Series (Optional)
            </label>
            <input
              type="text"
              value={series}
              onChange={(e) => setSeries(e.target.value)}
              placeholder="e.g. Harry Potter, The Shiva Trilogy"
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="w-full h-10 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95] transition-colors"
            />
          </div>

          {/* Reading Progress Row (Current Page / Total Pages / Current Chapter) */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block truncate"
              >
                Current Page
              </label>
              <input
                type="number"
                min="0"
                value={currentPage}
                onChange={(e) => setCurrentPage(e.target.value)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-9 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block truncate"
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
                className="w-full h-9 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block truncate"
              >
                Current Ch.
              </label>
              <input
                type="number"
                min="0"
                value={currentChapter}
                onChange={(e) => setCurrentChapter(e.target.value)}
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="w-full h-9 px-2.5 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>
          </div>

          {/* AI Synopsis Preview (if populated) */}
          {overview && (
            <div className="p-3 rounded-lg bg-[#8C6D46]/8 border border-[#8C6D46]/30 text-sm italic text-[#5C5146] dark:text-[#C8BCA9] leading-relaxed">
              <span
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[9px] not-italic font-bold uppercase tracking-wider text-[#8C6D46] dark:text-[#D9B675] block mb-0.5"
              >
                ✦ Synopsis
              </span>
              {overview}
            </div>
          )}

          {/* Reading Status Selector */}
          <div className="space-y-1.5">
            <label
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
            >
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
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md border text-[11px] sm:text-xs font-bold transition-all cursor-pointer text-left active:scale-[0.98] ${
                      isLastOnMobile ? 'col-span-2 sm:col-span-1' : ''
                    } ${
                      isSelected
                        ? opt.active
                        : 'bg-[#FBF7EE] dark:bg-[#12100E] border-[#CBBFA8] dark:border-[#3A322B] text-[#5C5146] dark:text-[#C8BCA9] hover:border-[#8C6D46] dark:hover:border-[#D9B675]'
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
          <div className="p-3.5 sm:p-4 rounded-lg bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] space-y-3 relative">
            <div className="flex items-center justify-between gap-2 border-b border-[#E5DEC9] dark:border-[#2C2722] pb-2.5">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9]"
                  >
                    Your Score
                  </span>
                  <button
                    type="button"
                    onClick={() => setHasPersonalRating((prev) => !prev)}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border cursor-pointer transition-colors ${
                      hasPersonalRating
                        ? 'bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 border-[#7C2D36] dark:border-[#E88B95]'
                        : 'bg-[#FAF6EC] dark:bg-[#191613] text-[#6B6054] dark:text-[#B8AA96] border-[#CBBFA8] dark:border-[#3A322B]'
                    }`}
                  >
                    {hasPersonalRating ? 'Scored' : 'Unrated'}
                  </button>
                </div>
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] text-[#8E8273] dark:text-[#968978]"
                >
                  Scale of 0.0 to 10.0
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {hasPersonalRating && (
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`px-2 sm:px-2.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold uppercase tracking-wider border transition-all ${tier.badge}`}
                  >
                    {tier.label}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setIsFavorite((prev) => !prev)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                    isFavorite
                      ? 'bg-[#7C2D36]/15 dark:bg-[#E88B95]/15 border-[#7C2D36]/45 dark:border-[#E88B95]/45 text-[#7C2D36] dark:text-[#E88B95]'
                      : 'bg-[#FAF6EC] dark:bg-[#191613] border-[#CBBFA8] dark:border-[#3A322B] text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-white'
                  }`}
                >
                  <Heart
                    size={12}
                    className={`transition-colors ${
                      isFavorite
                        ? 'fill-[#7C2D36] text-[#7C2D36] dark:fill-[#E88B95] dark:text-[#E88B95]'
                        : 'text-[#8E8273]'
                    }`}
                  />
                  <span className="hidden xs:inline">Favorite</span>
                  <span className="xs:hidden">Fav</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 p-3 rounded-md bg-[#F3EFE6]/80 dark:bg-[#191613] border border-[#E5DEC9] dark:border-[#2C2722]">
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="flex items-baseline gap-1"
              >
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1915] dark:text-[#F4EFE6] leading-none">
                  {hasPersonalRating ? rating.toFixed(1) : '—'}
                </span>
                <span className="text-xs font-bold text-[#8E8273] dark:text-[#968978]">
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
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`h-8 sm:h-auto px-1 sm:px-2.5 py-1 text-center rounded text-[11px] sm:text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                      hasPersonalRating && Math.abs(rating - val) < 0.05
                        ? 'bg-[#7C2D36] dark:bg-[#E88B95] text-[#FAF6EC] dark:text-zinc-950 border-[#7C2D36] dark:border-[#E88B95]'
                        : 'bg-[#FAF6EC] dark:bg-[#12100E] text-[#5C5146] dark:text-[#C8BCA9] border-[#CBBFA8] dark:border-[#3A322B] hover:border-[#8C6D46] dark:hover:border-[#D9B675]'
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
                className="w-8 h-8 rounded-md bg-[#FAF6EC] dark:bg-[#191613] hover:bg-[#F3EFE6] dark:hover:bg-[#221D19] border border-[#CBBFA8] dark:border-[#3A322B] flex items-center justify-center text-[#5C5146] dark:text-[#C8BCA9] transition-all cursor-pointer shrink-0 active:scale-95"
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
                className="flex-1 h-2 bg-[#E5DEC9] dark:bg-[#2C2722] rounded-full appearance-none accent-[#7C2D36] dark:accent-[#E88B95] cursor-pointer"
              />

              <button
                type="button"
                onClick={() => adjustScore(0.1)}
                className="w-8 h-8 rounded-md bg-[#FAF6EC] dark:bg-[#191613] hover:bg-[#F3EFE6] dark:hover:bg-[#221D19] border border-[#CBBFA8] dark:border-[#3A322B] flex items-center justify-center text-[#5C5146] dark:text-[#C8BCA9] transition-all cursor-pointer shrink-0 active:scale-95"
              >
                <Plus size={13} strokeWidth={2.5} />
              </button>
            </div>
          </div>

          {/* Metadata: Goodreads Score, Custom Popularity Dropdown & Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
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
                className="w-full h-9 px-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-xs font-semibold text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95]"
              />
            </div>

            <div className="space-y-1">
              <label
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
              >
                Popularity Tier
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
                className="flex justify-between items-center"
              >
                <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9]">
                  Difficulty
                </label>
                <span className="text-[10px] font-bold text-[#7C2D36] dark:text-[#E88B95]">
                  {difficulty}/10 ({difficultyTier})
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={difficulty || 3}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                className="w-full h-2 mt-2.5 bg-[#E5DEC9] dark:bg-[#2C2722] rounded-full appearance-none accent-[#7C2D36] dark:accent-[#E88B95] cursor-pointer"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#5C5146] dark:text-[#C8BCA9] block"
            >
              Review &amp; Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Takeaways, favorite quotes, or why it's on your list..."
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className="w-full p-3 rounded-md bg-[#FBF7EE] dark:bg-[#12100E] border border-[#CBBFA8] dark:border-[#3A322B] text-base italic text-[#1E1915] dark:text-[#F4EFE6] placeholder:text-[#9A8E7E] outline-none focus:border-[#7C2D36] dark:focus:border-[#E88B95] transition-colors resize-none"
            />
          </div>
        </form>

        {/* FOOTER */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#E5DEC9] dark:border-[#2C2722] bg-[#F3EFE6] dark:bg-[#141210] flex items-center justify-between gap-3 shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] sm:pb-4">
          <button
            type="button"
            onClick={onClose}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="px-4 py-2 rounded-md text-xs font-bold text-[#6B6054] dark:text-[#B8AA96] hover:text-[#1E1915] dark:hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="flex items-center gap-2 px-5 sm:px-6 py-2.5 rounded-md bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#E88B95] dark:hover:bg-[#F09EA7] text-[#FAF6EC] dark:text-zinc-950 text-xs font-bold uppercase tracking-wider active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-[0_4px_14px_rgba(124,45,54,0.28)]"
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