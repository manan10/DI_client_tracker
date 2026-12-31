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
  Sigma,
  X,
  Check,
  BookOpen,
  Sparkles,
  Calculator,
  Trophy,
  Plus,
  Zap,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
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
      "Statutory Disclaimer: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Past performance does not guarantee future performance. Figures above are purely hypothetical arithmetic illustrations based on assumed rates of return for investor education and planning purposes only, and do not represent actual scheme performance or assured returns. Dalal Investments (ARN-6217) is an AMFI-Registered Mutual Fund Distributor.",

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
    howMathWorksBtn: "How the math works",
    addonsLabel: "Explore Scenarios & Comparisons",
    compareStoryTitle: "Head-to-Head Plan Story",
    compareWinnerBadge: "Higher Outcome",
    compareTieHeadline: "Both plans currently have identical inputs and projected outcomes.",
    compareChartSub: "Watch how the gap between Plan 1 and Plan 2 evolves over time",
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
      "वैधानिक अस्वीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से संबंधित सभी दस्तावेजों को ध्यान से पढ़ें। पिछला प्रदर्शन भविष्य के परिणामों की गारंटी नहीं देता। उपरोक्त आंकड़े केवल योजना और शिक्षा के उद्देश्य से अनुमानित दरों पर आधारित काल्पनिक गणितीय उदाहरण हैं, ये किसी वास्तविक योजना के प्रदर्शन या सुनिश्चित रिटर्न का प्रतिनिधित्व नहीं करते। Dalal Investments (ARN-6217) एक AMFI-पंजीकृत म्यूचुअल फंड वितरक है।",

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
    howMathWorksBtn: "पूरी गणना समझें",
    addonsLabel: "अन्य परिदृश्य और तुलना देखें",
    compareStoryTitle: "दोनों प्लान की सीधी तुलना",
    compareWinnerBadge: "बेहतर परिणाम",
    compareTieHeadline: "दोनों प्लान के मापदंड और अंतिम परिणाम समान हैं।",
    compareChartSub: "देखें कि समय के साथ प्लान 1 और प्लान 2 के बीच अंतर कैसे बढ़ता है",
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
      "વૈધાનિક અસ્વીકરણ: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. ભૂતકાળની કામગીરી ભવિષ્યના વળતરની ખાતરી આપતી નથી. ઉપરોક્ત આંકડાઓ માત્ર આયોજન અને રોકાણકાર શિક્ષણ માટે અંદાજિત વળતર પર આધારિત કાલ્પનિક ગાણિતિક ઉદાહરણો છે, તે કોઈ ચોક્કસ યોજનાના પ્રદર્શન કે ખાતરીપૂર્વકના વળતરનું પ્રતિનિધિત્વ કરતા નથી. Dalal Investments (ARN-6217) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર છે.",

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
    howMathWorksBtn: "સંપૂર્ણ ગણતરી સમજો",
    addonsLabel: "અન્ય પરિદ્રશ્યો અને સરખામણી જુઓ",
    compareStoryTitle: "બંને પ્લાનની સીધી સરખામણી",
    compareWinnerBadge: "શ્રેષ્ઠ પરિણામ",
    compareTieHeadline: "બંને પ્લાનના માપદંડો અને અંતિમ પરિણામો સમાન છે.",
    compareChartSub: "જુઓ કે સમય સાથે પ્લાન 1 અને પ્લાન 2 વચ્ચેનો તફાવત કેવી રીતે વધે છે",
  },
};

/* ============================================================================
   1. HIERARCHICAL MATH WATERFALL (STEP-BY-STEP ARITHMETIC LEDGER)
   ============================================================================ */

export const WealthMathWaterfall = ({
  headline,
  goalBanner,
  investedLabel,
  investedSub,
  investedValue,
  investedPct,
  gainLabel,
  gainSub,
  gainValue,
  gainPct,
  preTaxLabel,
  preTaxValue,
  multiplier,
  taxLabel,
  taxSub,
  taxValue,
  postTaxLabel,
  postTaxValue,
  buyingPowerText,
}) => (
  <section className="space-y-4 tabular-nums">
    {/* 1. PREMISE: Plain-English Setup */}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm sm:text-[15px] font-semibold text-slate-700 dark:text-zinc-200">
        {headline}
      </p>
      {goalBanner && (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-extrabold bg-sky-600 text-white">
          {goalBanner}
        </span>
      )}
    </div>

    {/* 2. INPUTS + COMPOUNDING GAIN (Side-by-Side Typographic Columns + Split Bar) */}
    <div className="space-y-2.5">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            <span className="w-2 h-2 rounded-xs bg-slate-600 dark:bg-zinc-400" />
            <span>
              {investedLabel} ({investedPct}%)
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            {investedValue}
          </div>
          {investedSub && (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {investedSub}
            </p>
          )}
        </div>

        <div className="text-right space-y-0.5">
          <div className="inline-flex items-center justify-end gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            <span className="w-2 h-2 rounded-xs bg-emerald-500" />
            <span>
              {gainLabel} ({gainPct}%)
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
            +{gainValue}
          </div>
          {gainSub && (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {gainSub}
            </p>
          )}
        </div>
      </div>

      {/* Unified Proportion Bar */}
      <div className="w-full h-2.5 rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex gap-0.5">
        <div
          style={{ width: `${investedPct}%` }}
          className="h-full bg-slate-600 dark:bg-zinc-400 transition-all duration-300"
        />
        <div
          style={{ width: `${gainPct}%` }}
          className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
        />
      </div>
    </div>

    {/* 3. PROGRESSIVE MATH RESOLUTION (Indented Left Rail: Gross → Less Tax → Final Net) */}
    <div className="ml-2 pl-4 sm:pl-5 border-l-2 border-slate-300 dark:border-white/15 space-y-3 pt-0.5">
      {/* Step A: Gross Pre-Tax Total */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            = {preTaxLabel}
          </span>
          {multiplier && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-[11px] font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <Zap size={10} />
              {multiplier}x
            </span>
          )}
        </div>
        <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-zinc-100">
          {preTaxValue}
        </span>
      </div>

      {/* Step B: Tax Deduction Line */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs sm:text-[13px]">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-600 dark:text-zinc-300">
            − {taxLabel}
          </span>
          {taxSub && (
            <span className="text-[11px] text-slate-400 dark:text-zinc-500">
              ({taxSub})
            </span>
          )}
        </div>
        <span className="font-bold text-rose-600 dark:text-rose-400">
          −{taxValue}
        </span>
      </div>

      {/* Step C: Final Net In-Hand Outcome (Highlighted Emerald Rail) */}
      <div className="-ml-[18px] sm:-ml-[22px] pl-4 sm:pl-5 py-2.5 border-l-2 border-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/[0.06] rounded-r-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 pr-3.5">
        <div className="space-y-0.5">
          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block">
            = {postTaxLabel}
          </span>
          {buyingPowerText && (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
              <ShieldCheck size={13} className="text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{buyingPowerText}</span>
            </div>
          )}
        </div>

        <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
          {postTaxValue}
        </span>
      </div>
    </div>
  </section>
);

/* ============================================================================
   2. SHARED 2-PLAN SWITCHER & SIDE-BY-SIDE COMPARISON TABLE
   ============================================================================ */

export const TwoPlanToggleBar = ({
  activePlanSlot,
  onSelectSlot,
  onCopyPlan1To2,
  plan1,
  plan2,
  copyLabel = "Copy A → B",
}) => {
  const [copied, setCopied] = useState(false);

  return (
    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.1] space-y-2 animate-in fade-in duration-150">
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
          Editing Inputs For
        </span>
        <button
          type="button"
          onClick={() => {
            onCopyPlan1To2();
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
        >
          {copied ? (
            <CheckCircle2 size={12} className="text-emerald-600" />
          ) : (
            <Copy size={12} />
          )}
          <span>{copyLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {[plan1, plan2].map((p) => {
          const selected = activePlanSlot === p.slot;
          return (
            <button
              key={p.slot}
              type="button"
              onClick={() => onSelectSlot(p.slot)}
              className={`p-2 rounded-lg border text-left transition-all cursor-pointer tabular-nums ${
                selected
                  ? p.slot === 1
                    ? "border-indigo-500 bg-white dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 shadow-2xs"
                    : "border-emerald-500 bg-white dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shadow-2xs"
                  : "border-transparent bg-white/50 dark:bg-white/[0.02] text-slate-600 dark:text-zinc-400 opacity-75 hover:opacity-100"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider">
                <span>{p.label}</span>
                <span>{p.value}</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {p.sub}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const TwoPlanComparisonTable = ({
  headline,
  planALabel,
  planBLabel,
  onSelectSlot,
  rows = [],
}) => (
  <section className="space-y-3.5 tabular-nums">
    <p className="text-sm sm:text-[15px] font-semibold text-slate-800 dark:text-zinc-100 leading-snug">
      {headline}
    </p>

    <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.1] overflow-hidden bg-white dark:bg-[#121216]">
      <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
        <thead className="bg-slate-50/90 dark:bg-white/[0.03] border-b border-slate-200/90 dark:border-white/[0.08] text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          <tr>
            <th className="py-2.5 px-3.5">Math Stage</th>
            <th
              onClick={() => onSelectSlot?.(1)}
              className="py-2.5 px-3 text-indigo-700 dark:text-indigo-300 cursor-pointer hover:underline"
            >
              {planALabel}
            </th>
            <th
              onClick={() => onSelectSlot?.(2)}
              className="py-2.5 px-3 text-emerald-700 dark:text-emerald-300 cursor-pointer hover:underline"
            >
              {planBLabel}
            </th>
            <th className="py-2.5 px-3.5 text-right">Net Diff</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
          {rows.map((r, idx) => (
            <tr
              key={idx}
              className={
                r.highlight
                  ? "bg-emerald-50/40 dark:bg-emerald-500/[0.05]"
                  : ""
              }
            >
              <td
                className={`py-2.5 px-3.5 ${
                  r.highlight
                    ? "py-3 font-extrabold text-slate-900 dark:text-white"
                    : r.muted
                    ? "text-slate-500 dark:text-zinc-400 text-xs"
                    : "font-medium text-slate-600 dark:text-zinc-300"
                }`}
              >
                {r.label}
              </td>
              <td
                className={`py-2.5 px-3 ${
                  r.highlight
                    ? "py-3 font-black text-indigo-700 dark:text-indigo-300 text-sm"
                    : r.muted
                    ? "text-xs font-medium text-slate-700 dark:text-zinc-300"
                    : "font-bold text-slate-900 dark:text-zinc-100"
                }`}
              >
                {r.valA}
              </td>
              <td
                className={`py-2.5 px-3 ${
                  r.highlight
                    ? "py-3 font-black text-emerald-700 dark:text-emerald-300 text-sm"
                    : r.muted
                    ? "text-xs font-medium text-slate-700 dark:text-zinc-300"
                    : "font-bold text-slate-900 dark:text-zinc-100"
                }`}
              >
                {r.valB}
              </td>
              <td
                className={`py-2.5 px-3.5 text-right ${
                  r.highlight
                    ? "py-3 font-black text-emerald-700 dark:text-emerald-300 text-sm"
                    : r.diffClass ||
                      "font-semibold text-slate-600 dark:text-zinc-300"
                }`}
              >
                {r.diff}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);

/* ============================================================================
   3. SHARED SCENARIO TOGGLE GRID
   ============================================================================ */

export const ScenarioToggleGrid = ({ label, items = [] }) => (
  <div className="space-y-2">
    {label && (
      <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
        {label}
      </div>
    )}
    <div className="grid grid-cols-2 gap-1.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              item.active
                ? "bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-slate-900 dark:border-zinc-100 shadow-2xs"
                : "bg-white dark:bg-white/[0.03] text-slate-700 dark:text-zinc-300 border-slate-200/90 dark:border-white/[0.09] hover:border-slate-400 dark:hover:border-white/25"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              {Icon && <Icon size={13} className="shrink-0" />}
              <span className="truncate">{item.label}</span>
            </span>
            {item.active && <X size={11} className="shrink-0 opacity-75" />}
          </button>
        );
      })}
    </div>
  </div>
);

/* ============================================================================
   4. SHARED WEALTH GROWTH CHART & YEAR-BY-YEAR SCHEDULE VIEWER
   ============================================================================ */

const SharedSimulationTooltip = ({
  active,
  payload,
  t,
  simMode,
  showComparison,
  isCompareMode,
}) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  const rows = isCompareMode
    ? [
        {
          label: "Plan A (Post-Tax):",
          value: formatINRCompact(row.plan1Corpus),
          cls: "text-indigo-600 dark:text-indigo-400 font-extrabold",
        },
        {
          label: "Plan B (Post-Tax):",
          value: formatINRCompact(row.plan2Corpus),
          cls: "text-emerald-600 dark:text-emerald-400 font-extrabold",
        },
      ]
    : simMode === "montecarlo"
    ? [
        {
          label: `${t.legendInvested}:`,
          value: formatINRCompact(row.totalInvested),
          cls: "font-bold",
        },
        {
          label: `${t.mcOptimistic}:`,
          value: formatINRCompact(row.optimistic),
          cls: "text-emerald-600 font-bold",
          sep: true,
        },
        {
          label: `${t.mcExpected}:`,
          value: formatINRCompact(row.expected),
          cls: "text-indigo-600 font-bold",
        },
        {
          label: `${t.mcPessimistic}:`,
          value: formatINRCompact(row.pessimistic),
          cls: "text-amber-600 font-bold",
        },
      ]
    : [
        {
          label: `${t.legendInvested}:`,
          value: formatINRCompact(row.totalInvested),
          cls: "font-bold text-slate-800 dark:text-zinc-200",
        },
        {
          label: "Pre-Tax Value:",
          value: formatINRCompact(row.displayEnd),
          cls: "font-extrabold text-sky-600 dark:text-sky-400",
          sep: true,
        },
        ...(row.displayPostTax !== undefined
          ? [
              {
                label: "Post-Tax In-Hand:",
                value: formatINRCompact(row.displayPostTax),
                cls: "font-extrabold text-emerald-600 dark:text-emerald-400",
              },
            ]
          : []),
      ];

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.12] rounded-xl p-3 shadow-xl space-y-1.5 min-w-[195px] max-w-[265px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">
          {t.yrShort} {row.year}
        </span>
        {!isCompareMode && row.monthlySip && (
          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
            {formatINR(row.monthlySip)}/mo
          </span>
        )}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {rows.map((r, i) => (
          <div
            key={i}
            className={`flex justify-between gap-3 ${
              r.sep ? "pt-1 border-t border-slate-200 dark:border-white/[0.08]" : ""
            }`}
          >
            <span className="text-slate-500 dark:text-zinc-400">{r.label}</span>
            <span className={r.cls}>{r.value}</span>
          </div>
        ))}
        {showComparison && !isCompareMode && row.fdPostTax !== undefined && (
          <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
            <span className="text-amber-600">{t.legendFdPost}:</span>
            <span className="font-bold text-amber-600">
              {formatINRCompact(row.fdPostTax)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const SimulationScheduleView = ({
  t,
  isCompare,
  twoPlanChartData,
  schedule,
  crossoverYear,
  simMode,
  isMonteCarlo,
  showComparison,
  chartTitle,
  subtitle,
  legends = [],
}) => (
  <ScheduleViewerCard
    chartTitle={chartTitle}
    tableTitle={t.viewTable}
    subtitle={subtitle}
    viewChartLabel={t.viewChart}
    viewTableLabel={t.viewTable}
    legends={legends}
    renderChart={() => (
      <div className="w-full h-[225px] sm:h-[265px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={isCompare ? twoPlanChartData : schedule}
            margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="sipCorpusGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(148, 163, 184, 0.22)"
            />
            <XAxis
              dataKey="year"
              tickFormatter={(v) => `${t.yrShort} ${v}`}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
              interval="preserveStartEnd"
            />
            <YAxis
              tickFormatter={formatINRCompact}
              tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              width={54}
              tickCount={5}
            />
            <Tooltip
              cursor={{
                stroke: "#0284c7",
                strokeWidth: 1.5,
                strokeDasharray: "4 4",
              }}
              content={
                <SharedSimulationTooltip
                  t={t}
                  simMode={simMode}
                  showComparison={showComparison}
                  isCompareMode={isCompare}
                />
              }
            />
            {!isCompare && crossoverYear && (
              <ReferenceLine
                x={crossoverYear}
                stroke="#0284c7"
                strokeDasharray="4 4"
                label={{
                  value: t.crossoverMarkerLabel(crossoverYear),
                  position: "top",
                  fill: "#0284c7",
                  fontSize: 10,
                  fontWeight: 700,
                }}
              />
            )}
            {isCompare ? (
              <>
                <Area
                  type="monotone"
                  dataKey="plan1Corpus"
                  stroke="#4f46e5"
                  strokeWidth={2.2}
                  fill="#4f46e5"
                  fillOpacity={0.1}
                />
                <Area
                  type="monotone"
                  dataKey="plan2Corpus"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#sipCorpusGrad)"
                />
              </>
            ) : isMonteCarlo ? (
              <>
                <Area
                  type="monotone"
                  dataKey="optimistic"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={0.1}
                  fill="#10b981"
                />
                <Area
                  type="monotone"
                  dataKey="expected"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fillOpacity={0.18}
                  fill="#6366f1"
                />
                <Area
                  type="monotone"
                  dataKey="pessimistic"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fillOpacity={0.08}
                  fill="#f59e0b"
                />
              </>
            ) : (
              <>
                <Area
                  type="monotone"
                  dataKey="displayEnd"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  fill="url(#sipCorpusGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="totalInvested"
                  stroke="#64748b"
                  strokeWidth={1.6}
                  fill="#64748b"
                  fillOpacity={0.06}
                />
              </>
            )}
            {showComparison && !isCompare && (
              <Area
                type="monotone"
                dataKey="fdPostTax"
                stroke="#d97706"
                strokeWidth={2}
                strokeDasharray="5 3"
                fillOpacity={0}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    )}
    renderTable={() => (
      <div className="space-y-0">
        <div className="px-3.5 py-2 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[13px] font-semibold text-sky-900 dark:text-sky-200 leading-relaxed">
          {t.tableInsightBanner(crossoverYear)}
        </div>
        <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
            <tr>
              <th className="py-2 px-2">{t.colYear}</th>
              <th className="py-2 px-1.5">{t.colInvested}</th>
              {isMonteCarlo ? (
                <>
                  <th className="py-2 px-1.5 text-amber-700">{t.mcPessimistic}</th>
                  <th className="py-2 px-2 text-right text-indigo-700">{t.mcExpected}</th>
                </>
              ) : (
                <>
                  <th className="py-2 px-1.5">{t.colProfit}</th>
                  <th className="py-2 px-2 text-right">{t.colTotal}</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {schedule.map((row) => {
              const isCross = row.year === crossoverYear;
              return (
                <tr key={row.year} className={isCross ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}>
                  <td className="py-2 px-2">
                    <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                      {t.yrShort} {row.year}{isCross ? " ★" : ""}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
                      {formatINRCompact(row.monthlySip)}/mo
                    </span>
                  </td>
                  <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300 font-medium">
                    {formatINRCompact(row.totalInvested)}
                  </td>
                  {isMonteCarlo ? (
                    <>
                      <td className="py-2 px-1.5 font-semibold text-amber-700">
                        {formatINRCompact(row.pessimistic)}
                      </td>
                      <td className="py-2 px-2 text-right">
                        <span className="font-extrabold text-indigo-700 block">
                          {formatINRCompact(row.expected)}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-600 block">
                          {formatINRCompact(row.optimistic)}
                        </span>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-2 px-1.5">
                        <span className="font-semibold text-emerald-600 block">
                          +{formatINRCompact(row.displayGain)}
                        </span>
                        <span className="text-[10px] text-sky-700 dark:text-sky-300 block">
                          {row.annualGain >= 0 ? "+" : ""}{formatINRCompact(row.annualGain)}/yr
                        </span>
                      </td>
                      <td className="py-2 px-2 text-right">
                        <span className="font-extrabold text-slate-900 dark:text-zinc-100 block">
                          {formatINRCompact(row.displayEnd)}
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">
                          {row.displayMultiple}x
                        </span>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
          <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
            <tr>
              <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
              <th className="py-2 px-2.5 whitespace-nowrap">{t.colSip}</th>
              <th className="py-2 px-2.5 whitespace-nowrap">{t.colInvested}</th>
              {isMonteCarlo ? (
                <>
                  <th className="py-2 px-2.5 text-amber-700 whitespace-nowrap">{t.mcPessimistic}</th>
                  <th className="py-2 px-2.5 text-indigo-700 whitespace-nowrap">{t.mcExpected}</th>
                  <th className="py-2 px-2.5 text-right text-emerald-700 whitespace-nowrap">{t.mcOptimistic}</th>
                </>
              ) : (
                <>
                  <th className="py-2 px-2.5 whitespace-nowrap">{t.colAnnualGain}</th>
                  <th className="py-2 px-2.5 whitespace-nowrap">{t.colProfit}</th>
                  <th className="py-2 px-2.5 whitespace-nowrap">{t.colMultiple}</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colTotal}</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {schedule.map((row) => (
              <tr
                key={row.year}
                className={
                  row.year === crossoverYear
                    ? "bg-sky-50/90 dark:bg-sky-400/[0.08]"
                    : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                }
              >
                <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}</td>
                <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINR(row.monthlySip)}</td>
                <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.totalInvested)}</td>
                {isMonteCarlo ? (
                  <>
                    <td className="py-2 px-2.5 font-semibold text-amber-700 whitespace-nowrap">{formatINRCompact(row.pessimistic)}</td>
                    <td className="py-2 px-2.5 font-extrabold text-indigo-700 whitespace-nowrap">{formatINRCompact(row.expected)}</td>
                    <td className="py-2 px-2.5 text-right font-extrabold text-emerald-700 whitespace-nowrap">{formatINRCompact(row.optimistic)}</td>
                  </>
                ) : (
                  <>
                    <td className="py-2 px-2.5 font-semibold text-sky-700 whitespace-nowrap">{row.annualGain >= 0 ? "+" : ""}{formatINRCompact(row.annualGain)}</td>
                    <td className="py-2 px-2.5 font-semibold text-emerald-600 whitespace-nowrap">+{formatINRCompact(row.displayGain)}</td>
                    <td className="py-2 px-2.5 font-bold text-amber-700 whitespace-nowrap">{row.displayMultiple}x</td>
                    <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">{formatINRCompact(row.displayEnd)}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  />
);

/* ============================================================================
   EXISTING SHARED MODALS, BARS & PRIMITIVES
   ============================================================================ */

export const ProofTriggerButton = ({ onClick, label = "Show calculation proof", size = "sm" }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
    title={label}
    aria-label={label}
    className={`inline-flex items-center justify-center rounded-md border border-sky-200/80 dark:border-sky-400/25 bg-sky-50/80 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-400/[0.16] hover:border-sky-400 transition-all cursor-pointer shrink-0 active:scale-95 ${
      size === "xs" ? "w-5 h-5" : "px-1.5 py-0.5 gap-1 text-[10px] font-bold"
    }`}
  >
    <Sigma size={size === "xs" ? 11 : 12} />
    {size !== "xs" && <span>Proof</span>}
  </button>
);

export const CalculationProofModal = ({ proof, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!proof) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [proof, onClose]);

  if (!proof) return null;

  const handleCopyProof = () => {
    const lines = [
      `${proof.title}: ${proof.resultValue}`,
      proof.rule ? `Summary: ${proof.rule}` : "",
      proof.formula ? `Equation: ${proof.formula}` : "",
      "",
      ...(proof.steps || []).map((s, idx) => `${idx + 1}. ${s.label}: ${s.detail} => ${s.value}`),
    ]
      .filter(Boolean)
      .join("\n");

    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150 font-sans"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[88vh] flex flex-col bg-white dark:bg-[#141418] border border-slate-200 dark:border-white/[0.12] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex items-start justify-between gap-3 bg-slate-50/70 dark:bg-[#1A1A1F]">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              <BookOpen size={12} />
              <span>How the Math Works</span>
            </div>
            <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100 mt-0.5 leading-snug">
              {proof.title}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyProof}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#111114] text-[11px] font-bold text-slate-700 dark:text-zinc-200 hover:border-sky-500 cursor-pointer"
            >
              {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-white/[0.08] cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-400/[0.07] border border-sky-200/80 dark:border-sky-400/25 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300 block">
                Final Outcome
              </span>
              <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-zinc-100 tabular-nums">
                {proof.resultValue}
              </span>
            </div>
            {proof.exactValue && (
              <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-300 tabular-nums">
                {proof.exactValue}
              </span>
            )}
          </div>

          {proof.rule && (
            <div className="flex items-start gap-2 text-slate-700 dark:text-zinc-300 leading-relaxed">
              <BookOpen size={14} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <p>{proof.rule}</p>
            </div>
          )}

          {proof.formula && (
            <div className="p-3 rounded-lg bg-slate-900 dark:bg-[#0B0B0E] border border-slate-800 dark:border-white/[0.08] text-sky-300 font-mono text-[11px] sm:text-xs overflow-x-auto">
              <span className="text-[9px] uppercase tracking-widest text-slate-400 block mb-1 font-sans font-bold">
                How It Adds Up
              </span>
              {proof.formula}
            </div>
          )}

          {proof.steps?.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Step-by-Step Story
              </div>
              <div className="divide-y divide-slate-200 dark:divide-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden">
                {proof.steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-white dark:bg-[#18181D] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                        {step.label}
                      </span>
                      {step.detail && (
                        <span className="text-[11px] text-slate-500 dark:text-zinc-400 block mt-0.5 break-words">
                          {step.detail}
                        </span>
                      )}
                    </div>
                    <span className="font-extrabold text-sky-700 dark:text-sky-300 tabular-nums shrink-0 sm:text-right">
                      {step.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {proof.auditTable && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {proof.auditTable.title || "Milestone Checkpoints"}
              </div>
              <div className="overflow-x-auto border border-slate-200 dark:border-white/[0.08] rounded-xl">
                <table className="w-full text-left border-collapse text-[11px] tabular-nums">
                  <thead className="bg-slate-100 dark:bg-[#111114] border-b border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-bold">
                    <tr>
                      {proof.auditTable.headers.map((h, i) => (
                        <th key={i} className={`py-2 px-2.5 ${i === proof.auditTable.headers.length - 1 ? "text-right" : ""}`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                    {proof.auditTable.rows.map((r, rIdx) => (
                      <tr key={rIdx} className="bg-white dark:bg-[#18181D]">
                        {r.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2 px-2.5 ${
                              cIdx === r.length - 1
                                ? "text-right font-extrabold text-slate-900 dark:text-zinc-100"
                                : "text-slate-600 dark:text-zinc-300"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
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

export const MobileLiveSummaryStrip = ({
  onScrollToBreakdown,
  isCompareMode = false,
  compareLeft,
  compareRight,
  title,
  heroValue,
  badgeText,
  kpis = [],
}) => (
  <div className="xl:hidden pb-3 pt-0.5 border-b border-slate-200/80 dark:border-white/[0.08] space-y-1.5 tabular-nums">
    {isCompareMode && compareLeft && compareRight ? (
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400 truncate">
              {compareLeft.label}
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-zinc-100 truncate">
              {compareLeft.value}
            </div>
          </div>
          <span className="text-[11px] font-bold text-slate-400 shrink-0">vs</span>
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400 truncate">
              {compareRight.label}
            </div>
            <div className="text-lg font-black text-slate-900 dark:text-zinc-100 truncate">
              {compareRight.value}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onScrollToBreakdown}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 shrink-0 cursor-pointer py-1"
        >
          <span>Breakdown</span>
          <ArrowDown size={12} />
        </button>
      </div>
    ) : (
      <>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
            {title}
          </span>
          <button
            type="button"
            onClick={onScrollToBreakdown}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 shrink-0 cursor-pointer"
          >
            <span>Breakdown</span>
            <ArrowDown size={11} />
          </button>
        </div>
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
              {heroValue}
            </span>
            {badgeText && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                {badgeText}
              </span>
            )}
          </div>
          {kpis.length > 0 && (
            <div className="flex items-center gap-3 text-xs flex-wrap">
              {kpis.slice(0, 2).map((kpi, idx) => (
                <span key={idx} className={kpi.labelClass || "text-slate-500 dark:text-zinc-400"}>
                  {kpi.label ? `${kpi.label}: ` : ""}
                  <strong className={kpi.valueClass || "text-slate-800 dark:text-zinc-200"}>
                    {kpi.value}
                  </strong>
                </span>
              ))}
            </div>
          )}
        </div>
      </>
    )}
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
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
              <Icon size={13} />
              <span>{item.title}</span>
            </div>
            {item.onProof && <ProofTriggerButton size="xs" onClick={item.onProof} label={`Proof: ${item.title}`} />}
          </div>
          <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{item.body}</p>
        </div>
      );
    })}
  </div>
);

export const FdBenchmarkCards = ({
  fdRate,
  taxSlab,
  inflationRate,
  result,
  productLabel = "Mutual Fund SIP",
  shortLabel = "SIP",
  proofs = {},
}) => {
  const preDiff =
    result.sipOverFdPreEdge ??
    Math.round((result.futureValue || 0) - (result.fdPreTaxValue || 0));
  const postDiff =
    result.sipOverFdEdge ??
    Math.round((result.postTaxValue || 0) - (result.fdFutureValue || 0));

  const benchmarkRows = [
    {
      key: "preTax",
      label: "Pre-Tax Maturity",
      fd: formatINRCompact(result.fdPreTaxValue),
      mf: formatINRCompact(result.futureValue),
      edge: preDiff >= 0 ? `+${formatINRCompact(preDiff)}` : `-${formatINRCompact(Math.abs(preDiff))}`,
      onProof: proofs.preTax,
    },
    {
      key: "postTax",
      label: `Post-Tax In-Hand (${taxSlab}% slab vs. 12.5% LTCG)`,
      mobileLabel: `Post-Tax (${taxSlab}% vs. 12.5% LTCG)`,
      fd: formatINRCompact(result.fdFutureValue),
      mf: formatINRCompact(result.postTaxValue),
      edge: postDiff >= 0 ? `+${formatINRCompact(postDiff)}` : `-${formatINRCompact(Math.abs(postDiff))}`,
      highlight: true,
      onProof: proofs.postTax,
    },
    {
      key: "purchasingPower",
      label: `Today's Purchasing Power (@ ${inflationRate}% inf.)`,
      mobileLabel: `Purchasing Power (@ ${inflationRate}% inf.)`,
      fd: formatINRCompact(result.fdRealPostTaxValue),
      mf: formatINRCompact(result.inflationAdjustedValue),
      edge: null,
      desktopNote: "Inflation-adjusted",
      onProof: proofs.purchasingPower,
    },
  ];

  return (
    <>
      <div className="sm:hidden border-y border-slate-200 dark:border-white/[0.08] divide-y divide-slate-200/80 dark:divide-white/[0.06] tabular-nums">
        {benchmarkRows.map((row) => (
          <div key={row.key} className={`py-2.5 space-y-1.5 ${row.highlight ? "bg-sky-50/40 dark:bg-sky-400/[0.06] -mx-1 px-1 rounded" : ""}`}>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={row.highlight ? "font-extrabold text-slate-900 dark:text-zinc-100" : "font-semibold text-slate-600 dark:text-zinc-300"}>
                  {row.mobileLabel || row.label}
                </span>
                {row.onProof && <ProofTriggerButton size="xs" onClick={row.onProof} label={`Proof: ${row.label}`} />}
              </div>
              {row.edge && (
                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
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
            {benchmarkRows.map((row) => (
              <tr key={row.key} className={row.highlight ? "bg-sky-50/40 dark:bg-sky-400/[0.06]" : ""}>
                <td className={`py-2 px-3 ${row.highlight ? "py-2.5 font-bold text-slate-800 dark:text-zinc-100" : "font-medium text-slate-600 dark:text-zinc-300"}`}>
                  <div className="inline-flex items-center gap-1.5">
                    <span>{row.label}</span>
                    {row.onProof && <ProofTriggerButton size="xs" onClick={row.onProof} label={`Proof: ${row.label}`} />}
                  </div>
                </td>
                <td className={`py-2 px-3 ${row.highlight ? "py-2.5 font-bold text-amber-700 dark:text-amber-300" : "font-bold dark:text-zinc-200"}`}>
                  {row.fd}
                </td>
                <td className={`py-2 px-3 ${row.highlight ? "py-2.5 font-extrabold text-sky-700 dark:text-sky-300" : "font-bold text-slate-900 dark:text-zinc-100"}`}>
                  {row.mf}
                </td>
                <td className="py-2 px-3 text-right">
                  {row.edge ? (
                    <span className={row.highlight ? "font-extrabold text-emerald-700 dark:text-emerald-300" : "font-semibold text-emerald-600 dark:text-emerald-400"}>
                      {row.edge}
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 dark:text-zinc-500">{row.desktopNote}</span>
                  )}
                </td>
              </tr>
            ))}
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

export const HeroResultBanner = ({
  badgeIcon: BadgeIcon = TrendingUp,
  badgeText,
  futureValue,
  onHeroProof,
  kpis = [],
  splitBar,
  subtitleNote,
}) => (
  <div className="rounded-xl bg-gradient-to-br from-sky-50/70 via-slate-50/80 to-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:via-[#151519] dark:to-[#121215] border border-sky-200/70 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] p-3.5 sm:p-5 space-y-3 sm:space-y-4">
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 text-[10px] font-extrabold uppercase tracking-wider">
          <BadgeIcon size={12} />
          <span>{badgeText}</span>
        </div>
        {onHeroProof && <ProofTriggerButton onClick={onHeroProof} label="Show calculation proof" />}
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
            <div className="flex items-center justify-between gap-1">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block truncate">
                {kpi.label}
              </span>
              {kpi.onProof && <ProofTriggerButton size="xs" onClick={kpi.onProof} label={`Proof: ${kpi.label}`} />}
            </div>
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

export const AddonTogglePill = ({ active, onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs sm:text-[11px] font-bold border transition-all cursor-pointer ${
      active
        ? "bg-sky-600 text-white border-sky-600"
        : "bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-sky-400"
    }`}
  >
    {active ? <Check size={11} /> : <Plus size={11} />}
    <span>{label}</span>
  </button>
);

export const StoryHeaderBar = ({ badge, rightSlot }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
    <div className="flex items-center gap-2">
      <Sparkles size={13} className="text-sky-600 dark:text-sky-400" />
      <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 dark:text-sky-400">
        {badge}
      </span>
    </div>
    {rightSlot}
  </div>
);

const BADGE_TONES = {
  emerald:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
  amber: "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/25",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
};

export const StoryHeroSection = ({
  headline,
  heroValue,
  badge,
  howMathWorksLabel = "How the math works",
  onShowMath,
  breakdownStrip,
  splitBar,
}) => {
  const BadgeIcon = badge?.icon;
  const badgeToneClass = BADGE_TONES[badge?.tone || "emerald"] || BADGE_TONES.emerald;

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          {headline && (
            <p className="text-[15px] sm:text-base font-semibold text-slate-700 dark:text-zinc-200 leading-relaxed">
              {headline}
            </p>
          )}
          <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5 tabular-nums">
            <span className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
              {heroValue}
            </span>
            {badge?.text && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-extrabold border ${badgeToneClass}`}
              >
                {BadgeIcon && <BadgeIcon size={12} />}
                <span>{badge.text}</span>
              </span>
            )}
          </div>
        </div>

        {onShowMath && (
          <button
            type="button"
            onClick={onShowMath}
            className="w-full sm:w-auto self-start sm:self-end inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-lg text-[13px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] hover:bg-sky-100 dark:hover:bg-sky-400/[0.15] border border-sky-200/80 dark:border-sky-400/25 transition-colors cursor-pointer shrink-0"
          >
            <Calculator size={15} />
            <span>{howMathWorksLabel}</span>
          </button>
        )}
      </div>

      {breakdownStrip}

      {splitBar && (
        <div className="space-y-1.5 pt-1">
          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex p-0.5 border border-slate-200/80 dark:border-white/[0.08]">
            <div
              style={{ width: `${splitBar.leftPct}%` }}
              className={`h-full ${
                splitBar.leftBarClass || "bg-slate-500 dark:bg-zinc-400"
              } rounded-l-full transition-all duration-300`}
            />
            <div
              style={{ width: `${splitBar.rightPct}%` }}
              className={`h-full ${
                splitBar.rightBarClass || "bg-gradient-to-r from-sky-500 to-emerald-500"
              } rounded-r-full transition-all duration-300`}
            />
          </div>
          <div className="flex items-center justify-between text-[13px] font-bold tabular-nums gap-2">
            <span className="text-slate-600 dark:text-zinc-300">
              {splitBar.leftLabel}:{" "}
              <strong className="text-slate-900 dark:text-white">{splitBar.leftValue}</strong>{" "}
              ({splitBar.leftPct}%)
            </span>
            <span className={splitBar.rightTextClass || "text-emerald-700 dark:text-emerald-400"}>
              {splitBar.rightLabel}: <strong>{splitBar.rightValue}</strong> ({splitBar.rightPct}%)
            </span>
          </div>
        </div>
      )}
    </section>
  );
};

const CHAPTER_THEMES = [
  {
    dot: "bg-slate-700 dark:bg-zinc-300",
    tag: "text-slate-400 dark:text-zinc-400",
    amount: "text-slate-900 dark:text-white",
  },
  {
    dot: "bg-emerald-500",
    tag: "text-emerald-600 dark:text-emerald-400",
    amount: "text-emerald-600 dark:text-emerald-400",
  },
  {
    dot: "bg-sky-500",
    tag: "text-sky-600 dark:text-sky-400",
    amount: "text-sky-700 dark:text-sky-300",
  },
];

export const StoryChaptersTimeline = ({ chapters = [] }) => (
  <section className="relative pl-5 sm:pl-6 border-l-2 border-slate-200 dark:border-white/[0.12] space-y-4 py-1">
    {chapters.map((ch, idx) => {
      const theme = CHAPTER_THEMES[idx % CHAPTER_THEMES.length];
      return (
        <div key={idx} className="relative">
          <span
            className={`absolute -left-[27px] sm:-left-[31px] top-1 w-3.5 h-3.5 rounded-full ${
              ch.dotClass || theme.dot
            } ring-4 ring-white dark:ring-[#121215]`}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider block ${
                  ch.tagClass || theme.tag
                }`}
              >
                {ch.tag}
              </span>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">
                {ch.title}
              </h4>
            </div>
            {ch.amount && (
              <span
                className={`text-base sm:text-lg font-black tabular-nums ${
                  ch.amountClass || theme.amount
                }`}
              >
                {ch.amount}
              </span>
            )}
          </div>
          {ch.body && (
            <p className="text-xs text-slate-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
              {ch.body}
            </p>
          )}
        </div>
      );
    })}
  </section>
);

export const TwoPlanComparisonCards = ({
  headline,
  subNote,
  plans = [],
  activePlanSlot,
  onSelectSlot,
  howMathWorksLabel,
  onShowMath,
}) => (
  <section className="space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 leading-snug">
          {headline}
        </p>
        {subNote && <p className="text-xs text-slate-500 dark:text-zinc-400">{subNote}</p>}
      </div>
      {onShowMath && (
        <button
          type="button"
          onClick={onShowMath}
          className="self-start sm:self-end inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] hover:bg-sky-100 dark:hover:bg-sky-400/[0.15] border border-sky-200/80 dark:border-sky-400/25 transition-colors cursor-pointer shrink-0"
        >
          <Calculator size={13} />
          <span>{howMathWorksLabel || "How the math works"}</span>
        </button>
      )}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 tabular-nums">
      {plans.map((p) => (
        <div
          key={p.slot}
          onClick={() => onSelectSlot(p.slot)}
          className={`rounded-xl bg-slate-50/70 dark:bg-white/[0.03] border p-4 space-y-3 cursor-pointer transition-all ${
            activePlanSlot === p.slot
              ? p.slot === 1
                ? "border-indigo-500 ring-2 ring-indigo-500/15"
                : "border-sky-500 ring-2 ring-sky-500/15"
              : "border-slate-200 dark:border-white/[0.1]"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-extrabold uppercase tracking-wider ${
                p.slot === 1
                  ? "text-indigo-700 dark:text-indigo-300"
                  : "text-sky-700 dark:text-sky-300"
              }`}
            >
              {p.name}
            </span>
            {p.isWinner && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <Trophy size={10} />
                {p.winnerBadgeText || "Higher Wealth"}
              </span>
            )}
          </div>

          <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">{p.summary}</p>

          <div className="pt-1 border-t border-slate-200/80 dark:border-white/[0.08]">
            <div className="text-[10px] font-bold uppercase text-slate-400">{p.metricLabel}</div>
            <div className="text-2xl font-black text-slate-950 dark:text-white mt-0.5">
              {p.metricValue}
              {p.metricBadge && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 ml-2">
                  {p.metricBadge}
                </span>
              )}
            </div>
            {p.subNote && (
              <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
                {p.subNote}
              </div>
            )}
          </div>

          {p.stats?.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] text-[11px]">
              {p.stats.map((st, sIdx) => (
                <div key={sIdx} className="min-w-0">
                  <span className="text-slate-400 block text-[10px] truncate">{st.label}</span>
                  <strong className={st.valueClass || "text-slate-800 dark:text-zinc-200"}>
                    {st.value}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  </section>
);

const KPI_CARD_TONES = {
  neutral: {
    box: "bg-slate-50/90 dark:bg-white/[0.03] border-slate-200/90 dark:border-white/[0.09]",
    label: "text-slate-500 dark:text-zinc-400",
    value: "text-slate-950 dark:text-white",
  },
  emerald: {
    box: "bg-emerald-50/50 dark:bg-emerald-500/[0.05] border-emerald-200/80 dark:border-emerald-500/20",
    label: "text-emerald-700 dark:text-emerald-400",
    value: "text-emerald-700 dark:text-emerald-300",
  },
  sky: {
    box: "bg-sky-50/50 dark:bg-sky-500/[0.05] border-sky-200/80 dark:border-sky-500/20",
    label: "text-sky-700 dark:text-sky-400",
    value: "text-sky-800 dark:text-sky-300",
  },
};

export const KpiSummaryStrip = ({ items = [] }) => (
  <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
    {items.map((item, idx) => {
      const tone = KPI_CARD_TONES[item.tone || "neutral"] || KPI_CARD_TONES.neutral;
      return (
        <div key={idx} className={`rounded-xl border px-4 py-3.5 space-y-1 ${tone.box}`}>
          <span className={`text-[11px] font-extrabold uppercase tracking-wider block ${tone.label}`}>
            {item.label}
          </span>
          <div className={`text-xl sm:text-2xl font-black leading-tight ${tone.value}`}>
            {item.value}
          </div>
          {item.sub && (
            <p className="text-[13px] text-slate-700 dark:text-zinc-300 leading-snug">{item.sub}</p>
          )}
        </div>
      );
    })}
  </section>
);

export const ClientTalkingPoints = ({ label, items = [], activeKey, onToggle }) => {
  const selected = activeKey ? items.find((i) => i.key === activeKey) : null;
  return (
    <div className="space-y-2.5 pt-1">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isOpen = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onToggle(isOpen ? null : item.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-bold border transition-all cursor-pointer tabular-nums ${
                isOpen
                  ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                  : "bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-zinc-200 border-slate-200/90 dark:border-white/[0.1] hover:border-sky-400 hover:bg-sky-50/60 dark:hover:bg-sky-400/[0.08]"
              }`}
            >
              {Icon && <Icon size={14} />}
              <span>{item.pillLabel}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="rounded-xl bg-sky-50/70 dark:bg-sky-500/[0.07] border border-sky-200/80 dark:border-sky-400/20 px-4 py-3 text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
          <strong className="font-bold text-slate-900 dark:text-white mr-1.5">{selected.title}:</strong>
          {selected.body}
        </div>
      )}
    </div>
  );
};

export const CalculatorRangeStyles = () => (
  <style>{`
    .sip-pro-range::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 15px;
      height: 15px;
      border-radius: 9999px;
      background: #ffffff;
      border: 2px solid #0284c7;
      box-shadow: 0 1px 3px rgba(2, 132, 199, 0.35);
      cursor: pointer;
      transition: transform 0.12s ease;
    }
    .sip-pro-range::-webkit-slider-thumb:hover {
      transform: scale(1.12);
    }
    .sip-pro-range::-moz-range-thumb {
      width: 15px;
      height: 15px;
      border-radius: 9999px;
      background: #ffffff;
      border: 2px solid #0284c7;
      box-shadow: 0 1px 3px rgba(2, 132, 199, 0.35);
      cursor: pointer;
    }
  `}</style>
);

export const CleanSlider = ({
  id,
  label,
  value,
  min,
  max,
  step,
  prefix = "",
  suffix = "",
  presets = [],
  onChange,
}) => {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-slate-700 dark:text-slate-200"
        >
          {label}
        </label>
        <div className="flex items-center border-b border-slate-300 dark:border-white/20 focus-within:border-sky-600 px-1 py-0.5 transition-colors">
          {prefix && (
            <span className="text-xs font-bold text-slate-400 mr-1">{prefix}</span>
          )}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(Math.max(0, v));
            }}
            className="w-24 text-right text-sm font-extrabold tabular-nums text-slate-900 dark:text-white bg-transparent outline-none"
          />
          {suffix && (
            <span className="text-xs font-bold text-slate-400 ml-1">{suffix}</span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #0284c7 0%, #0284c7 ${pct}%, rgba(148,163,184,0.22) ${pct}%, rgba(148,163,184,0.22) 100%)`,
        }}
        className="w-full h-1 rounded-full appearance-none cursor-pointer sip-pro-range"
      />

      {presets.length > 0 && (
        <div className="flex flex-wrap gap-3 pt-0.5">
          {presets.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              className={`text-[11px] font-bold transition-colors cursor-pointer ${
                value === p.value
                  ? "text-sky-600 dark:text-sky-400 underline underline-offset-4"
                  : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const InlineToggleRow = ({ label, description, active, onToggle, children }) => (
  <div className="py-3">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
    >
      <div className="min-w-0">
        <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 transition-colors block">
          {label}
        </span>
        {description && (
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block leading-snug mt-0.5">
            {description}
          </span>
        )}
      </div>
      <div
        className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
          active ? "bg-sky-600" : "bg-slate-200 dark:bg-white/15"
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
            active ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </div>
    </button>
    {active && children && (
      <div className="mt-3 pl-3.5 border-l-2 border-sky-500/70 space-y-3">
        {children}
      </div>
    )}
  </div>
);

export const ExploreDeeperTabs = ({ tabs, activeTab, onToggle }) => (
  <div className="space-y-2.5">
    <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
      3 · Explore Deeper
    </span>

    <div className="grid grid-cols-2 gap-2 sm:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onToggle(tab.id)}
            className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold text-left transition-all cursor-pointer active:scale-[0.98] ${
              isActive
                ? "bg-sky-50/90 dark:bg-sky-500/10 border-sky-500/70 dark:border-sky-400/50 text-sky-700 dark:text-sky-300 shadow-2xs"
                : "bg-slate-50/70 dark:bg-white/[0.03] border-slate-200/90 dark:border-white/[0.09] text-slate-700 dark:text-zinc-200 hover:border-slate-300"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              {Icon && (
                <Icon
                  size={14}
                  className={`shrink-0 ${
                    isActive ? "text-sky-600 dark:text-sky-400" : "text-slate-400"
                  }`}
                />
              )}
              <span className="truncate">{tab.label}</span>
            </span>
            <ChevronDown
              size={13}
              className={`shrink-0 transition-transform ${
                isActive ? "rotate-180 text-sky-600 dark:text-sky-400" : "text-slate-400"
              }`}
            />
          </button>
        );
      })}
    </div>

    <div className="hidden sm:flex items-center gap-4 xl:gap-5 text-[11px] xl:text-xs font-bold border-b border-slate-100 dark:border-white/[0.06] overflow-x-auto no-scrollbar">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onToggle(tab.id)}
            className={`inline-flex items-center gap-1.5 pb-2.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              isActive
                ? "border-sky-600 text-sky-600 dark:text-sky-400"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            {Icon && <Icon size={13} />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  </div>
);