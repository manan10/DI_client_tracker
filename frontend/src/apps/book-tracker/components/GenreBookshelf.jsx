import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SPINE_THEMES = [
  {
    bg: 'bg-gradient-to-r from-[#65222A] via-[#7C2D36] to-[#5E1F27]',
    text: 'text-[#F5E6CC]',
    foil: 'bg-[#E6CFA8]/50',
    sub: 'text-[#E6CFA8]/85'
  },
  {
    bg: 'bg-gradient-to-r from-[#223D32] via-[#2B4C3F] to-[#1E362C]',
    text: 'text-[#F2EAD9]',
    foil: 'bg-[#DFC99B]/45',
    sub: 'text-[#DFC99B]/85'
  },
  {
    bg: 'bg-gradient-to-r from-[#1B2A3E] via-[#23354D] to-[#182537]',
    text: 'text-[#F2ECE1]',
    foil: 'bg-[#DFC99B]/45',
    sub: 'text-[#DFC99B]/85'
  },
  {
    bg: 'bg-gradient-to-r from-[#57361A] via-[#6B4423] to-[#4E3017]',
    text: 'text-[#F7EBDC]',
    foil: 'bg-[#E8D2A6]/50',
    sub: 'text-[#E8D2A6]/85'
  },
  {
    bg: 'bg-gradient-to-r from-[#3D2236] via-[#4D2C44] to-[#351D2F]',
    text: 'text-[#F4E9F0]',
    foil: 'bg-[#E6CFA8]/45',
    sub: 'text-[#E6CFA8]/85'
  },
  {
    bg: 'bg-gradient-to-r from-[#26292E] via-[#31353B] to-[#212428]',
    text: 'text-[#EFECE6]',
    foil: 'bg-[#D6C39E]/45',
    sub: 'text-[#D6C39E]/80'
  }
];

const SPINE_HEIGHTS = [
  'h-[208px] sm:h-[228px]',
  'h-[220px] sm:h-[240px]',
  'h-[198px] sm:h-[218px]',
  'h-[214px] sm:h-[234px]',
  'h-[226px] sm:h-[246px]'
];

const getHashIndex = (str = '', mod = 1) => {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % mod;
};

const GenreBookshelf = ({ genreSection, selectedEntryId, onSelectEntry }) => {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener('resize', updateScrollArrows);
    return () => window.removeEventListener('resize', updateScrollArrows);
  }, [genreSection.totalCount]);

  const scrollShelf = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.7));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth'
    });
  };

  const renderSpine = (entry, idx, isSeries = false) => {
    const b = entry.book || {};
    const isSelected = entry._id === selectedEntryId;
    const themeIdx =
      entry.status === 'READING'
        ? 0
        : entry.status === 'READ'
        ? 1
        : getHashIndex(b.title || entry._id, SPINE_THEMES.length);
    const theme = SPINE_THEMES[themeIdx];
    const heightClass = isSeries
      ? 'h-[206px] sm:h-[226px]'
      : SPINE_HEIGHTS[getHashIndex((b.title || '') + idx, SPINE_HEIGHTS.length)];
    const widthClass =
      (b.totalPages || 0) > 420 ? 'w-14 sm:w-16' : 'w-12.5 sm:w-14.5';

    return (
      <button
        key={entry._id}
        type="button"
        data-spine-id={entry._id}
        onClick={() => onSelectEntry(entry._id)}
        title={`${b.title}${b.author ? ` — ${b.author}` : ''}`}
        className={`group/spine relative shrink-0 ${widthClass} ${heightClass} ${theme.bg} rounded-t-[4px] border-l border-t border-black/20 dark:border-black/50 flex flex-col items-center justify-between py-2.5 px-1 cursor-pointer outline-none transition-all duration-300 ease-out ${
          isSelected
            ? '-translate-y-6 scale-[1.08] z-30 border-r-[5px] border-r-[#EFE7D6] dark:border-r-[#D6CCB8] ring-2 ring-[#E6CFA8] shadow-[8px_18px_30px_rgba(20,12,6,0.42)]'
            : 'border-r border-black/25 hover:-translate-y-3 hover:z-10 shadow-[2px_0_6px_rgba(0,0,0,0.18)]'
        }`}
      >
        {/* Favorite Bookmark Ribbon Peeking Out Top */}
        {entry.isFavorite && (
          <svg
            viewBox="0 0 12 18"
            className="absolute -top-2.5 right-1.5 w-2.5 h-3.5 drop-shadow-xs"
            fill="none"
          >
            <path d="M1 0H11V17L6 13.5L1 17V0Z" className="fill-[#D9B675]" />
          </svg>
        )}

        {/* Top Gold-Foil Spine Band */}
        <div className="w-full flex flex-col items-center gap-1 shrink-0">
          <span className={`w-3/4 h-[1.5px] ${theme.foil}`} />
          {isSeries && b.seriesOrder ? (
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className={`text-[8px] font-bold tracking-tighter ${theme.sub}`}
            >
              v{b.seriesOrder}
            </span>
          ) : null}
        </div>

        {/* Vertical Book Title & Author Name on Spine */}
        <div className="flex-1 w-full flex items-center justify-center gap-0.5 overflow-hidden py-1.5 px-0.5">
          <span
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              writingMode: 'vertical-rl'
            }}
            className={`rotate-180 text-[12.5px] sm:text-[13.5px] font-bold leading-none tracking-[0.01em] ${theme.text} line-clamp-1 max-h-full overflow-hidden text-ellipsis select-none`}
          >
            {b.title}
          </span>

          {b.author && (
            <span
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                writingMode: 'vertical-rl'
              }}
              className={`rotate-180 text-[10px] sm:text-[10.5px] italic leading-none ${theme.sub} line-clamp-1 max-h-full overflow-hidden text-ellipsis select-none`}
            >
              {b.author}
            </span>
          )}
        </div>

        {/* Bottom Gold-Foil Band */}
        <div className="w-full flex flex-col items-center gap-1 shrink-0">
          <span className={`w-3/4 h-[1.5px] ${theme.foil}`} />
        </div>

        {/* Subtle Spine Highlight Edge */}
        <span className="pointer-events-none absolute inset-y-0 left-0.5 w-[1px] bg-white/15" />
      </button>
    );
  };

  return (
    <section className="flex flex-col">
      {/* Shelf Header: Genre Name + Volume Count + Shelf Scroll Arrows */}
      <div className="flex items-center justify-between gap-3 px-0.5 pb-2">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.01em] text-[#1E1915] dark:text-[#F4EFE6] truncate">
            {genreSection.genre}
          </h2>
          <span
            style={{ fontFamily: "'Fira Code', monospace" }}
            className="text-[10px] font-semibold uppercase tracking-wider text-[#7A6F62] dark:text-[#968B7D] shrink-0 tabular-nums"
          >
            {genreSection.totalCount}{' '}
            {genreSection.totalCount === 1 ? 'vol' : 'vols'}
          </span>
        </div>

        {/* Shelf Navigation Arrows */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollShelf('left')}
            disabled={!canScrollLeft}
            className="h-7 w-7 rounded-md border border-[#D4CBB8] dark:border-[#2E2924] bg-[#FAF7F0] dark:bg-[#191715] flex items-center justify-center text-[#2C241E] dark:text-[#E8E0D4] hover:border-[#7C2D36] dark:hover:border-[#D97782] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
            title="Scroll shelf left"
            aria-label="Scroll shelf left"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => scrollShelf('right')}
            disabled={!canScrollRight}
            className="h-7 w-7 rounded-md border border-[#D4CBB8] dark:border-[#2E2924] bg-[#FAF7F0] dark:bg-[#191715] flex items-center justify-center text-[#2C241E] dark:text-[#E8E0D4] hover:border-[#7C2D36] dark:hover:border-[#D97782] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
            title="Scroll shelf right"
            aria-label="Scroll shelf right"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Standing Books & Series Boxsets on the Shelf */}
      <div className="relative rounded-t-xl bg-[#EAE3D3]/55 dark:bg-[#151311]/90 border border-b-0 border-[#D8D0BE] dark:border-[#2A2520] pt-5 px-2.5 sm:px-4">
        <div
          ref={scrollRef}
          onScroll={updateScrollArrows}
          className="flex items-end gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar pt-6 pb-0 scroll-smooth"
        >
          {/* Series Boxsets */}
          {genreSection.seriesGroups.map((seriesGroup) => (
            <div
              key={seriesGroup.seriesName}
              className="relative shrink-0 flex flex-col rounded-t-md border-2 border-b-0 border-[#3A2C24] dark:border-[#4A3A30] bg-[#261D18] dark:bg-[#1F1814] px-1.5 pt-1 shadow-[4px_2px_10px_rgba(20,12,6,0.22)]"
            >
              {/* Boxset Slipcase Top Lip Label */}
              <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5 border-b border-[#D9B675]/30">
                <span
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  className="text-[11px] font-bold text-[#E6CFA8] truncate max-w-[140px] sm:max-w-[180px]"
                  title={seriesGroup.seriesName}
                >
                  {seriesGroup.seriesName}
                </span>
                <span
                  style={{ fontFamily: "'Fira Code', monospace" }}
                  className="text-[8px] font-bold uppercase text-[#D9B675]/80 shrink-0"
                >
                  {seriesGroup.items.length}v
                </span>
              </div>

              {/* Books Standing Inside Boxset */}
              <div className="flex items-end gap-1 pt-2">
                {seriesGroup.items.map((entry, idx) =>
                  renderSpine(entry, idx, true)
                )}
              </div>
            </div>
          ))}

          {/* Standalone Books */}
          {genreSection.standalones.map((entry, idx) =>
            renderSpine(entry, idx, false)
          )}
        </div>
      </div>

      {/* Physical Walnut Shelf Plank */}
      <div className="h-3 w-full rounded-b-md bg-gradient-to-b from-[#9A744B] via-[#7A5733] to-[#573C20] dark:from-[#4C3623] dark:via-[#362517] dark:to-[#24180E] border-x border-b border-[#4A3219] dark:border-[#1B120B] shadow-[0_6px_14px_rgba(45,28,12,0.22)]" />
    </section>
  );
};

export default GenreBookshelf;
