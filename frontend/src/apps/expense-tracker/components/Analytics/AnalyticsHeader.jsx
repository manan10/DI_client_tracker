import React from "react";
import { ChevronLeft, ChevronRight, CalendarDays, RefreshCw } from "lucide-react";

const formatINR = (num) => new Intl.NumberFormat("en-IN").format(num || 0);

const AnalyticsHeader = ({
  selectedDate,
  onChangeMonth,
  data,
  onRefresh,
  isRefreshing,
}) => {
  const isCurrentMonth =
    selectedDate.getMonth() === new Date().getMonth() &&
    selectedDate.getFullYear() === new Date().getFullYear();

  const shortMonth = selectedDate.toLocaleString("default", { month: "short" });
  const year = selectedDate.getFullYear();
  const totalSpend = data?.aggregated?.monthNetSpend || 0;
  const totalCash = data?.aggregated?.totalCashBalance || 0;
  const yearSpend = data?.aggregated?.yearNetSpend || 0;

  const renderMonthStepper = () => (
    <div className="inline-flex items-center bg-[var(--exp-bg)] rounded-lg border border-[var(--exp-border)] h-8.5 p-0.5">
      <button
        type="button"
        onClick={() => onChangeMonth(-1)}
        aria-label="Previous Month"
        className="h-full px-2 flex items-center justify-center rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors cursor-pointer touch-manipulation"
      >
        <ChevronLeft size={15} strokeWidth={2.2} />
      </button>

      <div className="px-2.5 flex items-center gap-1.5 h-full">
        <CalendarDays size={12} className="text-[var(--exp-accent-text)]" />
        <span className="text-[11.5px] font-semibold text-[var(--exp-ink)] whitespace-nowrap tabular-nums">
          {shortMonth} {year}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onChangeMonth(1)}
        disabled={isCurrentMonth}
        aria-label="Next Month"
        className="h-full px-2 flex items-center justify-center rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors disabled:opacity-30 cursor-pointer touch-manipulation"
      >
        <ChevronRight size={15} strokeWidth={2.2} />
      </button>
    </div>
  );

  return (
    <>
      {/* ── MOBILE ANALYTICS HERO CARD (< lg) ── */}
      <section className="lg:hidden relative z-10 w-full px-4 pt-3.5">
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--exp-border-subtle)]/70">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-bold text-[var(--exp-ink)]">
                Analytics
              </span>
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                aria-label="Refresh analytics"
                className="p-1 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw
                  size={12}
                  className={isRefreshing ? "animate-spin" : ""}
                />
              </button>
            </div>

            {renderMonthStepper()}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 items-start">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                Spent
              </span>
              <span className="mt-1 text-[18px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block truncate">
                ₹{formatINR(totalSpend)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                {shortMonth} {year}
              </span>
            </div>

            <div className="min-w-0 pl-2.5 border-l border-[var(--exp-border-subtle)]/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                Cash
              </span>
              <span className="mt-1 text-[18px] font-bold tracking-tight leading-none text-[var(--exp-accent-text)] tabular-nums block truncate">
                ₹{formatINR(totalCash)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                In hand
              </span>
            </div>

            <div className="min-w-0 pl-2.5 border-l border-[var(--exp-border-subtle)]/70">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                YTD
              </span>
              <span className="mt-1 text-[18px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block truncate">
                ₹{formatINR(yearSpend)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-[var(--exp-ink-muted)] block truncate">
                {year} total
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── DESKTOP ANALYTICS HEADER BAR (lg+) ── */}
      <header className="hidden lg:block relative z-10 w-full bg-[var(--exp-surface)] border-b border-[var(--exp-border)]">
        <div className="w-full max-w-5xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between gap-8">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Spent ({shortMonth})
              </span>
              <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums">
                ₹{formatINR(totalSpend)}
              </span>
            </div>

            <div className="w-px h-10 bg-[var(--exp-border)] shrink-0" />

            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Cash in Hand
              </span>
              <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-accent-text)] tabular-nums">
                ₹{formatINR(totalCash)}
              </span>
            </div>

            <div className="w-px h-10 bg-[var(--exp-border)] shrink-0" />

            <div className="flex flex-col">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Year to Date ({year})
              </span>
              <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums">
                ₹{formatINR(yearSpend)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="h-8.5 px-2.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[11.5px] font-semibold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                size={12}
                className={isRefreshing ? "animate-spin" : ""}
              />
              <span>Refresh</span>
            </button>

            {renderMonthStepper()}
          </div>
        </div>
      </header>
    </>
  );
};

export default AnalyticsHeader;
