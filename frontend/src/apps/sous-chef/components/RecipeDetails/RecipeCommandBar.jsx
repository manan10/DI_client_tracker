import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Share2, Check, Flame, Wand2 } from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const RecipeCommandBar = ({
  onBack,
  onShare,
  copied = false,
  onOpenImport,
  cookModeUrl,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--chef-border-subtle)]">
      {/* Left: Back Navigation */}
      <button
        type="button"
        onClick={onBack}
        className={`inline-flex items-center gap-1.5 h-11 sm:h-9.5 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[13px] font-semibold text-[var(--chef-ink)] transition-colors cursor-pointer shrink-0 ${FOCUS_RING}`}
      >
        <ArrowLeft size={14} aria-hidden="true" />
        <span>Recipes</span>
      </button>

      {/* Right: Action Cluster */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenImport}
          title="AI Extract from Link or Text"
          className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9.5 px-2.5 sm:px-3 rounded-[0.48em] border border-[var(--chef-border-subtle)] bg-[var(--chef-accent-glow)] hover:bg-[var(--chef-surface-warm-hover)] text-[var(--chef-accent-text)] transition-colors text-xs sm:text-[13px] font-semibold cursor-pointer ${FOCUS_RING}`}
        >
          <Wand2 size={14} aria-hidden="true" className="shrink-0" />
          <span className="sm:hidden">Extract</span>
          <span className="hidden sm:inline">AI Extract</span>
        </button>

        <button
          type="button"
          onClick={onShare}
          title="Copy Recipe Link"
          className={`inline-flex items-center justify-center gap-1.5 h-11 sm:h-9.5 px-2.5 sm:px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-surface)] hover:bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] transition-colors text-xs sm:text-[13px] font-semibold cursor-pointer ${FOCUS_RING}`}
        >
          {copied ? (
            <>
              <Check
                size={14}
                aria-hidden="true"
                className="text-emerald-700 shrink-0"
              />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 size={14} aria-hidden="true" className="shrink-0" />
              <span>Share</span>
            </>
          )}
        </button>

        <Link
          to={cookModeUrl}
          className={`inline-flex items-center gap-1.5 h-11 sm:h-9.5 px-3 sm:px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-xs sm:text-[13px] transition-all active:scale-[0.98] shrink-0 ${FOCUS_RING}`}
        >
          <Flame size={14} aria-hidden="true" className="text-amber-300" />
          <span>Cook</span>
          <span className="hidden sm:inline">Mode</span>
        </Link>
      </div>
    </div>
  );
};

export default RecipeCommandBar;
