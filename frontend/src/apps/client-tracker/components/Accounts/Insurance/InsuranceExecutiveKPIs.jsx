import React from "react";
import { ShieldCheck, TrendingUp, IndianRupee, Clock } from "lucide-react";
import { formatCurrency } from "./insuranceUtils";

const InsuranceExecutiveKPIs = ({ stats, selectedPerson = "ALL" }) => {
  const isFiltered = selectedPerson !== "ALL";
  const formattedName = isFiltered
    ? selectedPerson
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase())
    : null;

  return (
    <>
      {/* MOBILE COMPACT 2x2 KPI GRID (< lg) */}
      <div className="grid grid-cols-2 gap-2.5 lg:hidden">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#13141A] border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 truncate">
              Life & Health
            </span>
            <ShieldCheck size={14} className="text-sky-600 dark:text-sky-400 shrink-0" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums truncate tracking-tight">
            {formatCurrency(stats.totalPureRiskCover)}
          </p>
          <p className="text-[11px] font-medium text-sky-600 dark:text-sky-400 truncate mt-0.5">
            {isFiltered ? `${formattedName}` : "Total cover"}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#13141A] border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 truncate">
              ULIP & NPS
            </span>
            <TrendingUp size={14} className="text-cyan-600 dark:text-cyan-400 shrink-0" />
          </div>
          <p className="text-lg font-extrabold text-cyan-700 dark:text-cyan-300 tabular-nums truncate tracking-tight">
            {formatCurrency(stats.totalInvestmentValuation)}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate mt-0.5">
            Fund value
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#13141A] border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 truncate">
              Yearly Premium
            </span>
            <IndianRupee size={14} className="text-sky-600 dark:text-sky-400 shrink-0" />
          </div>
          <p className="text-lg font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums truncate tracking-tight">
            {formatCurrency(stats.annualizedPremium)}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate mt-0.5 tabular-nums">
            {stats.activePolicies} active
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#13141A] border border-slate-200/80 dark:border-white/[0.08] shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 truncate">
              Due in 30d
            </span>
            <Clock size={14} className="text-amber-600 dark:text-amber-400 shrink-0" />
          </div>
          <p className="text-lg font-extrabold text-amber-600 dark:text-amber-400 tabular-nums truncate tracking-tight">
            {stats.upcomingDueCount} {stats.upcomingDueCount === 1 ? "Policy" : "Policies"}
          </p>
          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 truncate mt-0.5">
            Renewals due
          </p>
        </div>
      </div>

      {/* DESKTOP KPI GRID (lg+) */}
      <div className="hidden lg:grid lg:grid-cols-4 gap-4">
        {/* Life & Health Cover */}
        <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Life & Health Cover
            </p>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 tabular-nums truncate">
              {formatCurrency(stats.totalPureRiskCover)}
            </h3>
            <p className="text-xs font-medium text-sky-600 dark:text-sky-300 truncate">
              {isFiltered ? `${formattedName}'s cover` : "Total protection amount"}
            </p>
          </div>
          <div className="p-2.5 bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200/70 dark:border-sky-500/20 rounded-lg shrink-0">
            <ShieldCheck size={20} strokeWidth={2} />
          </div>
        </div>

        {/* ULIP & NPS Value */}
        <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              ULIP & NPS Value
            </p>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-cyan-700 dark:text-cyan-300 tabular-nums truncate">
              {formatCurrency(stats.totalInvestmentValuation)}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
              {isFiltered
                ? `${formattedName}'s fund value`
                : "Current fund & pension value"}
            </p>
          </div>
          <div className="p-2.5 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-200/70 dark:border-cyan-500/20 rounded-lg shrink-0">
            <TrendingUp size={20} strokeWidth={2} />
          </div>
        </div>

        {/* Yearly Premium */}
        <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Yearly Premium
            </p>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 tabular-nums truncate">
              {formatCurrency(stats.annualizedPremium)}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
              {stats.activePolicies} active{" "}
              {stats.activePolicies === 1 ? "policy" : "policies"}
            </p>
          </div>
          <div className="p-2.5 bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-200/70 dark:border-sky-500/20 rounded-lg shrink-0">
            <IndianRupee size={20} strokeWidth={2} />
          </div>
        </div>

        {/* Due Within 30 Days */}
        <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Due Within 30 Days
            </p>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 tabular-nums truncate">
              {stats.upcomingDueCount}{" "}
              {stats.upcomingDueCount === 1 ? "Policy" : "Policies"}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
              Renewals coming up soon
            </p>
          </div>
          <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-500/20 rounded-lg shrink-0">
            <Clock size={20} strokeWidth={2} />
          </div>
        </div>
      </div>
    </>
  );
};

export default InsuranceExecutiveKPIs;