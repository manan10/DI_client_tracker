import React from "react";
import {
  CheckCircle2,
  Lightbulb,
  Clock,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { getStepPhase, getIngredientMeta, formatTimer } from "./cookModeUtils";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const CookModeStepStage = ({
  currentStep,
  currentStepIndex,
  isStepCompleted,
  onToggleStepDone,
  largeText,
  servings,
  stepIngredients,
  formatScaledQty,
  currentStepTimerObj,
  onStartOrToggleStepTimer,
  onAddMinuteToTimer,
  onResetTimerById,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
}) => {
  const stepPhase = getStepPhase(
    `${currentStep.title || ""} ${currentStep.instruction || ""}`
  );
  const PhaseIcon = stepPhase.Icon;
  const servingsLabel = `${servings} ${servings === 1 ? "serving" : "servings"}`;

  return (
    <main
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchCancel}
      className="flex-1 overflow-y-auto px-3.5 sm:px-8 py-4 sm:py-6 flex flex-col justify-between max-w-3xl mx-auto w-full no-scrollbar"
    >
      <div className="space-y-4">
        {/* Step Badge + Explicit "Mark Done" Toggle */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-[0.42em] bg-[var(--chef-ink)] text-[var(--chef-bg)] font-semibold text-sm flex items-center justify-center tabular-nums">
              {String(currentStep.stepNumber || currentStepIndex + 1).padStart(
                2,
                "0"
              )}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[0.42em] text-xs font-semibold border ${stepPhase.badgeClass}`}
            >
              <PhaseIcon size={12} aria-hidden="true" />
              <span>{stepPhase.label}</span>
            </span>
          </div>

          <button
            type="button"
            aria-pressed={isStepCompleted}
            onClick={() => onToggleStepDone(currentStepIndex)}
            className={`hidden lg:inline-flex items-center gap-1.5 h-11 px-3.5 rounded-[0.48em] border text-xs font-semibold transition-all cursor-pointer ${FOCUS_RING} ${
              isStepCompleted
                ? "bg-[var(--chef-success)] text-white border-[var(--chef-success)]"
                : "bg-[var(--chef-surface)] border-[var(--chef-border)] text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)]"
            }`}
          >
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{isStepCompleted ? "Completed" : "Mark Done"}</span>
          </button>
        </div>

        {/* Step Heading */}
        {currentStep.title && (
          <h2
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
              letterSpacing: "-0.025em",
            }}
            className={`text-[var(--chef-ink)] leading-tight ${
              largeText ? "text-2xl sm:text-4xl" : "text-xl sm:text-3xl"
            }`}
          >
            {currentStep.title}
          </h2>
        )}

        {/* Instruction Card */}
        <div className="p-4 sm:p-6 rounded-[0.75em] bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] shadow-[0_10px_28px_rgba(18,14,12,0.05)] space-y-4">
          <p
            className={`text-[var(--chef-ink)] leading-relaxed ${
              largeText
                ? "text-lg sm:text-2xl leading-relaxed"
                : "text-[15px] sm:text-lg"
            }`}
          >
            {currentStep.instruction}
          </p>

          {/* Contextual "For This Step" Scaled Ingredients */}
          {stepIngredients.length > 0 && (
            <div className="pt-3.5 border-t border-[var(--chef-border-subtle)] space-y-2">
              <span
                className={`block font-semibold text-[var(--chef-ink-muted)] ${
                  largeText ? "text-sm" : "text-xs"
                }`}
              >
                For This Step ({servingsLabel}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {stepIngredients.map((item, i) => {
                  const qty = formatScaledQty(item.quantity);
                  const meta = getIngredientMeta(item);
                  const ItemIcon = meta.Icon;

                  return (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[0.42em] font-medium bg-[var(--chef-surface-warm)] border border-[var(--chef-border-subtle)] text-[var(--chef-ink)] ${
                        largeText ? "text-sm" : "text-xs"
                      }`}
                    >
                      <ItemIcon
                        size={largeText ? 14 : 12}
                        aria-hidden="true"
                        className={meta.iconColor}
                      />
                      <span>{item.name}</span>
                      {(qty !== "" || item.unit) && (
                        <span className="text-[var(--chef-accent-text)] font-semibold tabular-nums">
                          {`${qty} ${item.unit || ""}`.trim()}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chef's Note Callout */}
          {currentStep.chefTip && (
            <div
              className={`p-3.5 rounded-[0.65em] bg-[var(--chef-accent-glow)] border border-[var(--chef-border-subtle)] flex items-start gap-2.5 text-[var(--chef-ink)] ${
                largeText ? "text-[15px] sm:text-base" : "text-xs sm:text-[13.5px]"
              }`}
            >
              <Lightbulb
                size={15}
                aria-hidden="true"
                className="text-[var(--chef-accent-text)] shrink-0 mt-0.5"
              />
              <div className="leading-relaxed">
                <strong className="font-semibold text-[var(--chef-accent-text)] mr-1.5">
                  Chef&apos;s Note:
                </strong>
                <span>{currentStep.chefTip}</span>
              </div>
            </div>
          )}

          {/* Mobile Thumb-Friendly Mark Done */}
          <div className="lg:hidden pt-1">
            <button
              type="button"
              aria-pressed={isStepCompleted}
              onClick={() => onToggleStepDone(currentStepIndex)}
              className={`w-full min-h-11 px-4 rounded-[0.48em] border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${FOCUS_RING} ${
                isStepCompleted
                  ? "bg-[var(--chef-success)] text-white border-[var(--chef-success)]"
                  : "bg-[var(--chef-surface-warm)] border-[var(--chef-border)] text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm-hover)]"
              }`}
            >
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>
                {isStepCompleted ? "Step Completed" : "Mark Step Done"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Step-Specific Countdown Timer Card */}
      {currentStep.timerDurationSeconds > 0 && (
        <div className="mt-4 p-4 rounded-[0.75em] bg-[var(--chef-surface)] border border-[var(--chef-border)] shadow-[0_10px_28px_rgba(18,14,12,0.06)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className={`w-11 h-11 rounded-[0.48em] flex items-center justify-center ${
                currentStepTimerObj?.isRunning
                  ? "bg-[var(--chef-ink)] text-amber-300 animate-pulse"
                  : "bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)]"
              }`}
            >
              <Clock size={21} />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[var(--chef-accent-text)]">
                Step Timer
              </span>
              <span
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 600,
                }}
                className="text-2xl sm:text-3xl tabular-nums text-[var(--chef-ink)]"
              >
                {formatTimer(
                  currentStepTimerObj
                    ? currentStepTimerObj.remainingSeconds
                    : currentStep.timerDurationSeconds
                )}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onStartOrToggleStepTimer}
              className={`h-11 px-4 rounded-[0.48em] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95 ${FOCUS_RING} ${
                currentStepTimerObj?.isRunning
                  ? "bg-[var(--chef-danger)] hover:bg-[var(--chef-danger-hover)] text-[var(--chef-bg)]"
                  : "bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)]"
              }`}
            >
              {currentStepTimerObj?.isRunning ? (
                <>
                  <Pause size={15} aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play size={15} fill="currentColor" aria-hidden="true" />
                  <span>
                    {!currentStepTimerObj ||
                    currentStepTimerObj.remainingSeconds ===
                      currentStepTimerObj.totalSeconds
                      ? "Start"
                      : currentStepTimerObj.remainingSeconds === 0
                      ? "Restart"
                      : "Resume"}
                  </span>
                </>
              )}
            </button>

            {currentStepTimerObj && (
              <>
                <button
                  type="button"
                  onClick={() => onAddMinuteToTimer(currentStepTimerObj.id)}
                  className={`h-11 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] text-xs font-semibold text-[var(--chef-ink)] cursor-pointer ${FOCUS_RING}`}
                >
                  +1m
                </button>
                <button
                  type="button"
                  onClick={() => onResetTimerById(currentStepTimerObj.id)}
                  aria-label="Reset step timer"
                  title="Reset"
                  className={`h-11 w-11 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface-warm)] hover:bg-[var(--chef-surface-warm-hover)] flex items-center justify-center text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] cursor-pointer ${FOCUS_RING}`}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {currentStepIndex === 0 && (
        <>
          <p className="lg:hidden mt-3 text-center text-[11px] font-medium text-[var(--chef-ink-muted)]">
            Swipe left or right to step
          </p>
          <p className="hidden lg:block mt-3 text-center text-[11px] font-medium text-[var(--chef-ink-muted)]">
            Use ← → keys to step
          </p>
        </>
      )}
    </main>
  );
};

export default CookModeStepStage;
