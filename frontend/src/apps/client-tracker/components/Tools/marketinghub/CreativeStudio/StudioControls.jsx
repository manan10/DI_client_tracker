import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  Copy,
  Send,
  Check,
  Loader2,
  Wand2,
  Smartphone,
  Square,
  LayoutTemplate,
  Type,
  Palette,
  Lightbulb,
  Database
} from "lucide-react";
import { toast } from "sonner";
import Logo from "../../../../../../assets/logo_nobrand.png";
import {
  CARD_THEMES,
  CARD_LAYOUTS,
  CARD_FONTS,
  TOPIC_PRESETS
} from "./studioConstants";
import { drawPosterToCanvas } from "./posterRenderer";

/**
 * 1. Topic Bank & Custom Data Generator Block
 */
export const GeneratorBlock = ({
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
  compact = false
}) => {
  const [sourceTab, setSourceTab] = useState("topics");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          Topic & AI Engine
        </span>

        <div className="inline-flex rounded-md bg-slate-100 dark:bg-[#09090B] p-0.5 border border-slate-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setSourceTab("topics")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              sourceTab === "topics"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Topic Bank</span>
          </button>

          <button
            type="button"
            onClick={() => setSourceTab("supply")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              sourceTab === "supply"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Supply Data</span>
          </button>
        </div>
      </div>

      {sourceTab === "topics" ? (
        <div className="space-y-3">
          <div
            className={`grid gap-2 ${
              compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            }`}
          >
            {TOPIC_PRESETS.map((preset) => {
              const isSelected =
                selectedTopicId === preset.id && !customTopic.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-50/90 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400"
                      : "bg-slate-50/70 hover:bg-slate-100/80 dark:bg-[#09090B] dark:hover:bg-[#121216] border-slate-200 dark:border-white/[0.08]"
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

          <div>
            <label className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 block mb-1">
              Or enter a custom topic:
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Why SWP beats rental income for retirees..."
              className="w-full px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] focus:border-sky-500 text-xs text-slate-900 dark:text-zinc-100 focus:outline-none"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            placeholder="Headline / Angle (Optional)"
            className="w-full px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] focus:border-sky-500 text-xs text-slate-900 dark:text-zinc-100 focus:outline-none"
          />
          <textarea
            rows={3}
            value={suppliedData}
            onChange={(e) => setSuppliedData(e.target.value)}
            placeholder="Paste AMFI figures, market facts, or news notes..."
            className="w-full px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] focus:border-sky-500 text-xs text-slate-900 dark:text-zinc-100 focus:outline-none resize-y"
          />
        </div>
      )}

      <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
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
          <option value="Warm & Family-Oriented">Warm & Family-Oriented</option>
        </select>

        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerateWithAI}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Wand2 className="w-3.5 h-3.5" />
              <span>Generate Poster & Post</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

/**
 * 2. Poster Text & Numbers Direct Editor Block
 */
export const CardTextEditorBlock = ({
  lang,
  activeContent,
  updateActiveField,
  updateNestedField
}) => {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
            Category Pill ({lang.toUpperCase()})
          </label>
          <input
            type="text"
            value={activeContent.categoryTag || ""}
            onChange={(e) => updateActiveField("categoryTag", e.target.value)}
            className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
            Comparison Sub-header
          </label>
          <input
            type="text"
            value={activeContent.comparisonTitle || ""}
            onChange={(e) => updateActiveField("comparisonTitle", e.target.value)}
            className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
          Headline ({lang.toUpperCase()})
        </label>
        <input
          type="text"
          value={activeContent.headline || ""}
          onChange={(e) => updateActiveField("headline", e.target.value)}
          className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-2.5 rounded bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
          <span className="text-[10px] font-bold uppercase text-slate-400 block">
            Left Card (Baseline)
          </span>
          <input
            type="text"
            value={activeContent.barA?.label || ""}
            onChange={(e) => updateNestedField("barA", "label", e.target.value)}
            placeholder="Label"
            className="w-full px-2 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100"
          />
          <input
            type="text"
            value={activeContent.barA?.valueText || ""}
            onChange={(e) =>
              updateNestedField("barA", "valueText", e.target.value)
            }
            placeholder="Value"
            className="w-full px-2 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs font-bold text-slate-900 dark:text-zinc-100"
          />
        </div>

        <div className="p-2.5 rounded bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
          <span className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400 block">
            Right Card (Winner)
          </span>
          <input
            type="text"
            value={activeContent.barB?.label || ""}
            onChange={(e) => updateNestedField("barB", "label", e.target.value)}
            placeholder="Label"
            className="w-full px-2 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100"
          />
          <input
            type="text"
            value={activeContent.barB?.valueText || ""}
            onChange={(e) =>
              updateNestedField("barB", "valueText", e.target.value)
            }
            placeholder="Value"
            className="w-full px-2 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] text-xs font-bold text-slate-900 dark:text-zinc-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
            Hero Big Number
          </label>
          <input
            type="text"
            value={activeContent.keyMetric?.value || ""}
            onChange={(e) =>
              updateNestedField("keyMetric", "value", e.target.value)
            }
            className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
            Hero Label
          </label>
          <input
            type="text"
            value={activeContent.keyMetric?.label || ""}
            onChange={(e) =>
              updateNestedField("keyMetric", "label", e.target.value)
            }
            className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
          Bottom Takeaway Line
        </label>
        <input
          type="text"
          value={activeContent.takeaway || ""}
          onChange={(e) => updateActiveField("takeaway", e.target.value)}
          className="w-full px-3 py-1.5 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
        />
      </div>
    </div>
  );
};

/**
 * 3. Visual Styling Block (Format, Layout, Fonts, Colors)
 */
export const VisualStyleBlock = ({
  cardFormat,
  setCardFormat,
  cardLayoutId,
  setCardLayoutId,
  cardFontId,
  setCardFontId,
  cardThemeId,
  setCardThemeId
}) => {
  return (
    <div className="space-y-4">
      {/* Format */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          Poster Format
        </span>
        <div className="inline-flex rounded-md bg-slate-100 dark:bg-[#09090B] p-0.5 border border-slate-200 dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => setCardFormat("square")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
              cardFormat === "square"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span>Square Post (1:1)</span>
          </button>
          <button
            type="button"
            onClick={() => setCardFormat("status")}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
              cardFormat === "status"
                ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>WhatsApp Status (9:16)</span>
          </button>
        </div>
      </div>

      {/* Card Layout */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <LayoutTemplate className="w-3.5 h-3.5" />
          <span>Card Architecture (4)</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {CARD_LAYOUTS.map((layout) => {
            const isSelected = cardLayoutId === layout.id;
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => setCardLayoutId(layout.id)}
                className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-sky-900 dark:text-sky-200"
                    : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300"
                }`}
              >
                <div className="text-xs font-bold">{layout.name}</div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                  {layout.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <Type className="w-3.5 h-3.5" />
          <span>Typography Pairing (8)</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {CARD_FONTS.map((f) => {
            const isSelected = cardFontId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setCardFontId(f.id)}
                className={`px-2.5 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-sky-900 dark:text-sky-200"
                    : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300"
                }`}
              >
                <div
                  style={{ fontFamily: f.headingFont }}
                  className="text-xs font-bold truncate"
                >
                  {f.name}
                </div>
                <div className="text-[9px] text-slate-400 truncate mt-0.5">
                  {f.vibe}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Palettes */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <Palette className="w-3.5 h-3.5" />
          <span>Color Palette (8)</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {CARD_THEMES.map((t) => {
            const isSelected = cardThemeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardThemeId(t.id)}
                className={`px-2.5 py-2 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-slate-900 dark:text-zinc-100"
                    : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400"
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                  style={{
                    background: `linear-gradient(135deg, ${t.bgMid} 45%, ${t.highlightGold} 55%)`
                  }}
                />
                <span className="truncate">{t.name.split(" ")[1] || t.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * 4. WhatsApp Broadcast Editor & Actions Block
 */
export const WhatsappBlock = ({ lang, whatsappPost, onChangePost, rows = 8 }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPost || "");
      setCopied(true);
      toast.success(`Copied WhatsApp post (${lang.toUpperCase()})`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const handleShare = () => {
    const encoded = encodeURIComponent(whatsappPost || "");
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
          WhatsApp Caption ({lang.toUpperCase()})
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-sky-50 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.1] text-xs font-semibold cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Open WhatsApp</span>
          </button>
        </div>
      </div>

      <textarea
        rows={rows}
        value={whatsappPost || ""}
        onChange={(e) => onChangePost(e.target.value)}
        className="w-full p-3 rounded-md bg-slate-50/80 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed focus:outline-none focus:border-sky-500 resize-y"
      />
    </div>
  );
};

/**
 * 5. Live High-Res Poster Canvas Stage + PNG Exporter
 */
export const PosterStageBlock = ({
  lang,
  activeContent,
  activeTheme,
  cardFormat,
  cardLayoutId,
  cardFontId,
  maxPreviewHeight = "max-h-[540px]"
}) => {
  const canvasRef = useRef(null);
  const logoImgRef = useRef(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  useEffect(() => {
    const linkId = "dalal-creative-studio-fonts";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,700;6..96,800&family=Cinzel:wght@700;800&family=Cormorant+Garamond:wght@700&family=DM+Sans:wght@500;600;700;800&family=DM+Serif+Display&family=JetBrains+Mono:wght@700;800&family=Oswald:wght@700&family=Outfit:wght@500;600;700;800&family=Playfair+Display:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Space+Grotesk:wght@600;700&family=Syne:wght@700;800&display=swap";
      document.head.appendChild(link);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => setFontsReadyTick((t) => t + 1));
    }
  }, [cardFontId]);

  useEffect(() => {
    const img = new Image();
    img.src = Logo;
    img.onload = () => {
      logoImgRef.current = img;
      setLogoLoaded(true);
    };
  }, []);

  useEffect(() => {
    drawPosterToCanvas({
      canvas: canvasRef.current,
      content: activeContent,
      theme: activeTheme,
      cardFormat,
      layoutId: cardLayoutId,
      fontId: cardFontId,
      logoImg: logoImgRef.current
    });
  }, [
    activeContent,
    activeTheme,
    cardFormat,
    cardLayoutId,
    cardFontId,
    logoLoaded,
    fontsReadyTick
  ]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      const slug = (activeContent.categoryTag || "dalal-insight")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      link.download = `dalal-investment-${slug}-${lang}-${cardFormat}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Downloaded high-res marketing poster!");
    } catch {
      toast.error("Unable to export image");
    }
  };

  return (
    <div className="space-y-3">
      <div className="w-full rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.1] bg-slate-950 flex items-center justify-center p-2">
        <canvas
          ref={canvasRef}
          className={`w-full h-auto block rounded ${maxPreviewHeight} object-contain`}
        />
      </div>

      <button
        type="button"
        onClick={handleDownloadPng}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>
          Download {cardFormat === "status" ? "WhatsApp Status" : "Square"} PNG (
          {lang.toUpperCase()})
        </span>
      </button>
    </div>
  );
};