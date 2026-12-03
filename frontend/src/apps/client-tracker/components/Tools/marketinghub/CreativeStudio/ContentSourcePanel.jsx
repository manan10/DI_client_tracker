import React from "react";
import {
  Loader2,
  Wand2,
  Sliders,
  Lightbulb,
  Database
} from "lucide-react";
import { TOPIC_PRESETS } from "./studioConstants";

const ContentSourcePanel = ({
  lang,
  inputMode,
  setInputMode,
  selectedTopicId,
  onSelectPreset,
  customTopic,
  setCustomTopic,
  suppliedData,
  setSuppliedData,
  tone,
  setTone,
  isGenerating,
  onGenerateWithAI,
  activeContent,
  updateActiveField,
  updateNestedField
}) => {
  return (
    <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
          1. Content Source & Editorial Engine
        </span>

        <div className="inline-flex items-center rounded-md bg-slate-100 dark:bg-[#09090B] p-0.5 border border-slate-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setInputMode("topics")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              inputMode === "topics"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Industry Topics</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode("supply")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              inputMode === "supply"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Supply Your Data</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode("edit")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              inputMode === "edit"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Customize Card</span>
          </button>
        </div>
      </div>

      {/* MODE A: INDUSTRY TOPIC BANK */}
      {inputMode === "topics" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {TOPIC_PRESETS.map((preset) => {
              const isSelected =
                selectedTopicId === preset.id && !customTopic.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-50/90 dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400/50"
                      : "bg-slate-50/60 hover:bg-slate-100/70 dark:bg-[#09090B] dark:hover:bg-[#121216] border-slate-200 dark:border-white/[0.08]"
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    {preset.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                    {preset.prompt}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 block">
              Or enter any custom wealth topic for AI generation:
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Why SWP beats rental income for senior citizens in India..."
              className="w-full px-3.5 py-2.5 rounded-md bg-white dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-300 dark:border-white/[0.12] focus:border-sky-600 dark:focus:border-sky-400 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* MODE B: SUPPLY YOUR OWN DATA */}
      {inputMode === "supply" && (
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 block">
              Headline / Focus Angle (Optional)
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. AMFI Monthly SIP Inflow Milestone"
              className="w-full px-3.5 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] focus:border-sky-600 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 block">
              Paste Stats, AMFI Numbers, News Snippet, or Comparison Data
            </label>
            <textarea
              rows={4}
              value={suppliedData}
              onChange={(e) => setSuppliedData(e.target.value)}
              placeholder="Paste any raw figures, market facts, or article notes here. AI will turn them into a clean visual poster and detailed WhatsApp explanation in EN, HI & GU..."
              className="w-full px-3.5 py-2.5 rounded-md bg-white dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-300 dark:border-white/[0.12] focus:border-sky-600 dark:focus:border-sky-400 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none resize-y"
            />
          </div>
        </div>
      )}

      {/* MODE C: DIRECT LIVE CARD CUSTOMIZER (STREAMLINED VISUAL FIELDS) */}
      {inputMode === "edit" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Category Pill ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={activeContent.categoryTag || ""}
                onChange={(e) => updateActiveField("categoryTag", e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Comparison Context ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={activeContent.comparisonTitle || ""}
                onChange={(e) => updateActiveField("comparisonTitle", e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
              Punchy Headline ({lang.toUpperCase()})
            </label>
            <input
              type="text"
              value={activeContent.headline || ""}
              onChange={(e) => updateActiveField("headline", e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Side-by-Side Comparison Cards Editor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-2.5 rounded bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-2">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Left Card (Baseline)
              </span>
              <input
                type="text"
                value={activeContent.barA?.label || ""}
                onChange={(e) =>
                  updateNestedField("barA", "label", e.target.value)
                }
                placeholder="Label (e.g. Flat SIP)"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={activeContent.barA?.valueText || ""}
                onChange={(e) =>
                  updateNestedField("barA", "valueText", e.target.value)
                }
                placeholder="Big Number (e.g. ₹75.6 L)"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-900 dark:text-zinc-100"
              />
            </div>

            <div className="p-2.5 rounded bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-2">
              <span className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400 block">
                Right Card (Winning Option)
              </span>
              <input
                type="text"
                value={activeContent.barB?.label || ""}
                onChange={(e) =>
                  updateNestedField("barB", "label", e.target.value)
                }
                placeholder="Label (e.g. 10% Step-Up)"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100"
              />
              <input
                type="text"
                value={activeContent.barB?.valueText || ""}
                onChange={(e) =>
                  updateNestedField("barB", "valueText", e.target.value)
                }
                placeholder="Big Number (e.g. ₹1.49 Cr)"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-900 dark:text-zinc-100"
              />
            </div>
          </div>

          {/* Hero Banner Editor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Hero Big Number ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={activeContent.keyMetric?.value || ""}
                onChange={(e) =>
                  updateNestedField("keyMetric", "value", e.target.value)
                }
                className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                Hero Subtitle ({lang.toUpperCase()})
              </label>
              <input
                type="text"
                value={activeContent.keyMetric?.label || ""}
                onChange={(e) =>
                  updateNestedField("keyMetric", "label", e.target.value)
                }
                className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
              One-Line Bottom Takeaway ({lang.toUpperCase()})
            </label>
            <input
              type="text"
              value={activeContent.takeaway || ""}
              onChange={(e) => updateActiveField("takeaway", e.target.value)}
              className="w-full px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>
      )}

      {/* Tone & AI Generate Trigger */}
      {inputMode !== "edit" && (
        <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
              Tone:
            </span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="px-2.5 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-800 dark:text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="Educational & Trust-Building">
                Educational & Trust-Building
              </option>
              <option value="Data-Driven & Analytical">
                Data-Driven & Analytical
              </option>
              <option value="Warm & Family-Oriented">
                Warm & Family-Oriented
              </option>
            </select>
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={onGenerateWithAI}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating EN / HI / GU...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate Visual Poster & Post</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ContentSourcePanel;