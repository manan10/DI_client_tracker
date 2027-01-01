import React from "react";
import {
  Scale,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const CookModeBottomDock = ({
  currentStepIndex,
  totalSteps,
  nextStepTitle,
  checkedIngredientsCount,
  totalIngredientsCount,
  onOpenIngredients,
  onPrevStep,
  onNextStep,
  onFinishDish,
}) => {
  return (
    <footer className="px-3.5 sm:px-8 pt-2.5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-[var(--chef-border-subtle)] bg-[var(--chef-surface)]/95 backdrop-blur-md shrink-0 z-30">
      <div className="max-w-3xl mx-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenIngredients}
          aria-label={`Open ingredients checklist (${checkedIngredientsCount} of ${totalIngredientsCount} prepped)`}
          title="Open Ingredients Checklist"
          className={`lg:hidden h-13 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-[var(--chef-ink)] font-semibold text-xs flex flex-col items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform ${FOCUS_RING}`}
        >
          <div className="flex items-center gap-1">
            <Scale
              size={13}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)]"
            />
            <span>Prep</span>
          </div>
          <span className="text-[11px] tabular-nums mt-0.5">
            {checkedIngredientsCount}/{totalIngredientsCount}
          </span>
        </button>

        <button
          type="button"
          disabled={currentStepIndex === 0}
          onClick={onPrevStep}
          aria-label="Previous step"
          className={`h-13 px-3.5 sm:px-5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] font-semibold text-[13px] flex items-center justify-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer active:scale-95 transition-transform shrink-0 ${FOCUS_RING}`}
        >
          <ChevronLeft size={18} strokeWidth={2.3} aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {currentStepIndex < totalSteps - 1 ? (
          <button
            type="button"
            onClick={onNextStep}
            className={`flex-1 h-13 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform min-w-0 ${FOCUS_RING}`}
          >
            <div className="text-left min-w-0">
              <span className="block text-[11px] font-medium text-amber-300">
                Next · Step {currentStepIndex + 2}
              </span>
              <span className="block font-semibold text-sm truncate">
                {nextStepTitle || "Continue Cooking"}
              </span>
            </div>
            <ChevronRight
              size={20}
              strokeWidth={2.4}
              aria-hidden="true"
              className="shrink-0"
            />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinishDish}
            className={`flex-1 h-13 px-5 rounded-[0.48em] bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition-transform ${FOCUS_RING}`}
          >
            <CheckCircle2 size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>Finish Dish</span>
          </button>
        )}
      </div>
    </footer>
  );
};

export default CookModeBottomDock;
