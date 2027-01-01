import React, { useId, useRef } from "react";
import {
  Wand2,
  Sparkles,
  ArrowRight,
  ClipboardPaste,
  Link2,
  Loader2,
  Youtube,
  Instagram,
} from "lucide-react";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const SmartPasteStep = ({
  importMode,
  setImportMode,
  videoUrl,
  setVideoUrl,
  rawText,
  setRawText,
  isAiParsing,
  onAiParse,
  onUrlParse,
}) => {
  const urlInputId = useId();
  const textInputId = useId();
  const urlTabId = useId();
  const textTabId = useId();
  const urlPanelId = useId();
  const textPanelId = useId();
  const urlTabRef = useRef(null);
  const textTabRef = useRef(null);

  const handleLinkSubmit = (e) => {
    e.preventDefault();
    if (!videoUrl.trim() || !onUrlParse) return;
    onUrlParse(videoUrl.trim());
  };

  const handleTabKeyDown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = importMode === "url" ? "text" : "url";
      setImportMode(next);
      requestAnimationFrame(() => {
        (next === "url" ? urlTabRef.current : textTabRef.current)?.focus();
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Info Box */}
      <div className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 flex items-start gap-3">
        <div
          aria-hidden="true"
          className="w-8 h-8 rounded-[0.48em] border border-[var(--chef-border-subtle)] bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] flex items-center justify-center shrink-0"
        >
          <Sparkles size={15} />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-[13.5px] font-semibold text-[var(--chef-ink)]">
            Recipe Importer
          </h3>
          <p className="text-xs text-[var(--chef-ink-muted)] leading-relaxed">
            Paste a YouTube or Instagram link, or drop raw recipe text below.
            Once extracted, you&apos;ll return to Details with everything filled
            in.
          </p>
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="Import source"
        onKeyDown={handleTabKeyDown}
        className="grid grid-cols-2 rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)] divide-x divide-[var(--chef-border-subtle)]"
      >
        <button
          ref={urlTabRef}
          id={urlTabId}
          type="button"
          role="tab"
          aria-selected={importMode === "url"}
          aria-controls={urlPanelId}
          onClick={() => setImportMode("url")}
          className={`h-11 sm:h-10 px-3 text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
            importMode === "url"
              ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
              : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
          }`}
        >
          <Link2 size={14} aria-hidden="true" />
          <span>YouTube / Reel Link</span>
        </button>

        <button
          ref={textTabRef}
          id={textTabId}
          type="button"
          role="tab"
          aria-selected={importMode === "text"}
          aria-controls={textPanelId}
          onClick={() => setImportMode("text")}
          className={`h-11 sm:h-10 px-3 text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING} ${
            importMode === "text"
              ? "bg-[var(--chef-ink)] text-[var(--chef-bg)]"
              : "text-[var(--chef-ink-muted)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
          }`}
        >
          <ClipboardPaste size={14} aria-hidden="true" />
          <span>Paste Recipe Text</span>
        </button>
      </div>

      {/* MODE 1: Direct Link Import */}
      {importMode === "url" && (
        <form
          id={urlPanelId}
          role="tabpanel"
          aria-labelledby={urlTabId}
          onSubmit={handleLinkSubmit}
          className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={urlInputId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
              >
                <Link2
                  size={13}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Paste Video / Reel Link</span>
              </label>
              <span
                aria-hidden="true"
                className="flex items-center gap-2 text-[var(--chef-ink-muted)]"
              >
                <Youtube size={14} />
                <Instagram size={13} />
              </span>
            </div>

            <input
              id={urlInputId}
              type="url"
              disabled={isAiParsing}
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... or https://instagram.com/reel/..."
              className={`w-full h-11 sm:h-10 px-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] transition-colors ${FOCUS_RING}`}
            />
            <p className="text-[11px] text-[var(--chef-ink-muted)]">
              Captions and subtitles will be retrieved and parsed automatically.
            </p>
          </div>

          <button
            type="submit"
            disabled={isAiParsing || !videoUrl.trim()}
            className={`w-full h-11 sm:h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] disabled:opacity-45 text-[var(--chef-bg)] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
          >
            {isAiParsing ? (
              <>
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                <span>Reading link &amp; parsing recipe…</span>
              </>
            ) : (
              <>
                <Wand2 size={14} aria-hidden="true" />
                <span>Extract &amp; Return to Details</span>
                <ArrowRight size={14} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}

      {/* MODE 2: Raw Text Paste */}
      {importMode === "text" && (
        <div
          id={textPanelId}
          role="tabpanel"
          aria-labelledby={textTabId}
          className="rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={textInputId}
                className="text-xs font-semibold text-[var(--chef-ink)] flex items-center gap-1.5"
              >
                <ClipboardPaste
                  size={13}
                  aria-hidden="true"
                  className="text-[var(--chef-accent-text)]"
                />
                <span>Raw Recipe Text or Transcript</span>
              </label>
              {rawText && (
                <button
                  type="button"
                  onClick={() => setRawText("")}
                  className={`min-h-8 px-2 text-xs font-semibold text-[var(--chef-accent-text)] hover:underline cursor-pointer rounded-[0.35em] ${FOCUS_RING}`}
                >
                  Clear
                </button>
              )}
            </div>

            <textarea
              id={textInputId}
              rows={8}
              disabled={isAiParsing}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`Paste recipe description, WhatsApp message, or video transcript...\n\ne.g.\nDal Khichdi (Serves 3)\nPrep: 15 mins, Cook: 20 mins\nIngredients:\n- 1/2 cup Toor dal\n- 1/2 cup Rice\n- 1 tsp Ghee\n- 1/2 tsp Jeera`}
              className={`w-full p-3 rounded-[0.48em] border border-[var(--chef-border)] bg-[var(--chef-bg)] text-[13px] text-[var(--chef-ink)] placeholder:text-[var(--chef-ink-muted)] focus:border-[var(--chef-ink)] leading-relaxed resize-none transition-colors ${FOCUS_RING}`}
            />
          </div>

          <button
            type="button"
            disabled={isAiParsing || !rawText.trim()}
            onClick={onAiParse}
            className={`w-full h-11 sm:h-10 px-4 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] disabled:opacity-45 text-[var(--chef-bg)] font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer ${FOCUS_RING}`}
          >
            {isAiParsing ? (
              <>
                <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                <span>Reading recipe &amp; extracting steps…</span>
              </>
            ) : (
              <>
                <Wand2 size={14} aria-hidden="true" />
                <span>Parse Text &amp; Return to Details</span>
                <ArrowRight size={14} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default SmartPasteStep;
