import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SPINE_THEMES = [
  {
    bg: 'bg-gradient-to-r from-[#5E1F27] via-[#7C2D36] to-[#531B22]',
    text: 'text-[#F5E6CC]',
    foil: 'bg-[#E6CFA8]/55',
    sub: 'text-[#E6CFA8]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#1F372D] via-[#2B4C3F] to-[#1A3027]',
    text: 'text-[#F2EAD9]',
    foil: 'bg-[#DFC99B]/50',
    sub: 'text-[#DFC99B]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#182638] via-[#23354D] to-[#142030]',
    text: 'text-[#F2ECE1]',
    foil: 'bg-[#DFC99B]/50',
    sub: 'text-[#DFC99B]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#523217] via-[#6B4423] to-[#472B13]',
    text: 'text-[#F7EBDC]',
    foil: 'bg-[#E8D2A6]/55',
    sub: 'text-[#E8D2A6]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#381F32] via-[#4D2C44] to-[#301A2B]',
    text: 'text-[#F4E9F0]',
    foil: 'bg-[#E6CFA8]/50',
    sub: 'text-[#E6CFA8]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#23262B] via-[#31353B] to-[#1D2024]',
    text: 'text-[#EFECE6]',
    foil: 'bg-[#D6C39E]/50',
    sub: 'text-[#D6C39E]/85'
  }
];

const SPINE_HEIGHTS = [
  'h-[176px] sm:h-[258px]',
  'h-[188px] sm:h-[272px]',
  'h-[168px] sm:h-[248px]',
  'h-[182px] sm:h-[264px]',
  'h-[194px] sm:h-[280px]'
];

const SPINE_WIDTHS = [
  'w-10 sm:w-13',      // Slim volume
  'w-11.5 sm:w-15',    // Standard trade
  'w-13 sm:w-17',      // Hardcover
  'w-14.5 sm:w-19',    // Thick tome
  'w-11 sm:w-14'       // Classic octavo
];

const getHashIndex = (str = '', mod = 1) => {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % mod;
};

const toRoman = (num) => {
  const map = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I']
  ];
  let n = num;
  let res = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      res += sym;
      n -= val;
    }
  }
  return res || String(num);
};

const GenreBookshelf = ({
  genreSection,
  shelfIndex = 0,
  isWideShelf = false,
  tabKey = '',
  selectedEntryId,
  onSelectEntry
}) => {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [droppingId, setDroppingId] = useState(null);
  const [hasArrived, setHasArrived] = useState(false);

  // Smoothly settle books onto the shelf as it approaches the viewport or on tab switch
  useEffect(() => {
    setHasArrived(false);
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          requestAnimationFrame(() => setHasArrived(true));
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '60px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [tabKey, genreSection.genre]);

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
  }, [genreSection.totalCount, isWideShelf]);

  const scrollShelf = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(220, Math.round(el.clientWidth * 0.7));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth'
    });
  };

  const handleBookClick = (entryId) => {
    setDroppingId(entryId);
    setTimeout(() => {
      onSelectEntry(entryId);
      setDroppingId(null);
    }, 400);
  };

  const hasOverflow = canScrollLeft || canScrollRight;

  const renderSpine = (entry, idx, isSeries = false) => {
    const b = entry.book || {};
    const isSelected = entry._id === selectedEntryId;
    const isDropping = entry._id === droppingId;
    const isReading = entry.status === 'READING';
    const themeIdx = isReading
      ? 0
      : entry.status === 'READ'
      ? 1
      : getHashIndex(b.title || entry._id, SPINE_THEMES.length);
    const theme = SPINE_THEMES[themeIdx];

    // 3 distinct binding craft styles: 0 = Classic Gold Foil, 1 = Raised Leather Ribs, 2 = Inset Foil Frame
    const bindingStyle = getHashIndex((b.title || '') + (b.author || ''), 3);

    const heightClass = isSeries
      ? 'h-[180px] sm:h-[262px]'
      : SPINE_HEIGHTS[getHashIndex((b.title || '') + idx, SPINE_HEIGHTS.length)];

    const widthClass = b.totalPages
      ? b.totalPages > 480
        ? SPINE_WIDTHS[3]
        : b.totalPages > 340
        ? SPINE_WIDTHS[2]
        : b.totalPages > 220
        ? SPINE_WIDTHS[1]
        : SPINE_WIDTHS[0]
      : (b.title || '').length > 26
      ? SPINE_WIDTHS[2]
      : SPINE_WIDTHS[
          getHashIndex((b.title || '') + (b.author || '') + idx, SPINE_WIDTHS.length)
        ];

    // Gentle, weightless floating offsets within shelf headroom (never clipped or janky)
    const scatterX = ((getHashIndex((b.title || '') + idx, 5) - 2) * 8) + 'px';
    const scatterY = (-24 - getHashIndex((b.author || '') + idx, 5) * 9) + 'px';
    const scatterRot = ((getHashIndex((b.title || '') + 'rot' + idx, 5) - 2) * 2.5) + 'deg';
    const staggerMs = (idx % 8) * 22;

    return (
      <button
        key={entry._id}
        type="button"
        data-spine-id={entry._id}
        onClick={() => handleBookClick(entry._id)}
        title={`${b.title}${b.author ? ` — ${b.author}` : ''}`}
        style={{
          '--fly-x': scatterX,
          '--fly-y': scatterY,
          '--fly-rot': scatterRot,
          ...(isDropping
            ? { animation: 'spinePullDrop 420ms cubic-bezier(0.32, 0, 0.67, 0) forwards' }
            : hasArrived
            ? {
                animation: `bookScrambleHome 720ms cubic-bezier(0.16, 1, 0.3, 1) ${staggerMs}ms both`
              }
            : {
                transform: `translate3d(${scatterX}, ${scatterY}, 0) rotate(${scatterRot})`,
                opacity: 0
              })
        }}
        className={`group/spine relative shrink-0 ${widthClass} ${heightClass} ${theme.bg} rounded-t-[4px] border-l border-t border-black/25 dark:border-black/60 flex flex-col items-center justify-between py-2.5 px-1 cursor-pointer outline-none transition-all duration-300 ease-out ${
          isSelected
            ? '-translate-y-7 scale-[1.08] z-30 border-r-[5px] border-r-[#EFE7D6] dark:border-r-[#D6CCB8] ring-2 ring-[#E6CFA8] shadow-[10px_20px_34px_rgba(20,12,6,0.45),0_0_28px_rgba(217,182,117,0.5)]'
            : `border-r border-black/30 hover:-translate-y-4 hover:-rotate-1 hover:z-20 hover:shadow-[0_12px_24px_rgba(20,12,6,0.32),0_0_22px_rgba(217,182,117,0.45)] shadow-[2px_0_6px_rgba(0,0,0,0.22)] ${
                isReading ? 'shadow-[0_0_16px_rgba(124,45,54,0.3)]' : ''
              }`
        }`}
      >
        {/* Inset Foil Frame for Style 2 */}
        {bindingStyle === 2 && (
          <span className="pointer-events-none absolute inset-x-1.5 inset-y-3 border border-[#E6CFA8]/20 rounded-[2px]" />
        )}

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

        {/* Top Spine Ornamentation (Gold Foil vs Raised Leather Ribs) */}
        <div className="w-full flex flex-col items-center gap-1 shrink-0">
          {bindingStyle === 1 ? (
            <>
              <span className="w-full h-[3px] bg-black/25 border-t border-white/15" />
              <span className="w-full h-[3px] bg-black/25 border-t border-white/15" />
            </>
          ) : (
            <span className={`w-3/4 h-[1.5px] ${theme.foil}`} />
          )}
          {isSeries && b.seriesOrder ? (
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className={`text-[8px] font-bold tracking-tighter ${theme.sub}`}
            >
              v{b.seriesOrder}
            </span>
          ) : null}
        </div>

        {/* Entire Vertical Book Title on Spine */}
        <div className="flex-1 w-full flex items-center justify-center overflow-hidden py-1 px-0.5">
          <span
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              writingMode: 'vertical-rl'
            }}
            className={`rotate-180 text-[11px] sm:text-[13px] font-bold leading-[1.06] tracking-[0.01em] ${theme.text} text-center max-h-full break-words select-none`}
          >
            {b.title}
          </span>
        </div>

        {/* Full Author Name Plate at Bottom of Spine */}
        <div className="w-full flex flex-col items-center gap-1 shrink-0 pt-1">
          {b.author && (
            <span
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className={`${
                b.author.length > 20
                  ? 'text-[7px] sm:text-[8px]'
                  : 'text-[7.5px] sm:text-[9px]'
              } italic font-medium leading-[1.05] text-center ${theme.sub} line-clamp-3 w-full px-0.5 break-words select-none`}
            >
              {b.author}
            </span>
          )}
          {bindingStyle === 1 ? (
            <>
              <span className="w-full h-[3px] bg-black/25 border-t border-white/15" />
              <span className="w-full h-[3px] bg-black/25 border-t border-white/15" />
            </>
          ) : (
            <span className={`w-3/4 h-[1.5px] ${theme.foil}`} />
          )}
        </div>

        {/* Subtle Spine Highlight Edge */}
        <span className="pointer-events-none absolute inset-y-0 left-0.5 w-[1px] bg-white/15" />
      </button>
    );
  };

  return (
    <section
      ref={sectionRef}
      className={`flex flex-col justify-end h-full ${
        isWideShelf ? 'xl:col-span-2' : 'xl:col-span-1'
      }`}
    >
      <style>{`
        @keyframes bookScrambleHome {
          0% {
            transform: translate3d(var(--fly-x), var(--fly-y), 0) rotate(var(--fly-rot));
            opacity: 0;
          }
          100% {
            transform: translate3d(0px, 0px, 0) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes spinePullDrop {
          0% {
            transform: translateY(-14px) scale(1.05) rotate(-1deg);
            opacity: 1;
          }
          40% {
            transform: translateY(-24px) scale(1.1) rotate(2deg);
            opacity: 1;
          }
          100% {
            transform: translateY(56px) scale(0.9) rotate(6deg);
            opacity: 0;
          }
        }
      `}</style>

      {/* Standing Books, Series Boxsets & Sculpted Brass Bookend */}
      <div
        ref={scrollRef}
        onScroll={updateScrollArrows}
        className="flex items-end gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar pt-12 pb-0 px-3 sm:px-5 scroll-smooth"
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

        {/* Sculpted Walnut & Brass Bookend Supporting the Stack */}
        <div
          className="shrink-0 flex items-end ml-0.5 select-none pointer-events-none"
          aria-hidden="true"
        >
          <div className="w-3.5 sm:w-5 h-18 sm:h-28 rounded-tr-md bg-gradient-to-b from-[#7B5632] via-[#5C3E20] to-[#3B2611] dark:from-[#422E1D] dark:to-[#1D130B] border border-b-0 border-[#8C6D46]/50 shadow-[3px_0_8px_rgba(20,12,6,0.25)] flex flex-col items-center justify-between py-2">
            <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-[#D9B675]/75 border border-black/30" />
            <span className="w-[1.5px] h-8 sm:h-10 bg-[#D9B675]/35" />
          </div>
          <div className="w-3 sm:w-4 h-1.5 bg-gradient-to-r from-[#B89758] to-[#8C6D46] rounded-tr-xs border-t border-r border-black/20" />
        </div>
      </div>

      {/* Carved Walnut Shelf Plank (Category Name + Count + Conditional Arrows Carved Inside Wood) */}
      <div className="relative">
        {/* Top Wood Bevel Highlight */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#B88D5E] via-[#CFA474] to-[#B88D5E] dark:from-[#5C432C] dark:via-[#6E5136] dark:to-[#5C432C]" />

        {/* Carved Front Face of Walnut Shelf */}
        <div className="relative h-9 sm:h-10 w-full px-3 sm:px-5 bg-gradient-to-b from-[#7B5632] via-[#604022] to-[#432B14] dark:from-[#422E1D] dark:via-[#2F2013] dark:to-[#1D130B] border-y border-[#33200E] dark:border-[#120B06] shadow-[0_14px_26px_-4px_rgba(38,24,10,0.32)] flex items-center justify-between gap-3">
          {/* Subtle Brass Inlay Top/Bottom Hairlines */}
          <span className="pointer-events-none absolute inset-x-0 top-[2px] h-[1px] bg-[#D9B675]/20" />
          <span className="pointer-events-none absolute inset-x-0 bottom-[2px] h-[1px] bg-black/25" />

          {/* Carved Genre Title & Volume Count */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9B675]/70 shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)] shrink-0" />
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="hidden sm:inline text-[9px] font-bold uppercase tracking-[0.18em] text-[#D9B675]/75 drop-shadow-[0_-1px_0_rgba(0,0,0,0.65)] shrink-0"
            >
              {toRoman(shelfIndex + 1)} ·
            </span>
            <h2
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className="text-base sm:text-[19px] font-bold tracking-[0.02em] text-[#F2DFB8] drop-shadow-[0_-1px_1px_rgba(0,0,0,0.75)] truncate leading-none"
            >
              {genreSection.genre}
            </h2>
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[9px] font-bold uppercase tracking-wider text-[#D9B675]/80 drop-shadow-[0_-1px_0_rgba(0,0,0,0.65)] pl-2 border-l border-[#D9B675]/25 shrink-0 tabular-nums"
            >
              {genreSection.totalCount} {genreSection.totalCount === 1 ? 'vol' : 'vols'}
            </span>
          </div>

          {/* Inlaid Brass Shelf Scroll Arrows (Only shown when shelf overflows) */}
          {hasOverflow && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => scrollShelf('left')}
                disabled={!canScrollLeft}
                className="h-6 w-6 rounded border border-[#D9B675]/35 bg-black/20 hover:bg-black/35 flex items-center justify-center text-[#F2DFB8] hover:border-[#D9B675]/75 disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Scroll shelf left"
                aria-label="Scroll shelf left"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={() => scrollShelf('right')}
                disabled={!canScrollRight}
                className="h-6 w-6 rounded border border-[#D9B675]/35 bg-black/20 hover:bg-black/35 flex items-center justify-center text-[#F2DFB8] hover:border-[#D9B675]/75 disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Scroll shelf right"
                aria-label="Scroll shelf right"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          )}
        </div>

        {/* Carved Shelf Corbel Brackets */}
        <div className="flex justify-between px-5 sm:px-10 pointer-events-none">
          <span className="w-4 h-3 bg-gradient-to-b from-[#5C3E20] to-[#33200E] dark:from-[#2F2013] dark:to-[#140D07] rounded-b-sm shadow-sm border-x border-b border-[#29190A]" />
          <span className="w-4 h-3 bg-gradient-to-b from-[#5C3E20] to-[#33200E] dark:from-[#2F2013] dark:to-[#140D07] rounded-b-sm shadow-sm border-x border-b border-[#29190A]" />
        </div>
      </div>
    </section>
  );
};

export default GenreBookshelf;
