import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Edit3,
  Trash2,
  X,
  Library,
  BookOpen,
  ShoppingBag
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
  const [flipKey, setFlipKey] = useState(0);

  useEffect(() => {
    setFlipKey((k) => k + 1);
  }, [entry?._id]);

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

  const coverColor =
    entry.status === 'READING'
      ? 'bg-[#6A2029] border-[#4A141A]'
      : entry.status === 'READ'
      ? 'bg-[#213E32] border-[#152820]'
      : 'bg-[#362820] border-[#221813]';

  return (
    <div
      style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0C0907]/75 backdrop-blur-sm animate-in fade-in duration-200 lining-nums tabular-nums"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={b.title}
    >
      <style>{`
        @keyframes spellBookFly {
          0% {
            opacity: 0;
            transform: perspective(1600px) translateY(-90px) rotateX(40deg) rotateZ(-6deg) scale(0.35, 0.72);
          }
          34% {
            opacity: 1;
            transform: perspective(1600px) translateY(44px) rotateX(24deg) rotateZ(3deg) scale(0.52, 0.82);
          }
          70% {
            opacity: 1;
            transform: perspective(1600px) translateY(-14px) rotateX(-4deg) rotateZ(-1deg) scale(0.96, 0.98);
          }
          100% {
            opacity: 1;
            transform: perspective(1600px) translateY(0) rotateX(0deg) rotateZ(0deg) scale(1);
          }
        }
        @keyframes pageFlipIn {
          0% {
            opacity: 0.4;
            transform: scaleX(0.96);
          }
          100% {
            opacity: 1;
            transform: scaleX(1);
          }
        }
      `}</style>

      {/* 3D Open-Book Silhouette Wrapper (Not a rectangle!) */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'spellBookFly 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
        className="relative w-full max-w-[850px] flex items-stretch justify-center drop-shadow-[0_32px_65px_rgba(0,0,0,0.75)]"
      >
        {/* Warm Candlelight Halo Behind Open Book */}
        <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.18)_0%,transparent_65%)] blur-xl" />

        {/* Hardcover Book Backing (Shaped with notched center spine) */}
        <div
          key={flipKey}
          style={{ animation: 'pageFlipIn 240ms ease-out forwards' }}
          className="relative w-full grid grid-cols-1 md:grid-cols-2 items-stretch max-h-[85vh] overflow-y-auto md:overflow-visible"
        >
          {/* =============================================================== */}
          {/* LEFT PAGE (VERSO) — Curved Outer Edge & Fanned Paper Stack      */}
          {/* =============================================================== */}
          <div className="relative flex items-stretch">
            {/* Left Hardcover Board */}
            <div
              className={`hidden md:block w-3 shrink-0 rounded-l-[14px] ${coverColor} border-y border-l shadow-inner`}
            />
            {/* Fanned Left Paper Leaves */}
            <div className="hidden md:block w-1.5 shrink-0 my-1.5 bg-gradient-to-r from-[#D5C9B0] via-[#EAE0CC] to-[#F7F1E3] border-y border-[#BFB297]" />

            {/* Left Parchment Page (Gull-wing curve into center spine) */}
            <div
              className="relative flex-1 bg-gradient-to-l from-[#ECE3CE] via-[#FBF7EE] to-[#F7F1E3] dark:from-[#151311] dark:via-[#1C1A17] dark:to-[#181613] text-[var(--book-ink)] p-5 sm:p-7 md:pr-8 flex flex-col justify-between gap-5 rounded-t-[16px] md:rounded-t-none md:rounded-tl-[10px] md:rounded-bl-[10px] md:rounded-tr-[26px] md:rounded-br-[18px] border border-[var(--book-border)] shadow-[inset_-14px_0_24px_-12px_rgba(30,20,10,0.22)] dark:shadow-[inset_-16px_0_26px_-10px_rgba(0,0,0,0.65)]"
            >
              <div className="space-y-3">
                {/* Top Folio Header */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--book-accent-text)]"
                  >
                    {b.genre || 'Library Volume'}
                  </span>

                  <button
                    type="button"
                    onClick={onClose}
                    className="md:hidden h-7 w-7 rounded flex items-center justify-center text-[#7A6F62] hover:text-[var(--book-ink)] cursor-pointer"
                    title="Close book"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Ornamental Hairline */}
                <div className="flex items-center gap-2 text-[#B8A88A] dark:text-[#5C5246]">
                  <span className="h-[1px] flex-1 bg-current opacity-45" />
                  <span className="text-xs leading-none">❦</span>
                  <span className="h-[1px] flex-1 bg-current opacity-45" />
                </div>

                {seriesName && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--book-ink-muted)]">
                    <Library size={12} className="text-[var(--book-accent-text)]" />
                    <span style={{ fontFamily: "'Fira Code', monospace" }}>
                      {seriesName}
                      {b.seriesOrder ? ` · Volume ${b.seriesOrder}` : ''}
                    </span>
                  </div>
                )}

                {/* Book Title & Author */}
                <div className="space-y-1.5 pt-1">
                  <h2
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="text-3xl sm:text-[34px] font-bold leading-[1.08] tracking-[-0.01em] text-[var(--book-ink)]"
                  >
                    {b.title}
                  </h2>
                  {b.author && (
                    <p
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                      className="text-lg italic text-[var(--book-ink-muted)]"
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
                      className="flex items-center justify-between text-[10px] font-semibold text-[var(--book-accent-text)]"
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
                      <div className="h-1.5 w-full rounded-full bg-[var(--book-border-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--book-accent)] transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Book Summary / Overview */}
                {b.overview && (
                  <p
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="pt-1 text-[15px] sm:text-base italic text-[var(--book-ink-muted)] leading-relaxed"
                  >
                    {b.overview}
                  </p>
                )}

                {/* Margin Notes */}
                {entry.notes && (
                  <blockquote
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    className="mt-2 text-base italic text-[var(--book-ink-muted)] border-l-2 border-[var(--book-accent)]/40 pl-3 py-0.5 leading-snug"
                  >
                    “{entry.notes}”
                  </blockquote>
                )}
              </div>

              {/* Bottom Colophon & Verso Page Number */}
              <div className="pt-3 border-t border-[var(--book-border-subtle)] flex items-center justify-between gap-2">
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="flex items-center gap-2 flex-wrap text-[10px] text-[var(--book-ink-muted)]"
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
                    <span className="font-bold text-[var(--book-accent-text)]">
                      · ★ {Number(entry.rating).toFixed(1)}/10
                    </span>
                  )}
                </div>

                <span
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  className="hidden md:inline italic text-xs text-[#9A8E7E] dark:text-[#6E655A]"
                >
                  i
                </span>
              </div>
            </div>
          </div>

          {/* Center Silk Bookmark Ribbon Hanging from the Spine Dip */}
          <svg
            viewBox="0 0 18 54"
            className="hidden md:block pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 w-4 h-12 z-30 drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]"
            fill="none"
          >
            <path
              d="M2 0H16V52L9 44L2 52V0Z"
              className="fill-[var(--book-accent)]"
            />
            <path
              d="M4.5 0V43"
              className="stroke-[#F5E6CC]/40"
              strokeWidth="0.8"
              strokeDasharray="2 1.5"
            />
          </svg>

          {/* =============================================================== */}
          {/* RIGHT PAGE (RECTO) — Curved Inner Spine & Fanned Paper Stack    */}
          {/* =============================================================== */}
          <div className="relative flex items-stretch">
            {/* Right Parchment Page (Gull-wing curve out from center spine) */}
            <div
              className="relative flex-1 bg-gradient-to-r from-[#ECE3CE] via-[#FBF7EE] to-[#F7F1E3] dark:from-[#141210] dark:via-[#1C1A17] dark:to-[#181613] text-[var(--book-ink)] p-5 sm:p-7 md:pl-8 flex flex-col justify-between gap-5 rounded-b-[16px] md:rounded-b-none md:rounded-tr-[10px] md:rounded-br-[10px] md:rounded-tl-[26px] md:rounded-bl-[18px] border border-[var(--book-border)] shadow-[inset_14px_0_24px_-12px_rgba(30,20,10,0.2)] dark:shadow-[inset_16px_0_26px_-10px_rgba(0,0,0,0.65)]"
            >
              {/* Top Navigation: Prev / Next Volume + Desktop Close */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onStep(-1)}
                    disabled={totalInShelf <= 1}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="h-7 px-2 rounded border border-[var(--book-border)] bg-[var(--book-surface)] hover:border-[var(--book-accent)] disabled:opacity-35 flex items-center gap-1 text-[10px] font-semibold text-[var(--book-ink)] cursor-pointer transition-colors"
                  >
                    <ChevronLeft size={12} />
                    <span>Prev</span>
                  </button>
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[10px] font-bold text-[var(--book-ink-muted)] px-1 tabular-nums"
                  >
                    {currentIndex + 1} / {totalInShelf}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStep(1)}
                    disabled={totalInShelf <= 1}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="h-7 px-2 rounded border border-[var(--book-border)] bg-[var(--book-surface)] hover:border-[var(--book-accent)] disabled:opacity-35 flex items-center gap-1 text-[10px] font-semibold text-[var(--book-ink)] cursor-pointer transition-colors"
                  >
                    <span>Next</span>
                    <ChevronRight size={12} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="hidden md:flex h-7 w-7 rounded items-center justify-center text-[#7A6F62] hover:text-[var(--book-ink)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                  title="Return book to shelf (Esc)"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Action Menu Inside Open Book */}
              <div className="space-y-2.5">
                <div
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--book-ink-muted)]"
                >
                  Volume Actions
                </div>

                <div className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[var(--book-surface)] border border-[var(--book-border-subtle)]">
                  <span
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className="text-[11px] font-semibold text-[var(--book-ink-muted)]"
                  >
                    Shelf Status
                  </span>
                  <StatusBadgeDropdown
                    status={entry.status}
                    onChange={(nextStatus) => onQuickStatusChange(entry._id, nextStatus)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {entry.status === 'WISHLIST' ? (
                    <button
                      type="button"
                      onClick={() => onQuickStatusChange(entry._id, 'TO_READ')}
                      style={{ fontFamily: "'Fira Code', monospace" }}
                      className="h-9 px-3 rounded-lg bg-[#2B4C3F] hover:bg-[#1E362C] dark:bg-[#6CA88E] dark:hover:bg-[#7DB89E] text-[#FAF6EC] dark:text-zinc-950 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag size={13} />
                      <span>Bought → Backlog</span>
                    </button>
                  ) : (
                    entry.status !== 'READ' && (
                      <button
                        type="button"
                        onClick={() => onOpenQuickLog(entry._id, todayKey)}
                        style={{ fontFamily: "'Fira Code', monospace" }}
                        className="h-9 px-3 rounded-lg bg-[var(--book-accent)] hover:bg-[var(--book-accent-hover)] text-[var(--book-ink-inverse)] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Flame size={13} />
                        <span>Log Read</span>
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={(e) => onToggleFavorite(entry._id, e)}
                    style={{ fontFamily: "'Fira Code', monospace" }}
                    className={`h-9 px-3 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      entry.status === 'READ' ? 'col-span-2' : ''
                    } ${
                      entry.isFavorite
                        ? 'bg-[var(--book-accent-glow)] border-[var(--book-accent)] text-[var(--book-accent-text)]'
                        : 'bg-[var(--book-surface)] border-[#D4CBB8] dark:border-[#2E2924] text-[var(--book-ink)] hover:border-[var(--book-accent)]'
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
                    className="h-9 px-3 rounded-lg bg-[var(--book-ink)] text-[var(--book-bg)] hover:bg-[var(--book-accent)] hover:text-[var(--book-ink-inverse)] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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

              {/* Bottom Recto Page Number & Shortcut Hint */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--book-border-subtle)]">
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[9px] text-[#9A8E7E] dark:text-[#6E655A]"
                >
                  ← → flip · Esc shelve
                </span>
                <span
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  className="hidden md:inline italic text-xs text-[#9A8E7E] dark:text-[#6E655A]"
                >
                  ii
                </span>
              </div>
            </div>

            {/* Fanned Right Paper Leaves */}
            <div className="hidden md:block w-1.5 shrink-0 my-1.5 bg-gradient-to-l from-[#D5C9B0] via-[#EAE0CC] to-[#F7F1E3] border-y border-[#BFB297]" />
            {/* Right Hardcover Board */}
            <div
              className={`hidden md:block w-3 shrink-0 rounded-r-[14px] ${coverColor} border-y border-r shadow-inner`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpenBookSpread;
