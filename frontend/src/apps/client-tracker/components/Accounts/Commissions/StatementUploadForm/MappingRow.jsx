import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Ban, CheckCircle2 } from "lucide-react";

const formatINR = (val) => {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(val || 0);
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const MappingRow = ({
  idx,
  result,
  sortedAmcList = [],
  onUpdateMapping,
  onToggleExclude,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const filteredAmcs = sortedAmcList.filter((amc) => {
    const name = typeof amc === "string" ? amc : amc.name || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const isMapped = Boolean(result.amcName);

  return (
    <div
      className={`relative transition-all duration-150 rounded-lg border p-4 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] ${
        isOpen
          ? "z-50 border-sky-500 dark:border-sky-400 ring-2 ring-sky-500/15"
          : result.isExcluded
            ? "z-10 border-slate-200/60 dark:border-white/[0.06] opacity-50 bg-slate-50/50 dark:bg-[#111114]"
            : "z-10 border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] hover:border-slate-300 dark:hover:border-white/[0.22]"
      }`}
    >
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Left Info: Narration, Date & Amount */}
        <div className="flex-1 min-w-0 pr-2">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-mono font-medium text-slate-500 dark:text-zinc-400 truncate block">
              {result.narration || "Bank Credit Entry"}
            </span>
            {result.date && (
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-400 shrink-0">
                • {formatDate(result.date)}
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-xs font-semibold text-slate-400">₹</span>
            <span className="text-base sm:text-lg font-bold font-mono text-slate-900 dark:text-zinc-100 tabular-nums tracking-tight">
              {formatINR(result.amount)}
            </span>
          </div>
        </div>

        {/* Right Action: AMC Selector Dropdown + Exclude Button */}
        <div className="w-full sm:w-auto flex items-center gap-2">
          {/* AMC Dropdown Target */}
          <div className="relative flex-1 sm:w-72" ref={dropdownRef}>
            <button
              type="button"
              disabled={result.isExcluded}
              onClick={() => setIsOpen(!isOpen)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer select-none ${
                result.isExcluded
                  ? "bg-slate-100 dark:bg-[#111114] text-slate-400 dark:text-zinc-500 border-transparent cursor-not-allowed"
                  : isMapped
                    ? "bg-sky-50/70 dark:bg-sky-400/[0.08] border-sky-200 dark:border-sky-400/35 text-sky-700 dark:text-sky-300"
                    : "bg-amber-50/70 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300"
              }`}
            >
              <span className="truncate pr-2 font-mono">
                {result.amcName || "Select AMC..."}
              </span>
              <ChevronDown
                size={14}
                className={`text-slate-400 shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu Popover */}
            {isOpen && (
              <div className="absolute top-full mt-1.5 w-full left-0 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg shadow-xl z-120 overflow-hidden flex flex-col animate-in fade-in zoom-in-95">
                <div className="p-2.5 border-b border-slate-100 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090B] flex items-center gap-2">
                  <Search size={14} className="text-slate-400 ml-1 shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search AMCs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent text-xs font-mono font-medium outline-none text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500"
                  />
                </div>

                <div className="max-h-56 overflow-y-auto no-scrollbar">
                  {filteredAmcs.map((amc, i) => {
                    const amcName = typeof amc === "string" ? amc : amc.name;
                    const isSelected = result.amcName === amcName;

                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          onUpdateMapping(idx, amcName);
                          setIsOpen(false);
                          setSearchQuery("");
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs font-semibold transition-colors border-b border-slate-100/70 dark:border-white/[0.06] last:border-0 flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? "bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300"
                            : "hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-zinc-200"
                        }`}
                      >
                        <span className="truncate font-mono">{amcName}</span>
                        {isSelected && (
                          <CheckCircle2
                            size={14}
                            className="text-sky-600 dark:text-sky-400 shrink-0 ml-2"
                          />
                        )}
                      </button>
                    );
                  })}

                  {filteredAmcs.length === 0 && (
                    <div className="p-4 text-center text-xs font-mono text-slate-400">
                      No matching AMCs found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Exclude / Include Toggle */}
          <button
            type="button"
            onClick={() => onToggleExclude(idx)}
            className={`w-9 h-9 shrink-0 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
              result.isExcluded
                ? "bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/35 text-amber-700 dark:text-amber-300"
                : "bg-white dark:bg-[#16161A] border-slate-200 dark:border-white/[0.09] text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            }`}
            title={
              result.isExcluded
                ? "Include this entry"
                : "Exclude non-commission entry"
            }
          >
            {result.isExcluded ? (
              <CheckCircle2 size={15} />
            ) : (
              <Ban size={15} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MappingRow;