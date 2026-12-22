import React, { useState, useRef, useEffect } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.abs(amount || 0)
  );
};

const HistoryHeader = ({
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
  months = [],
  years = [],
  monthTotalOutflow = 0,
  monthTotalInflow = 0,
}) => {
  const [isDateOpen, setIsDateOpen] = useState(false);
  const dateDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dateDropdownRef.current &&
        !dateDropdownRef.current.contains(e.target)
      ) {
        setIsDateOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasOutflow = Number(monthTotalOutflow) > 0;
  const hasInflow = Number(monthTotalInflow) > 0;

  return (
    <header className="relative z-20 w-full bg-[var(--exp-surface)] border-b border-[var(--exp-border)]">
      <div className="w-full max-w-[1680px] mx-auto px-4 sm:px-6 md:px-8 lg:px-10 2xl:px-14 py-6 sm:py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        {/* Left: Unified Upright Heading Block */}
        <div className="flex flex-col justify-center min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--exp-ink-muted)] mb-2">
            <span className="uppercase tracking-[0.16em] text-[10px] font-bold text-[var(--exp-accent-text)]">
              Kharcha Paani
            </span>
            <span className="text-[var(--exp-border-subtle)]">•</span>
            <span className="inline-flex items-center gap-1.5 text-[var(--exp-ink-muted)]">
              <CalendarDays
                size={12}
                className="text-[var(--exp-accent-text)]"
              />
              <span>
                {months[selectedMonth]} {selectedYear}
              </span>
            </span>
          </div>

          <h1
            style={{ fontFamily: "'Lora', serif" }}
            className="text-2xl sm:text-3xl lg:text-[40px] font-bold tracking-tight leading-none text-[var(--exp-ink)]"
          >
            Expense History
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm font-medium text-[var(--exp-ink-muted)] max-w-xl">
            Complete statement ledger of household expenses, wallet top-ups, and
            internal transfers.
          </p>
        </div>

        {/* Right: Architectural Typographic Ledger Figures + Period Picker */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between lg:justify-end gap-6 sm:gap-9 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--exp-border)]">
          {/* Period Figures */}
          <div className="flex items-center gap-6 sm:gap-9">
            {/* Outflow Metric */}
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--exp-ink-muted)]">
                Spent ({months[selectedMonth]})
              </span>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span
                  style={{ fontFamily: "'Lora', serif" }}
                  className="text-base sm:text-lg font-semibold text-rose-700/65 dark:text-[#F09BA3]/65"
                >
                  ₹
                </span>
                <span
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  className={`text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-none tabular-nums ${
                    hasOutflow
                      ? "text-rose-700 dark:text-[#F09BA3]"
                      : "text-[var(--exp-ink-muted)]"
                  }`}
                >
                  {formatINR(monthTotalOutflow)}
                </span>
              </div>
              <span className="mt-1.5 text-[11px] font-medium text-[var(--exp-ink-muted)]">
                All channels combined
              </span>
            </div>

            {/* Vertical Ledger Rule */}
            <div className="w-px h-12 bg-[var(--exp-border)] shrink-0" />

            {/* Inflow Metric */}
            <div className="flex flex-col pl-3.5 border-l-2 border-emerald-700/75 dark:border-[#4EA885]">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--exp-ink-muted)]">
                Inflow ({months[selectedMonth]})
              </span>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span
                  style={{ fontFamily: "'Lora', serif" }}
                  className="text-base sm:text-lg font-semibold text-emerald-700/65 dark:text-[#68C19D]/65"
                >
                  ₹
                </span>
                <span
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  className={`text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight leading-none tabular-nums ${
                    hasInflow
                      ? "text-emerald-700 dark:text-[#68C19D]"
                      : "text-[var(--exp-ink-muted)]"
                  }`}
                >
                  {formatINR(monthTotalInflow)}
                </span>
              </div>
              <span className="mt-1.5 text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Top-ups &amp; deposits
              </span>
            </div>
          </div>

          {/* Month Picker Dropdown Trigger */}
          <div className="relative shrink-0" ref={dateDropdownRef}>
            <button
              type="button"
              onClick={() => setIsDateOpen(!isDateOpen)}
              className={`h-10.5 px-3.5 flex items-center gap-2.5 bg-[var(--exp-surface)] border rounded-xl shadow-2xs transition-all cursor-pointer outline-none ${
                isDateOpen
                  ? "border-[var(--exp-accent)] ring-2 ring-[var(--exp-accent-glow)] text-[var(--exp-accent-text)]"
                  : "border-[var(--exp-border)] hover:border-[var(--exp-accent)] text-[var(--exp-ink)]"
              }`}
            >
              <CalendarDays
                size={14}
                className="text-[var(--exp-accent-text)]"
              />
              <span
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                className="text-xs font-bold tracking-tight"
              >
                {months[selectedMonth]} {selectedYear}
              </span>
              <ChevronDown
                size={14}
                className={`text-[var(--exp-ink-muted)] transition-transform duration-200 ${
                  isDateOpen
                    ? "rotate-180 text-[var(--exp-accent-text)]"
                    : ""
                }`}
              />
            </button>

            {/* Month/Year Popover Modal */}
            {isDateOpen && (
              <div className="absolute top-[calc(100%+6px)] left-0 sm:left-auto sm:right-0 z-50 w-72 bg-[var(--exp-surface)] border border-[var(--exp-border)] rounded-2xl shadow-xl overflow-hidden p-3 animate-in fade-in zoom-in-95 duration-150">
                {/* Year Selector Tabs */}
                <div className="flex gap-1 bg-[var(--exp-surface-alt)] p-1 rounded-xl mb-2.5">
                  {years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => setSelectedYear(y)}
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        selectedYear === y
                          ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                          : "text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)]"
                      }`}
                    >
                      {y}
                    </button>
                  ))}
                </div>

                {/* 12-Month Grid */}
                <div className="grid grid-cols-4 gap-1">
                  {months.map((m, idx) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSelectedMonth(idx);
                        setIsDateOpen(false);
                      }}
                      className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                        selectedMonth === idx
                          ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] font-bold shadow-2xs"
                          : "text-[var(--exp-ink-muted)] hover:bg-[var(--exp-surface-alt)] hover:text-[var(--exp-ink)]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default HistoryHeader;
