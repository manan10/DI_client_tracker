import React, { useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Edit3,
  Trash2,
  X,
  Library,
  BookOpen
} from 'lucide-react';

const OpenBookSpread = ({
  entry,
  seriesName,
  currentIndex,
  totalInShelf,
  onStep,
  onClose,
  StatusBadgeDropdown,
  onQuickStatusChange,
  onOpenQuickLog,
  onToggleFavorite,
  onOpenEdit,
  onDeleteRequest,
  todayKey
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onStep(-1);
      if (e.key === 'ArrowRight') onStep(1);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onStep]);

  if (!entry) return null;

  const b = entry.book || {};
  const hasProgress = (entry.currentPage || 0) > 0 || (entry.currentChapter || 0) > 0;
  const progressPct =
    b.totalPages && entry.currentPage
      ? Math.min(100, Math.round((entry.currentPage / b.totalPages) * 100))
      : null;

  const coverBorder =
    entry.status === 'READING'
      ? 'bg-[#6E252D] dark:bg-[#4A1A20]'
      : entry.status === 'READ'
      ? 'bg-[#244136] dark:bg-[#192D25]'
      : 'bg-[#3A2D25] dark:bg-[#261E19]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={b.title}
    >
      {/* Hardcover Outer Binding (Flying Open Animation) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-3xl rounded-xl p-1.5 sm:p-2.5 ${coverBorder} shadow-[0_28px_70px_rgba(0,0,0,0.55)] animate-in zoom-in-90 fade-in duration-300`}
      >
        {/* Inner Open Book Pages Spread */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 rounded-lg bg-[#FAF6EC] dark:bg-[#1C1A17] text-[#1E1915] dark:text-[#F4EFE6] overflow-hidden border border-[#CBBFA8] dark:border-[#36302A] max-h-[85vh] overflow-y-auto">
          {/* Center Spine Crease Shadow (Desktop) */}
          <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-black/10 dark:via-black/40 to-transparent z-10" />
          <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[1px] bg-[#CBBFA8] dark:bg-[#3A332C] z-10" />

          {/* Oxblood Silk Bookmark Ribbon Hanging from Top Center */}
          <svg
            viewBox="0 0 16 40"
            className="hidden md:block pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-9 z-20 drop-shadow-sm"
            fill="none"
          >
            <path
              d="M2 0H14V38L8 32L2 38V0Z"
              className="fill-[#7C2D36] dark:fill-[#D97782]"
            />
          </svg>

          {/* =============================================================== */}
          {/* LEFT PAGE (VERSO): TITLE PAGE & COLOPHON                        */}
          {/* =============================================================== */}
          <div className="p-5 sm:p-7 md:pr-8 flex flex-col justify-between gap-5 border-b md:border-b-0 border-[#E5DEC9] dark:border-[#2C2722]">
            <div className="space-y-3">
              {/* Top Folio Header */}
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7C2D36] dark:text-[#D97782]"
                >
                  {b.genre || 'Library Volume'}
                </span>

                {/* Mobile Close Button */}
                <button
                  type="button"
                  onClick={onClose}
                  className="md:hidden h-7 w-7 rounded flex items-center justify-center text-[#7A6F62] hover:text-[#1E1915] dark:hover:text-white cursor-pointer"
                  title="Close book"
                >
                  <X size={16} />
                </button>
              </div>

              {seriesName && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6B6054] dark:text-[#A3988A]">
                  <Library size={12} className="text-[#7C2D36] dark:text-[#D97782]" />
                  <span style={{ fontFamily: "'Fira Code', monospace" }}>
                    {seriesName}
                    {b.seriesOrder ? ` · Book ${b.seriesOrder}` : ''}
                  </span>
                </div>
              )}

              {/* Book Title & Author */}
              <div className="space-y-1 pt-1">
                <h2
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  className="text-3xl sm:text-[34px] font-bold leading-[1.1] tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6]"
                >
                  {b.title}
                </h2>
                {b.author && (
                  <p
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="text-lg italic text-[#6B6054] dark:text-[#A3988A]"
                  >
                    by {b.author}
                  </p>
                )}
              </div>

              {/* Reading Progress */}
              {hasProgress && entry.status !== 'READ' && (
                <div className="pt-2 space-y-1.5">
                  <div
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="flex items-center justify-between text-[10px] font-semibold text-[#7C2D36] dark:text-[#D97782]"
                  >
                    <span>
                      {entry.currentPage > 0
                        ? `Page ${entry.currentPage}${b.totalPages ? ` of ${b.totalPages}` : ''}`
                        : ''}
                      {entry.currentPage > 0 && entry.currentChapter > 0 ? ' · ' : ''}
                      {entry.currentChapter > 0 ? `Chapter ${entry.currentChapter}` : ''}
                    </span>
                    {progressPct !== null && <span>{progressPct}%</span>}
                  </div>
                  {progressPct !== null && (
                    <div className="h-1.5 w-full rounded-full bg-[#E5DEC9] dark:bg-[#2A2520] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#7C2D36] dark:bg-[#D97782] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Margin Notes */}
              {entry.notes && (
                <blockquote
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  className="mt-2 text-base italic text-[#5C5146] dark:text-[#B5AA9C] border-l-2 border-[#7C2D36]/40 dark:border-[#D97782]/40 pl-3 py-0.5 leading-snug"
                >
                  “{entry.notes}”
                </blockquote>
              )}
            </div>

            {/* Bottom Colophon Metadata */}
            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="flex items-center gap-2 flex-wrap text-[10px] text-[#7A6F62] dark:text-[#968B7D] pt-3 border-t border-[#E5DEC9] dark:border-[#2C2722]"
            >
              {b.totalPages ? (
                <span className="inline-flex items-center gap-1">
                  <BookOpen size={11} />
                  {b.totalPages} pp.
                </span>
              ) : null}
              {b.difficultyTier && (
                <span>
                  {b.totalPages ? '· ' : ''}
                  {b.difficultyTier}
                  {b.difficulty ? ` ${b.difficulty}/10` : ''}
                </span>
              )}
              {b.goodreadsRating !== null && b.goodreadsRating !== undefined && (
                <span>· GR {b.goodreadsRating}/5</span>
              )}
              {entry.rating !== null && entry.rating !== undefined && (
                <span className="font-bold text-[#7C2D36] dark:text-[#D97782]">
                  · ★ {Number(entry.rating).toFixed(1)}/10
                </span>
              )}
            </div>
          </div>

          {/* =============================================================== */}
          {/* RIGHT PAGE (RECTO): READER'S MENU & ACTIONS                     */}
          {/* =============================================================== */}
          <div className="p-5 sm:p-7 md:pl-8 flex flex-col justify-between gap-5 bg-[#F6F1E5]/60 dark:bg-[#171512]">
            {/* Top Navigation: Prev / Next Volume + Desktop Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  disabled={totalInShelf <= 1}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="h-7 px-2 rounded border border-[#D4CBB8] dark:border-[#2E2924] bg-[#FAF6EC] dark:bg-[#1C1A17] hover:border-[#7C2D36] dark:hover:border-[#D97782] disabled:opacity-35 flex items-center gap-1 text-[10px] font-semibold text-[#2C241E] dark:text-[#E8E0D4] cursor-pointer transition-colors"
                >
                  <ChevronLeft size={12} />
                  <span>Prev</span>
                </button>
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold text-[#7A6F62] dark:text-[#968B7D] px-1 tabular-nums"
                >
                  {currentIndex + 1} / {totalInShelf}
                </span>
                <button
                  type="button"
                  onClick={() => onStep(1)}
                  disabled={totalInShelf <= 1}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="h-7 px-2 rounded border border-[#D4CBB8] dark:border-[#2E2924] bg-[#FAF6EC] dark:bg-[#1C1A17] hover:border-[#7C2D36] dark:hover:border-[#D97782] disabled:opacity-35 flex items-center gap-1 text-[10px] font-semibold text-[#2C241E] dark:text-[#E8E0D4] cursor-pointer transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight size={12} />
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="hidden md:flex h-7 w-7 rounded items-center justify-center text-[#7A6F62] hover:text-[#1E1915] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                title="Return book to shelf (Esc)"
              >
                <X size={15} />
              </button>
            </div>

            {/* Action Menu Inside Open Book */}
            <div className="space-y-2.5">
              <div
                style={{ fontFamily: "'Fira Code', monospace" }}
                className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A6F62] dark:text-[#968B7D]"
              >
                Volume Actions
              </div>

              <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#FAF6EC] dark:bg-[#1C1A17] border border-[#DFD7C5] dark:border-[#2E2924]">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[11px] font-semibold text-[#5C5146] dark:text-[#A3988A]"
                >
                  Shelf Status
                </span>
                <StatusBadgeDropdown
                  status={entry.status}
                  onChange={(nextStatus) => onQuickStatusChange(entry._id, nextStatus)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {entry.status !== 'READ' && (
                  <button
                    type="button"
                    onClick={() => onOpenQuickLog(entry._id, todayKey)}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="h-9 px-3 rounded-lg bg-[#7C2D36] hover:bg-[#66232B] dark:bg-[#D97782] dark:hover:bg-[#E28A94] text-[#FAF9F6] dark:text-zinc-950 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Flame size={13} />
                    <span>Log Read</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => onToggleFavorite(entry._id, e)}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className={`h-9 px-3 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    entry.status === 'READ' ? 'col-span-2' : ''
                  } ${
                    entry.isFavorite
                      ? 'bg-[#7C2D36]/12 border-[#7C2D36] text-[#7C2D36] dark:bg-[#D97782]/15 dark:border-[#D97782] dark:text-[#D97782]'
                      : 'bg-[#FAF6EC] dark:bg-[#1C1A17] border-[#D4CBB8] dark:border-[#2E2924] text-[#2C241E] dark:text-[#E8E0D4] hover:border-[#7C2D36]'
                  }`}
                >
                  <svg viewBox="0 0 16 24" className="w-3 h-4 overflow-visible" fill="none">
                    <path
                      d="M2.5 1H10.5L13.5 4V22L8 17.6L2.5 22V1Z"
                      className={entry.isFavorite ? 'fill-current' : 'stroke-current'}
                      strokeWidth={entry.isFavorite ? 0 : 1.8}
                    />
                  </svg>
                  <span>{entry.isFavorite ? 'Bookmarked' : 'Bookmark'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    onClose();
                    onOpenEdit(entry, e);
                  }}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="h-9 px-3 rounded-lg bg-[#1E1915] dark:bg-[#F4EFE6] text-[#FAF6EC] dark:text-[#1E1915] hover:bg-[#7C2D36] hover:text-[#FAF9F6] dark:hover:bg-[#D97782] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Edit3 size={12} />
                  <span>Edit Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDeleteRequest(entry);
                  }}
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="h-9 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-600 text-rose-700 hover:text-white dark:text-rose-400 dark:hover:text-white border border-rose-500/30 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Trash2 size={12} />
                  <span>Remove</span>
                </button>
              </div>
            </div>

            <div
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] text-[#9A8E7E] dark:text-[#6E655A] text-right hidden md:block"
            >
              Use ← → keys to flip · Esc to shelve
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenBookSpread;
