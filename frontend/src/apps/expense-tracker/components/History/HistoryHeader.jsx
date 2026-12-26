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
  periodSpent = 0,
  periodAdded = 0,
  scopeLabel = "All Accounts",
}) => {
  const [isDateOpen, setIsDateOpen] = useState(false);
  const mobileDropdownRef = useRef(null);
  const desktopDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const inMobile =
        mobileDropdownRef.current &&
        mobileDropdownRef.current.contains(e.target);
      const inDesktop =
        desktopDropdownRef.current &&
        desktopDropdownRef.current.contains(e.target);
      if (!inMobile && !inDesktop) {
        setIsDateOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const netDelta = Number(periodAdded) - Number(periodSpent);
  const isNetPositive = netDelta >= 0;
  const monthLabel = months[selectedMonth] || "";

  const renderDatePopover = () =>
    isDateOpen && (
      <div className="absolute top-[calc(100%+6px)] right-0 z-50 w-68 bg-[var(--exp-surface)] border border-[var(--exp-border)] rounded-xl shadow-xl overflow-hidden p-3 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex gap-1 bg-[var(--exp-surface-alt)] p-1 rounded-lg mb-2.5">
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setSelectedYear(y)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer tabular-nums ${
                selectedYear === y
                  ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                  : "text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)]"
              }`}
            >
              {y}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-1">
          {months.map((m, idx) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setSelectedMonth(idx);
                setIsDateOpen(false);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                selectedMonth === idx
                  ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] font-bold"
                  : "text-[var(--exp-ink-muted)] hover:bg-[var(--exp-surface-alt)] hover:text-[var(--exp-ink)]"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    );

  return (
    <>
      {/* ── MOBILE SUMMARY HERO CARD (< lg) ── */}
      <section className="lg:hidden relative z-20 w-full px-4 pt-3.5">
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-4">
          {/* Top Bar: Active Scope + Period Picker */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--exp-border-subtle)]/70">
            <div className="min-w-0">
              <span className="text-[13px] font-bold text-[var(--exp-ink)] truncate block">
                {scopeLabel}
              </span>
            </div>

            <div className="relative shrink-0" ref={mobileDropdownRef}>
              <button
                type="button"
                onClick={() => setIsDateOpen(!isDateOpen)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[11.5px] font-semibold text-[var(--exp-ink)] cursor-pointer touch-manipulation"
              >
                <CalendarDays
                  size={12}
                  className="text-[var(--exp-accent-text)]"
                />
                <span>
                  {monthLabel} {selectedYear}
                </span>
                <ChevronDown
                  size={12}
                  className={`text-[var(--exp-ink-muted)] transition-transform ${
                    isDateOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {renderDatePopover()}
            </div>
          </div>

          {/* Clear 3-Column Metrics */}
          <div className="mt-3 grid grid-cols-3 gap-2 items-start">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                Spent
              </span>
              <span className="mt-1 text-[18px] font-bold tracking-tight leading-none text-rose-700 tabular-nums block truncate">
                ₹{formatINR(periodSpent)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                Debits
              </span>
            </div>

            <div className="min-w-0 pl-2.5 border-l border-[var(--exp-border-subtle)]/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                Added
              </span>
              <span className="mt-1 text-[18px] font-bold tracking-tight leading-none text-[var(--exp-accent-text)] tabular-nums block truncate">
                ₹{formatINR(periodAdded)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                Top-ups
              </span>
            </div>

            <div className="min-w-0 pl-2.5 border-l border-[var(--exp-border-subtle)]/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                Net
              </span>
              <span
                className={`mt-1 text-[18px] font-bold tracking-tight leading-none tabular-nums block truncate ${
                  netDelta === 0
                    ? "text-[var(--exp-ink)]"
                    : isNetPositive
                    ? "text-[var(--exp-accent-text)]"
                    : "text-rose-700"
                }`}
              >
                {netDelta === 0
                  ? "₹0"
                  : `${isNetPositive ? "+" : "-"}₹${formatINR(netDelta)}`}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                Added − Spent
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── DESKTOP SUMMARY BAR (lg+) ── */}
      <header className="hidden lg:block relative z-20 w-full bg-[var(--exp-surface)] border-b border-[var(--exp-border)]">
        <div className="w-full max-w-5xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Spent ({monthLabel})
              </span>
              <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-rose-700 tabular-nums">
                ₹{formatINR(periodSpent)}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Expenses &amp; debits
              </span>
            </div>

            <div className="w-px h-11 bg-[var(--exp-border)] shrink-0" />

            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Added ({monthLabel})
              </span>
              <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-accent-text)] tabular-nums">
                ₹{formatINR(periodAdded)}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Top-ups &amp; deposits
              </span>
            </div>

            <div className="w-px h-11 bg-[var(--exp-border)] shrink-0" />

            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Net Change
              </span>
              <span
                className={`mt-1 text-[26px] font-bold tracking-tight leading-none tabular-nums ${
                  netDelta === 0
                    ? "text-[var(--exp-ink)]"
                    : isNetPositive
                    ? "text-[var(--exp-accent-text)]"
                    : "text-rose-700"
                }`}
              >
                {netDelta === 0
                  ? "₹0"
                  : `${isNetPositive ? "+" : "-"}₹${formatINR(netDelta)}`}
              </span>
              <span className="mt-1 text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Added − Spent
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="px-2.5 py-1 rounded-md bg-[var(--exp-surface-alt)] text-[11.5px] font-semibold text-[var(--exp-ink)]">
              {scopeLabel}
            </span>

            <div className="relative" ref={desktopDropdownRef}>
              <button
                type="button"
                onClick={() => setIsDateOpen(!isDateOpen)}
                className={`h-9.5 px-3.5 flex items-center gap-2 bg-[var(--exp-bg)] border rounded-lg transition-all cursor-pointer outline-none ${
                  isDateOpen
                    ? "border-[var(--exp-accent)] text-[var(--exp-accent-text)]"
                    : "border-[var(--exp-border)] hover:border-[var(--exp-ink-muted)]/50 text-[var(--exp-ink)]"
                }`}
              >
                <CalendarDays
                  size={14}
                  className="text-[var(--exp-accent-text)]"
                />
                <span className="text-xs font-semibold">
                  {monthLabel} {selectedYear}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-[var(--exp-ink-muted)] transition-transform duration-200 ${
                    isDateOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {renderDatePopover()}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default HistoryHeader;
