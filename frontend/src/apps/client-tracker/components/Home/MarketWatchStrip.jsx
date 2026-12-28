import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  Plus,
  Check,
  X,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PRESET_INDEX_CATALOG = [
  { symbol: "^BSESN", label: "SENSEX", group: "India" },
  { symbol: "^NSEI", label: "NIFTY 50", group: "India" },
  { symbol: "^NSEBANK", label: "NIFTY BANK", group: "India" },
  { symbol: "^CNXIT", label: "NIFTY IT", group: "India" },
  { symbol: "^CNXAUTO", label: "NIFTY AUTO", group: "India" },
  { symbol: "^CNXPHARMA", label: "NIFTY PHARMA", group: "India" },
  { symbol: "^CNXFMCG", label: "NIFTY FMCG", group: "India" },
  { symbol: "^INDIAVIX", label: "INDIA VIX", group: "India" },
  { symbol: "INR=X", label: "USD/INR", group: "FX & Commodities" },
  { symbol: "GC=F", label: "GOLD", group: "FX & Commodities" },
  { symbol: "SI=F", label: "SILVER", group: "FX & Commodities" },
  { symbol: "CL=F", label: "CRUDE OIL", group: "FX & Commodities" },
  { symbol: "^GSPC", label: "S&P 500", group: "Global" },
  { symbol: "^IXIC", label: "NASDAQ", group: "Global" },
];

const MarketWatchStrip = ({
  marketIndices,
  marketUpdatedAt,
  isMarketRefreshing,
  watchlistSymbols,
  onRefetch,
  onUpdateWatchlist,
  onResetWatchlist,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
  const [customSymbolInput, setCustomSymbolInput] = useState("");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const trackRef = useRef(null);

  const updateScrollArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  useEffect(() => {
    updateScrollArrows();
    window.addEventListener("resize", updateScrollArrows);
    return () => window.removeEventListener("resize", updateScrollArrows);
  }, [marketIndices, updateScrollArrows]);

  const scrollTrack = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(220, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const isMarketOpen = useMemo(() => {
    const primary =
      marketIndices.find((m) => m.symbol === "^BSESN" || m.symbol === "^NSEI") ||
      marketIndices[0];
    return primary?.marketState === "REGULAR";
  }, [marketIndices]);

  const toggleWatchlistSymbol = (sym) => {
    if (watchlistSymbols.includes(sym)) {
      onUpdateWatchlist(watchlistSymbols.filter((s) => s !== sym));
    } else {
      onUpdateWatchlist([...watchlistSymbols, sym]);
    }
  };

  const handleAddCustomSymbol = (e) => {
    e.preventDefault();
    const cleaned = customSymbolInput.trim().toUpperCase();
    if (!cleaned) return;
    if (watchlistSymbols.includes(cleaned)) {
      toast.info(`${cleaned} is already in your watchlist`);
      setCustomSymbolInput("");
      return;
    }
    onUpdateWatchlist([...watchlistSymbols, cleaned]);
    setCustomSymbolInput("");
    toast.success(`Added ${cleaned} to watchlist`);
  };

  const formatPrice = (idx) =>
    `${idx.prefix || ""}${Number(idx.price || 0).toLocaleString("en-IN", {
      minimumFractionDigits: idx.decimals ?? 2,
      maximumFractionDigits: idx.decimals ?? 2,
    })}`;

  const formatPct = (idx) => {
    const isUp = (idx.change ?? 0) >= 0;
    const pct = Number(idx.changePercent ?? 0).toFixed(2);
    return { isUp, text: `${isUp ? "+" : ""}${pct}%` };
  };

  return (
    <>
      <section className="md:border-b border-slate-200/90 dark:border-white/[0.08] bg-white md:bg-[#F8FAFC] dark:bg-[#0D1017] md:dark:bg-[#11151E] transition-colors duration-200">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 py-1.5 md:py-4">
          <div className="flex items-center gap-2 md:gap-5 px-2.5 py-1.5 md:p-0 rounded-xl md:rounded-none bg-[#F6F8FA] md:bg-transparent dark:bg-[#121620] md:dark:bg-transparent border border-slate-200/80 md:border-0 dark:border-white/[0.08]">
            {/* Mobile Compact Market Status Dot */}
            {marketIndices.length > 0 && (
              <span
                className={`md:hidden w-2 h-2 rounded-full shrink-0 ${
                  isMarketOpen ? "bg-emerald-500" : "bg-slate-400"
                }`}
                title={isMarketOpen ? "Market Open" : "Market Closed"}
              />
            )}

            {/* Desktop Pinned Status & Controls */}
            <div className="hidden md:flex items-center justify-start gap-2.5 shrink-0 pr-5 border-r border-slate-200/80 dark:border-white/[0.1]">
              <div className="min-w-0 flex items-center md:block gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-900 dark:text-white leading-tight">
                    Market Watch
                  </span>
                  {marketIndices.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border font-mono text-[9px] font-bold uppercase tracking-wider ${
                        isMarketOpen
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
                          : "bg-slate-100 text-slate-600 border-slate-200/90 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/[0.1]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isMarketOpen ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {isMarketOpen ? "Open" : "Closed"}
                    </span>
                  )}
                </div>
                {marketUpdatedAt && (
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 block leading-tight md:mt-0.5">
                    <span className="hidden md:inline">Updated </span>
                    {new Date(marketUpdatedAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onRefetch}
                  disabled={isMarketRefreshing}
                  className="hidden md:inline-flex items-center justify-center px-2.5 py-1.5 rounded-[3px] border border-slate-300/90 dark:border-white/[0.12] bg-white dark:bg-[#161B24] hover:border-slate-400 dark:hover:border-white/25 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-60 shadow-2xs"
                  title="Refetch live market indices"
                  aria-label="Refetch live market indices"
                >
                  <RefreshCw
                    size={12}
                    className={
                      isMarketRefreshing ? "animate-spin text-slate-600 dark:text-slate-300" : ""
                    }
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setIsWatchlistOpen(true)}
                  className="inline-flex items-center justify-center w-8 h-7 md:w-auto md:h-auto md:px-2.5 md:py-1.5 rounded-lg md:rounded-[3px] border border-slate-300/90 dark:border-white/[0.12] bg-white dark:bg-[#161B24] hover:border-slate-400 dark:hover:border-white/25 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shadow-2xs touch-manipulation active:scale-95"
                  title="Customize market watchlist"
                  aria-label="Customize market watchlist"
                >
                  <SlidersHorizontal size={12} />
                </button>
              </div>
            </div>

            {/* Hairline Strip with Left & Right Arrows */}
            {marketIndices.length > 0 ? (
              <div className="w-full md:flex-1 flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => scrollTrack("left")}
                  disabled={!canScrollLeft}
                  aria-label="Scroll market indices left"
                  className="hidden md:inline-flex p-1.5 rounded-[3px] border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#161B24] text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-white/25 disabled:opacity-30 disabled:pointer-events-none transition-colors shrink-0 cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>

                <div
                  ref={trackRef}
                  onScroll={updateScrollArrows}
                  className="flex-1 flex items-center overflow-x-auto no-scrollbar scroll-smooth py-0.5"
                >
                  {marketIndices.map((idx, i) => {
                    const { isUp, text } = formatPct(idx);
                    const active = selectedSymbol === idx.symbol;
                    return (
                      <button
                        key={idx.symbol}
                        type="button"
                        onClick={() =>
                          setSelectedSymbol(active ? null : idx.symbol)
                        }
                        className={`inline-flex items-center gap-2 px-4 py-1 shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                          i > 0
                            ? "border-l border-slate-200/90 dark:border-white/[0.1]"
                            : "pl-1"
                        } ${
                          active
                            ? "bg-slate-200/60 dark:bg-white/[0.06] rounded-[2px]"
                            : "hover:bg-slate-100/80 dark:hover:bg-white/[0.03]"
                        }`}
                      >
                        {/* Indigo used strictly on the index label text */}
                        <span className="text-[11px] font-bold tracking-wide text-indigo-700 dark:text-indigo-400">
                          {idx.label}
                        </span>
                        <span className="font-mono tabular-nums text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {formatPrice(idx)}
                        </span>
                        <span
                          className={`font-mono tabular-nums text-[10px] font-bold ${
                            isUp
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isUp ? "▲" : "▼"} {text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => scrollTrack("right")}
                  disabled={!canScrollRight}
                  aria-label="Scroll market indices right"
                  className="hidden md:inline-flex p-1.5 rounded-[3px] border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#161B24] text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-white/25 disabled:opacity-30 disabled:pointer-events-none transition-colors shrink-0 cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            ) : (
              <span className="text-xs font-mono text-slate-400 flex-1 truncate">
                {isMarketRefreshing
                  ? "Fetching live market indices..."
                  : "Market indices unavailable"}
              </span>
            )}

            {/* Mobile Compact Customize Button */}
            <button
              type="button"
              onClick={() => setIsWatchlistOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white dark:bg-[#161B24] border border-slate-200/80 dark:border-white/[0.1] text-slate-500 dark:text-slate-300 shrink-0 touch-manipulation active:scale-95 cursor-pointer"
              title="Customize market watchlist"
              aria-label="Customize market watchlist"
            >
              <SlidersHorizontal size={12} />
            </button>
          </div>
        </div>
      </section>

      {/* Market Watchlist Customization Modal */}
      {isWatchlistOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
          <div
            className="fixed inset-0"
            onClick={() => setIsWatchlistOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white dark:bg-[#121620] border-t sm:border border-slate-200 dark:border-white/[0.1] rounded-t-2xl sm:rounded-[4px] shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)] sm:pb-0">
            <div className="sm:hidden w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mt-3" />
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-white/[0.08]">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Customize Market Watchlist
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Toggle benchmarks or add any Yahoo Finance ticker (max 15).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsWatchlistOpen(false)}
                className="p-1.5 rounded-[2px] text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
              <form
                onSubmit={handleAddCustomSymbol}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={customSymbolInput}
                  onChange={(e) => setCustomSymbolInput(e.target.value)}
                  placeholder="Add symbol (e.g. ^DJI, RELIANCE.NS, BTC-USD)"
                  className="flex-1 px-3 py-2 rounded-[3px] border border-slate-300 dark:border-white/[0.12] bg-slate-50 dark:bg-[#0D1017] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-slate-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[3px] bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Plus size={13} />
                  <span>Add</span>
                </button>
              </form>

              {watchlistSymbols.some(
                (s) => !PRESET_INDEX_CATALOG.some((p) => p.symbol === s)
              ) && (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                    Custom Tickers
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {watchlistSymbols
                      .filter(
                        (s) => !PRESET_INDEX_CATALOG.some((p) => p.symbol === s)
                      )
                      .map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => toggleWatchlistSymbol(sym)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border border-slate-300 bg-slate-100 text-slate-800 dark:border-white/[0.15] dark:bg-white/[0.08] dark:text-slate-200 font-mono text-[11px] font-semibold cursor-pointer"
                        >
                          <span>{sym}</span>
                          <X size={11} />
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {["India", "FX & Commodities", "Global"].map((group) => (
                <div key={group} className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                    {group}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PRESET_INDEX_CATALOG.filter((p) => p.group === group).map(
                      (item) => {
                        const active = watchlistSymbols.includes(item.symbol);
                        return (
                          <button
                            key={item.symbol}
                            type="button"
                            onClick={() => toggleWatchlistSymbol(item.symbol)}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-[3px] border text-left transition-colors cursor-pointer ${
                              active
                                ? "border-slate-900 bg-slate-100/90 text-slate-950 dark:border-white/30 dark:bg-white/[0.08] dark:text-white"
                                : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#161B24] text-slate-600 dark:text-slate-300 hover:border-slate-300"
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="text-xs font-semibold block truncate">
                                {item.label}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400 block truncate">
                                {item.symbol}
                              </span>
                            </div>
                            {active && (
                              <Check
                                size={13}
                                className="text-slate-800 dark:text-white shrink-0"
                              />
                            )}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0D1017]">
              <button
                type="button"
                onClick={onResetWatchlist}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Reset to defaults
              </button>
              <button
                type="button"
                onClick={() => setIsWatchlistOpen(false)}
                className="px-4 py-1.5 rounded-[3px] bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MarketWatchStrip;