import React from "react";
import { Sparkles, RefreshCw, X } from "lucide-react";
import { formatINRCompact } from "./mathUtils";

const formatDeltaBadge = (valA, valB) => {
  if (typeof valA !== "number" || typeof valB !== "number") return null;
  const diff = valB - valA;
  if (diff === 0) return { text: "Same", positive: null };
  const sign = diff > 0 ? "+" : "-";
  return {
    text: `${sign}${formatINRCompact(Math.abs(diff))}`,
    positive: diff > 0,
  };
};

const PlanComparisonDrawer = ({ pinnedPlanA, sharePayload, onUpdatePlanA, onClearPlanA }) => {
  if (!pinnedPlanA) return null;

  const heroPlanA =
    (pinnedPlanA.highlights || []).find((h) => h.isHero) ||
    (pinnedPlanA.highlights || []).slice(-1)[0];
  const heroPlanB =
    (sharePayload.highlights || []).find((h) => h.isHero) ||
    (sharePayload.highlights || []).slice(-1)[0];

  const metricsA = pinnedPlanA?.metrics;
  const metricsB = sharePayload?.metrics;
  const hasRichMetrics = Boolean(metricsA && metricsB);

  const deltaInvested = hasRichMetrics ? formatDeltaBadge(metricsA.invested, metricsB.invested) : null;
  const deltaProfit = hasRichMetrics ? formatDeltaBadge(metricsA.profit, metricsB.profit) : null;
  const deltaCorpus = hasRichMetrics ? formatDeltaBadge(metricsA.corpus, metricsB.corpus) : null;

  return (
    <div className="rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-300 dark:border-sky-400/35 p-3.5 sm:p-4 space-y-3 shadow-2xs animate-in fade-in duration-150">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-800 dark:text-sky-200">
          <Sparkles size={14} className="shrink-0 text-sky-600 dark:text-sky-300" />
          <span>
            Side-by-Side Scenario Comparison — Adjust sliders below to test Plan B against Plan A
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onUpdatePlanA}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
          >
            <RefreshCw size={12} />
            <span>Update Plan A</span>
          </button>
          <button
            type="button"
            onClick={onClearPlanA}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
          >
            <X size={13} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {hasRichMetrics ? (
        <div className="overflow-x-auto rounded-md border border-slate-300/90 dark:border-white/[0.11] bg-white dark:bg-[#141418]">
          <table className="w-full text-left border-collapse text-[11px] sm:text-xs tabular-nums">
            <thead className="bg-slate-100/90 dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400">
              <tr>
                <th className="py-2 px-3 font-bold">Metric</th>
                <th className="py-2 px-3 font-bold text-indigo-700 dark:text-indigo-300">
                  Plan A ({pinnedPlanA.pinnedAt})
                </th>
                <th className="py-2 px-3 font-bold text-sky-700 dark:text-sky-300">
                  Plan B (Live)
                </th>
                <th className="py-2 px-3 text-right font-bold">Difference (B vs A)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <tr>
                <td className="py-2 px-3 font-semibold text-slate-700 dark:text-zinc-200">
                  Parameters
                </td>
                <td className="py-2 px-3 text-slate-500 dark:text-zinc-400">
                  {(pinnedPlanA.assumptions || []).map((a) => a.value).join(" • ")}
                </td>
                <td className="py-2 px-3 text-slate-500 dark:text-zinc-400">
                  {(sharePayload.assumptions || []).map((a) => a.value).join(" • ")}
                </td>
                <td className="py-2 px-3 text-right text-slate-400 dark:text-zinc-500">—</td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-semibold text-slate-700 dark:text-zinc-200">
                  Money Put In
                </td>
                <td className="py-2 px-3 font-bold text-slate-900 dark:text-zinc-100">
                  {formatINRCompact(metricsA.invested)}
                </td>
                <td className="py-2 px-3 font-bold text-slate-900 dark:text-zinc-100">
                  {formatINRCompact(metricsB.invested)}
                </td>
                <td className="py-2 px-3 text-right">
                  {deltaInvested && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 font-bold">
                      {deltaInvested.text}
                    </span>
                  )}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-semibold text-slate-700 dark:text-zinc-200">
                  Profit Earned
                </td>
                <td className="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-300">
                  +{formatINRCompact(metricsA.profit)}
                </td>
                <td className="py-2 px-3 font-bold text-emerald-700 dark:text-emerald-300">
                  +{formatINRCompact(metricsB.profit)}
                </td>
                <td className="py-2 px-3 text-right">
                  {deltaProfit && (
                    <span
                      className={`px-2 py-0.5 rounded font-bold ${
                        deltaProfit.positive === null
                          ? "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300"
                          : deltaProfit.positive
                          ? "bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300"
                      }`}
                    >
                      {deltaProfit.text}
                    </span>
                  )}
                </td>
              </tr>
              <tr className="bg-sky-50/50 dark:bg-sky-400/[0.06]">
                <td className="py-2.5 px-3 font-extrabold text-slate-900 dark:text-zinc-100">
                  Final Corpus
                </td>
                <td className="py-2.5 px-3 font-extrabold text-indigo-700 dark:text-indigo-300">
                  {formatINRCompact(metricsA.corpus)} ({metricsA.multiplier})
                </td>
                <td className="py-2.5 px-3 font-extrabold text-sky-700 dark:text-sky-300">
                  {formatINRCompact(metricsB.corpus)} ({metricsB.multiplier})
                </td>
                <td className="py-2.5 px-3 text-right">
                  {deltaCorpus && (
                    <span
                      className={`px-2 py-0.5 rounded font-extrabold ${
                        deltaCorpus.positive === null
                          ? "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300"
                          : deltaCorpus.positive
                          ? "bg-emerald-100 dark:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200"
                          : "bg-rose-100 dark:bg-rose-500/25 text-rose-800 dark:text-rose-200"
                      }`}
                    >
                      {deltaCorpus.text}
                    </span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-indigo-300 dark:border-indigo-400/40 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] rounded-md p-2.5 sm:p-3 space-y-1 shadow-2xs">
            <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/25 text-indigo-800 dark:text-indigo-200 text-[9px] sm:text-[10px] font-bold uppercase inline-block">
              Plan A ({pinnedPlanA.pinnedAt})
            </span>
            <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums">
              {(heroPlanA?.value || "—").split("(")[0].trim()}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2">
              {(pinnedPlanA.assumptions || [])
                .map((a) => `${a.label}: ${a.value}`)
                .join(" • ")}
            </div>
          </div>

          <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-sky-400 dark:border-sky-400/40 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09)] rounded-md p-2.5 sm:p-3 space-y-1 shadow-2xs">
            <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/25 text-sky-800 dark:text-sky-200 text-[9px] sm:text-[10px] font-bold uppercase inline-block">
              Plan B (Live)
            </span>
            <div className="text-base sm:text-lg font-extrabold text-sky-700 dark:text-sky-300 tabular-nums">
              {(heroPlanB?.value || "—").split("(")[0].trim()}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-2">
              {(sharePayload.assumptions || [])
                .map((a) => `${a.label}: ${a.value}`)
                .join(" • ")}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanComparisonDrawer;