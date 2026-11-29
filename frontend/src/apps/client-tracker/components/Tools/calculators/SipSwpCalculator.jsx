import React, { useState, useMemo, useEffect } from "react";
import {
  Layers,
  ShieldCheck,
  AlertTriangle,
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
import { calculateSipSwp, formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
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
    phase1Tab: "1. SIP Build",
    phase2Tab: "2. SWP Income",
    sipAmountLabel: "Monthly SIP Amount",
    sipAmountTip: "Monthly investment during your wealth accumulation years.",
    sipStepUpLabel: "Annual SIP Step-Up (%)",
    sipStepUpTip: "Increase SIP yearly as income grows (0% = fixed).",
    sipYearsLabel: "SIP Investing Years",
    sipYearsTip: "Duration of the accumulation phase before withdrawals begin.",
    sipReturnLabel: "SIP Growth Rate (% p.a.)",
    sipReturnTip: "Expected annual return during the equity accumulation phase.",
    swpAmountLabel: "Starting Monthly Withdrawal",
    swpAmountTip: "Initial monthly pension/income withdrawn once SIP ends.",
    swpStepUpLabel: "Annual Withdrawal Increase (%)",
    swpStepUpTip: "Step up monthly payouts yearly to counter inflation (0% = fixed).",
    swpYearsLabel: "Withdrawal Duration",
    swpYearsTip: "Number of years you draw monthly cashflows.",
    swpReturnLabel: "SWP Return Rate (% p.a.)",
    swpReturnTip: "Conservative hybrid return expected during retirement withdrawal.",
    resultHeader: "Build & Withdraw Projections",
    corpusAtSwitchTitle: "Corpus at Switch",
    totalWithdrawnTitle: "Total Withdrawn",
    finalLegacyTitle: "Remaining Legacy Corpus",
    totalPocketInvested: "SIP Put In",
    depletionAlert: (yr) => `Depletes in SWP Yr ${yr} — reduce SWP or extend SIP`,
    sustainableBadge: "Sustainable Full Tenure",
    takeawaySentence: (sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      `Invest ${sipAmt}/mo for ${sipYrs} yrs to build ${builtCorpus}, then draw ${swpAmt}/mo for ${swpYrs} yrs (receiving ${totalWithdrawn} total) and still leave behind ${finalCorpus}.`,
    insightBuildTitle: "Accumulation Multiple",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `Your ${invested} out-of-pocket SIP multiplies ${mult}x to ${switchCorpus} before Phase 2 starts.`,
    insightSustainTitle: "Withdrawal Rate Check",
    insightSustainBody: (ratePct, swpRet) =>
      `Initial annual draw is ${ratePct}% of your switch corpus vs. ${swpRet}% assumed SWP return (≤ 6–7% is safest).`,
    insightTotalTitle: "Total Wealth Created",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `Combines ${totalOut} in cash payouts + ${legacy} legacy corpus = ${totalBenefit} total value.`,
    chartTitle: "2-Phase Wealth Journey (SIP → SWP)",
    chartSub: "Corpus accumulation followed by systematic monthly income",
    legendBalance: "Fund Balance",
    legendInvested: "SIP Put In",
    legendWithdrawn: "SWP Withdrawn",
    switchMarker: (yr) => `Yr ${yr}: SWP Starts`,
    viewChart: "Journey Chart",
    colPhase: "Phase",
    phaseSipTag: "SIP",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "Cashflow/mo",
    colCumInvested: "Total In",
    colCumWithdrawn: "Total Out",
    colEndBalance: "Balance",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `Highlighted Row (Year ${sipYrs}): Transition from SIP to SWP. Note: Corpus depletes in SWP Year ${depletedYr}.`
        : `Highlighted Row (Year ${sipYrs}): Transition point where SIP accumulation switches to SWP income.`,
    metricSwitchCorpus: "Corpus at Switch",
    metricTotalWithdrawn: "Total SWP Withdrawn",
    metricLegacy: "Remaining Legacy Corpus",
    metricTotalValue: "Total Benefit (Out + Legacy)",
    verdictBetter: (planName, diff) =>
      `${planName} delivers ${diff} more in combined total benefit (cash withdrawn + remaining legacy).`,
    waIntro: "Here is your personalized *SIP + SWP (Build & Withdraw) Wealth Plan* prepared by *Dalal Investments*:",
    waPhase1Header: "1️⃣ *Phase 1 — Wealth Creation (SIP)*",
    waSip: "Monthly SIP",
    waSipStepUp: "Annual SIP Step-Up",
    waSipDuration: "SIP Tenure",
    waTotalInvested: "Total SIP Invested",
    waCorpusBuilt: "Corpus Built at Switch",
    waPhase2Header: "2️⃣ *Phase 2 — Monthly Income (SWP)*",
    waSwp: "Starting Monthly Withdrawal",
    waSwpStepUp: "Annual Withdrawal Step-Up",
    waSwpDuration: "Withdrawal Tenure",
    waTotalWithdrawn: "Total Cash Withdrawn",
    waFinalCorpus: "Remaining Legacy Corpus",
    pdfTitle: "SIP + SWP Build & Withdraw Wealth Plan",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    phase1Tab: "1. SIP निर्माण",
    phase2Tab: "2. SWP इनकम",
    sipAmountLabel: "मासिक SIP राशि",
    sipAmountTip: "वेल्थ निर्माण के दौरान हर महीने निवेश की जाने वाली राशि।",
    sipStepUpLabel: "सालाना SIP स्टेप-अप (%)",
    sipStepUpTip: "आय बढ़ने के साथ हर साल SIP बढ़ाएं (0% = समान)।",
    sipYearsLabel: "SIP निवेश के साल",
    sipYearsTip: "निकासी शुरू करने से पहले निवेश की अवधि।",
    sipReturnLabel: "SIP ग्रोथ दर (% p.a.)",
    sipReturnTip: "इक्विटी चरण के दौरान अनुमानित वार्षिक रिटर्न।",
    swpAmountLabel: "शुरुआती मासिक निकासी (SWP)",
    swpAmountTip: "SIP पूरा होने के बाद हर महीने मिलने वाली पेंशन/इनकम।",
    swpStepUpLabel: "सालाना निकासी बढ़ोतरी (%)",
    swpStepUpTip: "महंगाई से बचने के लिए हर साल निकासी बढ़ाएं (0% = समान)।",
    swpYearsLabel: "निकासी की अवधि",
    swpYearsTip: "आप कितने सालों तक मासिक इनकम चाहते हैं।",
    swpReturnLabel: "SWP रिटर्न दर (% p.a.)",
    swpReturnTip: "रिटायरमेंट चरण में हाइब्रिड फंड का अनुमानित रिटर्न।",
    resultHeader: "निवेश और इनकम प्रोजेक्शन",
    corpusAtSwitchTitle: "स्विच पर फंड",
    totalWithdrawnTitle: "कुल निकासी (SWP)",
    finalLegacyTitle: "शेष लीगेसी फंड",
    totalPocketInvested: "कुल SIP निवेश",
    depletionAlert: (yr) => `SWP के ${yr}वें साल में फंड समाप्त — SWP कम करें या SIP बढ़ाएं`,
    sustainableBadge: "पूरी अवधि तक सुरक्षित",
    takeawaySentence: (sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      `${sipYrs} साल तक ${sipAmt}/माह SIP करके ${builtCorpus} बनाएं, फिर ${swpYrs} साल तक ${swpAmt}/माह निकालें (कुल ${totalWithdrawn} पाएं) और ${finalCorpus} शेष रखें।`,
    insightBuildTitle: "निर्माण चरण गुणांक",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `आपका ${invested} का SIP निवेश चरण 2 से पहले ${mult}x बढ़कर ${switchCorpus} हो जाता है।`,
    insightSustainTitle: "निकासी दर जांच",
    insightSustainBody: (ratePct, swpRet) =>
      `शुरुआती सालाना निकासी फंड का ${ratePct}% है (अनुमानित रिटर्न ${swpRet}% — ≤6-7% सुरक्षित है)।`,
    insightTotalTitle: "कुल वेल्थ सृजन",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `${totalOut} कुल नकद इनकम + ${legacy} शेष फंड = ${totalBenefit} कुल लाभ।`,
    chartTitle: "2-चरणीय वेल्थ यात्रा (SIP → SWP)",
    chartSub: "फंड निर्माण और उसके बाद नियमित मासिक इनकम",
    legendBalance: "फंड बैलेंस",
    legendInvested: "कुल SIP निवेश",
    legendWithdrawn: "कुल SWP निकासी",
    switchMarker: (yr) => `वर्ष ${yr}: SWP शुरू`,
    viewChart: "यात्रा चार्ट",
    colPhase: "चरण",
    phaseSipTag: "SIP",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "मासिक राशि",
    colCumInvested: "कुल जमा",
    colCumWithdrawn: "कुल निकासी",
    colEndBalance: "बैलेंस",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `हाइलाइटेड पंक्ति (वर्ष ${sipYrs}): SIP से SWP में बदलाव। ध्यान दें: SWP वर्ष ${depletedYr} में फंड समाप्त होता है।`
        : `हाइलाइटेड पंक्ति (वर्ष ${sipYrs}): यह वह वर्ष है जब निवेश समाप्त होकर मासिक इनकम शुरू होती है।`,
    metricSwitchCorpus: "स्विच पर फंड",
    metricTotalWithdrawn: "कुल SWP निकासी",
    metricLegacy: "शेष लीगेसी फंड",
    metricTotalValue: "कुल लाभ (निकासी + शेष)",
    verdictBetter: (planName, diff) =>
      `${planName} कुल संयुक्त लाभ (निकासी + शेष फंड) में ${diff} अधिक देता है।`,
    waIntro: "*Dalal Investments* की ओर से आपकी *SIP + SWP (निवेश और इनकम) योजना* नीचे प्रस्तुत है:",
    waPhase1Header: "1️⃣ *चरण 1 — फंड निर्माण (SIP)*",
    waSip: "मासिक SIP",
    waSipStepUp: "सालाना SIP स्टेप-अप",
    waSipDuration: "SIP अवधि",
    waTotalInvested: "कुल SIP निवेश",
    waCorpusBuilt: "स्विच पर तैयार फंड",
    waPhase2Header: "2️⃣ *चरण 2 — मासिक इनकम (SWP)*",
    waSwp: "शुरुआती मासिक निकासी",
    waSwpStepUp: "सालाना निकासी बढ़ोतरी",
    waSwpDuration: "निकासी अवधि",
    waTotalWithdrawn: "कुल निकाली गई राशि",
    waFinalCorpus: "अंत में शेष फंड",
    pdfTitle: "SIP + SWP वेल्थ और मासिक इनकम योजना",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    phase1Tab: "1. SIP નિર્માણ",
    phase2Tab: "2. SWP આવક",
    sipAmountLabel: "માસિક SIP રકમ",
    sipAmountTip: "વેલ્થ નિર્માણ દરમિયાન દર મહિને રોકવામાં આવતી રકમ.",
    sipStepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    sipStepUpTip: "આવક વધવા સાથે દર વર્ષે SIP વધારો (0% = એકસરખી).",
    sipYearsLabel: "SIP રોકાણના વર્ષ",
    sipYearsTip: "ઉપાડ શરૂ કરતા પહેલા રોકાણનો સમયગાળો.",
    sipReturnLabel: "SIP ગ્રોથ દર (% p.a.)",
    sipReturnTip: "ઇક્વિટી તબક્કા દરમિયાન અંદાજિત વાર્ષિક વળતર.",
    swpAmountLabel: "શરૂઆતનો માસિક ઉપાડ (SWP)",
    swpAmountTip: "SIP પૂર્ણ થયા પછી દર મહિને મળતી નિયમિત આવક.",
    swpStepUpLabel: "વાર્ષિક ઉપાડ વધારો (%)",
    swpStepUpTip: "મોંઘવારી મુજબ દર વર્ષે ઉપાડ વધારો (0% = એકસરખી).",
    swpYearsLabel: "ઉપાડનો સમયગાળો",
    swpYearsTip: "તમે કેટલા વર્ષ સુધી માસિક આવક ઈચ્છો છો.",
    swpReturnLabel: "SWP વળતર દર (% p.a.)",
    swpReturnTip: "નિવૃત્તિ તબક્કામાં હાઇબ્રિડ ફંડનું અંદાજિત વળતર.",
    resultHeader: "રોકાણ અને આવક પ્રોજેક્શન",
    corpusAtSwitchTitle: "સ્વિચ પર ફંડ",
    totalWithdrawnTitle: "કુલ ઉપાડ (SWP)",
    finalLegacyTitle: "શેષ લીગસી ફંડ",
    totalPocketInvested: "કુલ SIP રોકાણ",
    depletionAlert: (yr) => `SWP ના ${yr}મા વર્ષે ફંડ પૂરું — SWP ઘટાડો અથવા SIP વધારો`,
    sustainableBadge: "સમગ્ર સમયગાળા માટે સુરક્ષિત",
    takeawaySentence: (sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      `${sipYrs} વર્ષ સુધી ${sipAmt}/માસ SIP કરીને ${builtCorpus} બનાવો, પછી ${swpYrs} વર્ષ સુધી ${swpAmt}/માસ ઉપાડો (કુલ ${totalWithdrawn} મેળવો) અને ${finalCorpus} બાકી રાખો.`,
    insightBuildTitle: "નિર્માણ તબક્કો ગુણાંક",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `તમારું ${invested} નું SIP રોકાણ તબક્કા 2 પહેલા ${mult}x વધીને ${switchCorpus} થાય છે.`,
    insightSustainTitle: "ઉપાડ દર ચકાસણી",
    insightSustainBody: (ratePct, swpRet) =>
      `શરૂઆતનો વાર્ષિક ઉપાડ ફંડના ${ratePct}% છે (અંદાજિત વળતર ${swpRet}% — ≤6-7% સુરક્ષિત).`,
    insightTotalTitle: "કુલ વેલ્થ સર્જન",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `${totalOut} કુલ રોકડ આવક + ${legacy} બાકી ફંડ = ${totalBenefit} કુલ મૂલ્ય.`,
    chartTitle: "2-તબક્કાની વેલ્થ સફર (SIP → SWP)",
    chartSub: "ફંડ નિર્માણ અને ત્યારબાદ નિયમિત માસિક આવક",
    legendBalance: "ફંડ બેલેન્સ",
    legendInvested: "કુલ SIP રોકાણ",
    legendWithdrawn: "કુલ SWP ઉપાડ",
    switchMarker: (yr) => `વર્ષ ${yr}: SWP શરૂ`,
    viewChart: "સફર ચાર્ટ",
    colPhase: "તબક્કો",
    phaseSipTag: "SIP",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "માસિક રકમ",
    colCumInvested: "કુલ જમા",
    colCumWithdrawn: "કુલ ઉપાડ",
    colEndBalance: "બેલેન્સ",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${sipYrs}): SIP થી SWP માં ફેરફાર. નોંધ: SWP વર્ષ ${depletedYr} માં ફંડ પૂરું થાય છે.`
        : `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${sipYrs}): આ વર્ષથી રોકાણ પૂરું થઈને માસિક આવક શરૂ થાય છે.`,
    metricSwitchCorpus: "સ્વિચ પર ફંડ",
    metricTotalWithdrawn: "કુલ SWP ઉપાડ",
    metricLegacy: "શેષ લીગસી ફંડ",
    metricTotalValue: "કુલ લાભ (ઉપાડ + બાકી)",
    verdictBetter: (planName, diff) =>
      `${planName} કુલ સંયુક્ત લાભ (ઉપાડ + શેષ ફંડ) માં ${diff} વધુ આપે છે.`,
    waIntro: "*Dalal Investments* તરફથી તમારું *SIP + SWP (રોકાણ અને આવક) આયોજન* નીચે મુજબ છે:",
    waPhase1Header: "1️⃣ *તબક્કો 1 — ફંડ નિર્માણ (SIP)*",
    waSip: "માસિક SIP",
    waSipStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    waSipDuration: "SIP સમયગાળો",
    waTotalInvested: "કુલ SIP રોકાણ",
    waCorpusBuilt: "સ્વિચ પર તૈયાર ફંડ",
    waPhase2Header: "2️⃣ *તબક્કો 2 — માસિક આવક (SWP)*",
    waSwp: "શરૂઆતનો માસિક ઉપાડ",
    waSwpStepUp: "વાર્ષિક ઉપાડ વધારો",
    waSwpDuration: "ઉપાડ સમયગાળો",
    waTotalWithdrawn: "કુલ ઉપાડેલી રકમ",
    waFinalCorpus: "અંતે શેષ ફંડ",
    pdfTitle: "SIP + SWP વેલ્થ અને માસિક આવક આયોજન",
  },
};

const DEFAULT_PLAN_1 = {
  monthlySip: 20000,
  sipStepUpPct: 10,
  sipYears: 15,
  sipReturnPct: 12,
  monthlySwp: 75000,
  swpStepUpPct: 5,
  swpYears: 15,
  swpReturnPct: 9,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, monthlySip: 30000, sipYears: 18 };

function evaluateComboPlan(plan) {
  const res = calculateSipSwp(plan);
  const totalBenefit = Math.round(res.totalWithdrawn + res.finalLegacyCorpus);
  const switchMult = res.totalInvested > 0 ? (res.corpusAtSwitch / res.totalInvested).toFixed(2) : "1.00";
  const initDrawRatePct =
    res.corpusAtSwitch > 0 ? (((plan.monthlySwp * 12) / res.corpusAtSwitch) * 100).toFixed(1) : "0.0";
  return {
    ...res,
    totalBenefit,
    switchMult,
    initDrawRatePct,
  };
}

const CustomComboTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-white/15 rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/15 pb-1.5">
        <span className="font-bold text-slate-900 dark:text-white">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
            {row.phase === "SIP" ? t.phaseSipTag : t.phaseSwpTag}: {formatINR(row.monthlyFlow)}/mo
          </span>
        )}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {isCompareMode ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600 font-semibold">{t.plan1Label}:</span>
              <span className="font-extrabold text-indigo-600">{formatINRCompact(row.plan1Bal)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-sky-600 font-semibold">{t.plan2Label}:</span>
              <span className="font-extrabold text-sky-600">{formatINRCompact(row.plan2Bal)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.legendInvested}:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{formatINRCompact(row.cumInvested)}</span>
            </div>
            {row.cumWithdrawn > 0 && (
              <div className="flex justify-between gap-3">
                <span className="text-amber-600">{t.legendWithdrawn}:</span>
                <span className="font-bold text-amber-600">{formatINRCompact(row.cumWithdrawn)}</span>
              </div>
            )}
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/15">
              <span className="font-bold text-slate-900 dark:text-white">{t.colEndBalance}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.endBalance)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SipSwpCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [railPhase, setRailPhase] = useState("sip"); // 'sip' | 'swp'
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateComboPlan(plan1), [plan1]);
  const result2 = useMemo(() => evaluateComboPlan(plan2), [plan2]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const {
    monthlySip,
    sipStepUpPct,
    sipYears,
    sipReturnPct,
    monthlySwp,
    swpStepUpPct,
    swpYears,
    swpReturnPct,
  } = activePlanObj;

  const withdrawnRatio =
    result.totalBenefit > 0 ? Math.min(100, Math.round((result.totalWithdrawn / result.totalBenefit) * 100)) : 0;
  const legacyRatio = 100 - withdrawnRatio;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.schedule.length, result2.schedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Bal: result1.schedule[idx]?.endBalance ?? null,
      plan2Bal: result2.schedule[idx]?.endBalance ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: TrendingUp,
        title: t.insightBuildTitle,
        body: t.insightBuildBody(
          formatINRCompact(result.totalInvested),
          formatINRCompact(result.corpusAtSwitch),
          result.switchMult
        ),
      },
      {
        icon: Lightbulb,
        title: t.insightSustainTitle,
        body: t.insightSustainBody(result.initDrawRatePct, swpReturnPct),
      },
      {
        icon: Wallet,
        title: t.insightTotalTitle,
        body: t.insightTotalBody(
          formatINRCompact(result.totalWithdrawn),
          formatINRCompact(result.finalLegacyCorpus),
          formatINRCompact(result.totalBenefit)
        ),
      },
    ],
    [t, result, swpReturnPct]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINR(monthlySip),
        sipYears,
        formatINRCompact(result.corpusAtSwitch),
        formatINR(monthlySwp),
        swpYears,
        formatINRCompact(result.totalWithdrawn),
        formatINRCompact(result.finalLegacyCorpus)
      ),
    [t, monthlySip, sipYears, monthlySwp, swpYears, result]
  );

  useEffect(() => {
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `${t.waPhase1Header}\n` +
      `• ${t.waSip}: *${formatINR(monthlySip)}/mo* (+${sipStepUpPct}%/yr, ${sipYears} ${t.yearsUnit} @ ${sipReturnPct}%)\n` +
      `• ${t.waTotalInvested}: *${formatINRCompact(result.totalInvested)}*\n` +
      `• *${t.waCorpusBuilt}: ${formatINRCompact(result.corpusAtSwitch)}*\n\n` +
      `${t.waPhase2Header}\n` +
      `• ${t.waSwp}: *${formatINR(monthlySwp)}/mo* (+${swpStepUpPct}%/yr, ${swpYears} ${t.yearsUnit} @ ${swpReturnPct}%)\n` +
      `• ${t.waTotalWithdrawn}: *${formatINRCompact(result.totalWithdrawn)}*\n` +
      `• *${t.waFinalCorpus}: ${formatINRCompact(result.finalLegacyCorpus)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const totalYears = sipYears + swpYears;
    const step = totalYears <= 10 ? 2 : 5;
    const milestones = result.schedule
      .filter((r) => r.year === 1 || r.year === sipYears || r.year % step === 0 || r.year === totalYears)
      .map((r) => ({
        year: `${r.year} (${r.phase})`,
        sip: `${formatINR(r.monthlyFlow)}/mo`,
        invested: formatINRCompact(r.cumInvested),
        profit: r.phase === "SIP" ? `+${formatINRCompact(Math.max(0, r.endBalance - r.cumInvested))}` : `Out: ${formatINRCompact(r.cumWithdrawn)}`,
        total: formatINRCompact(r.endBalance),
      }));

    const fullTable = {
      title: `${t.viewTable} (${sipYears}Y SIP + ${swpYears}Y SWP)`,
      headers: [t.colYear, t.colPhase, t.colMonthlyFlow, t.colCumInvested, t.colCumWithdrawn, t.colEndBalance],
      rows: result.schedule.map((row) => ({
        highlight: row.year === sipYears,
        cells: [
          `${t.yrShort} ${row.year}${row.year === sipYears ? " ★" : ""}`,
          row.phase,
          `${row.phase === "SIP" ? "+" : "-"}${formatINR(row.monthlyFlow)}/mo`,
          formatINRCompact(row.cumInvested),
          row.cumWithdrawn > 0 ? formatINRCompact(row.cumWithdrawn) : "—",
          formatINRCompact(row.endBalance),
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${sipYears}Y SIP (${formatINR(monthlySip)}/mo) → ${swpYears}Y SWP (${formatINR(monthlySwp)}/mo)`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: `${t.waSip} (${sipYears}y)`, value: `${formatINR(monthlySip)} (+${sipStepUpPct}%)` },
        { label: "SIP Rate", value: `${sipReturnPct}% p.a.` },
        { label: `${t.waSwp} (${swpYears}y)`, value: `${formatINR(monthlySwp)} (+${swpStepUpPct}%)` },
        { label: "SWP Rate", value: `${swpReturnPct}% p.a.` },
      ],
      highlights: [
        { label: t.corpusAtSwitchTitle, sub: `Built at Year ${sipYears}`, value: formatINRCompact(result.corpusAtSwitch) },
        { label: t.totalWithdrawnTitle, sub: `Received over ${swpYears} ${t.yearsUnit}`, value: formatINRCompact(result.totalWithdrawn) },
        { label: t.finalLegacyTitle, sub: `At end of Year ${totalYears}`, value: formatINRCompact(result.finalLegacyCorpus), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: "standard",
        data: result.schedule.map((r) => ({
          ...r,
          endBalance: r.endBalance,
          totalInvested: r.cumInvested,
        })),
        showFd: false,
        crossoverYear: sipYears,
        labels: {
          chartTitle: t.chartTitle,
          total: t.legendBalance,
          invested: t.legendInvested,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlySip, sipStepUpPct, sipYears, sipReturnPct,
    monthlySwp, swpStepUpPct, swpYears, swpReturnPct, result,
    advisoryInsights, takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendBalance, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendInvested, textClass: "text-slate-600 dark:text-slate-300", dotClass: "bg-slate-400" },
        { label: t.legendWithdrawn, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINRCompact(plan1.monthlySip)}/mo (${plan1.sipYears}y) → ${formatINRCompact(plan1.monthlySwp)}/mo (${plan1.swpYears}y)`;
  const plan2Summary = `${formatINRCompact(plan2.monthlySip)}/mo (${plan2.sipYears}y) → ${formatINRCompact(plan2.monthlySwp)}/mo (${plan2.swpYears}y)`;
  const benefitDiff = result2.totalBenefit - result1.totalBenefit;

  const compareRows = [
    { label: t.metricSwitchCorpus, v1: formatINRCompact(result1.corpusAtSwitch), v2: formatINRCompact(result2.corpusAtSwitch), diff: null },
    { label: t.metricTotalWithdrawn, v1: formatINRCompact(result1.totalWithdrawn), v2: formatINRCompact(result2.totalWithdrawn), diff: null },
    { label: t.metricLegacy, v1: formatINRCompact(result1.finalLegacyCorpus), v2: formatINRCompact(result2.finalLegacyCorpus), diff: null },
    {
      label: t.metricTotalValue,
      v1: formatINRCompact(result1.totalBenefit),
      v2: formatINRCompact(result2.totalBenefit),
      diff: benefitDiff === 0 ? "—" : `${benefitDiff > 0 ? "+" : "-"}${formatINRCompact(Math.abs(benefitDiff))}`,
      diffClass: "text-emerald-700 dark:text-emerald-300 font-extrabold",
      highlight: true,
    },
  ];

  const renderModeSwitcher = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-2 sm:inline-flex flex-1 sm:flex-initial items-center bg-slate-100 dark:bg-[#232B3D] p-0.5 rounded-lg sm:rounded-md border border-slate-200 dark:border-slate-600">
        <button
          type="button"
          onClick={() => setRailPhase("sip")}
          className={`px-2.5 py-1.5 sm:py-1 rounded-md sm:rounded text-[11px] font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
            railPhase === "sip"
              ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          {t.phase1Tab}
        </button>
        <button
          type="button"
          onClick={() => setRailPhase("swp")}
          className={`px-2.5 py-1.5 sm:py-1 rounded-md sm:rounded text-[11px] font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
            railPhase === "swp"
              ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-300 shadow-2xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          {t.phase2Tab}
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          setIsCompareMode((prev) => !prev);
          setActivePlanSlot(1);
        }}
        className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-lg sm:rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
          isCompareMode
            ? "bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900"
            : "text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-500/15"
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
        compareLeft={{ label: "Plan 1", value: formatINRCompact(result1.finalLegacyCorpus) }}
        compareRight={{ label: "Plan 2", value: formatINRCompact(result2.finalLegacyCorpus) }}
        title={`${t.finalLegacyTitle} (${t.yrShort} ${sipYears + swpYears})`}
        heroValue={formatINRCompact(result.finalLegacyCorpus)}
        kpis={[
          { label: t.corpusAtSwitchTitle, value: formatINRCompact(result.corpusAtSwitch) },
          {
            label: t.totalWithdrawnTitle,
            value: formatINRCompact(result.totalWithdrawn),
            labelClass: "text-amber-600 dark:text-amber-400",
            valueClass: "text-amber-600 dark:text-amber-400 font-extrabold",
          },
        ]}
      />

      <div className="bg-white dark:bg-[#1B2230] border border-slate-200/90 dark:border-slate-700/80 rounded-xl p-3.5 sm:p-5 shadow-2xs xl:bg-transparent xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="xl:hidden">{renderModeSwitcher()}</div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.resultHeader}
              </h3>
              {result.depletedAtSwpYear !== null ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                  <AlertTriangle size={12} />
                  <span>{t.depletionAlert(result.depletedAtSwpYear)}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                  <ShieldCheck size={12} />
                  <span>{t.sustainableBadge}</span>
                </span>
              )}
            </div>

            {isCompareMode ? (
              <TwoPlanScorecard
                t={t}
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                customRows={compareRows}
                verdictText={
                  benefitDiff === 0
                    ? t.compareVerdictEqual
                    : benefitDiff > 0
                    ? t.verdictBetter(t.plan2Label, formatINRCompact(benefitDiff))
                    : t.verdictBetter(t.plan1Label, formatINRCompact(Math.abs(benefitDiff)))
                }
              />
            ) : (
              <HeroResultBanner
                badgeIcon={Layers}
                badgeText={`${t.finalLegacyTitle} (${t.yrShort} ${sipYears + swpYears})`}
                futureValue={result.finalLegacyCorpus}
                subtitleNote={takeawaySentence}
                kpis={[
                  { label: t.totalPocketInvested, value: formatINRCompact(result.totalInvested), sub: `${sipYears}Y SIP` },
                  { label: t.corpusAtSwitchTitle, value: formatINRCompact(result.corpusAtSwitch), sub: `At Year ${sipYears}` },
                  { label: t.totalWithdrawnTitle, value: formatINRCompact(result.totalWithdrawn), sub: `${swpYears}Y SWP` },
                ]}
                splitBar={{
                  leftPct: withdrawnRatio,
                  rightPct: legacyRatio,
                  leftLabel: t.totalWithdrawnTitle,
                  leftValue: formatINRCompact(result.totalWithdrawn),
                  rightLabel: t.finalLegacyTitle,
                  rightValue: formatINRCompact(result.finalLegacyCorpus),
                }}
              />
            )}
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-slate-700/70 xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-slate-700/80 space-y-2.5">
            <div className="hidden xl:block">{renderModeSwitcher()}</div>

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
                corpus1={result1.finalLegacyCorpus}
                corpus2={result2.finalLegacyCorpus}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-slate-700/70">
              {railPhase === "sip" ? (
                <>
                  <TactileSliderInput
                    compact
                    label={t.sipAmountLabel}
                    tooltip={t.sipAmountTip}
                    value={monthlySip}
                    onChange={(val) => updateCurrentPlan({ monthlySip: val })}
                    min={1000}
                    max={500000}
                    sliderMax={150000}
                    step={1000}
                    prefix="₹"
                    quickChips={[
                      { label: "₹10k", value: 10000 },
                      { label: "₹20k", value: 20000 },
                      { label: "₹35k", value: 35000 },
                      { label: "₹50k", value: 50000 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.sipStepUpLabel}
                    tooltip={t.sipStepUpTip}
                    value={sipStepUpPct}
                    onChange={(val) => updateCurrentPlan({ sipStepUpPct: val })}
                    min={0}
                    max={25}
                    step={1}
                    suffix="%"
                    quickChips={[
                      { label: "0%", value: 0 },
                      { label: "5%", value: 5 },
                      { label: "10%", value: 10 },
                      { label: "15%", value: 15 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.sipYearsLabel}
                    tooltip={t.sipYearsTip}
                    value={sipYears}
                    onChange={(val) => updateCurrentPlan({ sipYears: val })}
                    min={1}
                    max={30}
                    step={1}
                    suffix={t.yearsUnit}
                    quickChips={[
                      { label: "10Y", value: 10 },
                      { label: "15Y", value: 15 },
                      { label: "20Y", value: 20 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.sipReturnLabel}
                    tooltip={t.sipReturnTip}
                    value={sipReturnPct}
                    onChange={(val) => updateCurrentPlan({ sipReturnPct: val })}
                    min={6}
                    max={20}
                    step={0.5}
                    suffix="%"
                    quickChips={[
                      { label: "10%", value: 10 },
                      { label: "12%", value: 12 },
                      { label: "14%", value: 14 },
                    ]}
                  />
                </>
              ) : (
                <>
                  <TactileSliderInput
                    compact
                    label={t.swpAmountLabel}
                    tooltip={t.swpAmountTip}
                    value={monthlySwp}
                    onChange={(val) => updateCurrentPlan({ monthlySwp: val })}
                    min={5000}
                    max={1000000}
                    sliderMax={300000}
                    step={2500}
                    prefix="₹"
                    quickChips={[
                      { label: "₹50k", value: 50000 },
                      { label: "₹75k", value: 75000 },
                      { label: "₹1L", value: 100000 },
                      { label: "₹1.5L", value: 150000 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.swpStepUpLabel}
                    tooltip={t.swpStepUpTip}
                    value={swpStepUpPct}
                    onChange={(val) => updateCurrentPlan({ swpStepUpPct: val })}
                    min={0}
                    max={15}
                    step={1}
                    suffix="%"
                    quickChips={[
                      { label: "0%", value: 0 },
                      { label: "5%", value: 5 },
                      { label: "7%", value: 7 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.swpYearsLabel}
                    tooltip={t.swpYearsTip}
                    value={swpYears}
                    onChange={(val) => updateCurrentPlan({ swpYears: val })}
                    min={1}
                    max={35}
                    step={1}
                    suffix={t.yearsUnit}
                    quickChips={[
                      { label: "10Y", value: 10 },
                      { label: "15Y", value: 15 },
                      { label: "20Y", value: 20 },
                      { label: "25Y", value: 25 },
                    ]}
                  />
                  <TactileSliderInput
                    compact
                    label={t.swpReturnLabel}
                    tooltip={t.swpReturnTip}
                    value={swpReturnPct}
                    onChange={(val) => updateCurrentPlan({ swpReturnPct: val })}
                    min={5}
                    max={15}
                    step={0.5}
                    suffix="%"
                    quickChips={[
                      { label: "8%", value: 8 },
                      { label: "9%", value: 9 },
                      { label: "10%", value: 10 },
                    ]}
                  />
                </>
              )}
            </div>
          </aside>

          {/* 3. CHART, TABLE & INSIGHTS */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-slate-700/70 xl:pt-0 xl:border-t-0">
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
                      data={isCompareMode ? twoPlanChartData : result.schedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="comboBalGrad" x1="0" y1="0" x2="0" y2="1">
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
                        minTickGap={24}
                        interval="preserveStartEnd"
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
                        content={<CustomComboTooltip t={t} isCompareMode={isCompareMode} />}
                      />
                      {!isCompareMode && (
                        <ReferenceLine
                          x={sipYears}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.switchMarker(sipYears), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area type="monotone" dataKey="plan1Bal" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Bal" stroke="#0284c7" strokeWidth={2.5} fill="url(#comboBalGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="endBalance" stroke="#0284c7" strokeWidth={2.5} fill="url(#comboBalGrad)" />
                          <Area type="monotone" dataKey="cumInvested" stroke="#64748b" strokeWidth={1.6} fill="#64748b" fillOpacity={0.06} />
                          <Area type="monotone" dataKey="cumWithdrawn" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" fillOpacity={0} />
                        </>
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-500/15 border-b border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(sipYears, result.depletedAtSwpYear)}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#131C31] border-b border-slate-300 dark:border-white/15 font-extrabold text-slate-800 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colMonthlyFlow}</th>
                        <th className="py-2 px-1.5">{t.colCumWithdrawn}</th>
                        <th className="py-2 px-2 text-right">{t.colEndBalance}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.schedule.map((row) => {
                        const isSwitch = row.year === sipYears;
                        const isSip = row.phase === "SIP";
                        return (
                          <tr key={row.year} className={isSwitch ? "bg-sky-50/90 dark:bg-sky-500/15" : ""}>
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-white block">{t.yrShort} {row.year}{isSwitch ? " ★" : ""}</span>
                              <span className={`text-[10px] font-bold ${isSip ? "text-sky-600" : "text-amber-600"}`}>{row.phase}</span>
                            </td>
                            <td className={`py-2 px-1.5 font-semibold ${isSip ? "text-sky-700" : "text-amber-700"}`}>
                              {isSip ? "+" : "-"}{formatINRCompact(row.monthlyFlow)}
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-slate-300">
                              {row.cumWithdrawn > 0 ? formatINRCompact(row.cumWithdrawn) : formatINRCompact(row.cumInvested)}
                            </td>
                            <td className="py-2 px-2 text-right font-extrabold text-slate-900 dark:text-white">
                              {formatINRCompact(row.endBalance)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Desktop (>= sm) */}
                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#131C31] border-b border-slate-300 dark:border-white/15 font-extrabold text-slate-800 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colPhase}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colMonthlyFlow}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colCumInvested}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colCumWithdrawn}</th>
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colEndBalance}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.schedule.map((row) => {
                        const isSwitch = row.year === sipYears;
                        const isSip = row.phase === "SIP";
                        return (
                          <tr key={row.year} className={isSwitch ? "bg-sky-50/90 dark:bg-sky-500/15" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isSwitch ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 whitespace-nowrap">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${isSip ? "bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"}`}>
                                {row.phase}
                              </span>
                            </td>
                            <td className={`py-2 px-2.5 font-semibold whitespace-nowrap ${isSip ? "text-sky-700" : "text-amber-700"}`}>
                              {isSip ? "+" : "-"}{formatINR(row.monthlyFlow)}/mo
                            </td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatINRCompact(row.cumInvested)}</td>
                            <td className="py-2 px-2.5 text-amber-700 dark:text-amber-300 whitespace-nowrap">{row.cumWithdrawn > 0 ? formatINRCompact(row.cumWithdrawn) : "—"}</td>
                            <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">{formatINRCompact(row.endBalance)}</td>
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

export default SipSwpCalculator;
