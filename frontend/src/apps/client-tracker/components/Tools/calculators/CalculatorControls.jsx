import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Check, HelpCircle } from "lucide-react";

const formatIndianNumber = (num) => {
  if (num === "" || num === null || num === undefined || Number.isNaN(Number(num))) return "";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(num));
};

/**
 * Custom Tactile Slider + Comma-Formatted Numeric Input Component
 */
export const TactileSliderInput = ({
  label,
  description,
  tooltip,
  value,
  onChange,
  min,
  max,
  step,
  sliderMax,
  prefix,
  suffix,
  accent = "sky",
  presets,
  quickChips,
  ticks,
  footerNote,
  compact = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const [draft, setDraft] = useState(formatIndianNumber(value));

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatIndianNumber(value));
    }
  }, [value, isFocused]);

  const effectiveSliderMax = sliderMax ?? max;
  const clampedForBar = Math.min(effectiveSliderMax, Math.max(min, Number(value) || min));
  const fillPct =
    effectiveSliderMax > min
      ? ((clampedForBar - min) / (effectiveSliderMax - min)) * 100
      : 0;

  const commitDraft = () => {
    setIsFocused(false);
    const cleaned = String(draft).replace(/,/g, "").trim();
    const parsed = parseFloat(cleaned);
    if (Number.isNaN(parsed)) {
      setDraft(formatIndianNumber(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, parsed));
    onChange(clamped);
    setDraft(formatIndianNumber(clamped));
  };

  const maxDigits = formatIndianNumber(max ?? "").length;
  const inputWidthClass =
    maxDigits <= 4
      ? "w-11 sm:w-12"
      : maxDigits <= 7
        ? "w-16 sm:w-20"
        : "w-22 sm:w-26";

  const skyTheme = {
    bar: "bg-sky-600 dark:bg-sky-500",
    thumb: "border-sky-600 dark:border-sky-400",
    focus:
      "focus-within:border-sky-600 dark:focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/15",
    presetActive:
      "bg-sky-600 dark:bg-sky-500 text-white border-sky-600 dark:border-sky-400 shadow-2xs",
  };

  const accentStyles =
    {
      sky: skyTheme,
      emerald: skyTheme,
      indigo: {
        bar: "bg-indigo-600 dark:bg-indigo-500",
        thumb: "border-indigo-600 dark:border-indigo-400",
        focus:
          "focus-within:border-indigo-600 dark:focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-500/15",
        presetActive:
          "bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-400 shadow-2xs",
      },
      amber: {
        bar: "bg-amber-600 dark:bg-amber-500",
        thumb: "border-amber-600 dark:border-amber-400",
        focus:
          "focus-within:border-amber-600 dark:focus-within:border-amber-400 focus-within:ring-2 focus-within:ring-amber-500/15",
        presetActive:
          "bg-amber-600 dark:bg-amber-500 text-white border-amber-600 dark:border-amber-400 shadow-2xs",
      },
    }[accent] || skyTheme;

  const containerClass = compact
    ? "py-3 sm:py-3.5 px-0.5 space-y-2"
    : "bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-300 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg p-3.5 sm:p-4.5 space-y-3 shadow-2xs flex flex-col justify-between";

  return (
    <div className={containerClass}>
      <div className={compact ? "space-y-2" : "space-y-3"}>
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-200 leading-snug">
                {label}
              </label>
              {tooltip && (
                <button
                  type="button"
                  title={tooltip}
                  aria-label={tooltip}
                  onClick={() => setShowTip((prev) => !prev)}
                  className={`transition-colors cursor-pointer shrink-0 p-0.5 -m-0.5 rounded ${
                    showTip
                      ? "text-sky-600 dark:text-sky-400"
                      : "text-slate-400 hover:text-sky-600"
                  }`}
                >
                  <HelpCircle size={13} />
                </button>
              )}
            </div>
            {showTip && tooltip && (
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 leading-snug">
                {tooltip}
              </p>
            )}
            {!compact && description && (
              <p className="text-[11px] sm:text-xs font-normal text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug">
                {description}
              </p>
            )}
          </div>

          <div
            className={`inline-flex items-center px-2.5 py-1.5 bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300/90 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] ${accentStyles.focus} rounded-md transition-all shrink-0`}
          >
            {prefix && (
              <span className="text-xs font-semibold text-slate-400 dark:text-zinc-400 mr-1 select-none">
                {prefix}
              </span>
            )}
            <input
              type="text"
              inputMode="decimal"
              value={draft}
              onFocus={() => {
                setIsFocused(true);
                setDraft(String(value));
              }}
              onChange={(e) => {
                setDraft(e.target.value);
                const cleaned = e.target.value.replace(/,/g, "");
                const parsed = parseFloat(cleaned);
                if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) {
                  onChange(parsed);
                }
              }}
              onBlur={commitDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const next = Math.min(max, Math.max(min, Number((value + step).toFixed(2))));
                  onChange(next);
                  setDraft(String(next));
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = Math.min(max, Math.max(min, Number((value - step).toFixed(2))));
                  onChange(next);
                  setDraft(String(next));
                }
              }}
              className={`${inputWidthClass} text-right text-base sm:text-[13px] font-bold text-slate-900 dark:text-zinc-100 bg-transparent outline-none tabular-nums`}
            />
            {suffix && (
              <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-400 ml-1 select-none">
                {suffix}
              </span>
            )}
          </div>
        </div>

        {/* Refined Hairline Slider Track & Thumb (Larger Hit Target on Touch) */}
        <div className="relative h-9 sm:h-5 flex items-center select-none group touch-pan-y">
          <div className="w-full h-2.5 sm:h-1.5 rounded-full bg-slate-200/90 dark:bg-white/[0.1] overflow-hidden">
            <div
              style={{ width: `${fillPct}%` }}
              className={`h-full ${accentStyles.bar} transition-all duration-75`}
            />
          </div>

          <div
            style={{ left: `clamp(0px, calc(${fillPct}% - 11px), calc(100% - 22px))` }}
            className={`pointer-events-none absolute w-5.5 h-5.5 sm:w-4 sm:h-4 sm:translate-x-[2px] rounded-full bg-white dark:bg-zinc-100 border-[3px] ${accentStyles.thumb} shadow-sm transition-transform group-hover:scale-110`}
          />

          <input
            type="range"
            min={min}
            max={effectiveSliderMax}
            step={step}
            value={clampedForBar}
            onChange={(e) => {
              const nextVal = Number(e.target.value);
              onChange(nextVal);
              if (!isFocused) setDraft(formatIndianNumber(nextVal));
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>

      {quickChips && quickChips.length > 0 && (
        <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
          {quickChips.map((chip) => {
            const active = Number(value) === Number(chip.value);
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => onChange(chip.value)}
                className={`px-2.5 py-1.5 sm:px-2 sm:py-0.5 rounded-md text-[11px] sm:text-[10px] font-semibold border transition-colors cursor-pointer tabular-nums active:scale-95 ${
                  active
                    ? accentStyles.presetActive
                    : "bg-slate-100/80 dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 border-slate-200/90 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:bg-slate-200/70 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      )}

      {!compact && presets ? (
        <div className="flex items-center sm:flex-wrap gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
          {presets.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-all cursor-pointer tabular-nums shrink-0 active:scale-95 ${
                value === p.value
                  ? accentStyles.presetActive
                  : "bg-slate-50 dark:bg-[#16161A] text-slate-700 dark:text-zinc-300 border-slate-300 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:bg-slate-100 dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : (
        !compact &&
        ticks && (
          <div className="flex justify-between text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-zinc-400 tabular-nums -mt-1">
            {ticks.map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
        )
      )}

      {footerNote && (
        <div className="text-[11px] font-medium text-sky-700 dark:text-sky-300 leading-snug">
          {footerNote}
        </div>
      )}
    </div>
  );
};

/**
 * Custom Styled Dropdown (Sora Architectural & Sky Blue Edition)
 */
export const CustomDropdown = ({ value, options, onChange }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleOutside);
      document.addEventListener("touchstart", handleOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, [open]);

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300/90 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] hover:border-sky-600 dark:hover:border-sky-400 text-xs font-semibold text-slate-900 dark:text-zinc-100 transition-colors cursor-pointer"
      >
        <span className="truncate">{selectedOption?.label}</span>
        <ChevronDown
          size={14}
          className={`text-slate-500 dark:text-zinc-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-sky-600 dark:text-sky-400" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1 rounded-md bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-300 dark:border-white/[0.11] shadow-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] p-1 z-50 max-h-60 overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded text-xs font-semibold text-left transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-sky-50 dark:bg-sky-400/[0.08] text-sky-800 dark:text-sky-200 font-bold"
                    : "text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]"
                }`}
              >
                <span className="truncate pr-2">{opt.label}</span>
                {isSelected && <Check size={13} className="text-sky-600 dark:text-sky-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};