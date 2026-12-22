import React from "react";
import { RefreshCw, CalendarDays, ArrowUpRight } from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

export const DashboardHeader = ({ summary, loading, loadDashboardData }) => {
  const currentMonthName = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <header
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="relative w-full bg-[var(--exp-surface)] pt-6 sm:pt-8 pb-6 sm:pb-8 px-4 sm:px-6 md:px-8 lg:px-10 2xl:px-14 border-b border-[var(--exp-border)]"
    >
      <div className="w-full max-w-[1680px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col min-w-0">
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
              <span>{currentMonthName}</span>
            </span>
          </div>

          <h1
            style={{ fontFamily: "'Lora', serif" }}
            className="text-2xl sm:text-3xl lg:text-[40px] font-bold tracking-tight leading-none text-[var(--exp-ink)]"
          >
            Overview
          </h1>
        </div>

        <div className="flex items-end justify-between lg:justify-end gap-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-[var(--exp-accent-text)] mb-1">
              <ArrowUpRight size={13} strokeWidth={2.5} />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em]">
                Spent This Month
              </span>
            </div>
            <div className="flex items-baseline gap-1">
              <span
                style={{ fontFamily: "'Lora', serif" }}
                className="text-lg font-semibold text-[var(--exp-ink-muted)]"
              >
                ₹
              </span>
              <span
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                className="text-3xl sm:text-4xl font-bold text-[var(--exp-ink)] tracking-tight leading-none tabular-nums"
              >
                {formatINR(summary?.monthlyTotal)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadDashboardData?.(true)}
            disabled={loading}
            className="p-2.5 rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] hover:border-[var(--exp-accent)] text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
            title="Sync Dashboard"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
    </header>
  );
};
