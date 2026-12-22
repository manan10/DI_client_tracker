import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SPINE_THEMES = [
  {
    bg: 'bg-gradient-to-r from-[#5E1F27] via-[#7C2D36] to-[#4A171D]',
    text: 'text-[#F5E6CC]',
    foil: 'bg-[#E6CFA8]/65',
    sub: 'text-[#E6CFA8]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#1F372D] via-[#2B4C3F] to-[#172B23]',
    text: 'text-[#F2EAD9]',
    foil: 'bg-[#DFC99B]/60',
    sub: 'text-[#DFC99B]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#182638] via-[#23354D] to-[#121D2B]',
    text: 'text-[#F2ECE1]',
    foil: 'bg-[#DFC99B]/60',
    sub: 'text-[#DFC99B]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#523217] via-[#6B4423] to-[#3E2611]',
    text: 'text-[#F7EBDC]',
    foil: 'bg-[#E8D2A6]/65',
    sub: 'text-[#E8D2A6]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#381F32] via-[#4D2C44] to-[#2A1625]',
    text: 'text-[#F4E9F0]',
    foil: 'bg-[#E6CFA8]/60',
    sub: 'text-[#E6CFA8]/90'
  },
  {
    bg: 'bg-gradient-to-r from-[#23262B] via-[#31353B] to-[#191B1F]',
    text: 'text-[#EFECE6]',
    foil: 'bg-[#D6C39E]/60',
    sub: 'text-[#D6C39E]/85'
  }
];

const SPINE_HEIGHTS = [
  'h-[176px] sm:h-[240px]',
  'h-[188px] sm:h-[254px]',
  'h-[168px] sm:h-[230px]',
  'h-[182px] sm:h-[246px]',
  'h-[194px] sm:h-[260px]'
];

const SPINE_WIDTHS = [
  'w-10 sm:w-12',      // Slim volume
  'w-11 sm:w-14',      // Standard trade
  'w-12.5 sm:w-16',    // Hardcover
  'w-14 sm:w-18',      // Thick tome
  'w-10.5 sm:w-13'     // Classic octavo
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

const CubbyProp = ({ variant = 0 }) => {
  const mode = variant % 4;

  if (mode === 0) {
    return (
      <div
        className="hidden sm:flex shrink-0 flex-col items-center justify-end ml-auto mr-1 select-none pointer-events-none opacity-95"
        aria-hidden="true"
      >
        <div className="relative flex flex-col items-center">
          <span className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(217,182,117,0.22)_0%,transparent_70%)] blur-xs" />
          <svg viewBox="0 0 28 38" className="relative w-7 h-9 mb-0.5 drop-shadow-md" fill="none">
            <rect x="3" y="2" width="22" height="3" rx="1" className="fill-[#D9B675]" />
            <rect x="3" y="33" width="22" height="3" rx="1" className="fill-[#D9B675]" />
            <path
              d="M6 5C6 12 12 16 14 19C16 16 22 12 22 5H6Z"
              className="fill-[#E6CFA8]/20 stroke-[#D9B675]/85"
              strokeWidth="1.2"
            />
            <path
              d="M6 33C6 26 12 22 14 19C16 22 22 26 22 33H6Z"
              className="fill-[#D9B675]/50 stroke-[#D9B675]/85"
              strokeWidth="1.2"
            />
            <path d="M9 32H19L14 25L9 32Z" className="fill-[#F5D996]/85" />
          </svg>
        </div>
        <div className="w-22 h-4 rounded-l-sm bg-gradient-to-b from-[#2B4C3F] to-[#1A3027] border border-black/40 shadow-md flex items-center justify-between px-2">
          <span className="w-6 h-[1.5px] bg-[#DFC99B]/60" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#DFC99B]/45" />
        </div>
        <div className="w-26 h-5 rounded-l-sm bg-gradient-to-b from-[#6B4423] to-[#472B13] border border-black/40 shadow-lg flex items-center justify-between px-2.5">
          <span className="w-10 h-[1.5px] bg-[#E8D2A6]/60" />
          <span className="w-8 h-[1px] bg-[#E8D2A6]/40" />
        </div>
      </div>
    );
  }

  if (mode === 1) {
    return (
      <div
        className="hidden sm:flex shrink-0 items-end gap-3 ml-auto mr-1 select-none pointer-events-none opacity-95"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center">
          <div className="w-22 h-4 rounded-l-sm bg-gradient-to-b from-[#4D2C44] to-[#301A2B] border border-black/40 shadow-md flex items-center px-2">
            <span className="w-8 h-[1.5px] bg-[#E6CFA8]/55" />
          </div>
          <div className="w-26 h-5 rounded-l-sm bg-gradient-to-b from-[#23354D] to-[#142030] border border-black/40 shadow-lg flex items-center justify-between px-2">
            <span className="w-12 h-[1.5px] bg-[#DFC99B]/55" />
            <span className="w-2 h-2 rounded-full border border-[#DFC99B]/45" />
          </div>
        </div>
        <div className="relative flex items-end justify-center">
          <span
            style={{ animation: 'candleFlicker 3.2s ease-in-out infinite' }}
            className="absolute -top-5 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-[radial-gradient(circle,rgba(245,201,105,0.45)_0%,rgba(217,150,60,0.12)_50%,transparent_72%)] blur-xs"
          />
          <svg viewBox="0 0 24 44" className="relative w-6 h-11 drop-shadow-md" fill="none">
            <ellipse cx="12" cy="8" rx="2.5" ry="4.5" className="fill-[#F3C969]" />
            <ellipse cx="12" cy="9" rx="1" ry="2.2" className="fill-[#FFF5D6]" />
            <rect x="9.5" y="13" width="5" height="19" rx="1" className="fill-[#EFE7D6]" />
            <rect x="6" y="32" width="12" height="3" rx="1" className="fill-[#D9B675]" />
            <path d="M10 35H14L17 41H7L10 35Z" className="fill-[#B89758]" />
            <rect x="4" y="41" width="16" height="2.5" rx="1" className="fill-[#8C6D46]" />
          </svg>
        </div>
      </div>
    );
  }

  if (mode === 2) {
    return (
      <div
        className="hidden sm:flex shrink-0 items-end gap-2.5 ml-auto mr-1 select-none pointer-events-none opacity-95"
        aria-hidden="true"
      >
        {/* Rolled Parchment Scroll with Crimson Wax Seal */}
        <svg viewBox="0 0 42 22" className="w-11 h-6 drop-shadow-md" fill="none">
          <rect x="3" y="6" width="36" height="11" rx="5.5" className="fill-[#DFC99B]" />
          <ellipse cx="6" cy="11.5" rx="3" ry="5.5" className="fill-[#B89758] stroke-[#8C6D46]" strokeWidth="0.8" />
          <ellipse cx="36" cy="11.5" rx="3" ry="5.5" className="fill-[#C8AA70] stroke-[#8C6D46]" strokeWidth="0.8" />
          <rect x="18" y="6" width="6" height="11" className="fill-[#7C2D36]" />
          <circle cx="21" cy="11.5" r="3.5" className="fill-[#9E3844] stroke-[#D9B675]" strokeWidth="0.8" />
        </svg>
        {/* Feather Quill & Brass Inkwell */}
        <svg viewBox="0 0 32 46" className="w-8 h-11 drop-shadow-md" fill="none">
          <path
            d="M16 28C17 18 22 9 28 3C25 10 23 18 20 28"
            className="fill-[#F2E6D0]/90 stroke-[#D9B675]/75"
            strokeWidth="0.9"
          />
          <path d="M16 28L25 8" className="stroke-[#8C6D46]" strokeWidth="1" />
          <rect x="9" y="29" width="12" height="3" rx="1" className="fill-[#D9B675]" />
          <path d="M7 32H23L25 43H5L7 32Z" className="fill-[#2A221E] stroke-[#D9B675]/70" strokeWidth="1" />
          <circle cx="15" cy="37.5" r="2" className="fill-[#D9B675]/60" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="hidden sm:flex shrink-0 items-end gap-3 ml-auto mr-1 select-none pointer-events-none opacity-95"
      aria-hidden="true"
    >
      {/* Glowing Crystal Orb on Brass Pedestal */}
      <div className="relative flex flex-col items-center">
        <span
          style={{ animation: 'candleFlicker 4.5s ease-in-out infinite' }}
          className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[radial-gradient(circle,rgba(186,214,255,0.35)_0%,rgba(217,182,117,0.12)_55%,transparent_75%)] blur-xs"
        />
        <svg viewBox="0 0 32 42" className="relative w-8 h-10 drop-shadow-md" fill="none">
          <circle cx="16" cy="14" r="10" className="fill-[#8FAEC9]/25 stroke-[#E6CFA8]/75" strokeWidth="1.1" />
          <ellipse cx="13" cy="10.5" rx="3" ry="1.8" transform="rotate(-25 13 10.5)" className="fill-white/45" />
          <path d="M10 24H22L19 29H13L10 24Z" className="fill-[#D9B675]" />
          <path d="M8 38H24L21 29H11L8 38Z" className="fill-[#8C6D46]" />
          <rect x="6" y="38" width="20" height="3" rx="1" className="fill-[#D9B675]" />
        </svg>
      </div>
    </div>
  );
};

const GenreBookshelf = ({
  genreSection,
  shelfIndex = 0,
  isWideShelf = false,
  selectedEntryId,
  onSelectEntry
}) => {
  const scrollRef = useRef(null);
  const cubbyRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [droppingId, setDroppingId] = useState(null);

  const handleCubbyMouseMove = (e) => {
    const el = cubbyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--lumos-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--lumos-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--lumos-op', '1');
  };

  const handleCubbyMouseLeave = () => {
    const el = cubbyRef.current;
    if (!el) return;
    el.style.setProperty('--lumos-op', '0');
  };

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
    }, 220);
  };

  const hasOverflow = canScrollLeft || canScrollRight;
  const isSparseShelf = !isWideShelf && genreSection.totalCount <= 4;
  const showShelfProp = !hasOverflow && (isSparseShelf || genreSection.totalCount <= 10);

  const CUBBY_BACKDROPS = [
    'bg-gradient-to-b from-[#170E08] via-[#24170F] to-[#140C07]', // Classic Walnut
    'bg-gradient-to-b from-[#101C16] via-[#17281F] to-[#0D1611]', // Hunter Green Baize
    'bg-gradient-to-b from-[#1F0F12] via-[#2C1519] to-[#170B0D]', // Oxblood Damask
    'bg-gradient-to-b from-[#101620] via-[#17202E] to-[#0C1018]'  // Midnight Astronomy
  ];
  const cubbyBackdrop = CUBBY_BACKDROPS[shelfIndex % CUBBY_BACKDROPS.length];

  const plaqueVariant = shelfIndex % 3;
  const PLAQUE_STYLES = [
    {
      wrap: 'bg-gradient-to-b from-[#2B1C10] to-[#1A110A] border-[#D9B675]/65',
      roman: 'text-[#D9B675]/85',
      title: 'text-[#F5E6C4]',
      count: 'text-[#D9B675]/85 border-[#D9B675]/30',
      pin: 'bg-[#D9B675]'
    },
    {
      wrap: 'bg-gradient-to-b from-[#EFE2C4] to-[#DFCCA3] border-[#8C6D46]',
      roman: 'text-[#7C2D36]',
      title: 'text-[#2A180B]',
      count: 'text-[#5C3B1E] border-[#8C6D46]/40',
      pin: 'bg-[#7C2D36]'
    },
    {
      wrap: 'bg-gradient-to-b from-[#4B1A21] to-[#321015] border-[#D9B675]/60',
      roman: 'text-[#F5D996]',
      title: 'text-[#FAF0DC]',
      count: 'text-[#F5D996]/90 border-[#D9B675]/35',
      pin: 'bg-[#F5D996]'
    }
  ];
  const plaqueStyle = PLAQUE_STYLES[plaqueVariant];
  const featuredFaceOutEntry =
    isSparseShelf && genreSection.standalones.length >= 1
      ? genreSection.standalones[genreSection.standalones.length - 1]
      : null;
  const standingStandalones = featuredFaceOutEntry
    ? genreSection.standalones.slice(0, -1)
    : genreSection.standalones;

  const renderFaceOutTome = (entry) => {
    const b = entry.book || {};
    const isSelected = entry._id === selectedEntryId;
    const isDropping = entry._id === droppingId;
    const themeIdx =
      entry.status === 'READING'
        ? 0
        : entry.status === 'READ'
        ? 1
        : getHashIndex(b.title || entry._id, SPINE_THEMES.length);
    const theme = SPINE_THEMES[themeIdx];

    return (
      <button
        key={`face-${entry._id}`}
        type="button"
        data-spine-id={entry._id}
        onClick={() => handleBookClick(entry._id)}
        title={`${b.title}${b.author ? ` — ${b.author}` : ''}`}
        className="tome-3d-btn flex group/tome relative shrink-0 w-[94px] h-[142px] sm:w-[118px] sm:h-[168px] ml-2 sm:ml-3 mb-0.5 cursor-pointer outline-none"
      >
        <div
          style={
            isDropping
              ? { animation: 'spineLevitateOpen 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }
              : undefined
          }
          className={`tome-3d-card relative w-full h-full rounded-[4px] ${theme.bg} border border-[#D9B675]/45 flex flex-col items-center justify-between p-2 sm:p-3 shadow-[8px_12px_24px_rgba(0,0,0,0.7)] ${
            isSelected
              ? 'is-selected z-30 ring-2 ring-[#F5D996] shadow-[0_22px_40px_rgba(0,0,0,0.85),0_0_28px_rgba(217,182,117,0.48)]'
              : 'group-hover/tome:z-20 group-hover/tome:shadow-[14px_22px_36px_rgba(0,0,0,0.8),0_0_24px_rgba(217,182,117,0.38)]'
          }`}
        >
          {/* 3D Right Page-Block Fore-Edge */}
          <span
            className="spine-3d-side pointer-events-none absolute top-1 bottom-1 -right-[24px] w-[24px] rounded-r-[2px] border-y border-black/30"
            style={{
              background:
                'repeating-linear-gradient(90deg, #F3E7CE 0px, #F3E7CE 2px, #CBB58E 2px, #CBB58E 3px)'
            }}
            aria-hidden="true"
          />
          {/* Brass Corner Brackets */}
          <span className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-[#E6CFA8]/75" />
          <span className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t border-r border-[#E6CFA8]/75" />
          <span className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l border-[#E6CFA8]/75" />
          <span className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-[#E6CFA8]/75" />
          <span className="pointer-events-none absolute inset-2 border border-[#E6CFA8]/20 rounded-[2px]" />

          <div className="w-full flex items-center justify-center pt-0.5">
            <span
              style={{ fontFamily: "'Fira Code', monospace" }}
              className="text-[7.5px] uppercase tracking-[0.2em] text-[#E6CFA8]/80"
            >
              {entry.isFavorite ? '✦ Favored' : '✦ Tome'}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center px-1">
            <span
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              className={`text-[14px] font-bold leading-[1.15] text-center line-clamp-4 ${theme.text} drop-shadow-xs select-none`}
            >
              {b.title}
            </span>
          </div>

          <div className="w-full flex flex-col items-center gap-1 pb-0.5">
            <span className="w-10 h-[1px] bg-[#E6CFA8]/45" />
            {b.author && (
              <span
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                className={`text-[10px] italic truncate max-w-full ${theme.sub} select-none`}
              >
                {b.author}
              </span>
            )}
          </div>
        </div>
      </button>
    );
  };

  const renderSpine = (entry, idx, isSeries = false, isLastStandalone = false) => {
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

    const progressPct =
      isReading && b.totalPages && entry.currentPage
        ? Math.min(100, Math.max(4, Math.round((entry.currentPage / b.totalPages) * 100)))
        : null;

    const bindingStyle = getHashIndex((b.title || '') + (b.author || ''), 4);

    const heightClass = isSeries
      ? 'h-[180px] sm:h-[244px]'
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

    const leanClass =
      isSeries || isSelected
        ? ''
        : isLastStandalone && genreSection.standalones.length >= 2
        ? 'rotate-[2deg] origin-bottom ml-1'
        : getHashIndex((b.title || '') + 'lean', 9) === 0
        ? '-rotate-[1.2deg] origin-bottom'
        : '';

    return (
      <button
        key={entry._id}
        type="button"
        data-spine-id={entry._id}
        onClick={() => handleBookClick(entry._id)}
        title={`${b.title}${b.author ? ` — ${b.author}` : ''}${progressPct ? ` (${progressPct}%)` : ''}`}
        className={`spine-3d-btn group/spine relative shrink-0 ${widthClass} ${heightClass} ${leanClass} cursor-pointer outline-none ${
          isSelected ? 'z-30' : 'hover:z-20'
        }`}
      >
        <div
          style={
            isDropping
              ? { animation: 'spineLevitateOpen 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }
              : undefined
          }
          className={`spine-3d-card relative w-full h-full ${theme.bg} rounded-t-[3px] border-l border-t border-white/15 flex flex-col items-center justify-between py-2.5 px-1 ${
            isSelected
              ? 'is-selected ring-2 ring-[#E6CFA8] shadow-[14px_22px_36px_rgba(0,0,0,0.72),0_0_28px_rgba(217,182,117,0.5)]'
              : `border-r border-black/55 group-hover/spine:shadow-[12px_20px_32px_rgba(0,0,0,0.72),0_0_24px_rgba(217,182,117,0.45)] shadow-[3px_0_8px_rgba(0,0,0,0.5)] ${
                  isReading
                    ? 'ring-1 ring-[#F5D996]/60 shadow-[0_0_16px_rgba(217,182,117,0.24)]'
                    : entry.isFavorite
                    ? 'ring-1 ring-[#D9B675]/40'
                    : ''
                }`
          }`}
        >
          {/* 3D Right Cover & Cream Page-Edge Side Face (Revealed on 3D Pull-Out) */}
          <span
            className="spine-3d-side pointer-events-none absolute top-0.5 bottom-0.5 -right-[32px] w-[32px] border-y-2 border-r-2 border-[#3E2411]"
            style={{
              background:
                'repeating-linear-gradient(90deg, #F4E8D0 0px, #F4E8D0 2px, #CBB58E 2px, #CBB58E 3.5px)'
            }}
            aria-hidden="true"
          />
          {/* 3D Top Gilded Page Edge */}
          <span
            className="spine-3d-top pointer-events-none absolute -top-[22px] left-0.5 right-0.5 h-[22px] bg-gradient-to-b from-[#DFC99B] to-[#F4E8D0] border-x border-black/30"
            aria-hidden="true"
          />
          {/* Cylindrical 3D Spine Specular Highlight */}
          <span
            className="pointer-events-none absolute inset-0 rounded-t-[3px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.38) 0%, rgba(255,255,255,0.16) 24%, rgba(255,255,255,0.04) 55%, rgba(0,0,0,0.45) 100%)'
            }}
            aria-hidden="true"
          />
        {/* Subtle Leather Sheen & Grain */}
        <span
          className="pointer-events-none absolute inset-0 rounded-t-[3px] opacity-25 mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, transparent 1px, transparent 3px)'
          }}
        />

        {/* Archetype 0: Royal Folio — 4 Raised Leather Spine Hubs */}
        {bindingStyle === 0 && (
          <>
            <span className="pointer-events-none absolute top-[16%] inset-x-0 h-[3px] bg-gradient-to-b from-white/25 via-transparent to-black/55" />
            <span className="pointer-events-none absolute top-[21%] inset-x-0 h-[3px] bg-gradient-to-b from-white/25 via-transparent to-black/55" />
            <span className="pointer-events-none absolute bottom-[21%] inset-x-0 h-[3px] bg-gradient-to-b from-white/25 via-transparent to-black/55" />
            <span className="pointer-events-none absolute bottom-[16%] inset-x-0 h-[3px] bg-gradient-to-b from-white/25 via-transparent to-black/55" />
          </>
        )}

        {/* Archetype 2: Scholar's Cloth — Diagonal Sash */}
        {bindingStyle === 2 && (
          <span className="pointer-events-none absolute top-7 inset-x-0 h-2 -rotate-12 bg-[#D9B675]/25 border-y border-[#E6CFA8]/45" />
        )}

        {/* Archetype 3: Arcane Grimoire — Crescent Moon Crown */}
        {bindingStyle === 3 && (
          <span
            className="pointer-events-none absolute top-5 text-[8px] text-[#F5D996]/80 leading-none select-none"
            aria-hidden="true"
          >
            ☽✦☾
          </span>
        )}
        {entry.isFavorite && (
          <span className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#F5D996] to-transparent opacity-90" />
        )}

        {bindingStyle === 2 && (
          <span className="pointer-events-none absolute inset-x-1.5 inset-y-3 border border-[#E6CFA8]/25 rounded-[2px]" />
        )}

        {entry.isFavorite && (
          <svg
            viewBox="0 0 12 18"
            className="absolute -top-2.5 right-1.5 w-2.5 h-3.5 drop-shadow-md"
            fill="none"
          >
            <path d="M1 0H11V17L6 13.5L1 17V0Z" className="fill-[#D9B675]" />
          </svg>
        )}

        <div className="w-full flex flex-col items-center gap-1 shrink-0">
          {bindingStyle === 1 ? (
            <>
              <span className="w-full h-[3px] bg-black/35 border-t border-white/15" />
              <span className="w-full h-[3px] bg-black/35 border-t border-white/15" />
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

          {progressPct !== null && (
            <div className="w-4/5 h-1 rounded-full bg-black/50 overflow-hidden border border-[#E6CFA8]/30 my-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D9B675] to-[#F5E6CC]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}

          {bindingStyle === 1 ? (
            <>
              <span className="w-full h-[3px] bg-black/35 border-t border-white/15" />
              <span className="w-full h-[3px] bg-black/35 border-t border-white/15" />
            </>
          ) : (
            <span className={`w-3/4 h-[1.5px] ${theme.foil}`} />
          )}
        </div>

          <span className="pointer-events-none absolute inset-y-0 left-0.5 w-[1px] bg-white/20" />
        </div>
      </button>
    );
  };

  return (
    <section
      className={`flex flex-col justify-end h-full min-w-0 ${
        isWideShelf ? 'xl:col-span-2' : 'xl:col-span-1'
      }`}
    >
      <style>{`
        .spine-3d-card,
        .tome-3d-card {
          transform-style: preserve-3d;
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
          will-change: transform;
        }
        .tome-3d-card {
          transform: perspective(750px) rotateX(8deg) rotateY(-8deg);
        }
        .spine-3d-btn:hover .spine-3d-card,
        .spine-3d-card.is-selected {
          transform: perspective(700px) translate3d(0, -20px, 42px) rotateY(-44deg) rotateX(5deg) scale(1.08);
        }
        .tome-3d-btn:hover .tome-3d-card,
        .tome-3d-card.is-selected {
          transform: perspective(750px) translate3d(0, -16px, 36px) rotateX(2deg) rotateY(-24deg) scale(1.06);
        }
        .spine-3d-side {
          transform-origin: left center;
          transform: rotateY(88deg);
        }
        .spine-3d-top {
          transform-origin: bottom center;
          transform: rotateX(86deg);
        }
        @keyframes spineLevitateOpen {
          0% {
            transform: perspective(700px) translate3d(0, -16px, 34px) rotateY(-36deg) scale(1.06);
            filter: brightness(1);
          }
          60% {
            transform: perspective(700px) translate3d(0, -20px, 52px) rotateY(-12deg) scale(1.16);
            filter: brightness(1.25);
            box-shadow: 0 0 38px rgba(245, 217, 150, 0.85);
          }
          100% {
            transform: perspective(700px) translate3d(0, -18px, 60px) rotateY(0deg) scale(1.18);
            filter: brightness(1.35);
            box-shadow: 0 0 46px rgba(245, 217, 150, 0.95);
          }
        }
        @keyframes candleFlicker {
          0%, 100% { opacity: 0.75; transform: translateX(-50%) scale(1); }
          50% { opacity: 1; transform: translateX(-50%) scale(1.08); }
        }
      `}</style>

      {/* RECESSED WALNUT CUBBY WITH FLUTED PILASTERS & WAINSCOT PANELING */}
      <div
        ref={cubbyRef}
        onMouseMove={handleCubbyMouseMove}
        onMouseLeave={handleCubbyMouseLeave}
        className={`relative flex flex-col flex-1 ${cubbyBackdrop} border-t-[6px] border-[#4E3420] dark:border-[#3A2718] shadow-[inset_0_28px_46px_rgba(0,0,0,0.82)] overflow-hidden`}
      >
        {/* Left & Right Fluted Wooden Pilasters */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-3 sm:w-4 z-20 bg-gradient-to-r from-[#5D3D22] via-[#462D18] to-[#2B1B0D] border-r border-black/60 shadow-[4px_0_12px_rgba(0,0,0,0.6)]"
          aria-hidden="true"
        >
          <span className="absolute inset-y-2 left-1 w-[1px] bg-[#D9B675]/20" />
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-3 sm:w-4 z-20 bg-gradient-to-l from-[#5D3D22] via-[#462D18] to-[#2B1B0D] border-l border-black/60 shadow-[-4px_0_12px_rgba(0,0,0,0.6)]"
          aria-hidden="true"
        >
          <span className="absolute inset-y-2 right-1 w-[1px] bg-[#D9B675]/20" />
        </div>

        {/* Recessed Wainscot Back-Wall Wood Panels */}
        <div
          className="pointer-events-none absolute inset-x-5 sm:inset-x-7 inset-y-4 grid grid-cols-2 gap-3 opacity-55"
          aria-hidden="true"
        >
          <div className="rounded-[2px] border border-[#4E3420]/60 shadow-[inset_0_0_18px_rgba(0,0,0,0.75),0_1px_0_rgba(217,182,117,0.06)] bg-[#1B110B]/60" />
          <div className="rounded-[2px] border border-[#4E3420]/60 shadow-[inset_0_0_18px_rgba(0,0,0,0.75),0_1px_0_rgba(217,182,117,0.06)] bg-[#1B110B]/60" />
        </div>

        {/* Interactive Lumos Cursor Lantern Glow */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{
            opacity: 'var(--lumos-op, 0)',
            background:
              'radial-gradient(280px circle at var(--lumos-x, 50%) var(--lumos-y, 50%), rgba(255,226,150,0.28) 0%, rgba(217,182,117,0.12) 40%, transparent 72%)'
          }}
          aria-hidden="true"
        />

        {/* Curved Antique Brass Library Sconce & Warm Light Cone */}
        <div
          className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-20"
          aria-hidden="true"
        >
          <div className="w-3 h-2 bg-[#8C6D46] border-x border-black/40" />
          <div className="w-14 sm:w-20 h-3 rounded-t-full bg-gradient-to-b from-[#E6CFA8] via-[#B8924E] to-[#6E4F26] border border-[#2A180B] shadow-[0_4px_14px_rgba(245,209,130,0.55)]" />
          <div className="w-10 sm:w-14 h-1 rounded-b-full bg-[#FFF0C2] blur-[1px] opacity-90" />
        </div>
        <div
          className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 w-[85%] h-40 bg-[radial-gradient(ellipse_at_top,rgba(245,209,130,0.26)_0%,rgba(217,182,117,0.08)_48%,transparent_75%)]"
          aria-hidden="true"
        />

        {/* Carved Wooden Alcove Corner Corbels */}
        <span
          className="pointer-events-none absolute top-0 left-3 sm:left-4 w-5 h-5 border-r border-b border-[#D9B675]/25 rounded-br-full bg-[#3A2515]/70 z-10"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute top-0 right-3 sm:right-4 w-5 h-5 border-l border-b border-[#D9B675]/25 rounded-bl-full bg-[#3A2515]/70 z-10"
          aria-hidden="true"
        />

        {/* Subtle right-edge fade indicating horizontal swipeability on overflowing shelves */}
        {canScrollRight && (
          <div
            className="pointer-events-none absolute inset-y-0 right-3 sm:right-4 w-10 bg-gradient-to-l from-[#120B07]/90 to-transparent z-20"
            aria-hidden="true"
          />
        )}

        {/* 3D Deep Wooden Shelf Floor (Books physically stand on this ledge!) */}
        <div
          className="pointer-events-none absolute bottom-0 inset-x-3 sm:inset-x-4 h-4 bg-gradient-to-b from-[#3A2312] via-[#58371D] to-[#6E4927] border-t border-black/70 shadow-[inset_0_4px_10px_rgba(0,0,0,0.65)] z-0"
          aria-hidden="true"
        />

        {/* Standing Books, Series Boxsets, Bookend & Curated Sparse Props */}
        <div
          ref={scrollRef}
          onScroll={updateScrollArrows}
          className="relative z-10 flex items-end gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pt-14 sm:pt-18 pb-1.5 px-5 sm:px-7 scroll-smooth"
        >
          {genreSection.seriesGroups.map((seriesGroup) => (
            <div
              key={seriesGroup.seriesName}
              className="relative shrink-0 flex flex-col rounded-t-md border-2 border-b-0 border-[#5A4232] bg-[#160F0B]/95 px-1.5 pt-1 shadow-[6px_2px_14px_rgba(0,0,0,0.55)]"
            >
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

              <div className="flex items-end gap-1 pt-2">
                {seriesGroup.items.map((entry, idx) =>
                  renderSpine(entry, idx, true, false)
                )}
              </div>
            </div>
          ))}

          {standingStandalones.map((entry, idx) =>
            renderSpine(entry, idx, false, idx === standingStandalones.length - 1)
          )}

          {/* Ornate Brass & Walnut Bookend */}
          <div
            className="shrink-0 flex items-end ml-0.5 select-none pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-4 sm:w-5 h-18 sm:h-26 rounded-tr-md bg-gradient-to-b from-[#8A6136] via-[#5C3E20] to-[#3B2611] border border-b-0 border-[#D9B675]/55 shadow-[4px_0_12px_rgba(0,0,0,0.6)] flex flex-col items-center justify-between py-2.5">
              <span className="w-2 h-2 rotate-45 bg-[#E6CFA8]/85 border border-black/40" />
              <span className="w-[1.5px] h-9 bg-gradient-to-b from-[#D9B675]/60 to-transparent" />
            </div>
            <div className="w-3.5 h-2 bg-gradient-to-r from-[#D9B675] to-[#8C6D46] rounded-tr-xs border-t border-r border-black/30" />
          </div>

          {featuredFaceOutEntry && renderFaceOutTome(featuredFaceOutEntry)}

          {showShelfProp && <CubbyProp variant={shelfIndex} />}
        </div>
      </div>

      {/* SOLID WALNUT SHELF RAIL WITH CENTER-ALIGNED INSCRIBED GENRE */}
      <div className="relative z-20">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#8C6239] via-[#C99B66] to-[#8C6239] dark:from-[#5C3F27] dark:via-[#7E5A3B] dark:to-[#5C3F27]" />

        <div className="relative h-10 sm:h-11 w-full px-4 sm:px-6 bg-gradient-to-b from-[#6E4927] via-[#54361B] to-[#382310] dark:from-[#3D2919] dark:via-[#2B1C11] dark:to-[#1A1109] border-x-[6px] sm:border-x-[8px] border-b-2 border-[#2A190A] shadow-[0_10px_18px_rgba(0,0,0,0.45)] flex items-center justify-center">
          <span className="pointer-events-none absolute inset-x-0 top-[2px] h-[1px] bg-[#D9B675]/25" />
          <span className="pointer-events-none absolute inset-x-0 bottom-[2px] h-[1px] bg-black/35" />

          {/* Center-Aligned Wood-Inscribed Genre Title */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-3 min-w-0 max-w-[82%]">
            <span className="hidden sm:block w-8 md:w-14 h-[1px] bg-gradient-to-r from-transparent to-[#D9B675]/45 shrink-0" />
            <span
              style={{
                fontFamily: "'Fira Code', monospace",
                textShadow: '0 -1px 0 rgba(0,0,0,0.8), 0 1px 0 rgba(255,255,255,0.1)'
              }}
              className="hidden sm:inline text-[9px] font-bold uppercase tracking-[0.2em] text-[#D9B675]/75 shrink-0"
            >
              {toRoman(shelfIndex + 1)}
            </span>
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                textShadow: '0 -1px 1px rgba(0,0,0,0.85), 0 1px 0 rgba(255,235,190,0.16)'
              }}
              className="text-sm sm:text-[18px] font-bold tracking-[0.06em] uppercase text-[#EED9B0] truncate leading-none"
            >
              {genreSection.genre}
            </h2>
            <span
              style={{
                fontFamily: "'Fira Code', monospace",
                textShadow: '0 -1px 0 rgba(0,0,0,0.8)'
              }}
              className="text-[9px] font-semibold uppercase tracking-widest text-[#D9B675]/70 shrink-0 tabular-nums"
            >
              · {genreSection.totalCount}
            </span>
            <span className="hidden sm:block w-8 md:w-14 h-[1px] bg-gradient-to-l from-transparent to-[#D9B675]/45 shrink-0" />
          </div>

          {hasOverflow && (
            <div className="absolute right-3 sm:right-5 flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => scrollShelf('left')}
                disabled={!canScrollLeft}
                className="h-6 w-6 rounded border border-[#D9B675]/45 bg-black/30 hover:bg-black/50 flex items-center justify-center text-[#F2DFB8] hover:border-[#D9B675] disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Scroll shelf left"
                aria-label="Scroll shelf left"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                type="button"
                onClick={() => scrollShelf('right')}
                disabled={!canScrollRight}
                className="h-6 w-6 rounded border border-[#D9B675]/45 bg-black/30 hover:bg-black/50 flex items-center justify-center text-[#F2DFB8] hover:border-[#D9B675] disabled:opacity-25 disabled:pointer-events-none transition-all cursor-pointer"
                title="Scroll shelf right"
                aria-label="Scroll shelf right"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default GenreBookshelf;