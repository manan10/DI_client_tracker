import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  X,
  Minus,
  Plus,
  Check,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import MiseEnPlaceList from "./MiseEnPlaceList";
import { formatTimer } from "./cookModeUtils";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const CookModeSheets = ({
  activeSheet,
  onClose,
  recipe,
  allRecipes,
  onSelectRecipe,
  servings,
  onChangeServings,
  groupedIngredients,
  checkedIngredients,
  checkedIngredientsCount,
  totalIngredientsCount,
  onToggleIngredient,
  formatScaledQty,
  currentStepIndex,
  completedSteps,
  completedStepsCount,
  totalSteps,
  onSelectStep,
  onToggleStepDone,
  timers,
  onAddCustomTimer,
  onToggleTimerById,
  onAddMinuteToTimer,
  onResetTimerById,
  onRemoveTimerById,
  notifPermission,
  onRequestNotifPermission,
  soundEnabled,
  onToggleSound,
  onResetSession,
  onConfirmFinishDish,
  onConfirmExit,
  pendingRecipeTitle,
  onConfirmSwitchDish,
  largeText = false,
}) => {
  const titleId = useId();
  const sheetRef = useRef(null);
  const previousFocusRef = useRef(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const [customMinutes, setCustomMinutes] = useState("");
  const [customLabel, setCustomLabel] = useState("");
  const [customTimerError, setCustomTimerError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [recipeSearch, setRecipeSearch] = useState("");

  const handleClose = useCallback(() => {
    setConfirmReset(false);
    setCustomTimerError("");
    setRecipeSearch("");
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (!activeSheet) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        if (previousFocusRef.current instanceof HTMLElement) {
          previousFocusRef.current.focus();
        }
        previousFocusRef.current = null;
      }
      return;
    }

    if (!wasOpenRef.current) {
      previousFocusRef.current = document.activeElement;
      wasOpenRef.current = true;
    }
    const frame = requestAnimationFrame(() => sheetRef.current?.focus());

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === "Tab" && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            document.activeElement === sheetRef.current
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeSheet, handleClose]);

  if (!activeSheet) return null;

  const runningTimersCount = timers.filter(
    (t) => t.isRunning && t.remainingSeconds > 0
  ).length;
  const filteredRecipes = recipeSearch.trim()
    ? allRecipes.filter((r) =>
        `${r.title || ""} ${r.cuisine || ""}`
          .toLowerCase()
          .includes(recipeSearch.trim().toLowerCase())
      )
    : allRecipes;

  const handleCustomTimerSubmit = (e) => {
    e.preventDefault();
    const mins = Number(customMinutes);
    if (!Number.isFinite(mins) || mins < 1 || mins > 360) {
      setCustomTimerError("Enter a duration between 1 and 360 minutes.");
      return;
    }
    setCustomTimerError("");
    onAddCustomTimer(Math.round(mins), customLabel.trim() || undefined);
    setCustomMinutes("");
    setCustomLabel("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/60 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        ref={sheetRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-2xl max-h-[82dvh] rounded-t-[1em] bg-[var(--chef-bg)] border-t border-[var(--chef-border)] text-[var(--chef-ink)] flex flex-col shadow-[0_-16px_48px_rgba(18,14,12,0.28)] overflow-hidden pb-[env(safe-area-inset-bottom)] outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sheet Grabber */}
        <div
          aria-hidden="true"
          className="flex justify-center pt-2 pb-1 bg-[var(--chef-surface)] shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-[var(--chef-border)]" />
        </div>

        {/* SHEET: INGREDIENTS CHECKLIST & SCALER */}
        {activeSheet === "ingredients" && (
          <>
            <div className="px-4 py-3 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-center justify-between gap-2 shrink-0">
              <div>
                <h3
                  id={titleId}
                  style={{
                    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                    fontWeight: 575,
                  }}
                  className="text-lg text-[var(--chef-ink)] leading-none"
                >
                  Mise-en-Place
                </h3>
                <span className="text-xs text-[var(--chef-ink-muted)]">
                  {checkedIngredientsCount} of {totalIngredientsCount} ready
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-bg)]">
                  <button
                    type="button"
                    aria-label="Decrease servings"
                    onClick={() => onChangeServings((s) => Math.max(1, s - 1))}
                    className={`w-11 h-11 flex items-center justify-center hover:bg-[var(--chef-surface-warm)] cursor-pointer ${FOCUS_RING}`}
                  >
                    <Minus size={13} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                  <span className="px-2.5 text-xs font-semibold text-[var(--chef-accent-text)] tabular-nums border-x border-[var(--chef-border-subtle)] whitespace-nowrap">
                    {servings} {servings === 1 ? "srv" : "servings"}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase servings"
                    onClick={() => onChangeServings((s) => s + 1)}
                    className={`w-11 h-11 flex items-center justify-center hover:bg-[var(--chef-surface-warm)] cursor-pointer ${FOCUS_RING}`}
                  >
                    <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Close sheet"
                  onClick={handleClose}
                  className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 no-scrollbar">
              <MiseEnPlaceList
                groupedIngredients={groupedIngredients}
                checkedIngredients={checkedIngredients}
                onToggleIngredient={onToggleIngredient}
                formatScaledQty={formatScaledQty}
                largeText={largeText}
              />
            </div>
          </>
        )}

        {/* SHEET: STEP JUMPER */}
        {activeSheet === "steps" && (
          <>
            <div className="px-4 py-3 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-center justify-between shrink-0">
              <div>
                <h3
                  id={titleId}
                  style={{
                    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                    fontWeight: 575,
                  }}
                  className="text-lg text-[var(--chef-ink)] leading-none"
                >
                  All Cooking Steps
                </h3>
                <span className="text-xs text-[var(--chef-ink-muted)]">
                  Tap a step to jump · Tap Done on the right
                </span>
              </div>
              <button
                type="button"
                aria-label="Close sheet"
                onClick={handleClose}
                className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar overscroll-contain">
              {recipe.instructions.map((s, idx) => {
                const isCurrent = idx === currentStepIndex;
                const isDone = Boolean(completedSteps[idx]);
                const timerMins =
                  s.timerDurationSeconds > 0
                    ? Math.max(1, Math.round(s.timerDurationSeconds / 60))
                    : 0;
                return (
                  <div
                    key={s._id || s.stepNumber || idx}
                    className={`p-2.5 rounded-[0.65em] border flex items-center gap-2.5 ${
                      isCurrent
                        ? "bg-[var(--chef-accent-glow)] border-[var(--chef-accent-text)]/40 text-[var(--chef-ink)]"
                        : "bg-[var(--chef-surface)] border-[var(--chef-border-subtle)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectStep(idx);
                        handleClose();
                      }}
                      className={`min-w-0 flex-1 min-h-11 flex items-center gap-3 text-left cursor-pointer rounded-[0.42em] px-1 ${FOCUS_RING}`}
                    >
                      <span
                        className={`w-9 h-9 rounded-[0.42em] flex items-center justify-center text-xs font-semibold shrink-0 tabular-nums ${
                          isCurrent
                            ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
                            : "bg-[var(--chef-surface-warm)] text-[var(--chef-ink-muted)]"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-semibold text-[var(--chef-ink)] truncate ${
                              largeText ? "text-base" : "text-sm"
                            }`}
                          >
                            {s.title || `Step ${idx + 1}`}
                          </span>
                          {timerMins > 0 && (
                            <span className="px-1.5 py-0.5 rounded-[0.35em] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] text-[10px] font-semibold tabular-nums shrink-0">
                              {timerMins}m
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-[var(--chef-ink-muted)] line-clamp-1 ${
                            largeText ? "text-sm" : "text-xs"
                          }`}
                        >
                          {s.instruction}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      aria-pressed={isDone}
                      onClick={() => onToggleStepDone(idx)}
                      aria-label={
                        isDone
                          ? `Mark step ${idx + 1} incomplete`
                          : `Mark step ${idx + 1} done`
                      }
                      className={`min-h-11 px-3 rounded-[0.42em] border text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer ${FOCUS_RING} ${
                        isDone
                          ? "bg-emerald-700 border-emerald-700 text-white"
                          : "bg-[var(--chef-bg)] border-[var(--chef-border)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)]"
                      }`}
                    >
                      <Check size={13} strokeWidth={2.8} aria-hidden="true" />
                      <span>{isDone ? "Done" : "Mark"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* SHEET: KITCHEN TIMERS, PHONE NOTIFICATIONS & SESSION CONTROLS */}
        {activeSheet === "timer" && (
          <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 bg-[var(--chef-surface)] no-scrollbar">
            <div className="flex items-center justify-between gap-2">
              <h3
                id={titleId}
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 575,
                }}
                className="text-lg text-[var(--chef-ink)]"
              >
                Timers &amp; Alerts
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onRequestNotifPermission}
                  className={`h-11 px-3 rounded-[0.42em] border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${FOCUS_RING} ${
                    notifPermission === "granted"
                      ? "bg-emerald-500/12 border-emerald-700/25 text-emerald-800"
                      : "border-[var(--chef-border)] text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)]"
                  }`}
                >
                  {notifPermission === "granted" ? (
                    <>
                      <Bell size={14} aria-hidden="true" />
                      <span>Alerts On</span>
                    </>
                  ) : (
                    <>
                      <BellOff size={14} aria-hidden="true" />
                      <span>Enable Alerts</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={soundEnabled ? "Mute timer sound" : "Unmute timer sound"}
                  className={`h-11 w-11 rounded-[0.42em] border border-[var(--chef-border)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                >
                  {soundEnabled ? (
                    <Volume2
                      size={15}
                      aria-hidden="true"
                      className="text-[var(--chef-accent-text)]"
                    />
                  ) : (
                    <VolumeX
                      size={15}
                      aria-hidden="true"
                      className="text-[var(--chef-ink-muted)]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Close sheet"
                  onClick={handleClose}
                  className={`w-11 h-11 rounded-[0.42em] border border-[var(--chef-border)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[var(--chef-ink-muted)]">
                Start New Timer
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[2, 5, 10, 15].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onAddCustomTimer(mins)}
                    className={`min-h-11 py-2.5 rounded-[0.48em] border border-[var(--chef-border-subtle)] bg-[var(--chef-accent-glow)] hover:bg-[var(--chef-surface-warm-hover)] text-[var(--chef-accent-text)] font-semibold text-xs cursor-pointer ${FOCUS_RING}`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleCustomTimerSubmit}
                noValidate
                className="space-y-1.5 pt-1"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="360"
                    inputMode="numeric"
                    placeholder="Min"
                    aria-label="Custom timer minutes"
                    value={customMinutes}
                    onChange={(e) => {
                      setCustomMinutes(e.target.value);
                      if (customTimerError) setCustomTimerError("");
                    }}
                    className={`w-20 h-11 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-sm text-[var(--chef-ink)] tabular-nums ${FOCUS_RING}`}
                  />
                  <input
                    type="text"
                    maxLength={40}
                    placeholder="Label (e.g. Dal, Tadka)"
                    aria-label="Custom timer label"
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    className={`flex-1 min-w-0 h-11 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-sm text-[var(--chef-ink)] ${FOCUS_RING}`}
                  />
                  <button
                    type="submit"
                    className={`h-11 px-3.5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] text-xs font-semibold cursor-pointer shrink-0 ${FOCUS_RING}`}
                  >
                    Start
                  </button>
                </div>
                {customTimerError && (
                  <p role="alert" className="text-xs font-medium text-[#9A3412]">
                    {customTimerError}
                  </p>
                )}
              </form>
            </div>

            {timers.length > 0 && (
              <div className="space-y-2">
                {timers.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-[0.65em] bg-[var(--chef-bg)] border border-[var(--chef-border-subtle)] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-[var(--chef-ink)] block truncate">
                        {t.label}
                      </span>
                      <span className="text-lg font-bold text-[var(--chef-accent-text)] tabular-nums">
                        {formatTimer(t.remainingSeconds)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={t.isRunning ? "Pause timer" : "Resume timer"}
                        onClick={() => onToggleTimerById(t.id)}
                        className={`w-11 h-11 rounded-[0.42em] bg-[var(--chef-ink)] text-[var(--chef-bg)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                      >
                        {t.isRunning ? (
                          <Pause size={15} aria-hidden="true" />
                        ) : (
                          <Play size={15} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddMinuteToTimer(t.id)}
                        className={`h-11 px-3 rounded-[0.42em] border border-[var(--chef-border)] text-xs font-semibold cursor-pointer ${FOCUS_RING}`}
                      >
                        +1m
                      </button>
                      <button
                        type="button"
                        aria-label={`Reset ${t.label}`}
                        onClick={() => onResetTimerById(t.id)}
                        className={`w-11 h-11 rounded-[0.42em] border border-[var(--chef-border)] text-[var(--chef-ink-muted)] hover:text-[var(--chef-ink)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                      >
                        <RotateCcw size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${t.label}`}
                        onClick={() => onRemoveTimerById(t.id)}
                        className={`ml-1.5 w-11 h-11 rounded-[0.42em] text-[var(--chef-ink-muted)] hover:text-[var(--chef-danger)] hover:bg-[var(--chef-danger-soft)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
                      >
                        <X size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2.5 border-t border-[var(--chef-border-subtle)] flex items-center justify-between gap-2 text-xs text-[var(--chef-ink-muted)]">
              <span>Auto-saved locally</span>
              {confirmReset ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className={`min-h-11 px-3 rounded-[0.42em] border border-[var(--chef-border)] text-[var(--chef-ink)] font-semibold cursor-pointer ${FOCUS_RING}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetSession();
                    }}
                    className={`min-h-11 px-3 rounded-[0.42em] bg-[#9A3412] text-white font-semibold cursor-pointer ${FOCUS_RING}`}
                  >
                    Confirm Reset
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className={`inline-flex items-center gap-1.5 min-h-11 text-[#9A3412] font-semibold hover:underline cursor-pointer rounded-[0.35em] px-2 ${FOCUS_RING}`}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Reset Session</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SHEET: FINISH DISH CELEBRATION & CONFIRMATION */}
        {activeSheet === "finish" && (
          <div className="p-5 space-y-4 bg-[var(--chef-surface)]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] block">
                  Shahi Rasoi · शाही रसोई
                </span>
                <h3
                  id={titleId}
                  style={{
                    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                    fontWeight: 575,
                  }}
                  className="text-xl text-[var(--chef-ink)]"
                >
                  Ready to plate {recipe.title}?
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close sheet"
                onClick={handleClose}
                className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] flex items-center justify-center cursor-pointer shrink-0 ${FOCUS_RING}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-[0.65em] bg-[var(--chef-bg)] border border-[var(--chef-border-subtle)]">
                <span className="text-[11px] font-medium text-[var(--chef-ink-muted)] block">
                  Steps Done
                </span>
                <span className="text-lg font-bold text-[var(--chef-ink)] tabular-nums">
                  {completedStepsCount} of {totalSteps}
                </span>
              </div>
              <div className="p-3 rounded-[0.65em] bg-[var(--chef-bg)] border border-[var(--chef-border-subtle)]">
                <span className="text-[11px] font-medium text-[var(--chef-ink-muted)] block">
                  Mise-en-Place
                </span>
                <span className="text-lg font-bold text-[var(--chef-ink)] tabular-nums">
                  {checkedIngredientsCount} of {totalIngredientsCount}
                </span>
              </div>
            </div>

            {runningTimersCount > 0 && (
              <div className="p-3 rounded-[0.65em] bg-[var(--chef-danger-soft)] border border-[var(--chef-danger)]/30 text-[var(--chef-danger)] flex items-start gap-2.5 text-xs font-medium">
                <AlertTriangle
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 mt-0.5"
                />
                <span>
                  You still have {runningTimersCount} active timer
                  {runningTimersCount > 1 ? "s" : ""} running. Finishing will
                  clear this session and stop timer alerts.
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className={`h-12 px-4 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-sm font-semibold cursor-pointer sm:flex-1 ${FOCUS_RING}`}
              >
                Keep Cooking
              </button>
              <button
                type="button"
                onClick={onConfirmFinishDish}
                className={`h-12 px-5 rounded-[0.48em] bg-[var(--chef-success)] hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer sm:flex-1 ${FOCUS_RING}`}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>Complete &amp; Exit</span>
              </button>
            </div>
          </div>
        )}

        {/* SHEET: CONFIRM EXIT OR SWITCH DISH WITH ACTIVE TIMERS */}
        {(activeSheet === "confirm-exit" || activeSheet === "confirm-switch") && (
          <div className="p-5 space-y-4 bg-[var(--chef-surface)]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] block">
                  Shahi Rasoi · शाही रसोई
                </span>
                <h3
                  id={titleId}
                  style={{
                    fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                    fontWeight: 575,
                  }}
                  className="text-xl text-[var(--chef-ink)]"
                >
                  {activeSheet === "confirm-exit"
                    ? "Leave Cook Mode?"
                    : `Switch to ${pendingRecipeTitle || "another dish"}?`}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close sheet"
                onClick={handleClose}
                className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] flex items-center justify-center cursor-pointer shrink-0 ${FOCUS_RING}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="p-3 rounded-[0.65em] bg-[var(--chef-danger-soft)] border border-[var(--chef-danger)]/30 text-[var(--chef-danger)] flex items-start gap-2.5 text-xs font-medium">
              <AlertTriangle
                size={16}
                aria-hidden="true"
                className="shrink-0 mt-0.5"
              />
              <span>
                You have {runningTimersCount} active timer
                {runningTimersCount > 1 ? "s" : ""} running on {recipe.title}.{" "}
                {activeSheet === "confirm-exit"
                  ? "Your session progress is saved, but timer alerts will stop if you exit."
                  : "Switching dishes will leave these running timers behind."}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className={`h-12 px-4 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] text-sm font-semibold cursor-pointer sm:flex-1 ${FOCUS_RING}`}
              >
                Stay Here
              </button>
              <button
                type="button"
                onClick={
                  activeSheet === "confirm-exit"
                    ? onConfirmExit
                    : onConfirmSwitchDish
                }
                className={`h-12 px-5 rounded-[0.48em] bg-[var(--chef-danger)] hover:bg-[var(--chef-danger-hover)] text-white text-sm font-semibold cursor-pointer sm:flex-1 ${FOCUS_RING}`}
              >
                {activeSheet === "confirm-exit" ? "Exit Cook Mode" : "Switch Dish"}
              </button>
            </div>
          </div>
        )}

        {/* SHEET: SWITCH RECIPE */}
        {activeSheet === "recipes" && (
          <>
            <div className="px-4 py-3 border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] flex items-center justify-between shrink-0">
              <h3
                id={titleId}
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 575,
                }}
                className="text-lg text-[var(--chef-ink)]"
              >
                Switch Dish
              </h3>
              <button
                type="button"
                aria-label="Close sheet"
                onClick={handleClose}
                className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] flex items-center justify-center cursor-pointer ${FOCUS_RING}`}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {allRecipes.length > 6 && (
              <div className="px-4 pt-3 pb-1 bg-[var(--chef-bg)] shrink-0">
                <input
                  type="search"
                  value={recipeSearch}
                  onChange={(e) => setRecipeSearch(e.target.value)}
                  placeholder="Filter dishes by name or cuisine…"
                  aria-label="Filter dishes"
                  className={`w-full h-11 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] text-sm text-[var(--chef-ink)] ${FOCUS_RING}`}
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-2 no-scrollbar">
              {filteredRecipes.map((r) => (
                <button
                  key={r._id}
                  type="button"
                  onClick={() => onSelectRecipe(r._id)}
                  className={`w-full min-h-11 p-3 rounded-[0.65em] border text-left flex items-center justify-between gap-3 cursor-pointer ${FOCUS_RING} ${
                    r._id === recipe._id
                      ? "bg-[var(--chef-accent-glow)] border-[var(--chef-accent-text)]/40 font-semibold text-[var(--chef-ink)]"
                      : "bg-[var(--chef-surface)] border-[var(--chef-border-subtle)] hover:bg-[var(--chef-surface-warm)]"
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`font-semibold block truncate ${
                        largeText ? "text-base" : "text-sm"
                      }`}
                    >
                      {r.title}
                    </span>
                    {r.cuisine && (
                      <span className="text-xs font-medium text-[var(--chef-accent-text)]">
                        {r.cuisine}
                      </span>
                    )}
                  </div>
                  {r._id === recipe._id && (
                    <Check
                      size={16}
                      aria-hidden="true"
                      className="text-[var(--chef-accent-text)] shrink-0"
                    />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CookModeSheets;
