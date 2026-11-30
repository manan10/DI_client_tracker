import React, { useState, useEffect, useRef } from "react";
import {
  BarChart3,
  Table as TableIcon,
  Scale,
  TrendingUp,
  Copy,
  CheckCircle2,
  ArrowDown,
  ArrowUp,
  Lightbulb,
} from "lucide-react";
import { formatINR, formatINRCompact } from "./mathUtils";
import { CustomDropdown } from "./CalculatorControls";

export const TAX_SLAB_OPTIONS = [
  { value: 0, label: "0% (Nil Tax)" },
  { value: 10, label: "10% Slab" },
  { value: 20, label: "20% Slab" },
  { value: 30, label: "30% Slab" },
];

export const COMMON_TRANSLATIONS = {
  en: {
    yearsUnit: "Yrs",
    yrShort: "Yr",
    fdRateLabel: "Bank FD Rate (%)",
    taxSlabLabel: "Your Tax Slab",
    inflationLabel: "Yearly Inflation (%)",
    viewChart: "Growth Chart",
    viewTable: "Year-by-Year Table",
    colYear: "Year",
    waGreeting: (name) => (name ? `Namaste *${name}*,` : `Namaste,`),
    waTakeawayHeader: "💡 *Key Takeaway:*",
    waDisclaimer:
      "Disclaimer: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Figures above are arithmetic illustrations for planning purposes.",

    compareTwoPlansBtn: "Compare Two Plans",
    exitCompareBtn: "Single Plan",
    plan1Label: "Plan 1 (Baseline)",
    plan2Label: "Plan 2 (Alternative)",
    copyPlan1Btn: "Copy Plan 1 → Plan 2",
    editingPlanBadge: (n) => `Editing Plan ${n}`,
    compareVerdictTitle: "Comparison Verdict",
    compareVerdictBetter: (planName, corpusDiff, investedDiff, profitDiff) =>
      `${planName} generates ${corpusDiff} more in final corpus (${profitDiff} extra gain) for ${investedDiff} difference in capital invested.`,
    compareVerdictEqual: "Both plans currently have identical parameters and projected outcomes.",
    metricColLabel: "Metric",
    metricParams: "Parameters",
    metricInvested: "Capital Invested",
    metricGain: "Wealth Gain",
    metricGrossCorpus: "Pre-Tax Corpus",
    metricPostTaxCorpus: "Post-Tax Corpus",
    metricRealValue: "Today's Purchasing Power",

    dividerBadge: "Projected Results & Insights",
    taxToggleLabel: "Tax:",
    taxPreLabel: "Pre-Tax",
    taxPostLabel: "Post-Tax (LTCG)",
    taxPostBadge: "Net of 12.5% Equity LTCG Tax (₹1.25L annual gain exempt)",

    fdCardTitle: "Bank FD",
    fdPreTaxLine: (preVal, rate) => `Pre-Tax (@ ${rate}%): ${preVal}`,
    fdPostTaxLine: (postVal, slab) => `Post-Tax (@ ${slab}% slab): ${postVal}`,
    mfComparisonTitle: "Mutual Fund SIP",
    mfPreTaxLine: (preVal) => `Pre-Tax: ${preVal}`,
    mfPostTaxLine: (postVal, taxPaid) => `Post-Tax (12.5% LTCG): ${postVal} (Tax: ${taxPaid})`,
    fdExtraEdgePost: (edge) => `+${edge} post-tax advantage over FD`,
    fdExtraEdgePre: (edge) => `+${edge} pre-tax advantage over FD`,
    realValueTitle: "Purchasing Power",
    realValueSub: (inf, fdReal) => `MF real value at ${inf}% inflation (FD post-tax real: ${fdReal})`,
  },
  hi: {
    yearsUnit: "साल",
    yrShort: "वर्ष",
    fdRateLabel: "बैंक FD दर (%)",
    taxSlabLabel: "आपका टैक्स स्लैब",
    inflationLabel: "सालाना महंगाई (%)",
    viewChart: "ग्रोथ चार्ट",
    viewTable: "वार्षिक तालिका",
    colYear: "साल",
    waGreeting: (name) => (name ? `नमस्ते *${name}*,` : `नमस्ते,`),
    waTakeawayHeader: "💡 *मुख्य सारांश:*",
    waDisclaimer:
      "अस्वीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं। यह गणना केवल योजना बनाने के उद्देश्य से है।",

    compareTwoPlansBtn: "दो प्लान की तुलना करें",
    exitCompareBtn: "सिंगल प्लान",
    plan1Label: "प्लान 1 (बेसलाइन)",
    plan2Label: "प्लान 2 (विकल्प)",
    copyPlan1Btn: "प्लान 1 → प्लान 2 कॉपी करें",
    editingPlanBadge: (n) => `प्लान ${n} बदल रहे हैं`,
    compareVerdictTitle: "तुलनात्मक निष्कर्ष",
    compareVerdictBetter: (planName, corpusDiff, investedDiff, profitDiff) =>
      `${planName} में ${investedDiff} के निवेश अंतर के साथ ${corpusDiff} अधिक अंतिम फंड (${profitDiff} अतिरिक्त लाभ) बनता है।`,
    compareVerdictEqual: "दोनों प्लान के मापदंड और परिणाम समान हैं।",
    metricColLabel: "मापदंड",
    metricParams: "विवरण",
    metricInvested: "निवेशित पूंजी",
    metricGain: "वेल्थ लाभ",
    metricGrossCorpus: "प्रि-टैक्स फंड",
    metricPostTaxCorpus: "पोस्ट-टैक्स फंड",
    metricRealValue: "आज की क्रय शक्ति",

    dividerBadge: "अनुमानित परिणाम और विश्लेषण",
    taxToggleLabel: "टैक्स:",
    taxPreLabel: "Pre-Tax",
    taxPostLabel: "Post-Tax (LTCG)",
    taxPostBadge: "12.5% इक्विटी LTCG टैक्स के बाद (₹1.25 लाख सालाना लाभ कर-मुक्त)",

    fdCardTitle: "बैंक FD",
    fdPreTaxLine: (preVal, rate) => `प्रि-टैक्स (@ ${rate}%): ${preVal}`,
    fdPostTaxLine: (postVal, slab) => `पोस्ट-टैक्स (@ ${slab}% स्लैब): ${postVal}`,
    mfComparisonTitle: "म्यूचुअल फंड SIP",
    mfPreTaxLine: (preVal) => `प्रि-टैक्स: ${preVal}`,
    mfPostTaxLine: (postVal, taxPaid) => `पोस्ट-टैक्स (12.5% LTCG): ${postVal} (टैक्स: ${taxPaid})`,
    fdExtraEdgePost: (edge) => `FD के मुकाबले +${edge} पोस्ट-टैक्स बढ़त`,
    fdExtraEdgePre: (edge) => `FD के मुकाबले +${edge} प्रि-टैक्स बढ़त`,
    realValueTitle: "क्रय शक्ति",
    realValueSub: (inf, fdReal) => `${inf}% महंगाई पर MF मूल्य (FD पोस्ट-टैक्स: ${fdReal})`,
  },
  gu: {
    yearsUnit: "વર્ષ",
    yrShort: "વર્ષ",
    fdRateLabel: "બેંક FD દર (%)",
    taxSlabLabel: "ટેક્સ સ્લેબ",
    inflationLabel: "વાર્ષિક મોંઘવારી (%)",
    viewChart: "ગ્રોથ ચાર્ટ",
    viewTable: "વાર્ષિક કોષ્ટક",
    colYear: "વર્ષ",
    waGreeting: (name) => (name ? `નમસ્તે *${name}*,` : `નમસ્તે,`),
    waTakeawayHeader: "💡 *મુખ્ય સારાંશ:*",
    waDisclaimer:
      "સૂચના: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે. આ ગણતરી માત્ર સમજૂતી માટે છે.",

    compareTwoPlansBtn: "બે પ્લાનની સરખામણી કરો",
    exitCompareBtn: "સિંગલ પ્લાન",
    plan1Label: "પ્લાન 1 (બેઝલાઇન)",
    plan2Label: "પ્લાન 2 (વિકલ્પ)",
    copyPlan1Btn: "પ્લાન 1 → પ્લાન 2 કોપી કરો",
    editingPlanBadge: (n) => `પ્લાન ${n} બદલી રહ્યા છો`,
    compareVerdictTitle: "તુલનાત્મક સારાંશ",
    compareVerdictBetter: (planName, corpusDiff, investedDiff, profitDiff) =>
      `${planName} માં ${investedDiff} ના રોકાણ તફાવત સાથે ${corpusDiff} વધુ અંતિમ ફંડ (${profitDiff} વધારાનો નફો) બને છે.`,
    compareVerdictEqual: "બંને પ્લાનના માપદંડો અને પરિણામો સમાન છે.",
    metricColLabel: "માપદંડ",
    metricParams: "વિગતો",
    metricInvested: "રોકાયેલી મૂડી",
    metricGain: "વેલ્થ નફો",
    metricGrossCorpus: "પ્રિ-ટેક્સ ફંડ",
    metricPostTaxCorpus: "પોસ્ટ-ટેક્સ ફંડ",
    metricRealValue: "આજની ખરીદશક્તિ",

    dividerBadge: "અંદાજિત પરિણામો અને વિશ્લેષણ",
    taxToggleLabel: "ટેક્સ:",
    taxPreLabel: "Pre-Tax",
    taxPostLabel: "Post-Tax (LTCG)",
    taxPostBadge: "12.5% ઇક્વિટી LTCG ટેક્સ પછી (₹1.25 લાખ વાર્ષિક નફો કર-મુક્ત)",

    fdCardTitle: "બેંક FD",
    fdPreTaxLine: (preVal, rate) => `પ્રિ-ટેક્સ (@ ${rate}%): ${preVal}`,
    fdPostTaxLine: (postVal, slab) => `પોસ્ટ-ટેક્સ (@ ${slab}% સ્લેબ): ${postVal}`,
    mfComparisonTitle: "મ્યુચ્યુઅલ ફંડ SIP",
    mfPreTaxLine: (preVal) => `પ્રિ-ટેક્સ: ${preVal}`,
    mfPostTaxLine: (postVal, taxPaid) => `પોસ્ટ-ટેક્સ (12.5% LTCG): ${postVal} (ટેક્સ: ${taxPaid})`,
    fdExtraEdgePost: (edge) => `FD કરતાં +${edge} પોસ્ટ-ટેક્સ ફાયદો`,
    fdExtraEdgePre: (edge) => `FD કરતાં +${edge} પ્રિ-ટેક્સ ફાયદો`,
    realValueTitle: "ખરીદશક્તિ",
    realValueSub: (inf, fdReal) => `${inf}% મોંઘવારી પર MF મૂલ્ય (FD પોસ્ટ-ટેક્સ: ${fdReal})`,
  },
};

export const CalculatorSectionDivider = ({ label }) => (
  <div className="relative py-2 flex items-center justify-center">
    <div className="w-full border-t border-slate-300 dark:border-white/[0.08]" />
    <div className="absolute inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-slate-800 dark:bg-sky-500 text-white text-[10px] font-bold uppercase tracking-wider">
      <ArrowDown size={11} />
      <span>{label}</span>
    </div>
  </div>
);

export const SegmentedTabs = ({
  value,
  onChange,
  options = [],
  className = "",
  size = "sm",
}) => (
  <div
    className={`grid grid-cols-2 sm:inline-flex items-stretch gap-1 p-1 rounded-lg border border-slate-300/90 dark:border-white/[0.09] bg-slate-50/60 dark:bg-[#16161A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] ${className}`}
  >
    {options.map((opt) => {
      const Icon = opt.icon;
      const isActive = value === opt.value;
      return (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`inline-flex items-center justify-center gap-1.5 px-3 ${
            size === "md" ? "py-1.5 text-xs font-semibold" : "py-1.5 sm:py-1 text-[11px] font-bold"
          } rounded-md border transition-all cursor-pointer text-center whitespace-nowrap ${
            isActive
              ? opt.activeClassName ||
                "border-sky-600 dark:border-sky-400/35 text-sky-700 dark:text-sky-300 bg-transparent dark:bg-sky-400/[0.08]"
              : "border-transparent text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-slate-300/70 dark:hover:border-white/[0.18]"
          }`}
        >
          {Icon && <Icon size={size === "md" ? 13 : 11} className="shrink-0" />}
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);

export const TaxTreatmentSwitch = ({ t, taxView, setTaxView }) => (
  <SegmentedTabs
    value={taxView}
    onChange={setTaxView}
    className="!inline-flex"
    options={[
      { value: "pre", label: t.taxPreLabel },
      { value: "post", label: t.taxPostLabel },
    ]}
  />
);

export const TwoPlanSelectorDrawer = ({
  t,
  activePlanSlot,
  setActivePlanSlot,
  onCopyPlan1To2,
  plan1Summary,
  plan2Summary,
  corpus1,
  corpus2,
}) => {
  const [copiedBanner, setCopiedBanner] = useState(false);

  const handleCopy = () => {
    onCopyPlan1To2();
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 1800);
  };

  return (
    <div className="py-3 border-b border-slate-200 dark:border-white/[0.08] space-y-2.5 animate-in fade-in duration-150">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
          {t.editingPlanBadge(activePlanSlot)}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-zinc-300 hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
        >
          {copiedBanner ? <CheckCircle2 size={12} className="text-emerald-600" /> : <Copy size={12} />}
          <span>{t.copyPlan1Btn}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[
          { slot: 1, title: t.plan1Label, summary: plan1Summary, corpus: corpus1 },
          { slot: 2, title: t.plan2Label, summary: plan2Summary, corpus: corpus2 },
        ].map(({ slot, title, summary, corpus }) => {
          const isSelected = activePlanSlot === slot;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => setActivePlanSlot(slot)}
              className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer space-y-0.5 ${
                isSelected
                  ? "bg-white dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400/35 ring-2 ring-sky-500/15"
                  : "bg-white/50 dark:bg-[#16161A] border-slate-200 dark:border-white/[0.09] opacity-75 hover:opacity-100"
              }`}
            >
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {title}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-zinc-100 tabular-nums">
                {formatINRCompact(corpus)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">{summary}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const useFloatingHeroPill = () => {
  const heroAnchorRef = useRef(null);
  const [showFloatingPill, setShowFloatingPill] = useState(false);

  useEffect(() => {
    const el = heroAnchorRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowFloatingPill(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scrollToHero = () => {
    heroAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return { heroAnchorRef, showFloatingPill, scrollToHero };
};

export const FloatingLiveSummaryPill = ({
  show,
  onClick,
  isCompareMode = false,
  compareLeft,
  compareRight,
  title,
  heroValue,
  kpis = [],
}) => (
  <div
    className={`xl:hidden fixed top-2.5 left-3 right-3 z-40 transition-all duration-200 ${
      show
        ? "opacity-100 translate-y-0"
        : "opacity-0 -translate-y-3 pointer-events-none"
    }`}
  >
    <button
      type="button"
      onClick={onClick}
      aria-label="Scroll back to full summary"
      className="w-full text-left rounded-xl bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border border-slate-300/90 dark:border-white/[0.11] px-3 py-2 shadow-lg shadow-slate-900/10 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-2.5 tabular-nums cursor-pointer active:scale-[0.99]"
    >
      {isCompareMode && compareLeft && compareRight ? (
        <>
          <div className="min-w-0 flex items-center gap-3">
            <div>
              <div className="text-[9px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                {compareLeft.label}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-zinc-100 leading-tight">
                {compareLeft.value}
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-400">vs</span>
            <div>
              <div className="text-[9px] font-bold uppercase text-sky-600 dark:text-sky-400">
                {compareRight.label}
              </div>
              <div className="text-sm font-black text-slate-900 dark:text-zinc-100 leading-tight">
                {compareRight.value}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] px-2 py-1 rounded-md shrink-0">
            <ArrowUp size={11} />
            Summary
          </span>
        </>
      ) : (
        <>
          <div className="min-w-0">
            <div className="text-[9px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
              {title}
            </div>
            <div className="text-base font-black text-slate-900 dark:text-zinc-100 leading-tight truncate">
              {heroValue}
            </div>
          </div>
          <div className="flex items-center gap-2.5 text-right shrink-0">
            {kpis.slice(0, 2).map((kpi, idx) => (
              <div key={idx}>
                <div className={`text-[9px] uppercase ${kpi.labelClass || "text-slate-500 dark:text-zinc-400"}`}>
                  {kpi.label}
                </div>
                <div className={`text-[11px] font-bold ${kpi.valueClass || "text-slate-800 dark:text-zinc-200"}`}>
                  {kpi.value}
                </div>
              </div>
            ))}
            <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-300 flex items-center justify-center">
              <ArrowUp size={12} />
            </span>
          </div>
        </>
      )}
    </button>
  </div>
);

export const TwoPlanScorecard = ({
  t,
  taxView,
  inflationRate,
  plan1Summary,
  plan2Summary,
  res1,
  res2,
  verdictText,
  customRows,
}) => {
  const corpusDiff = (res2?.activeCorpus ?? 0) - (res1?.activeCorpus ?? 0);
  const investedDiff = (res2?.totalInvested ?? 0) - (res1?.totalInvested ?? 0);
  const profitDiff = (res2?.activeProfit ?? 0) - (res1?.activeProfit ?? 0);

  const fmtDiff = (val) =>
    val === 0 ? "—" : `${val > 0 ? "+" : "-"}${formatINRCompact(Math.abs(val))}`;

  const defaultRows = [
    {
      label: t.metricInvested,
      v1: formatINRCompact(res1?.totalInvested ?? 0),
      v2: formatINRCompact(res2?.totalInvested ?? 0),
      diff: fmtDiff(investedDiff),
      diffClass: "text-slate-600 dark:text-slate-300",
    },
    {
      label: t.metricGain,
      v1: `+${formatINRCompact(res1?.activeProfit ?? 0)}`,
      v2: `+${formatINRCompact(res2?.activeProfit ?? 0)}`,
      diff: fmtDiff(profitDiff),
      diffClass: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: taxView === "post" ? t.metricPostTaxCorpus : t.metricGrossCorpus,
      v1: `${formatINRCompact(res1?.activeCorpus ?? 0)} (${res1?.multiplier ?? "1.00"}x)`,
      v2: `${formatINRCompact(res2?.activeCorpus ?? 0)} (${res2?.multiplier ?? "1.00"}x)`,
      diff: fmtDiff(corpusDiff),
      diffClass: "text-emerald-700 dark:text-emerald-300 font-extrabold",
      highlight: true,
    },
    ...(inflationRate !== undefined
      ? [
          {
            label: t.metricRealValue,
            mobileLabel: `${t.metricRealValue} (@ ${inflationRate}%)`,
            v1: formatINRCompact(res1?.inflationAdjustedValue ?? 0),
            v2: formatINRCompact(res2?.inflationAdjustedValue ?? 0),
            diff: null,
            desktopNote: `@ ${inflationRate}% inf.`,
          },
        ]
      : []),
  ];

  const rows = customRows || defaultRows;
  const resolvedVerdict =
    verdictText ??
    (corpusDiff === 0
      ? t.compareVerdictEqual
      : corpusDiff > 0
      ? t.compareVerdictBetter(
          t.plan2Label,
          `+${formatINRCompact(corpusDiff)}`,
          fmtDiff(investedDiff),
          `+${formatINRCompact(profitDiff)}`
        )
      : t.compareVerdictBetter(
          t.plan1Label,
          `+${formatINRCompact(Math.abs(corpusDiff))}`,
          fmtDiff(-investedDiff),
          `+${formatINRCompact(Math.abs(profitDiff))}`
        ));

  return (
    <div className="space-y-3">
      <div className="pl-3 border-l-2 border-sky-600 py-0.5">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
          {t.compareVerdictTitle}
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-100 mt-0.5">
          {resolvedVerdict}
        </p>
      </div>

      {/* Mobile (< sm): Zero-scroll stacked comparison rows */}
      <div className="sm:hidden border-y border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200/80 dark:divide-white/[0.06] tabular-nums">
        <div className="py-2.5 grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 block">{t.plan1Label}</span>
            <span className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug block mt-0.5">{plan1Summary}</span>
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 block">{t.plan2Label}</span>
            <span className="text-[11px] text-slate-600 dark:text-zinc-400 leading-snug block mt-0.5">{plan2Summary}</span>
          </div>
        </div>

        {rows.map((item) => (
          <div key={item.label} className={`py-2.5 space-y-1 ${item.highlight ? "bg-sky-50/40 dark:bg-sky-400/[0.06] -mx-1 px-1 rounded" : ""}`}>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className={item.highlight ? "font-extrabold text-slate-900 dark:text-zinc-100" : "font-semibold text-slate-600 dark:text-zinc-300"}>
                {item.mobileLabel || item.label}
              </span>
              {item.diff && <span className={`font-bold ${item.diffClass || "text-slate-600 dark:text-zinc-300"}`}>Δ {item.diff}</span>}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-300 block">Plan 1</span>
                <span className={item.highlight ? "font-black text-indigo-700 dark:text-indigo-300" : "font-bold text-slate-900 dark:text-zinc-100"}>
                  {item.v1}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-sky-600 dark:text-sky-300 block">Plan 2</span>
                <span className={item.highlight ? "font-black text-sky-700 dark:text-sky-300" : "font-bold text-slate-900 dark:text-zinc-100"}>
                  {item.v2}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop (>= sm): Full comparison table */}
      <div className="hidden sm:block overflow-x-auto border-y border-slate-200 dark:border-white/[0.08]">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead className="bg-slate-50 dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 font-bold">
            <tr>
              <th className="py-2 px-3">{t.metricColLabel}</th>
              <th className="py-2 px-3 text-indigo-700 dark:text-indigo-300">{t.plan1Label}</th>
              <th className="py-2 px-3 text-sky-700 dark:text-sky-300">{t.plan2Label}</th>
              <th className="py-2 px-3 text-right">Difference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
            <tr>
              <td className="py-2 px-3 text-slate-500 dark:text-zinc-400">{t.metricParams}</td>
              <td className="py-2 px-3 text-[11px] text-slate-700 dark:text-zinc-300">{plan1Summary}</td>
              <td className="py-2 px-3 text-[11px] text-slate-700 dark:text-zinc-300">{plan2Summary}</td>
              <td className="py-2 px-3 text-right text-slate-400 dark:text-zinc-500">—</td>
            </tr>
            {rows.map((item) => (
              <tr key={item.label} className={item.highlight ? "bg-sky-50/50 dark:bg-sky-400/[0.06]" : ""}>
                <td className={`py-2 px-3 ${item.highlight ? "py-2.5 font-extrabold text-slate-900 dark:text-zinc-100" : "font-medium text-slate-700 dark:text-zinc-300"}`}>
                  {item.label}
                </td>
                <td className={`py-2 px-3 ${item.highlight ? "py-2.5 font-extrabold text-indigo-700 dark:text-indigo-300" : "font-bold dark:text-zinc-100"}`}>
                  {item.v1}
                </td>
                <td className={`py-2 px-3 ${item.highlight ? "py-2.5 font-extrabold text-sky-700 dark:text-sky-300" : "font-bold dark:text-zinc-100"}`}>
                  {item.v2}
                </td>
                <td className={`py-2 px-3 text-right ${item.highlight ? "py-2.5 font-extrabold" : ""} ${item.diffClass || "text-slate-600 dark:text-zinc-300"}`}>
                  {item.diff ?? (
                    <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-normal">{item.desktopNote || "—"}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdvisoryInsightsGrid = ({ insights = [] }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/[0.06] border-y border-slate-200 dark:border-white/[0.08] py-3">
    {insights.map((item, idx) => {
      const Icon = item.icon || Lightbulb;
      return (
        <div key={idx} className="py-2.5 md:py-0 md:px-4 first:md:pl-0 last:md:pr-0 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            <Icon size={13} />
            <span>{item.title}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{item.body}</p>
        </div>
      );
    })}
  </div>
);

/**
 * Fixed Pre-Tax vs Post-Tax Advantage Math Ledger
 */
export const FdBenchmarkCards = ({
  fdRate,
  taxSlab,
  inflationRate,
  result,
  productLabel = "Mutual Fund SIP",
  shortLabel = "SIP",
}) => {
  const preDiff = result.sipOverFdPreEdge;
  const postDiff = result.sipOverFdEdge;

  return (
    <>
      {/* Mobile (< sm): Zero-scroll stacked benchmark rows */}
      <div className="sm:hidden border-y border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200/80 dark:divide-white/[0.06] tabular-nums">
        {[
          {
            label: "Pre-Tax Maturity",
            fd: formatINRCompact(result.fdPreTaxValue),
            mf: formatINRCompact(result.futureValue),
            edge: preDiff >= 0 ? `+${formatINRCompact(preDiff)}` : `-${formatINRCompact(Math.abs(preDiff))}`,
          },
          {
            label: `Post-Tax (${taxSlab}% vs. 12.5% LTCG)`,
            fd: formatINRCompact(result.fdFutureValue),
            mf: formatINRCompact(result.postTaxValue),
            edge: postDiff >= 0 ? `+${formatINRCompact(postDiff)}` : `-${formatINRCompact(Math.abs(postDiff))}`,
            highlight: true,
          },
          {
            label: `Purchasing Power (@ ${inflationRate}% inf.)`,
            fd: formatINRCompact(result.fdRealPostTaxValue),
            mf: formatINRCompact(result.inflationAdjustedValue),
            edge: null,
          },
        ].map((row) => (
          <div key={row.label} className={`py-2.5 space-y-1.5 ${row.highlight ? "bg-sky-50/40 dark:bg-sky-400/[0.06] -mx-1 px-1 rounded" : ""}`}>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className={row.highlight ? "font-extrabold text-slate-900 dark:text-zinc-100" : "font-semibold text-slate-600 dark:text-zinc-300"}>
                {row.label}
              </span>
              {row.edge && (
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {shortLabel} {row.edge}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">Bank FD ({fdRate}%)</span>
                <span className={`font-bold ${row.highlight ? "text-amber-700 dark:text-amber-300" : "text-slate-800 dark:text-zinc-200"}`}>
                  {row.fd}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-sky-700 dark:text-sky-300 block">{productLabel}</span>
                <span className={`font-extrabold ${row.highlight ? "text-sky-700 dark:text-sky-300" : "text-slate-900 dark:text-zinc-100"}`}>
                  {row.mf}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop (>= sm): Full 4-column comparison table */}
      <div className="hidden sm:block overflow-x-auto border-y border-slate-200 dark:border-white/[0.08]">
        <table className="w-full text-left border-collapse text-xs tabular-nums">
          <thead className="bg-slate-50 dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400 font-bold">
            <tr>
              <th className="py-2 px-3">Benchmark Metric</th>
              <th className="py-2 px-3">Bank FD (@ {fdRate}% p.a.)</th>
              <th className="py-2 px-3 text-sky-700 dark:text-sky-300">{productLabel}</th>
              <th className="py-2 px-3 text-right">{shortLabel} Advantage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
            <tr>
              <td className="py-2 px-3 font-medium text-slate-600 dark:text-zinc-300">Pre-Tax Maturity</td>
              <td className="py-2 px-3 font-bold dark:text-zinc-200">{formatINRCompact(result.fdPreTaxValue)}</td>
              <td className="py-2 px-3 font-bold text-slate-900 dark:text-zinc-100">{formatINRCompact(result.futureValue)}</td>
              <td className="py-2 px-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                {preDiff >= 0 ? `+${formatINRCompact(preDiff)}` : `-${formatINRCompact(Math.abs(preDiff))}`}
              </td>
            </tr>
            <tr className="bg-sky-50/40 dark:bg-sky-400/[0.06]">
              <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-zinc-100">
                Post-Tax In-Hand ({taxSlab}% slab vs. 12.5% LTCG)
              </td>
              <td className="py-2.5 px-3 font-bold text-amber-700 dark:text-amber-300">
                {formatINRCompact(result.fdFutureValue)}
              </td>
              <td className="py-2.5 px-3 font-extrabold text-sky-700 dark:text-sky-300">
                {formatINRCompact(result.postTaxValue)}
              </td>
              <td className="py-2.5 px-3 text-right font-extrabold text-emerald-700 dark:text-emerald-300">
                {postDiff >= 0 ? `+${formatINRCompact(postDiff)}` : `-${formatINRCompact(Math.abs(postDiff))}`}
              </td>
            </tr>
            <tr>
              <td className="py-2 px-3 text-slate-500 dark:text-zinc-400">Today's Purchasing Power (@ {inflationRate}% inf.)</td>
              <td className="py-2 px-3 font-semibold text-slate-600 dark:text-zinc-300">{formatINRCompact(result.fdRealPostTaxValue)}</td>
              <td className="py-2 px-3 font-bold text-slate-900 dark:text-zinc-100">{formatINRCompact(result.inflationAdjustedValue)}</td>
              <td className="py-2 px-3 text-right text-[11px] text-slate-400 dark:text-zinc-500">Inflation-adjusted</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export const ComparisonBar = ({
  t,
  showComparison,
  setShowComparison,
  fdRate,
  setFdRate,
  taxSlab,
  setTaxSlab,
  inflationRate,
  setInflationRate,
}) => (
  <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-300 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg p-3.5 sm:p-4 shadow-2xs">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
      <label className="flex items-center gap-3 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={showComparison}
          onChange={(e) => setShowComparison(e.target.checked)}
          className="w-4 h-4 rounded border-slate-400 accent-sky-600 cursor-pointer shrink-0"
        />
        <div className="w-8 h-8 rounded-md bg-sky-50 dark:bg-sky-400/[0.08] border border-sky-200/80 dark:border-sky-400/35 text-sky-600 dark:text-sky-300 flex items-center justify-center shrink-0">
          <Scale size={15} />
        </div>
        <div className="min-w-0">
          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">{t.compareToggle}</span>
          <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400 block leading-snug">
            {t.compareDesc}
          </span>
        </div>
      </label>

      {showComparison && (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-[460px] shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-200 dark:border-white/[0.08] animate-in fade-in duration-150">
          <div>
            <label className="text-[10px] sm:text-[11px] font-bold text-slate-700 dark:text-zinc-200 block mb-1 truncate">
              {t.fdRateLabel}
            </label>
            <input
              type="number"
              inputMode="decimal"
              step={0.25}
              value={fdRate}
              onChange={(e) => setFdRate(Number(e.target.value))}
              className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] focus:border-sky-600 text-xs font-bold text-slate-900 dark:text-zinc-100 outline-none tabular-nums"
            />
          </div>

          <div>
            <label className="text-[10px] sm:text-[11px] font-bold text-slate-700 dark:text-zinc-200 block mb-1 truncate">
              {t.taxSlabLabel}
            </label>
            <CustomDropdown value={taxSlab} options={TAX_SLAB_OPTIONS} onChange={setTaxSlab} />
          </div>

          <div>
            <label className="text-[10px] sm:text-[11px] font-bold text-slate-700 dark:text-zinc-200 block mb-1 truncate">
              {t.inflationLabel}
            </label>
            <input
              type="number"
              inputMode="decimal"
              step={0.5}
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
              className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] focus:border-sky-600 text-xs font-bold text-slate-900 dark:text-zinc-100 outline-none tabular-nums"
            />
          </div>
        </div>
      )}
    </div>
  </div>
);

/**
 * Editorial Light-Surface Hero Summary (Refined Typography + Zero Heavy Box Clutter)
 */
export const HeroResultBanner = ({
  badgeIcon: BadgeIcon = TrendingUp,
  badgeText,
  futureValue,
  kpis = [],
  splitBar,
  subtitleNote,
}) => (
  <div className="rounded-xl bg-gradient-to-br from-sky-50/70 via-slate-50/80 to-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:via-[#151519] dark:to-[#121215] border border-sky-200/70 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] p-3.5 sm:p-5 space-y-3 sm:space-y-4">
    <div className="space-y-1">
      <div className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 text-[10px] font-extrabold uppercase tracking-wider">
        <BadgeIcon size={12} />
        <span>{badgeText}</span>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="text-[28px] sm:text-4xl font-black tracking-tight text-slate-900 dark:text-zinc-100 tabular-nums leading-none">
          {formatINRCompact(futureValue)}
        </span>
        <span className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
          ({formatINR(futureValue)})
        </span>
      </div>
      {subtitleNote && (
        <p className="text-xs text-slate-600 dark:text-zinc-300 pt-1 leading-relaxed">
          {subtitleNote}
        </p>
      )}
    </div>

    {kpis.length > 0 && (
      <div className="grid grid-cols-3 divide-x divide-slate-200/90 dark:divide-white/[0.06] pt-2.5 sm:pt-3 border-t border-slate-200/90 dark:border-white/[0.08]">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="px-2 sm:px-3 first:pl-0 last:pr-0 min-w-0">
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block truncate">
              {kpi.label}
            </span>
            <span className="text-sm sm:text-base font-extrabold tabular-nums mt-0.5 block truncate text-slate-900 dark:text-zinc-100">
              {kpi.value}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-zinc-400 block truncate">{kpi.sub}</span>
          </div>
        ))}
      </div>
    )}

    {splitBar && (
      <div className="space-y-1.5">
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden flex gap-0.5">
          <div style={{ width: `${splitBar.leftPct}%` }} className="h-full bg-slate-400 dark:bg-zinc-500 transition-all duration-300" />
          <div style={{ width: `${splitBar.rightPct}%` }} className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300" />
        </div>
        <div className="flex flex-wrap justify-between items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600 dark:text-zinc-300">
          <span>
            {splitBar.leftLabel}: <strong className="text-slate-900 dark:text-zinc-100">{splitBar.leftValue}</strong> ({splitBar.leftPct}%)
          </span>
          <span>
            {splitBar.rightLabel}: <strong className="text-sky-700 dark:text-sky-300">{splitBar.rightValue}</strong> ({splitBar.rightPct}%)
          </span>
        </div>
      </div>
    )}
  </div>
);

export const ScheduleViewerCard = ({
  chartTitle,
  tableTitle,
  subtitle,
  viewChartLabel,
  viewTableLabel,
  legends = [],
  renderChart,
  renderTable,
}) => {
  const [activeView, setActiveView] = useState("chart");

  return (
    <div className="pt-1 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-2">
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100">
            {activeView === "chart" ? chartTitle : tableTitle}
          </h4>
          {subtitle && (
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">{subtitle}</p>
          )}
        </div>

        <SegmentedTabs
          value={activeView}
          onChange={setActiveView}
          size="md"
          className="w-full sm:w-auto"
          options={[
            { value: "chart", label: viewChartLabel, icon: BarChart3 },
            { value: "table", label: viewTableLabel, icon: TableIcon },
          ]}
        />
      </div>

      {activeView === "chart" ? (
        <div className="space-y-2">
          {legends.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold">
              {legends.map((item, i) => (
                <span key={i} className={`inline-flex items-center gap-1.5 ${item.textClass}`}>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                  {item.label}
                </span>
              ))}
            </div>
          )}
          {renderChart()}
        </div>
      ) : (
        <div className="max-h-[320px] overflow-y-auto overflow-x-auto no-scrollbar border-y border-slate-200 dark:border-white/[0.08]">
          {renderTable()}
        </div>
      )}
    </div>
  );
};