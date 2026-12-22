import React, { useState, useRef, useEffect } from "react";
import { Filter, Check, ChevronDown, Activity } from "lucide-react";

const TimelineTrendChart = ({
  trendData = [],
  maxTrendAmount = 1,
  isTrendLoading = false,
  trendCategory = "All Categories",
  onSelectCategory,
  dropdownOptions = [],
  formatINR,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full flex flex-col min-w-0">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-2.5 border-b border-[var(--exp-border)] mb-3.5 gap-3 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1 h-3.5 rounded-full bg-[var(--exp-accent)] shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--exp-ink)] truncate">
            6-Month Spending Trend
          </h3>
          {isTrendLoading && (
            <Activity
              size={13}
              className="text-[var(--exp-accent-text)] animate-pulse shrink-0"
            />
          )}
        </div>

        {/* Category Filter Popover */}
        <div className="relative w-full sm:w-auto min-w-0" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="inline-flex items-center gap-2 py-1 px-2.5 rounded-lg border border-[var(--exp-border)] hover:border-[var(--exp-accent)] bg-[var(--exp-surface)] text-[11px] font-bold text-[var(--exp-ink)] transition-colors outline-none cursor-pointer shadow-2xs"
          >
            <Filter
              size={11}
              className="text-[var(--exp-accent-text)] shrink-0"
            />
            <span className="truncate max-w-[140px]">{trendCategory}</span>
            <ChevronDown
              size={12}
              className={`text-[var(--exp-ink-muted)] transition-transform duration-200 shrink-0 ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-60 bg-[var(--exp-surface)] border border-[var(--exp-border)] rounded-2xl shadow-xl overflow-hidden py-1.5 z-50 animate-in fade-in zoom-in-95">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory("All Categories");
                  setIsDropdownOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                  trendCategory === "All Categories"
                    ? "text-[var(--exp-accent-text)] bg-[var(--exp-accent-glow)]"
                    : "text-[var(--exp-ink-muted)] hover:bg-[var(--exp-surface-alt)]"
                }`}
              >
                <span>All Categories</span>
                {trendCategory === "All Categories" && (
                  <Check
                    size={14}
                    className="text-[var(--exp-accent-text)]"
                  />
                )}
              </button>

              <div className="h-px w-full bg-[var(--exp-border-subtle)] my-1" />

              <div className="max-h-52 overflow-y-auto">
                {dropdownOptions.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-[var(--exp-ink-muted)] italic">
                    No categories found
                  </div>
                ) : (
                  dropdownOptions.map((catLabel, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        onSelectCategory(catLabel);
                        setIsDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        trendCategory === catLabel
                          ? "text-[var(--exp-accent-text)] font-bold bg-[var(--exp-accent-glow)]"
                          : "text-[var(--exp-ink-muted)] hover:bg-[var(--exp-surface-alt)]"
                      }`}
                    >
                      <span className="truncate pr-2">{catLabel}</span>
                      {trendCategory === catLabel && (
                        <Check
                          size={14}
                          className="text-[var(--exp-accent-text)] shrink-0"
                        />
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editorial Chart Sheet */}
      <div className="-mx-4 sm:mx-0 sm:w-full flex-1 flex flex-col justify-between rounded-none sm:rounded-2xl bg-[var(--exp-surface)] border-y border-x-0 sm:border border-[var(--exp-border)] sm:shadow-2xs p-5 sm:p-6">
        <p className="text-xs font-medium text-[var(--exp-ink-muted)] mb-2">
          Showing trailing 6 months for{" "}
          <span
            style={{ fontFamily: "'Lora', serif" }}
            className="font-bold text-[var(--exp-ink)]"
          >
            {trendCategory}
          </span>
        </p>

        {/* Bar Chart Area */}
        <div
          className={`h-60 flex items-end justify-between gap-2 sm:gap-6 relative pt-9 z-10 transition-opacity duration-300 ${
            isTrendLoading ? "opacity-40 blur-xs" : "opacity-100"
          }`}
        >
          {/* Subtle Grid Guidelines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 pt-5">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-full border-t border-dashed border-[var(--exp-border-subtle)]"
              />
            ))}
          </div>

          {trendData.map((d, i) => {
            const heightPercent =
              maxTrendAmount === 0 ? 0 : (d.amount / maxTrendAmount) * 100;
            const isCurrentMonth = i === trendData.length - 1;

            return (
              <div
                key={i}
                className="flex flex-col items-center w-full group relative z-20 h-full justify-end"
              >
                {/* Floating Tooltip with Clean Number Formatting */}
                <div
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-[11px] font-bold px-2 py-0.5 rounded-md shadow-sm pointer-events-none whitespace-nowrap z-30 tabular-nums"
                >
                  ₹{formatINR(d.amount)}
                </div>

                {/* Minimalist Bar */}
                <div
                  className={`w-full max-w-[42px] transition-all duration-700 ease-out rounded-t-lg cursor-pointer ${
                    isCurrentMonth
                      ? "bg-[var(--exp-accent)] shadow-2xs"
                      : "bg-[var(--exp-surface-alt)] hover:opacity-80"
                  }`}
                  style={{ height: `${heightPercent}%`, minHeight: "6px" }}
                />

                {/* Month Label */}
                <span
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  className={`text-[10.5px] font-bold uppercase tracking-wider mt-2.5 truncate max-w-full ${
                    isCurrentMonth
                      ? "text-[var(--exp-accent-text)]"
                      : "text-[var(--exp-ink-muted)]"
                  }`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TimelineTrendChart;
