import React from "react";
import {
  X,
  ChevronDown,
  Video,
  Square,
  Speech,
  Timer,
} from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const CookModeHeader = ({
  recipeTitle,
  wakeLockActive,
  onRetryWakeLock,
  hasVideo,
  showMobileVideo,
  onToggleMobileVideo,
  isSpeaking,
  onToggleSpeak,
  largeText,
  onToggleLargeText,
  runningTimersCount,
  onOpenSheet,
  onExit,
}) => {
  return (
    <header className="border-b border-[var(--chef-border-subtle)] bg-[var(--chef-surface)]/95 backdrop-blur-md shrink-0 z-30 pt-[env(safe-area-inset-top)]">
      <div className="px-3.5 sm:px-6 py-1.5 flex items-center justify-between gap-2">
        {/* Left: Exit + Dish Switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onExit}
            aria-label="Exit Cook Mode"
            title="Exit Cook Mode"
            className={`w-11 h-11 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] hover:bg-[var(--chef-surface-warm)] flex items-center justify-center text-[var(--chef-ink)] transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
          >
            <X size={18} strokeWidth={2.3} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenSheet("recipes")}
            aria-label={`Switch dish: ${recipeTitle}`}
            aria-haspopup="dialog"
            className={`min-w-0 text-left flex items-center gap-1.5 cursor-pointer group rounded-[0.42em] px-1.5 py-1 min-h-11 hover:bg-[var(--chef-surface-warm)]/60 transition-colors ${FOCUS_RING}`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] truncate">
                  Shahi Rasoi · शाही रसोई
                </span>
                {wakeLockActive ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[var(--chef-success)] shrink-0">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-[var(--chef-success)] animate-pulse"
                    />
                    <span>Screen Awake</span>
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center text-[11px] font-medium text-[var(--chef-ink-muted)] shrink-0">
                    Screen may sleep
                  </span>
                )}
              </div>
              <h1
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 575,
                  letterSpacing: "-0.02em",
                }}
                className="text-sm sm:text-base text-[var(--chef-ink)] truncate leading-tight group-hover:text-[var(--chef-accent-text)] transition-colors"
              >
                {recipeTitle}
              </h1>
            </div>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className="text-[var(--chef-ink-muted)] shrink-0 group-hover:text-[var(--chef-accent-text)]"
            />
          </button>
        </div>

        {/* Right: Kitchen Utility Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {hasVideo && (
            <button
              type="button"
              onClick={onToggleMobileVideo}
              className={`hidden sm:flex lg:hidden h-11 px-2.5 rounded-[0.48em] border text-xs font-semibold items-center gap-1.5 transition-colors cursor-pointer ${FOCUS_RING} ${
                showMobileVideo
                  ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                  : "bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] border-[var(--chef-border)] text-[var(--chef-ink)]"
              }`}
              title="Toggle Recipe Video"
              aria-pressed={showMobileVideo}
            >
              <Video size={15} aria-hidden="true" />
              <span>{showMobileVideo ? "Hide" : "Video"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleSpeak}
            aria-pressed={isSpeaking}
            aria-label={isSpeaking ? "Stop Reading" : "Read Step Aloud"}
            title={isSpeaking ? "Stop Reading" : "Read Step Aloud"}
            className={`h-11 px-2.5 rounded-[0.48em] border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${FOCUS_RING} ${
              isSpeaking
                ? "bg-[var(--chef-accent-text)] text-[var(--chef-bg)] border-[var(--chef-accent-text)] animate-pulse"
                : "bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] border-[var(--chef-border)] text-[var(--chef-ink)]"
            }`}
          >
            {isSpeaking ? (
              <>
                <Square size={12} fill="currentColor" aria-hidden="true" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Speech size={15} aria-hidden="true" />
                <span>Listen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            aria-label="Toggle Large Counter Text"
            title="Toggle Large Counter Text"
            className={`hidden sm:flex h-11 w-11 rounded-[0.48em] border text-xs font-bold items-center justify-center transition-colors cursor-pointer ${FOCUS_RING} ${
              largeText
                ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                : "bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] border-[var(--chef-border)] text-[var(--chef-ink)]"
            }`}
          >
            {largeText ? "A+" : "A"}
          </button>

          <button
            type="button"
            onClick={() => onOpenSheet("timer")}
            aria-label={`Kitchen Timers and Alerts (${runningTimersCount} running)`}
            title="Kitchen Timers & Phone Alerts"
            className={`h-11 px-2.5 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${FOCUS_RING}`}
          >
            <Timer
              size={15}
              aria-hidden="true"
              className="text-[var(--chef-accent-text)]"
            />
            <span>Timers</span>
            {runningTimersCount > 0 && (
              <span className="min-w-4.5 h-4.5 px-1 rounded-full bg-[var(--chef-ink)] text-[var(--chef-bg)] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {runningTimersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Narrow Mobile (<sm) Secondary Strip */}
      <div className="sm:hidden px-3.5 py-1 border-t border-[var(--chef-border-subtle)] bg-[var(--chef-bg)] flex items-center justify-between gap-2">
        {wakeLockActive ? (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--chef-success)]">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-[var(--chef-success)] animate-pulse"
            />
            <span>Screen Awake</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={onRetryWakeLock}
            className={`min-h-11 px-1 text-[11px] font-medium text-[var(--chef-ink-muted)] underline underline-offset-2 cursor-pointer ${FOCUS_RING}`}
          >
            Screen may sleep
          </button>
        )}

        <div className="flex items-center gap-1.5">
          {hasVideo && (
            <button
              type="button"
              onClick={onToggleMobileVideo}
              aria-pressed={showMobileVideo}
              className={`min-h-11 px-3 rounded-[0.48em] border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${FOCUS_RING} ${
                showMobileVideo
                  ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                  : "bg-[var(--chef-surface)] border-[var(--chef-border)] text-[var(--chef-ink)]"
              }`}
            >
              <Video size={14} aria-hidden="true" />
              <span>{showMobileVideo ? "Hide Video" : "Video"}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLargeText}
            aria-pressed={largeText}
            className={`min-h-11 px-3 rounded-[0.48em] border text-xs font-semibold cursor-pointer ${FOCUS_RING} ${
              largeText
                ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)]"
                : "bg-[var(--chef-surface)] border-[var(--chef-border)] text-[var(--chef-ink)]"
            }`}
          >
            {largeText ? "Text A+" : "Text A"}
          </button>
        </div>
      </div>
    </header>
  );
};

export default CookModeHeader;
