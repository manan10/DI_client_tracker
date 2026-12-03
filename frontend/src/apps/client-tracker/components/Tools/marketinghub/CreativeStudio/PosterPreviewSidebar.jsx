import React, { useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, Smartphone, Square, LayoutTemplate, Type } from "lucide-react";
import { toast } from "sonner";
import Logo from "../../../../../../assets/logo_nobrand.png";
import { CARD_THEMES, CARD_LAYOUTS, CARD_FONTS } from "./studioConstants";
import { drawPosterToCanvas } from "./posterRenderer";

const PosterPreviewSidebar = ({
  lang,
  activeContent,
  activeTheme,
  cardThemeId,
  setCardThemeId,
  cardLayoutId,
  setCardLayoutId,
  cardFontId,
  setCardFontId,
  cardFormat,
  setCardFormat
}) => {
  const canvasRef = useRef(null);
  const logoImgRef = useRef(null);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [fontsReadyTick, setFontsReadyTick] = useState(0);

  // Dynamically load expressive Google Fonts so HTML5 Canvas renders them crisply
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
      document.fonts.ready.then(() => {
        setFontsReadyTick((t) => t + 1);
      });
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
  }, [activeContent, activeTheme, cardFormat, cardLayoutId, cardFontId, logoLoaded, fontsReadyTick]);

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
    <aside className="w-full xl:w-[460px] shrink-0 xl:sticky xl:top-6 space-y-4">
      <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md p-4 sm:p-5 space-y-4">
        {/* Header & Format Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
              3. Poster Studio
            </span>
          </div>

          <div className="inline-flex items-center rounded-md bg-slate-100 dark:bg-[#09090B] p-0.5 border border-slate-200 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setCardFormat("square")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                cardFormat === "square"
                  ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                  : "text-slate-500 dark:text-zinc-400"
              }`}
            >
              <Square className="w-3 h-3" />
              <span>Post</span>
            </button>
            <button
              type="button"
              onClick={() => setCardFormat("status")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                cardFormat === "status"
                  ? "bg-white dark:bg-[#1D1D23] text-sky-700 dark:text-sky-300 shadow-xs"
                  : "text-slate-500 dark:text-zinc-400"
              }`}
            >
              <Smartphone className="w-3 h-3" />
              <span>Status</span>
            </button>
          </div>
        </div>

        {/* 8 Typography Suites Switcher */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            <Type className="w-3 h-3" />
            <span>Typography Style (8)</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {CARD_FONTS.map((f) => {
              const isSelected = cardFontId === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCardFontId(f.id)}
                  className={`px-2.5 py-1.5 rounded-md border text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-sky-900 dark:text-sky-200"
                      : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 hover:border-slate-300"
                  }`}
                >
                  <div
                    style={{ fontFamily: f.headingFont }}
                    className="text-xs font-bold leading-tight truncate"
                  >
                    {f.name}
                  </div>
                  <div className="text-[9px] text-slate-400 dark:text-zinc-500 truncate mt-0.5">
                    {f.vibe}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Card Layout Switcher */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            <LayoutTemplate className="w-3 h-3" />
            <span>Card Layout</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {CARD_LAYOUTS.map((layout) => {
              const isSelected = cardLayoutId === layout.id;
              return (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => setCardLayoutId(layout.id)}
                  className={`px-2.5 py-1.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer text-left truncate ${
                    isSelected
                      ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-sky-800 dark:text-sky-200"
                      : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-slate-300"
                  }`}
                >
                  {layout.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Color Themes Grid */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
            Color Palette (8)
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {CARD_THEMES.map((t) => {
              const isSelected = cardThemeId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCardThemeId(t.id)}
                  title={t.name}
                  className={`px-2 py-1.5 rounded-md border text-[10px] font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? "bg-sky-50 dark:bg-sky-400/[0.1] border-sky-600 dark:border-sky-400 text-slate-900 dark:text-zinc-100"
                      : "bg-slate-50 dark:bg-[#09090B] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 hover:border-slate-300"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15"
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

        {/* High-Res Canvas Preview */}
        <div className="w-full rounded-md overflow-hidden border border-slate-200 dark:border-white/[0.1] bg-slate-900 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            className={`w-full h-auto block ${
              cardFormat === "status" ? "max-h-[500px] object-contain" : ""
            }`}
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
    </aside>
  );
};

export default PosterPreviewSidebar;