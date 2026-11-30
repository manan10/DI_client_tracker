import React, { useState, useMemo, useEffect } from "react";
import {
  Repeat,
  Scale,
  X,
  Lightbulb,
  TrendingUp,
  Wallet,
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
import { computeEquityMfPostTax, formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TaxTreatmentSwitch,
  TwoPlanSelectorDrawer,
  TwoPlanScorecard,
  AdvisoryInsightsGrid,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    lumpsumLabel: "Initial Lumpsum (Source Fund)",
    lumpsumTip: "Total upfront capital parked in a low-volatility Liquid/Arbitrage fund.",
    transferLabel: "Starting Monthly Transfer (STP)",
    transferTip: "Amount shifted systematically each month into the Target Equity fund.",
    stepUpLabel: "Annual STP Step-Up (%)",
    stepUpTip: "Increase your monthly transfer every year (0% = fixed monthly STP).",
    stepUpLiveHint: (start, end, yrs) => `Transfer grows ${start} → ${end}/mo by Yr ${yrs}`,
    stepUpZeroHint: "Fixed monthly transfer (0% annual step-up)",
    tenureLabel: "STP Transfer Duration",
    tenureTip: "Horizon over which source capital shifts & equity compounds.",
    sourceReturnLabel: "Source Return (Liquid %)",
    sourceReturnTip: "Conservative annual return on the Liquid/Arbitrage source fund.",
    targetReturnLabel: "Target Equity Return (%)",
    targetReturnTip: "Expected annual return on the Target Equity mutual fund.",
    resultHeader: "Projected STP Wealth & Insights",
    heroTitlePre: "Combined Final Portfolio",
    heroTitlePost: "Net Post-Tax Portfolio",
    sourceLeftLabel: "Source Left",
    targetFinalLabel: "Target Equity",
    totalGainLabelPre: "Total Gain",
    totalGainLabelPost: "Net Gain",
    depletionNote: (yr) => `Source finishes transferring in Yr ${yr}`,
    takeawaySentence: (lumpsum, monthly, yrs, targetVal, sourceVal, totalVal, gain, isPost) =>
      `Parking ${lumpsum} in Liquid and shifting ${monthly}/mo into Equity over ${yrs} yrs builds ${targetVal} in Equity + ${sourceVal} in Source — totaling ${totalVal} (${gain} ${isPost ? "post-tax " : ""}gain).`,
    insightPaceTitle: "Transfer Completion",
    insightPaceBody: (depletedYr, pctShifted) =>
      depletedYr
        ? `Source fund fully transfers into Equity by Year ${depletedYr}, maximizing compounding time.`
        : `${pctShifted}% of initial capital shifted into Equity over the tenure.`,
    insightMixTitle: "Equity Share",
    insightMixBody: (equityPct, targetVal) =>
      `${equityPct}% of your final portfolio (${targetVal}) is compounding in high-growth Equity.`,
    insightSpreadTitle: "Return Spread Alpha",
    insightSpreadBody: (spread, stepUp) =>
      `A +${spread}% return spread (Target minus Source)${stepUp > 0 ? ` boosted by ${stepUp}%/yr step-up` : ""} drives portfolio outperformance.`,
    chartTitle: "Source vs. Target Portfolio Trajectory",
    chartSub: "Watch capital shift from Source Liquid into Target Equity compounding",
    legendCombined: "Combined Value",
    legendTarget: "Target Equity",
    legendSource: "Source Liquid",
    depletedMarker: (yr) => `Yr ${yr}: 100% Shifted`,
    viewChart: "Transfer Chart",
    colMonthlyStp: "Monthly STP",
    colTransferred: "Total Shifted",
    colSourceBal: "Source Bal.",
    colTargetBal: "Equity Bal.",
    colCombined: "Combined",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Source fund finishes transferring completely into Equity.`
        : "Tip: Capital steadily shifts from Source Debt into Target Equity each month.",
    waIntro: (isStepUp) =>
      `Here is your personalized *${isStepUp ? "Step-Up STP" : "Systematic Transfer Plan (STP)"} Illustration* prepared by *Dalal Investments*:`,
    waLumpsum: "Initial Lumpsum Parked",
    waMonthlyStp: "Starting Monthly Transfer",
    waStepUp: "Annual STP Step-Up",
    waDuration: "Transfer Horizon",
    waRates: "Source / Target Rates",
    waTargetVal: "Target Equity Value",
    waSourceVal: "Remaining Source Balance",
    waTotalGain: "Total Wealth Gained",
    waTotal: "Combined Portfolio Value",
    pdfTitle: "Systematic Transfer Plan (STP) Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    lumpsumLabel: "शुरुआती एकमुश्त राशि (Source)",
    lumpsumTip: "सुरक्षित लिक्विड/आर्बिट्राज फंड में रखी गई शुरुआती पूंजी।",
    transferLabel: "शुरुआती मासिक ट्रांसफर (STP)",
    transferTip: "हर महीने सोर्स फंड से टारगेट इक्विटी में जाने वाली राशि।",
    stepUpLabel: "सालाना STP स्टेप-अप (%)",
    stepUpTip: "हर साल मासिक ट्रांसफर राशि बढ़ाएं (0% = समान)।",
    stepUpLiveHint: (start, end, yrs) => `वर्ष ${yrs} तक ट्रांसफर ${start} → ${end}/माह`,
    stepUpZeroHint: "समान मासिक ट्रांसफर (0% बढ़ोतरी)",
    tenureLabel: "STP ट्रांसफर अवधि",
    tenureTip: "कितने वर्षों में पूंजी शिफ्ट होकर इक्विटी में बढ़ेगी।",
    sourceReturnLabel: "सोर्स रिटर्न (लिक्विड %)",
    sourceReturnTip: "लिक्विड/आर्बिट्राज फंड पर अपेक्षित वार्षिक रिटर्न।",
    targetReturnLabel: "टारगेट इक्विटी रिटर्न (%)",
    targetReturnTip: "टारगेट इक्विटी म्यूचुअल फंड पर अनुमानित रिटर्न।",
    resultHeader: "अनुमानित STP वेल्थ और विश्लेषण",
    heroTitlePre: "कुल संयुक्त पोर्टफोलियो",
    heroTitlePost: "पोस्ट-टैक्स संयुक्त पोर्टफोलियो",
    sourceLeftLabel: "सोर्स में शेष",
    targetFinalLabel: "टारगेट इक्विटी",
    totalGainLabelPre: "कुल लाभ",
    totalGainLabelPost: "शुद्ध लाभ",
    depletionNote: (yr) => `वर्ष ${yr} में सोर्स पूरी तरह शिफ्ट`,
    takeawaySentence: (lumpsum, monthly, yrs, targetVal, sourceVal, totalVal, gain, isPost) =>
      `${lumpsum} को लिक्विड फंड में रखकर ${yrs} साल तक ${monthly}/माह इक्विटी में ट्रांसफर करने से ${targetVal} इक्विटी + ${sourceVal} सोर्स बनता है — कुल ${totalVal} (${gain} ${isPost ? "पोस्ट-टैक्स " : ""}लाभ)।`,
    insightPaceTitle: "ट्रांसफर पूर्णता",
    insightPaceBody: (depletedYr, pctShifted) =>
      depletedYr
        ? `वर्ष ${depletedYr} तक पूरा सोर्स फंड इक्विटी में शिफ्ट हो जाता है।`
        : `अवधि में शुरुआती पूंजी का ${pctShifted}% हिस्सा इक्विटी में शिफ्ट होता है।`,
    insightMixTitle: "इक्विटी हिस्सा",
    insightMixBody: (equityPct, targetVal) =>
      `आपके अंतिम पोर्टफोलियो का ${equityPct}% (${targetVal}) इक्विटी में बढ़ रहा है।`,
    insightSpreadTitle: "रिटर्न स्प्रेड बढ़त",
    insightSpreadBody: (spread, stepUp) =>
      `+${spread}% रिटर्न अंतर (टारगेट बनाम सोर्स)${stepUp > 0 ? ` और ${stepUp}%/वर्ष स्टेप-अप` : ""} अतिरिक्त वेल्थ बनाता है।`,
    chartTitle: "सोर्स बनाम टारगेट पोर्टफोलियो ग्राफ",
    chartSub: "देखें कि पैसा सोर्स से निकलकर इक्विटी में कैसे बढ़ता है",
    legendCombined: "संयुक्त वैल्यू",
    legendTarget: "टारगेट इक्विटी",
    legendSource: "सोर्स लिक्विड",
    depletedMarker: (yr) => `वर्ष ${yr}: 100% शिफ्ट`,
    viewChart: "ट्रांसफर चार्ट",
    colMonthlyStp: "मासिक STP",
    colTransferred: "कुल ट्रांसफर",
    colSourceBal: "सोर्स शेष",
    colTargetBal: "इक्विटी वैल्यू",
    colCombined: "कुल वैल्यू",
    tableInsightBanner: (yr) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): सोर्स फंड पूरी तरह इक्विटी में ट्रांसफर हो जाता है।`
        : "सुझाव: हर महीने पूंजी सोर्स डेट से टारगेट इक्विटी में शिफ्ट होती है।",
    waIntro: (isStepUp) =>
      `*Dalal Investments* की ओर से आपका *${isStepUp ? "स्टेप-अप STP" : "सिस्टमैटिक ट्रांसफर प्लान (STP)"}* नीचे प्रस्तुत है:`,
    waLumpsum: "शुरुआती एकमुश्त राशि",
    waMonthlyStp: "शुरुआती मासिक ट्रांसफर",
    waStepUp: "सालाना STP स्टेप-अप",
    waDuration: "ट्रांसफर अवधि",
    waRates: "सोर्स / टारगेट दरें",
    waTargetVal: "टारगेट इक्विटी वैल्यू",
    waSourceVal: "शेष सोर्स बैलेंस",
    waTotalGain: "कुल अर्जित मुनाफा",
    waTotal: "कुल संयुक्त पोर्टफोलियो",
    pdfTitle: "सिस्टमैटिक ट्रांसफर प्लान (STP) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    lumpsumLabel: "શરૂઆતની એકસાથે રકમ (Source)",
    lumpsumTip: "સુરક્ષિત લિક્વિડ/આર્બિટ્રાજ ફંડમાં રાખેલી શરૂઆતની મૂડી.",
    transferLabel: "શરૂઆતનું માસિક ટ્રાન્સફર (STP)",
    transferTip: "દર મહિને સોર્સ ફંડમાંથી ટાર્ગેટ ઇક્વિટીમાં જતી રકમ.",
    stepUpLabel: "વાર્ષિક STP સ્ટેપ-અપ (%)",
    stepUpTip: "દર વર્ષે માસિક ટ્રાન્સફર રકમ વધારો (0% = એકસરખું).",
    stepUpLiveHint: (start, end, yrs) => `વર્ષ ${yrs} સુધીમાં ટ્રાન્સફર ${start} → ${end}/માસ`,
    stepUpZeroHint: "એકસરખું માસિક ટ્રાન્સફર (0% વધારો)",
    tenureLabel: "STP ટ્રાન્સફર સમયગાળો",
    tenureTip: "કેટલા વર્ષમાં મૂડી શિફ્ટ થઈને ઇક્વિટીમાં વધશે.",
    sourceReturnLabel: "સોર્સ વળતર (લિક્વિડ %)",
    sourceReturnTip: "લિક્વિડ/આર્બિટ્રાજ ફંડ પર અપેક્ષિત વાર્ષિક વળતર.",
    targetReturnLabel: "ટાર્ગેટ ઇક્વિટી વળતર (%)",
    targetReturnTip: "ટાર્ગેટ ઇક્વિટી મ્યુચ્યુઅલ ફંડ પર અંદાજિત વળતર.",
    resultHeader: "અંદાજિત STP વેલ્થ અને વિશ્લેષણ",
    heroTitlePre: "કુલ સંયુક્ત પોર્ટફોલિયો",
    heroTitlePost: "પોસ્ટ-ટેક્સ સંયુક્ત પોર્ટફોલિયો",
    sourceLeftLabel: "સોર્સમાં બાકી",
    targetFinalLabel: "ટાર્ગેટ ઇક્વિટી",
    totalGainLabelPre: "કુલ નફો",
    totalGainLabelPost: "ચોખ્ખો નફો",
    depletionNote: (yr) => `વર્ષ ${yr} માં સોર્સ પૂર્ણ શિફ્ટ`,
    takeawaySentence: (lumpsum, monthly, yrs, targetVal, sourceVal, totalVal, gain, isPost) =>
      `${lumpsum} ને લિક્વિડ ફંડમાં રાખી ${yrs} વર્ષ સુધી ${monthly}/માસ ઇક્વિટીમાં ટ્રાન્સફર કરવાથી ${targetVal} ઇક્વિટી + ${sourceVal} સોર્સ બને છે — કુલ ${totalVal} (${gain} ${isPost ? "પોસ્ટ-ટેક્સ " : ""}નફો).`,
    insightPaceTitle: "ટ્રાન્સફર પૂર્ણતા",
    insightPaceBody: (depletedYr, pctShifted) =>
      depletedYr
        ? `વર્ષ ${depletedYr} સુધીમાં પૂરું સોર્સ ફંડ ઇક્વિટીમાં શિફ્ટ થઈ જાય છે.`
        : `સમયગાળામાં શરૂઆતની મૂડીનો ${pctShifted}% હિસ્સો ઇક્વિટીમાં શિફ્ટ થાય છે.`,
    insightMixTitle: "ઇક્વિટી હિસ્સો",
    insightMixBody: (equityPct, targetVal) =>
      `તમારા અંતિમ પોર્ટફોલિયોનો ${equityPct}% (${targetVal}) ઇક્વિટીમાં વધી રહ્યો છે.`,
    insightSpreadTitle: "વળતર સ્પ્રેડ ફાયદો",
    insightSpreadBody: (spread, stepUp) =>
      `+${spread}% વળતર તફાવત (ટાર્ગેટ વિ. સોર્સ)${stepUp > 0 ? ` અને ${stepUp}%/વર્ષ સ્ટેપ-અપ` : ""} વધુ વેલ્થ બનાવે છે.`,
    chartTitle: "સોર્સ વિ. ટાર્ગેટ પોર્ટફોલિયો ગ્રાફ",
    chartSub: "જુઓ કે પૈસા સોર્સમાંથી નીકળી ઇક્વિટીમાં કેવી રીતે વધે છે",
    legendCombined: "સંયુક્ત મૂલ્ય",
    legendTarget: "ટાર્ગેટ ઇક્વિટી",
    legendSource: "સોર્સ લિક્વિડ",
    depletedMarker: (yr) => `વર્ષ ${yr}: 100% શિફ્ટ`,
    viewChart: "ટ્રાન્સફર ચાર્ટ",
    colMonthlyStp: "માસિક STP",
    colTransferred: "કુલ ટ્રાન્સફર",
    colSourceBal: "સોર્સ બાકી",
    colTargetBal: "ઇક્વિટી મૂલ્ય",
    colCombined: "કુલ મૂલ્ય",
    tableInsightBanner: (yr) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): સોર્સ ફંડ સંપૂર્ણપણે ઇક્વિટીમાં ટ્રાન્સફર થઈ જાય છે.`
        : "ટિપ: દર મહિને મૂડી સોર્સ ડેબ્ટમાંથી ટાર્ગેટ ઇક્વિટીમાં શિફ્ટ થાય છે.",
    waIntro: (isStepUp) =>
      `*Dalal Investments* તરફથી તમારો *${isStepUp ? "સ્ટેપ-અપ STP" : "સિસ્ટમેટિક ટ્રાન્સફર પ્લાન (STP)"}* નીચે મુજબ છે:`,
    waLumpsum: "શરૂઆતની એકસાથે રકમ",
    waMonthlyStp: "શરૂઆતનું માસિક ટ્રાન્સફર",
    waStepUp: "વાર્ષિક STP સ્ટેપ-અપ",
    waDuration: "ટ્રાન્સફર સમયગાળો",
    waRates: "સોર્સ / ટાર્ગેટ દરો",
    waTargetVal: "ટાર્ગેટ ઇક્વિટી મૂલ્ય",
    waSourceVal: "બાકી સોર્સ બેલેન્સ",
    waTotalGain: "કુલ મળેલો નફો",
    waTotal: "કુલ સંયુક્ત પોર્ટફોલિયો",
    pdfTitle: "સિસ્ટમેટિક ટ્રાન્સફર પ્લાન (STP) રિપોર્ટ",
  },
};

const DEFAULT_PLAN_1 = {
  initialLumpsum: 1000000,
  monthlyTransfer: 25000,
  stepUpPct: 0,
  years: 5,
  sourceReturn: 6.5,
  targetReturn: 12,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, monthlyTransfer: 40000, stepUpPct: 10 };

function evaluateStpPlan(plan, taxView) {
  const startCap = Math.max(0, Number(plan.initialLumpsum) || 0);
  const startStp = Math.max(0, Number(plan.monthlyTransfer) || 0);
  const step = Number(plan.stepUpPct) || 0;
  const yrs = Math.max(1, Number(plan.years) || 1);
  const rSource = (Number(plan.sourceReturn) || 0) / 100 / 12;
  const rTarget = (Number(plan.targetReturn) || 0) / 100 / 12;

  let sourceBal = startCap;
  let targetBal = 0;
  let totalTransferred = 0;
  let currentStp = startStp;
  let depletedYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    for (let m = 1; m <= 12; m++) {
      sourceBal *= 1 + rSource;
      const actualTransfer = Math.min(sourceBal, currentStp);
      sourceBal -= actualTransfer;
      totalTransferred += actualTransfer;
      targetBal = (targetBal + actualTransfer) * (1 + rTarget);
      if (sourceBal <= 1 && depletedYear === null) {
        depletedYear = yr;
      }
    }

    const grossCombined = Math.round(sourceBal + targetBal);
    const taxRow = computeEquityMfPostTax(grossCombined, startCap, yr);
    const displayEnd = taxView === "post" ? taxRow.postTaxValue : grossCombined;

    yearlySchedule.push({
      year: yr,
      monthlyStp: Math.round(currentStp),
      totalTransferred: Math.round(totalTransferred),
      sourceBalance: Math.round(sourceBal),
      targetBalance: Math.round(targetBal),
      combinedBalance: grossCombined,
      displayEnd,
      totalInvested: Math.round(startCap),
    });

    currentStp *= 1 + step / 100;
  }

  const finalRow = yearlySchedule[yearlySchedule.length - 1];
  const grossFinal = finalRow.combinedBalance;
  const taxFinal = computeEquityMfPostTax(grossFinal, startCap, yrs);
  const activeCorpus = taxView === "post" ? taxFinal.postTaxValue : grossFinal;
  const activeProfit = Math.max(0, activeCorpus - Math.round(startCap));

  return {
    totalInvested: Math.round(startCap),
    initialLumpsum: Math.round(startCap),
    totalTransferred: Math.round(totalTransferred),
    finalSourceBalance: Math.round(sourceBal),
    finalTargetBalance: Math.round(targetBal),
    combinedFinal: grossFinal,
    activeCorpus,
    activeProfit,
    multiplier: startCap > 0 ? (activeCorpus / startCap).toFixed(2) : "1.00",
    finalMonthlyStp: Math.round(startStp * Math.pow(1 + step / 100, Math.max(0, yrs - 1))),
    depletedYear,
    equitySharePct: grossFinal > 0 ? Math.round((targetBal / grossFinal) * 100) : 0,
    shiftedPct: startCap > 0 ? Math.min(100, Math.round((totalTransferred / startCap) * 100)) : 0,
    inflationAdjustedValue: Math.round(activeCorpus / Math.pow(1.06, yrs)),
    yearlySchedule,
  };
}

const CustomStpTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
            {formatINR(row.monthlyStp)}/mo
          </span>
        )}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {isCompareMode ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600 font-semibold">{t.plan1Label}:</span>
              <span className="font-extrabold text-indigo-600">{formatINRCompact(row.plan1Corpus)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-sky-600 font-semibold">{t.plan2Label}:</span>
              <span className="font-extrabold text-sky-600">{formatINRCompact(row.plan2Corpus)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-amber-600">{t.legendSource}:</span>
              <span className="font-bold text-amber-600">{formatINRCompact(row.sourceBalance)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600">{t.legendTarget}:</span>
              <span className="font-bold text-indigo-600">{formatINRCompact(row.targetBalance)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.legendCombined}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.displayEnd)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StpCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [taxView, setTaxView] = useState("pre");

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateStpPlan(plan1, taxView), [plan1, taxView]);
  const result2 = useMemo(() => evaluateStpPlan(plan2, taxView), [plan2, taxView]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const { initialLumpsum, monthlyTransfer, stepUpPct, years, sourceReturn, targetReturn } = activePlanObj;

  const capRatio =
    result.activeCorpus > 0 ? Math.min(100, Math.round((result.totalInvested / result.activeCorpus) * 100)) : 0;
  const gainRatio = 100 - capRatio;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.yearlySchedule.length, result2.yearlySchedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Corpus: result1.yearlySchedule[idx]?.displayEnd ?? null,
      plan2Corpus: result2.yearlySchedule[idx]?.displayEnd ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(() => {
    const spread = Math.max(0, (Number(targetReturn) - Number(sourceReturn)).toFixed(1));
    return [
      {
        icon: Lightbulb,
        title: t.insightPaceTitle,
        body: t.insightPaceBody(result.depletedYear, result.shiftedPct),
      },
      {
        icon: TrendingUp,
        title: t.insightMixTitle,
        body: t.insightMixBody(result.equitySharePct, formatINRCompact(result.finalTargetBalance)),
      },
      {
        icon: Wallet,
        title: t.insightSpreadTitle,
        body: t.insightSpreadBody(spread, stepUpPct),
      },
    ];
  }, [t, result, targetReturn, sourceReturn, stepUpPct]);

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.initialLumpsum),
        formatINR(monthlyTransfer),
        years,
        formatINRCompact(result.finalTargetBalance),
        formatINRCompact(result.finalSourceBalance),
        formatINRCompact(result.activeCorpus),
        formatINRCompact(result.activeProfit),
        taxView === "post"
      ),
    [t, result, monthlyTransfer, years, taxView]
  );

  useEffect(() => {
    const isPost = taxView === "post";
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(stepUpPct > 0)}\n\n` +
      `• ${t.waLumpsum}: *${formatINRCompact(result.initialLumpsum)}*\n` +
      `• ${t.waMonthlyStp}: *${formatINR(monthlyTransfer)}/mo* (+${stepUpPct}%/yr)\n` +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}* (${sourceReturn}% → ${targetReturn}%)\n\n` +
      `📊 *Projected Outcome (${isPost ? t.taxPostLabel : t.taxPreLabel})*\n` +
      `• ${t.waTargetVal}: *${formatINRCompact(result.finalTargetBalance)}*\n` +
      `• ${t.waSourceVal}: *${formatINRCompact(result.finalSourceBalance)}*\n` +
      `• ${t.waTotalGain}: *+${formatINRCompact(result.activeProfit)}*\n` +
      `• *${t.waTotal}: ${formatINRCompact(result.activeCorpus)}* (${result.multiplier}x)\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestones = result.yearlySchedule.map((r) => ({
      year: r.year,
      sip: `${formatINR(r.monthlyStp)}/mo`,
      invested: `Src: ${formatINRCompact(r.sourceBalance)}`,
      profit: `Eq: ${formatINRCompact(r.targetBalance)}`,
      total: formatINRCompact(r.displayEnd),
    }));

    const fullTable = {
      title: `${t.viewTable} (${isPost ? t.taxPostLabel : t.taxPreLabel})`,
      headers: [t.colYear, t.colMonthlyStp, t.colTransferred, t.colSourceBal, t.colTargetBal, t.colCombined],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === result.depletedYear,
        cells: [
          `${t.yrShort} ${row.year}${row.year === result.depletedYear ? " ★" : ""}`,
          `${formatINR(row.monthlyStp)}/mo`,
          formatINRCompact(row.totalTransferred),
          formatINRCompact(row.sourceBalance),
          formatINRCompact(row.targetBalance),
          formatINRCompact(row.displayEnd),
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${years} ${t.yearsUnit} (${sourceReturn}% → ${targetReturn}%)`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waLumpsum, value: formatINRCompact(result.initialLumpsum) },
        { label: t.waMonthlyStp, value: `${formatINR(monthlyTransfer)} (+${stepUpPct}%)` },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
        { label: "Source / Target", value: `${sourceReturn}% / ${targetReturn}%` },
      ],
      highlights: [
        { label: t.targetFinalLabel, sub: `${result.equitySharePct}% equity allocation`, value: formatINRCompact(result.finalTargetBalance) },
        { label: t.sourceLeftLabel, sub: "Remaining in Liquid/Debt", value: formatINRCompact(result.finalSourceBalance) },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `${result.multiplier}x total multiple`, value: formatINRCompact(result.activeCorpus), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: "standard",
        data: result.yearlySchedule.map((r) => ({
          ...r,
          endBalance: r.displayEnd,
          totalInvested: r.targetBalance,
        })),
        showFd: false,
        crossoverYear: result.depletedYear,
        labels: {
          chartTitle: t.chartTitle,
          total: t.legendCombined,
          invested: t.legendTarget,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlyTransfer, stepUpPct, years, sourceReturn, targetReturn,
    taxView, result, advisoryInsights, takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendCombined, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendTarget, textClass: "text-indigo-600 dark:text-indigo-300", dotClass: "bg-indigo-500" },
        { label: t.legendSource, textClass: "text-amber-600 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINRCompact(plan1.initialLumpsum)} • ${formatINR(plan1.monthlyTransfer)}/mo (+${plan1.stepUpPct}%)`;
  const plan2Summary = `${formatINRCompact(plan2.initialLumpsum)} • ${formatINR(plan2.monthlyTransfer)}/mo (+${plan2.stepUpPct}%)`;

  const renderCompareBtn = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 truncate">
        {result.depletedYear ? t.depletionNote(result.depletedYear) : `${result.shiftedPct}% → Equity`}
      </span>
      <button
        type="button"
        onClick={() => {
          setIsCompareMode((prev) => !prev);
          setActivePlanSlot(1);
        }}
        className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-lg sm:rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
          isCompareMode
            ? "bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-950"
            : "text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-400/[0.08]"
        }`}
      >
        {isCompareMode ? <X size={12} /> : <Scale size={12} />}
        <span>{isCompareMode ? t.exitCompareBtn : t.compareTwoPlansBtn}</span>
      </button>
    </div>
  );

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode}
        compareLeft={{ label: "Plan 1", value: formatINRCompact(result1.activeCorpus) }}
        compareRight={{ label: "Plan 2", value: formatINRCompact(result2.activeCorpus) }}
        title={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
        heroValue={formatINRCompact(result.activeCorpus)}
        kpis={[
          { label: t.targetFinalLabel, value: formatINRCompact(result.finalTargetBalance) },
          {
            label: `${taxView === "post" ? t.totalGainLabelPost : t.totalGainLabelPre} (${result.multiplier}x)`,
            value: `+${formatINRCompact(result.activeProfit)}`,
            labelClass: "text-emerald-600 dark:text-emerald-400",
            valueClass: "text-emerald-600 dark:text-emerald-400 font-extrabold",
          },
        ]}
      />

      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] rounded-xl p-3.5 sm:p-5 shadow-2xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] xl:bg-transparent xl:dark:bg-none xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none xl:dark:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="xl:hidden">{renderCompareBtn()}</div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {t.resultHeader}
              </h3>
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            {isCompareMode ? (
              <TwoPlanScorecard
                t={t}
                taxView={taxView}
                inflationRate={6}
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                res1={result1}
                res2={result2}
              />
            ) : (
              <HeroResultBanner
                badgeIcon={Repeat}
                badgeText={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
                futureValue={result.activeCorpus}
                subtitleNote={takeawaySentence}
                kpis={[
                  { label: t.targetFinalLabel, value: formatINRCompact(result.finalTargetBalance), sub: `${result.equitySharePct}% equity` },
                  { label: t.sourceLeftLabel, value: formatINRCompact(result.finalSourceBalance), sub: "In Liquid/Debt" },
                  { label: taxView === "post" ? t.totalGainLabelPost : t.totalGainLabelPre, value: `+${formatINRCompact(result.activeProfit)}`, sub: `${result.multiplier}x multiple` },
                ]}
                splitBar={{
                  leftPct: capRatio,
                  rightPct: gainRatio,
                  leftLabel: "Initial Capital",
                  leftValue: formatINRCompact(result.initialLumpsum),
                  rightLabel: taxView === "post" ? t.totalGainLabelPost : t.totalGainLabelPre,
                  rightValue: `+${formatINRCompact(result.activeProfit)}`,
                }}
              />
            )}
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="hidden xl:block">{renderCompareBtn()}</div>

            {isCompareMode && (
              <TwoPlanSelectorDrawer
                t={t}
                activePlanSlot={activePlanSlot}
                setActivePlanSlot={setActivePlanSlot}
                onCopyPlan1To2={() => {
                  setPlan2({ ...plan1 });
                  setActivePlanSlot(2);
                }}
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                corpus1={result1.activeCorpus}
                corpus2={result2.activeCorpus}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.lumpsumLabel}
                tooltip={t.lumpsumTip}
                value={initialLumpsum}
                onChange={(val) => updateCurrentPlan({ initialLumpsum: val })}
                min={50000}
                max={50000000}
                sliderMax={10000000}
                step={50000}
                prefix="₹"
                quickChips={[
                  { label: "₹5L", value: 500000 },
                  { label: "₹10L", value: 1000000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.transferLabel}
                tooltip={t.transferTip}
                value={monthlyTransfer}
                onChange={(val) => updateCurrentPlan({ monthlyTransfer: val })}
                min={1000}
                max={1000000}
                sliderMax={250000}
                step={1000}
                prefix="₹"
                quickChips={[
                  { label: "₹15k", value: 15000 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
                  { label: "₹1L", value: 100000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.stepUpLabel}
                tooltip={t.stepUpTip}
                value={stepUpPct}
                onChange={(val) => updateCurrentPlan({ stepUpPct: val })}
                min={0}
                max={25}
                step={1}
                suffix="%"
                quickChips={[
                  { label: "0%", value: 0 },
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
                ]}
                footerNote={
                  stepUpPct > 0
                    ? t.stepUpLiveHint(formatINR(monthlyTransfer), formatINR(result.finalMonthlyStp), years)
                    : t.stepUpZeroHint
                }
              />

              <TactileSliderInput
                compact
                label={t.tenureLabel}
                tooltip={t.tenureTip}
                value={years}
                onChange={(val) => updateCurrentPlan({ years: val })}
                min={1}
                max={20}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "3Y", value: 3 },
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.sourceReturnLabel}
                tooltip={t.sourceReturnTip}
                value={sourceReturn}
                onChange={(val) => updateCurrentPlan({ sourceReturn: val })}
                min={4}
                max={10}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "6%", value: 6 },
                  { label: "6.5%", value: 6.5 },
                  { label: "7.5%", value: 7.5 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.targetReturnLabel}
                tooltip={t.targetReturnTip}
                value={targetReturn}
                onChange={(val) => updateCurrentPlan({ targetReturn: val })}
                min={8}
                max={20}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "11%", value: 11 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                ]}
              />
            </div>
          </aside>

          {/* 3. CHART, TABLE & INSIGHTS */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0">
            <ScheduleViewerCard
              chartTitle={t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={t.chartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[210px] sm:h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={isCompareMode ? twoPlanChartData : result.yearlySchedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="stpCombinedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis
                        dataKey="year"
                        tickFormatter={(v) => `${t.yrShort} ${v}`}
                        tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(v) => formatINRCompact(v)}
                        tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        width={54}
                        tickCount={5}
                      />
                      <Tooltip
                        cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }}
                        content={<CustomStpTooltip t={t} isCompareMode={isCompareMode} />}
                      />
                      {!isCompareMode && result.depletedYear && (
                        <ReferenceLine
                          x={result.depletedYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.depletedMarker(result.depletedYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area type="monotone" dataKey="plan1Corpus" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Corpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#stpCombinedGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="displayEnd" stroke="#0284c7" strokeWidth={2.5} fill="url(#stpCombinedGrad)" />
                          <Area type="monotone" dataKey="targetBalance" stroke="#4f46e5" strokeWidth={1.8} fillOpacity={0} />
                          <Area type="monotone" dataKey="sourceBalance" stroke="#d97706" strokeWidth={1.8} strokeDasharray="5 3" fillOpacity={0} />
                        </>
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.depletedYear)}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colSourceBal}</th>
                        <th className="py-2 px-1.5">{t.colTargetBal}</th>
                        <th className="py-2 px-2 text-right">{t.colCombined}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDep = row.year === result.depletedYear;
                        return (
                          <tr key={row.year} className={isDep ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}>
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-zinc-100 block">{t.yrShort} {row.year}{isDep ? " ★" : ""}</span>
                              <span className="text-[10px] text-slate-500 block">{formatINRCompact(row.monthlyStp)}/mo</span>
                            </td>
                            <td className="py-2 px-1.5 text-amber-600 font-semibold">{formatINRCompact(row.sourceBalance)}</td>
                            <td className="py-2 px-1.5 text-indigo-600 font-semibold">{formatINRCompact(row.targetBalance)}</td>
                            <td className="py-2 px-2 text-right font-extrabold text-slate-900 dark:text-zinc-100">{formatINRCompact(row.displayEnd)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Desktop (>= sm) */}
                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colMonthlyStp}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colTransferred}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colSourceBal}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colTargetBal}</th>
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colCombined}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDep = row.year === result.depletedYear;
                        return (
                          <tr key={row.year} className={isDep ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isDep ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 text-sky-700 dark:text-sky-300 font-semibold whitespace-nowrap">{formatINR(row.monthlyStp)}/mo</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.totalTransferred)}</td>
                            <td className="py-2 px-2.5 text-amber-600 font-semibold whitespace-nowrap">{formatINRCompact(row.sourceBalance)}</td>
                            <td className="py-2 px-2.5 text-indigo-600 font-semibold whitespace-nowrap">{formatINRCompact(row.targetBalance)}</td>
                            <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">{formatINRCompact(row.displayEnd)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            />

            <AdvisoryInsightsGrid insights={advisoryInsights} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StpCalculator;
