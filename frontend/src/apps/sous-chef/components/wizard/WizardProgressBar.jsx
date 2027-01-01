import React from "react";
import { Check, Wand2, ArrowLeft } from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const WizardProgressBar = ({
  steps,
  currentStep,
  onJumpToStep,
  isImportOpen,
  onCloseImport,
}) => {
  if (isImportOpen) {
    return (
      <div className="px-5 sm:px-6 py-2 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--chef-accent-text)]">
          <Wand2 size={14} aria-hidden="true" />
          <span>Import from Link or Text</span>
        </div>

        <button
          type="button"
          onClick={onCloseImport}
          className={`min-h-11 sm:min-h-8 text-xs font-semibold text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] inline-flex items-center gap-1.5 cursor-pointer rounded-[0.42em] px-2 transition-colors ${FOCUS_RING}`}
        >
          <ArrowLeft size={13} aria-hidden="true" />
          <span>Back to Details</span>
        </button>
      </div>
    );
  }

  return (
    <div className="border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)]/60 shrink-0">
      {/* Mobile Interactive 2-Step Strip */}
      <div className="sm:hidden grid grid-cols-2 divide-x divide-[var(--chef-border-subtle)]">
        {steps.map((step) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onJumpToStep(step.id)}
              aria-current={isActive ? "step" : undefined}
              className={`min-h-11 px-4 py-2 text-left text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
                isActive
                  ? "text-[var(--chef-ink)] bg-[var(--chef-surface)]/70"
                  : "text-[var(--chef-ink-muted)]"
              }`}
            >
              <span className="truncate">
                {step.id}. {step.title}
              </span>
              <span
                aria-hidden="true"
                className={`h-1.5 w-5 rounded-full shrink-0 ${
                  isActive
                    ? "bg-[var(--chef-accent-text)]"
                    : isCompleted
                    ? "bg-emerald-700"
                    : "bg-[var(--chef-border)]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Desktop 2-Step Rail */}
      <div className="hidden sm:grid grid-cols-2 px-6 divide-x divide-[var(--chef-border-subtle)]">
        {steps.map((step) => {
          const Icon = step.icon;
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onJumpToStep(step.id)}
              aria-current={isActive ? "step" : undefined}
              className={`relative py-3 px-3 first:pl-0 last:pr-0 text-left transition-colors cursor-pointer flex items-center gap-2.5 ${FOCUS_RING} ${
                isActive
                  ? "text-[var(--chef-ink)]"
                  : isCompleted
                  ? "text-[var(--chef-ink)] hover:text-[var(--chef-accent-text)]"
                  : "text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)]"
              }`}
            >
              <div
                aria-hidden="true"
                className={`w-7 h-7 rounded-[0.42em] border flex items-center justify-center shrink-0 transition-colors ${
                  isActive
                    ? "border-[var(--chef-accent-text)]/40 bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)]"
                    : isCompleted
                    ? "border-emerald-700/35 bg-emerald-500/10 text-emerald-700"
                    : "border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] text-[var(--chef-ink-muted)]"
                }`}
              >
                {isCompleted ? (
                  <Check size={13} strokeWidth={2.5} />
                ) : (
                  <Icon size={13} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span
                  className={`block text-xs truncate ${
                    isActive ? "font-bold" : "font-semibold"
                  }`}
                >
                  {step.id}. {step.title}
                </span>
                <span className="block text-[11px] text-[var(--chef-ink-muted)] truncate">
                  {step.subtitle}
                </span>
              </div>

              {isActive && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--chef-ink)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WizardProgressBar;
