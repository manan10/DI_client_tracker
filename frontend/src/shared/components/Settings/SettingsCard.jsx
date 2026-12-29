import React from "react";
import { ChevronRight } from "lucide-react";

/**
 * SettingsCard
 * Renders an individual interactive settings tile with responsive typography and dark-mode styling.
 */
const SettingsCard = ({ card, variant = "default", layout = "grid", onClick }) => {
  const isExpense = variant === "expense";

  if (isExpense) {
    return (
      <button
        type="button"
        onClick={() => onClick(card.id)}
        className={`group relative flex flex-col items-center text-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#1A1C20] border border-stone-200/80 dark:border-white/[0.07] hover:border-emerald-700/45 dark:hover:border-[#4EA885]/50 shadow-2xs transition-all cursor-pointer outline-none active:scale-[0.98] ${
          card.isLocked ? "opacity-65" : ""
        }`}
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mb-2.5 transition-transform group-hover:scale-105 ${
            card.isLocked
              ? "bg-stone-100 dark:bg-white/[0.05] text-stone-400 dark:text-stone-500"
              : "bg-emerald-700/10 dark:bg-[#4EA885]/15 text-emerald-700 dark:text-[#68C19D]"
          }`}
        >
          <card.icon size={18} strokeWidth={2.2} />
        </div>

        <span
          style={{ fontFamily: "'Lora', serif" }}
          className="text-xs sm:text-[13.5px] font-bold tracking-tight text-stone-950 dark:text-stone-50 group-hover:text-emerald-800 dark:group-hover:text-[#86D4B4] transition-colors truncate w-full"
        >
          {card.label}
        </span>
        <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 truncate w-full mt-0.5">
          {card.sub}
        </span>
      </button>
    );
  }

  if (layout === "list") {
    return (
      <button
        type="button"
        onClick={() => onClick(card.id)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-slate-50 dark:active:bg-white/[0.04] transition-colors cursor-pointer outline-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-white/[0.08] ${card.bgLight} ${card.color}`}
          >
            <card.icon size={17} strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <span className="text-[13px] font-bold tracking-tight text-slate-900 dark:text-zinc-100 block truncate">
              {card.label}
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 block truncate">
              {card.sub}
            </span>
          </div>
        </div>
        <ChevronRight size={16} className="text-slate-400 dark:text-zinc-500 shrink-0" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick(card.id)}
      className="group relative flex flex-col items-center text-center p-3 sm:p-4 rounded-lg bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] hover:border-sky-400/70 dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] transition-all cursor-pointer outline-none active:scale-[0.98]"
    >
      <div
        className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-white/[0.08] mb-2.5 ${card.bgLight} ${card.color} group-hover:scale-105 transition-transform`}
      >
        <card.icon size={18} strokeWidth={2.2} />
      </div>

      <span className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-zinc-100 group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors truncate w-full">
        {card.label}
      </span>
      <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400 truncate w-full mt-0.5">
        {card.sub}
      </span>
    </button>
  );
};

export default SettingsCard;