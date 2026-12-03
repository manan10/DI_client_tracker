import React, { useState, useEffect, useRef, useMemo } from "react";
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
  Database,
  FileText,
  Sliders,
  Image as ImageIcon,
  Share2
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../../../shared/hooks/useApi";
import Logo from "../../../../../assets/logo_nobrand.png";
import {
  CARD_THEMES,
  CARD_LAYOUTS,
  CARD_FONTS,
  TOPIC_PRESETS
} from "./CreativeStudio/studioConstants";
import { drawPosterToCanvas } from "./CreativeStudio/posterRenderer";

const CreativeStudio = ({ lang = "en" }) => {
  const { request } = useApi();

  // Top Command Bar State
  const [promptMode, setPromptMode] = useState("topic"); // 'topic' | 'data'
  const [selectedTopicId, setSelectedTopicId] = useState("stepup-sip");
  const [customTopic, setCustomTopic] = useState("");
  const [suppliedData, setSuppliedData] = useState("");
  const [tone, setTone] = useState("Educational & Trust-Building");
  const [isGenerating, setIsGenerating] = useState(false);

  // Workbench Tab State
  const [editorTab, setEditorTab] = useState("visuals"); // 'visuals' | 'text' | 'whatsapp'
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Multilingual Content & Poster Styling State
  const [contentMap, setContentMap] = useState(TOPIC_PRESETS[0].content);
  const [cardThemeId, setCardThemeId] = useState("emerald-bullion");
  const [cardLayoutId, setCardLayoutId] = useState("dual-vs");
  const [cardFontId, setCardFontId] = useState("sovereign-editorial");
  const [cardFormat, setCardFormat] = useState("square");

  // Canvas & Asset Refs
  const canvasRef = useRef(null);
  const logoImgRef = useRef(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  const activeContent = contentMap[lang] || contentMap.en;
  const activeTheme = useMemo(
    () => CARD_THEMES.find((t) => t.id === cardThemeId) || CARD_THEMES[0],
    [cardThemeId]
  );

  // Load Google Fonts for Canvas Rendering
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

  // Preload Firm Logo
  useEffect(() => {
    const img = new Image();
    img.src = Logo;
    img.onload = () => {
      logoImgRef.current = img;
      setLogoLoaded(true);
    };
  }, []);

  // Render High-Res Poster Canvas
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

  const handleSelectPreset = (preset) => {
    setSelectedTopicId(preset.id);
    setCustomTopic("");
    if (preset.content) {
      setContentMap(preset.content);
    }
  };

  const updateActiveField = (field, value) => {
    setContentMap((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [field]: value
      }
    }));
  };

  const updateNestedField = (parentKey, field, value) => {
    setContentMap((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [parentKey]: {
          ...(prev[lang]?.[parentKey] || {}),
          [field]: value
        }
      }
    }));
  };

  const handleGenerateWithAI = async () => {
    const presetObj = TOPIC_PRESETS.find((t) => t.id === selectedTopicId);
    const effectiveTopic = customTopic.trim() || presetObj?.prompt || "";
    const effectiveData = promptMode === "data" ? suppliedData.trim() : "";

    if (!effectiveTopic && !effectiveData) {
      toast.error("Please select a topic or paste data first.");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await request("/ai/generate-marketing", "POST", {
        topic: effectiveTopic,
        suppliedData: effectiveData,
        tone
      });

      const payload = res?.data || (res?.en ? res : null);

      if (payload && (payload.en || payload.hi || payload.gu)) {
        setContentMap((prev) => ({
          en: { ...prev.en, ...(payload.en || {}) },
          hi: { ...prev.hi, ...(payload.hi || {}) },
          gu: { ...prev.gu, ...(payload.gu || {}) }
        }));
        toast.success("Generated visual poster & posts in EN, HI & GU!");
      } else {
        toast.error(
          res?.message || res?.error || "Failed to generate marketing material."
        );
      }
    } catch (err) {
      toast.error(err?.message || "AI generation failed.");
    } finally {
      setIsGenerating(false);
    }
  };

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
      toast.success("Downloaded marketing poster!");
    } catch {
      toast.error("Unable to export image");
    }
  };

  const handleCopyWhatsapp = async () => {
    try {
      await navigator.clipboard.writeText(activeContent.whatsappPost || "");
      setCopiedWhatsapp(true);
      toast.success(`Copied WhatsApp post (${lang.toUpperCase()})`);
      setTimeout(() => setCopiedWhatsapp(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  const handleOpenWhatsapp = () => {
    const encoded = encodeURIComponent(activeContent.whatsappPost || "");
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  };

  const handleSharePoster = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsSharing(true);
    try {
      const blob = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (!blob) {
        toast.error("Unable to prepare poster image.");
        return;
      }

      const slug = (activeContent.categoryTag || "dalal-insight")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      const fileName = `dalal-investment-${slug}-${lang}-${cardFormat}.png`;
      const file = new File([blob], fileName, { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: activeContent.headline || "Dalal Investment Insight",
          text: activeContent.whatsappPost || "",
        });
        return;
      }

      if (navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([
            new window.ClipboardItem({ "image/png": blob }),
          ]);
          toast.success("Poster image copied! Paste directly into WhatsApp Web.");
          return;
        } catch {
          // Fall through to download
        }
      }

      handleDownloadPng();
      toast.info("Direct app sharing isn't supported on this browser — PNG downloaded instead.");
    } catch (err) {
      if (err?.name !== "AbortError") {
        toast.error("Could not share poster.");
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="space-y-3.5 sm:space-y-5 w-full">
      {/* =================================================================== */}
      {/* 1. TOP COMMAND BAR (UNBOXED ON MOBILE, CARD ON DESKTOP)             */}
      {/* =================================================================== */}
      <section className="bg-transparent lg:bg-white lg:dark:bg-[#16161A] border-0 lg:border border-slate-200 dark:border-white/[0.09] lg:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none lg:rounded-md overflow-visible lg:overflow-hidden">
        {/* Preset Topic Strip & Source Toggle */}
        <div className="px-0 pb-2.5 lg:px-5 lg:py-3 bg-transparent lg:bg-slate-50/80 lg:dark:bg-[#09090B] border-b border-slate-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400 mr-0.5 shrink-0">
              Topics:
            </span>

            {TOPIC_PRESETS.map((preset) => {
              const isSelected =
                selectedTopicId === preset.id && !customTopic.trim();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-medium transition-colors cursor-pointer border shrink-0 whitespace-nowrap ${
                    isSelected
                      ? "bg-sky-600 text-white border-sky-600 dark:bg-sky-500 dark:border-sky-500"
                      : "bg-white dark:bg-[#16161A] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.08] hover:border-sky-400 dark:hover:border-sky-400/50"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Input Mode Toggle */}
          <div className="inline-flex self-start sm:self-auto rounded-md bg-slate-100 dark:bg-[#16161A] p-0.5 border border-slate-200 dark:border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={() => setPromptMode("topic")}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                promptMode === "topic"
                  ? "bg-white dark:bg-[#222228] text-sky-700 dark:text-sky-300 shadow-2xs"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <Lightbulb className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Topic</span>
            </button>

            <button
              type="button"
              onClick={() => setPromptMode("data")}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                promptMode === "data"
                  ? "bg-white dark:bg-[#222228] text-sky-700 dark:text-sky-300 shadow-2xs"
                  : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
              }`}
            >
              <Database className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-600 dark:text-sky-400" />
              <span>Paste Data</span>
            </button>
          </div>
        </div>

        {/* Prompt Input & Generate Action */}
        <div className="px-0 py-2.5 lg:p-5 space-y-2 sm:space-y-3 border-b border-slate-200/80 dark:border-white/[0.08] lg:border-b-0">
          <div className="flex flex-col lg:flex-row gap-2 sm:gap-3">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={
                promptMode === "data"
                  ? "Optional headline focus (e.g. AMFI SIP Inflow Record)..."
                  : "Or write your own topic (e.g. Why SWP beats rental income)..."
              }
              className="w-full lg:flex-1 h-9 sm:h-10 px-3 sm:px-3.5 rounded-md bg-white dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-300 dark:border-white/[0.12] focus:border-sky-600 dark:focus:border-sky-400 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none transition-colors"
            />

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="flex-1 sm:flex-initial min-w-0 h-9 sm:h-10 px-2.5 sm:px-3 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-700 dark:text-zinc-200 outline-none focus:border-sky-600 dark:focus:border-sky-400 cursor-pointer truncate"
              >
                <option value="Educational & Trust-Building">
                  Tone: Educational & Trust
                </option>
                <option value="Data-Driven & Analytical">
                  Tone: Data-Driven & Analytical
                </option>
                <option value="Warm & Family-Oriented">
                  Tone: Warm & Family-Focused
                </option>
              </select>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateWithAI}
                className="h-9 sm:h-10 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="sm:hidden">Generate</span>
                    <span className="hidden sm:inline">Generate with AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {promptMode === "data" && (
            <textarea
              rows={3}
              value={suppliedData}
              onChange={(e) => setSuppliedData(e.target.value)}
              placeholder="Paste raw stats, AMFI numbers, or market facts here. AI will turn them into a clean poster and WhatsApp message in EN, HI & GU..."
              className="w-full p-2.5 sm:p-3 rounded-md bg-white dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-300 dark:border-white/[0.12] focus:border-sky-600 dark:focus:border-sky-400 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 outline-none resize-y"
            />
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. 2-COLUMN WORKBENCH                                               */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* LEFT COLUMN (6 COLS): DESIGN, TEXT & WHATSAPP TABS (First on mobile) */}
        <section className="lg:col-span-6 bg-transparent lg:bg-white lg:dark:bg-[#16161A] border-0 lg:border border-slate-200 dark:border-white/[0.09] lg:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none lg:rounded-md overflow-visible lg:overflow-hidden">
          {/* Tab Header */}
          <div className="grid grid-cols-3 bg-slate-100/70 lg:bg-slate-50/80 dark:bg-[#09090B] border-b border-slate-200 dark:border-white/[0.08] rounded-t-md lg:rounded-none">
            {[
              { id: "visuals", label: "Style & Fonts", short: "Style", icon: Palette },
              { id: "text", label: "Poster Text", short: "Text", icon: Sliders },
              { id: "whatsapp", label: "WhatsApp Message", short: "WhatsApp", icon: FileText }
            ].map((tab, idx) => {
              const Icon = tab.icon;
              const isSelected = editorTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`relative flex items-center justify-center gap-1.5 sm:gap-2 py-3 px-1.5 sm:px-3 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                    idx < 2
                      ? "border-r border-slate-200/80 dark:border-white/[0.06]"
                      : ""
                  } ${
                    isSelected
                      ? "bg-white dark:bg-[#16161A] text-sky-700 dark:text-sky-300"
                      : "text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected
                        ? "text-sky-600 dark:text-sky-400"
                        : "text-slate-400"
                    }`}
                  />
                  <span className="sm:hidden truncate">{tab.short}</span>
                  <span className="hidden sm:inline truncate">{tab.label}</span>
                  {isSelected && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-sky-600 dark:bg-sky-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Body */}
          <div className="px-0 py-3.5 lg:p-5">
            {/* TAB 1: STYLE, LAYOUTS, FONTS & COLORS */}
            {editorTab === "visuals" && (
              <div className="space-y-3.5 sm:space-y-5">
                {/* Poster Size */}
                <div className="flex items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-200/80 dark:border-white/[0.07]">
                  <div>
                    <span className="text-[11px] sm:text-xs font-semibold text-slate-900 dark:text-zinc-100 block">
                      Poster Size
                    </span>
                    <span className="hidden sm:block text-[11px] text-slate-500 dark:text-zinc-400">
                      Choose Square for chats or Status for full-screen stories
                    </span>
                  </div>

                  <div className="inline-flex rounded-md bg-slate-100 dark:bg-[#09090B] p-0.5 border border-slate-200 dark:border-white/[0.08] shrink-0">
                    <button
                      type="button"
                      onClick={() => setCardFormat("square")}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                        cardFormat === "square"
                          ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-2xs"
                          : "text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      <Square className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span className="sm:hidden">Square</span>
                      <span className="hidden sm:inline">Square (1:1)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardFormat("status")}
                      className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                        cardFormat === "status"
                          ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-2xs"
                          : "text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      <Smartphone className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span className="sm:hidden">Status</span>
                      <span className="hidden sm:inline">Status (9:16)</span>
                    </button>
                  </div>
                </div>

                {/* Card Layout */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <LayoutTemplate className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Card Layout</span>
                  </div>

                  {/* Mobile: compact horizontal pills */}
                  <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {CARD_LAYOUTS.map((layout) => {
                      const isSelected = cardLayoutId === layout.id;
                      return (
                        <button
                          key={layout.id}
                          type="button"
                          onClick={() => setCardLayoutId(layout.id)}
                          className={`px-3 py-1.5 rounded-md border text-xs font-semibold shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-sky-600 text-white border-sky-600 dark:bg-sky-500 dark:border-sky-500"
                              : "bg-white dark:bg-[#09090B] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1]"
                          }`}
                        >
                          {layout.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tablet/Desktop: 2-col descriptive cards */}
                  <div className="hidden sm:grid grid-cols-2 gap-2.5">
                    {CARD_LAYOUTS.map((layout) => {
                      const isSelected = cardLayoutId === layout.id;
                      return (
                        <button
                          key={layout.id}
                          type="button"
                          onClick={() => setCardLayoutId(layout.id)}
                          className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-sky-50/90 dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400"
                              : "bg-slate-50/60 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
                              {layout.name}
                            </span>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                            {layout.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Font Style */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <Type className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Font Style</span>
                  </div>

                  {/* Mobile: compact horizontal pills */}
                  <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {CARD_FONTS.map((f) => {
                      const isSelected = cardFontId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setCardFontId(f.id)}
                          style={{ fontFamily: f.headingFont }}
                          className={`px-3 py-1.5 rounded-md border text-xs font-bold shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-sky-50 dark:bg-sky-400/[0.12] border-sky-600 dark:border-sky-400 text-sky-800 dark:text-sky-200"
                              : "bg-white dark:bg-[#09090B] border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-zinc-200"
                          }`}
                        >
                          {f.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tablet/Desktop: 4-col cards */}
                  <div className="hidden sm:grid grid-cols-4 gap-2">
                    {CARD_FONTS.map((f) => {
                      const isSelected = cardFontId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setCardFontId(f.id)}
                          className={`px-3 py-2 rounded-md border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-sky-50/90 dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400"
                              : "bg-slate-50/60 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <div
                            style={{ fontFamily: f.headingFont }}
                            className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate"
                          >
                            {f.name}
                          </div>
                          <div className="text-[10px] text-slate-400 dark:text-zinc-500 truncate mt-0.5">
                            {f.vibe}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Theme */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      <Palette className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>Color Theme</span>
                    </div>
                    <span className="sm:hidden text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                      {activeTheme.name}
                    </span>
                  </div>

                  {/* Mobile: small color swatches only */}
                  <div className="flex sm:hidden flex-wrap items-center gap-2.5 pt-0.5">
                    {CARD_THEMES.map((t) => {
                      const isSelected = cardThemeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCardThemeId(t.id)}
                          title={t.name}
                          aria-label={t.name}
                          className={`w-8 h-8 rounded-md transition-all cursor-pointer flex items-center justify-center ${
                            isSelected
                              ? "ring-2 ring-sky-600 dark:ring-sky-400 ring-offset-2 ring-offset-white dark:ring-offset-[#09090B] scale-105"
                              : "border border-black/15 dark:border-white/20 opacity-90 hover:opacity-100"
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${t.bgMid} 50%, ${t.highlightGold} 50%)`
                          }}
                        />
                      );
                    })}
                  </div>

                  {/* Tablet/Desktop: labeled theme buttons */}
                  <div className="hidden sm:grid grid-cols-4 gap-2">
                    {CARD_THEMES.map((t) => {
                      const isSelected = cardThemeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCardThemeId(t.id)}
                          title={t.name}
                          className={`px-2.5 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                            isSelected
                              ? "bg-sky-50/90 dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400 text-slate-900 dark:text-white"
                              : "bg-slate-50/60 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <span
                            className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                            style={{
                              background: `linear-gradient(135deg, ${t.bgMid} 45%, ${t.highlightGold} 55%)`
                            }}
                          />
                          <span className="truncate">
                            {t.name.split(" ")[1] || t.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DIRECT POSTER TEXT & NUMBERS EDITOR */}
            {editorTab === "text" && (
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                    <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                      Category Tag ({lang.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      value={activeContent.categoryTag || ""}
                      onChange={(e) =>
                        updateActiveField("categoryTag", e.target.value)
                      }
                      className="w-full h-9 px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                      Comparison Note
                    </label>
                    <input
                      type="text"
                      value={activeContent.comparisonTitle || ""}
                      onChange={(e) =>
                        updateActiveField("comparisonTitle", e.target.value)
                      }
                      className="w-full h-9 px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                    Main Headline ({lang.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    value={activeContent.headline || ""}
                    onChange={(e) =>
                      updateActiveField("headline", e.target.value)
                    }
                    className="w-full h-9 px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="p-0 sm:p-3 rounded-none sm:rounded-md bg-transparent sm:bg-slate-50 sm:dark:bg-[#09090B] border-0 sm:border border-slate-200 dark:border-white/[0.08] space-y-1.5 sm:space-y-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                      Left Card (Before)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                      <input
                        type="text"
                        value={activeContent.barA?.label || ""}
                        onChange={(e) =>
                          updateNestedField("barA", "label", e.target.value)
                        }
                        placeholder="Label"
                        className="w-full h-8 px-2.5 rounded bg-white dark:bg-[#16161A] border border-slate-300 sm:border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500"
                      />
                      <input
                        type="text"
                        value={activeContent.barA?.valueText || ""}
                        onChange={(e) =>
                          updateNestedField("barA", "valueText", e.target.value)
                        }
                        placeholder="Value (e.g. ₹75.6 L)"
                        className="w-full h-8 px-2.5 rounded bg-white dark:bg-[#16161A] border border-slate-300 sm:border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div className="p-0 sm:p-3 rounded-none sm:rounded-md bg-transparent sm:bg-slate-50 sm:dark:bg-[#09090B] border-0 sm:border border-slate-200 dark:border-white/[0.08] space-y-1.5 sm:space-y-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                      Right Card (After)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                      <input
                        type="text"
                        value={activeContent.barB?.label || ""}
                        onChange={(e) =>
                          updateNestedField("barB", "label", e.target.value)
                        }
                        placeholder="Label"
                        className="w-full h-8 px-2.5 rounded bg-white dark:bg-[#16161A] border border-slate-300 sm:border-slate-200 dark:border-white/[0.1] text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500"
                      />
                      <input
                        type="text"
                        value={activeContent.barB?.valueText || ""}
                        onChange={(e) =>
                          updateNestedField("barB", "valueText", e.target.value)
                        }
                        placeholder="Value (e.g. ₹1.49 Cr)"
                        className="w-full h-8 px-2.5 rounded bg-white dark:bg-[#16161A] border border-slate-300 sm:border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div>
                    <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                      Highlight Number
                    </label>
                    <input
                      type="text"
                      value={activeContent.keyMetric?.value || ""}
                      onChange={(e) =>
                        updateNestedField("keyMetric", "value", e.target.value)
                      }
                      className="w-full h-9 px-2.5 sm:px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-semibold text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                      Highlight Label
                    </label>
                    <input
                      type="text"
                      value={activeContent.keyMetric?.label || ""}
                      onChange={(e) =>
                        updateNestedField("keyMetric", "label", e.target.value)
                      }
                      className="w-full h-9 px-2.5 sm:px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs font-medium text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1">
                    Bottom Takeaway
                  </label>
                  <input
                    type="text"
                    value={activeContent.takeaway || ""}
                    onChange={(e) =>
                      updateActiveField("takeaway", e.target.value)
                    }
                    className="w-full h-9 px-3 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs text-slate-900 dark:text-zinc-100 outline-none focus:border-sky-600 dark:focus:border-sky-400"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: WHATSAPP MESSAGE */}
            {editorTab === "whatsapp" && (
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100 block">
                      WhatsApp Message ({lang.toUpperCase()})
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Ready to copy or share directly with clients
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyWhatsapp}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-sky-50/70 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] text-xs font-medium transition-colors cursor-pointer"
                    >
                      {copiedWhatsapp ? (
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
                      onClick={handleOpenWhatsapp}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Open WhatsApp</span>
                    </button>
                  </div>
                </div>

                <textarea
                  rows={9}
                  value={activeContent.whatsappPost || ""}
                  onChange={(e) =>
                    updateActiveField("whatsappPost", e.target.value)
                  }
                  className="w-full p-3 rounded-md bg-white sm:bg-slate-50/80 dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border border-slate-300 sm:border-slate-200 dark:border-white/[0.08] text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed outline-none focus:border-sky-600 dark:focus:border-sky-400 resize-y"
                />
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN (6 COLS): POSTER PREVIEW */}
        <aside className="lg:col-span-6 lg:sticky lg:top-6 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] lg:pt-0 bg-transparent lg:bg-white lg:dark:bg-[#16161A] lg:border border-slate-200 dark:border-white/[0.09] lg:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none lg:rounded-md overflow-visible lg:overflow-hidden">
          {/* Header Strip */}
          <div className="px-0 py-2 lg:px-5 lg:py-3 bg-transparent lg:bg-slate-50/80 lg:dark:bg-[#09090B] border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="text-xs font-semibold text-slate-800 dark:text-zinc-200">
                Poster Preview
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-medium">
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200/80 dark:border-white/[0.08]">
                {cardFormat === "status" ? "1080 × 1920" : "1080 × 1080"}
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-400/30">
                {lang.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Canvas Preview & Export */}
          <div className="px-0 pt-3 pb-1 lg:p-5 space-y-3 sm:space-y-4">
            <div className="w-full rounded-md overflow-hidden border border-slate-200 dark:border-white/[0.09] bg-slate-900 flex items-center justify-center p-2">
              <canvas
                ref={canvasRef}
                className="w-full h-auto block rounded-sm max-h-[340px] sm:max-h-[420px] lg:max-h-[540px] object-contain"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSharing}
                onClick={handleSharePoster}
                className="w-full h-10 flex items-center justify-center gap-2 px-4 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSharing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
                <span>Share to WhatsApp / Story</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="w-full h-10 flex items-center justify-center gap-2 px-4 rounded-md bg-white hover:bg-slate-50 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.1] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                <span>
                  Download Image ({lang.toUpperCase()})
                </span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CreativeStudio;