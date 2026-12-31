import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Wallet,
  Loader2,
  Calendar,
  Info,
  Layers,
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
import {
  COMMON_TRANSLATIONS,
  CalculatorRangeStyles,
  CleanSlider,
  InlineToggleRow,
  ExploreDeeperTabs,
  CalculationProofModal,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    storyBadge: "Your Cashflow Story",
    step1Tag: "Chapter 1 • Starting Capital",
    step1Title: "Initial Corpus & Draw Rate",
    step1Desc: (corpus, monthly, drawPct, stepUp) =>
      `Starting with ${corpus}, you withdraw ${monthly}/mo (${drawPct}% p.a. initial rate)${stepUp > 0 ? `, rising ${stepUp}% yearly` : ""}.`,
    step2Tag: "Chapter 2 • Total Income Paid",
    step2Title: "Cumulative Monthly Cashflow Received",
    step2Desc: (yrs, totalWithdrawn, endSwp, stepUp) =>
      `Over ${yrs} years, you receive ${totalWithdrawn} in regular cashflow${stepUp > 0 ? ` — scaling up to ${endSwp}/mo by Year ${yrs}` : ""}.`,
    step3Tag: "Chapter 3 • Remaining Balance",
    step3Title: "Remaining Corpus & Total Value",
    step3Desc: (yrs, finalBal, totalVal, mult) =>
      `At Year ${yrs}, ${finalBal} still remains — combining for ${totalVal} in total value (${mult}x your starting capital).`,
    addonStepUp: "Inflation Payout Step-Up",
    compareWinnerBadge: "Higher Benefit",
    compareChartTitle: "Side-by-Side Corpus Trajectory",
    corpusLabel: "Starting Corpus Invested",
    corpusTip: "Lumpsum capital from which monthly retirement income will be drawn.",
    withdrawalLabel: "Starting Monthly Withdrawal",
    withdrawalTip: "Regular monthly pension/income credited to your bank account.",
    stepUpLabel: "Annual Payout Step-Up (%)",
    stepUpTip: "Yearly increase in withdrawal to offset inflation (0% = fixed payout).",
    stepUpLiveHint: (start, end, yrs) => `Payout grows ${start} → ${end}/mo by Yr ${yrs}`,
    stepUpZeroHint: "Fixed monthly withdrawal (0% annual step-up)",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Hybrid / Balanced Advantage funds typically target 8%–10% p.a.",
    yearsLabel: "Withdrawal Duration",
    yearsTip: "Number of years you need regular monthly cashflow.",
    resultHeader: "Projected Cashflow & Longevity",
    heroTitle: "Remaining Final Corpus",
    totalWithdrawnLabel: "Total Withdrawn",
    totalBenefitLabel: "Total Benefit",
    withdrawalRateLabel: "Withdrawal Rate",
    depletionAlert: (yr) => `Depletes in Yr ${yr} — lower SWP or step-up`,
    sustainableBadge: (yrs) => `Sustainable All ${yrs} Yrs`,
    takeawaySentence: (corpus, monthly, yrs, totalWithdrawn, finalBal, stepUp) =>
      `From ${corpus}, drawing ${monthly}/mo${stepUp > 0 ? ` (+${stepUp}%/yr)` : ""} for ${yrs} yrs provides ${totalWithdrawn} total cashflow while retaining ${finalBal}.`,
    insightRateTitle: "Safe Withdrawal Rate",
    insightRateBody: (drawPct, retPct) =>
      `Initial draw is ${drawPct}% p.a. vs. ${retPct}% expected return (≤ 6–7% p.a. preserves capital long-term).`,
    insightStepUpTitle: "Inflation Step-Up",
    insightStepUpBody: (start, end, yrs, step) =>
      step > 0
        ? `Your monthly payout scales from ${start} to ${end}/mo by Year ${yrs} to protect lifestyle.`
        : "Fixed 0% payout; consider 5% annual step-up to keep pace with living costs.",
    insightMultTitle: "Total Value Multiple",
    insightMultBody: (totalVal, corpus, mult) =>
      `Total cash received + remaining corpus equals ${totalVal} (${mult}x your ${corpus} starting capital).`,
    chartTitle: "Remaining Corpus vs. Cash Withdrawn",
    chartSub: "See how returns replenish your fund during monthly withdrawals",
    legendBalance: "Remaining Fund",
    legendWithdrawn: "Total Withdrawn",
    depletedMarker: (yr) => `Yr ${yr}: Depleted`,
    viewChart: "Cashflow Chart",
    colMonthlySwp: "Monthly Payout",
    colYearOutflow: "Annual Draw",
    colCumWithdrawn: "Total Withdrawn",
    colEndBalance: "End Corpus",
    tableInsightBanner: (depletedYr, yrs) =>
      depletedYr
        ? `Highlighted Row (Year ${depletedYr}): Corpus reaches zero. Reduce monthly SWP or step-up.`
        : `Sustainable Plan: Your fund remains positive through all ${yrs} years of withdrawals.`,
    metricDrawRate: "Initial Withdrawal Rate",
    metricWithdrawn: "Total Cash Withdrawn",
    metricRemaining: "Remaining Final Corpus",
    metricTotalValue: "Total Benefit (Out + Balance)",
    verdictBetter: (planName, diff) =>
      `${planName} preserves/generates ${diff} more in total benefit (cash withdrawn + remaining corpus).`,
    waIntro: (isStepUp) =>
      `Here is your personalized *${isStepUp ? "Step-Up SWP" : "Systematic Withdrawal Plan (SWP)"} Illustration* prepared by *Dalal Investments*:`,
    waCorpus: "Starting Corpus",
    waMonthlySwp: "Starting Monthly Income",
    waStepUp: "Annual Payout Step-Up",
    waDuration: "Withdrawal Horizon",
    waReturn: "Expected Return",
    waTotalWithdrawn: "Total Income Received",
    waFinalCorpus: "Remaining Final Corpus",
    waTotalValue: "Total Benefit",
    pdfTitle: "Systematic Withdrawal Plan (SWP) Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    storyBadge: "आपकी कैशफ्लो स्टोरी",
    step1Tag: "अध्याय 1 • शुरुआती फंड",
    step1Title: "मूल फंड और निकासी दर",
    step1Desc: (corpus, monthly, drawPct, stepUp) =>
      `${corpus} के साथ शुरू कर आप ${monthly}/माह (${drawPct}% सालाना दर)${stepUp > 0 ? `, +${stepUp}% सालाना बढ़ोतरी के साथ` : ""} निकालते हैं।`,
    step2Tag: "अध्याय 2 • कुल प्राप्त आय",
    step2Title: "कुल नियमित मासिक कैशफ्लो",
    step2Desc: (yrs, totalWithdrawn, endSwp, stepUp) =>
      `${yrs} वर्षों में आपको कुल ${totalWithdrawn} की नियमित आय मिलती है${stepUp > 0 ? ` — जो वर्ष ${yrs} तक ${endSwp}/माह हो जाती है` : ""}।`,
    step3Tag: "अध्याय 3 • शेष पूंजी",
    step3Title: "अंत में शेष फंड और कुल लाभ",
    step3Desc: (yrs, finalBal, totalVal, mult) =>
      `वर्ष ${yrs} के अंत में ${finalBal} शेष रहता है — कुल मिलाकर ${totalVal} का लाभ (शुरुआती पूंजी का ${mult}x)।`,
    addonStepUp: "महंगाई निकासी बढ़ोतरी",
    compareWinnerBadge: "अधिक लाभ",
    compareChartTitle: "दोनों प्लान के शेष फंड की तुलना",
    corpusLabel: "शुरुआती निवेशित फंड (Corpus)",
    corpusTip: "वह एकमुश्त पूंजी जिससे हर महीने आपको पेंशन/इनकम मिलेगी।",
    withdrawalLabel: "शुरुआती मासिक निकासी (SWP)",
    withdrawalTip: "हर महीने आपके बैंक खाते में आने वाली नियमित राशि।",
    stepUpLabel: "सालाना निकासी बढ़ोतरी (%)",
    stepUpTip: "महंगाई से बचने के लिए हर साल मासिक राशि बढ़ाएं (0% = समान)।",
    stepUpLiveHint: (start, end, yrs) => `वर्ष ${yrs} तक मासिक आय ${start} → ${end}/माह`,
    stepUpZeroHint: "समान मासिक निकासी (0% बढ़ोतरी)",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "हाइब्रिड / बैलेंस्ड फंड आमतौर पर 8%–10% सालाना रिटर्न देते हैं।",
    yearsLabel: "निकासी की अवधि",
    yearsTip: "आप कितने सालों तक नियमित मासिक इनकम चाहते हैं।",
    resultHeader: "अनुमानित कैशफ्लो और सुरक्षा",
    heroTitle: "अंत में शेष फंड",
    totalWithdrawnLabel: "कुल निकासी",
    totalBenefitLabel: "कुल लाभ",
    withdrawalRateLabel: "निकासी दर",
    depletionAlert: (yr) => `वर्ष ${yr} में फंड समाप्त — SWP या बढ़ोतरी कम करें`,
    sustainableBadge: (yrs) => `पूरे ${yrs} साल तक सुरक्षित`,
    takeawaySentence: (corpus, monthly, yrs, totalWithdrawn, finalBal, stepUp) =>
      `${corpus} के शुरुआती फंड से ${yrs} साल तक ${monthly}/माह${stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""} निकालने पर कुल ${totalWithdrawn} कैशफ्लो मिलता है और ${finalBal} शेष भी रहता है।`,
    insightRateTitle: "सुरक्षित निकासी दर",
    insightRateBody: (drawPct, retPct) =>
      `शुरुआती निकासी दर ${drawPct}% है (रिटर्न ${retPct}% — ≤6–7% सबसे सुरक्षित मानी जाती है)।`,
    insightStepUpTitle: "महंगाई समायोजन",
    insightStepUpBody: (start, end, yrs, step) =>
      step > 0
        ? `जीवनशैली सुरक्षित रखने के लिए मासिक आय वर्ष ${yrs} तक ${start} से ${end}/माह हो जाती है।`
        : "अभी 0% बढ़ोतरी है; महंगाई से बचने के लिए 5% सालाना बढ़ोतरी जोड़ें।",
    insightMultTitle: "कुल वैल्यू गुणांक",
    insightMultBody: (totalVal, corpus, mult) =>
      `कुल निकासी + शेष फंड = ${totalVal} (शुरुआती ${corpus} का ${mult}x)।`,
    chartTitle: "शेष फंड बनाम कुल निकासी",
    chartSub: "हर महीने निकासी के बावजूद रिटर्न आपके फंड को कैसे संभालता है",
    legendBalance: "शेष फंड",
    legendWithdrawn: "कुल निकासी",
    depletedMarker: (yr) => `वर्ष ${yr}: फंड समाप्त`,
    viewChart: "कैशफ्लो चार्ट",
    colMonthlySwp: "मासिक आय",
    colYearOutflow: "सालाना निकासी",
    colCumWithdrawn: "कुल निकासी",
    colEndBalance: "शेष फंड",
    tableInsightBanner: (depletedYr, yrs) =>
      depletedYr
        ? `हाइलाइटेड पंक्ति (वर्ष ${depletedYr}): फंड शून्य हो जाता है। मासिक SWP कम करें।`
        : `सुरक्षित योजना: आपका फंड पूरे ${yrs} वर्षों तक सकारात्मक बना रहता है।`,
    metricDrawRate: "शुरुआती निकासी दर",
    metricWithdrawn: "कुल नकद निकासी",
    metricRemaining: "अंत में शेष फंड",
    metricTotalValue: "कुल लाभ (निकासी + शेष)",
    verdictBetter: (planName, diff) =>
      `${planName} कुल लाभ (निकासी + शेष फंड) में ${diff} अधिक प्रदान करता है।`,
    waIntro: (isStepUp) =>
      `*Dalal Investments* की ओर से आपका *${isStepUp ? "स्टेप-अप SWP" : "सिस्टमैटिक विड्रॉल प्लान (SWP)"}* नीचे प्रस्तुत है:`,
    waCorpus: "शुरुआती कुल फंड",
    waMonthlySwp: "शुरुआती मासिक इनकम",
    waStepUp: "सालाना इनकम बढ़ोतरी",
    waDuration: "निकासी अवधि",
    waReturn: "अनुमानित रिटर्न",
    waTotalWithdrawn: "कुल प्राप्त इनकम",
    waFinalCorpus: "अंत में शेष फंड",
    waTotalValue: "कुल लाभ",
    pdfTitle: "सिस्टमैटिक विड्रॉल प्लान (SWP) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    storyBadge: "તમારી કેશફ્લો સ્ટોરી",
    step1Tag: "પ્રકરણ 1 • શરૂઆતનું ફંડ",
    step1Title: "મૂળ ફંડ અને ઉપાડ દર",
    step1Desc: (corpus, monthly, drawPct, stepUp) =>
      `${corpus} થી શરૂ કરીને તમે ${monthly}/માસ (${drawPct}% વાર્ષિક દર)${stepUp > 0 ? `, +${stepUp}% વાર્ષિક વધારા સાથે` : ""} ઉપાડો છો.`,
    step2Tag: "પ્રકરણ 2 • કુલ મળેલી આવક",
    step2Title: "કુલ નિયમિત માસિક કેશફ્લો",
    step2Desc: (yrs, totalWithdrawn, endSwp, stepUp) =>
      `${yrs} વર્ષમાં તમને કુલ ${totalWithdrawn} ની નિયમિત આવક મળે છે${stepUp > 0 ? ` — જે વર્ષ ${yrs} સુધીમાં ${endSwp}/માસ થાય છે` : ""}.`,
    step3Tag: "પ્રકરણ 3 • બાકી મૂડી",
    step3Title: "અંતે બાકી ફંડ અને કુલ લાભ",
    step3Desc: (yrs, finalBal, totalVal, mult) =>
      `વર્ષ ${yrs} ના અંતે ${finalBal} બાકી રહે છે — કુલ મળીને ${totalVal} નો લાભ (શરૂઆતની મૂડીના ${mult}x).`,
    addonStepUp: "મોંઘવારી ઉપાડ વધારો",
    compareWinnerBadge: "વધુ લાભ",
    compareChartTitle: "બંને પ્લાનના બાકી ફંડની સરખામણી",
    corpusLabel: "શરૂઆતનું રોકેલું ફંડ (Corpus)",
    corpusTip: "તે એકસાથે મૂડી જેમાંથી દર મહિને તમને નિયમિત આવક મળશે.",
    withdrawalLabel: "શરૂઆતનો માસિક ઉપાડ (SWP)",
    withdrawalTip: "દર મહિને તમારા બેંક ખાતામાં જમા થતી નિયમિત રકમ.",
    stepUpLabel: "વાર્ષિક ઉપાડ વધારો (%)",
    stepUpTip: "મોંઘવારી મુજબ દર વર્ષે માસિક રકમ વધારો (0% = એકસરખી).",
    stepUpLiveHint: (start, end, yrs) => `વર્ષ ${yrs} સુધીમાં માસિક આવક ${start} → ${end}/માસ`,
    stepUpZeroHint: "એકસરખો માસિક ઉપાડ (0% વધારો)",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "હાઇબ્રિડ / બેલેન્સ્ડ ફંડ સામાન્ય રીતે 8%–10% વાર્ષિક વળતર આપે છે.",
    yearsLabel: "ઉપાડનો સમયગાળો",
    yearsTip: "તમે કેટલા વર્ષ સુધી નિયમિત માસિક આવક ઈચ્છો છો.",
    resultHeader: "અંદાજિત કેશફ્લો અને સુરક્ષા",
    heroTitle: "અંતે બાકી રહેલું ફંડ",
    totalWithdrawnLabel: "કુલ ઉપાડ",
    totalBenefitLabel: "કુલ લાભ",
    withdrawalRateLabel: "ઉપાડ દર",
    depletionAlert: (yr) => `વર્ષ ${yr} માં ફંડ પૂરું — SWP અથવા વધારો ઘટાડો`,
    sustainableBadge: (yrs) => `પૂરા ${yrs} વર્ષ સુધી સુરક્ષિત`,
    takeawaySentence: (corpus, monthly, yrs, totalWithdrawn, finalBal, stepUp) =>
      `${corpus} ના શરૂઆતના ફંડમાંથી ${yrs} વર્ષ સુધી ${monthly}/માસ${stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""} ઉપાડવાથી કુલ ${totalWithdrawn} કેશફ્લો મળે છે અને ${finalBal} બાકી પણ રહે છે.`,
    insightRateTitle: "સુરક્ષિત ઉપાડ દર",
    insightRateBody: (drawPct, retPct) =>
      `શરૂઆતનો ઉપાડ દર ${drawPct}% છે (વળતર ${retPct}% — ≤6–7% સૌથી સુરક્ષિત છે).`,
    insightStepUpTitle: "મોંઘવારી સમાયોજન",
    insightStepUpBody: (start, end, yrs, step) =>
      step > 0
        ? `જીવનશૈલી જાળવવા માસિક આવક વર્ષ ${yrs} સુધીમાં ${start} થી ${end}/માસ થાય છે.`
        : "હાલમાં 0% વધારો છે; મોંઘવારી સામે 5% વાર્ષિક વધારો વિચારો.",
    insightMultTitle: "કુલ મૂલ્ય ગુણાંક",
    insightMultBody: (totalVal, corpus, mult) =>
      `કુલ ઉપાડ + બાકી ફંડ = ${totalVal} (શરૂઆતના ${corpus} ના ${mult}x).`,
    chartTitle: "બાકી ફંડ વિ. કુલ ઉપાડ",
    chartSub: "દર મહિને ઉપાડ છતાં વળતર તમારા ફંડને કેવી રીતે જાળવી રાખે છે",
    legendBalance: "બાકી ફંડ",
    legendWithdrawn: "કુલ ઉપાડ",
    depletedMarker: (yr) => `વર્ષ ${yr}: ફંડ પૂરું`,
    viewChart: "કેશફ્લો ચાર્ટ",
    colMonthlySwp: "માસિક આવક",
    colYearOutflow: "વાર્ષિક ઉપાડ",
    colCumWithdrawn: "કુલ ઉપાડ",
    colEndBalance: "બાકી ફંડ",
    tableInsightBanner: (depletedYr, yrs) =>
      depletedYr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${depletedYr}): ફંડ શૂન્ય થાય છે. માસિક SWP ઘટાડો.`
        : `સુરક્ષિત યોજના: તમારું ફંડ પૂરા ${yrs} વર્ષ સુધી સકારાત્મક રહે છે.`,
    metricDrawRate: "શરૂઆતનો ઉપાડ દર",
    metricWithdrawn: "કુલ રોકડ ઉપાડ",
    metricRemaining: "અંતે બાકી ફંડ",
    metricTotalValue: "કુલ લાભ (ઉપાડ + બાકી)",
    verdictBetter: (planName, diff) =>
      `${planName} કુલ લાભ (ઉપાડ + બાકી ફંડ) માં ${diff} વધુ આપે છે.`,
    waIntro: (isStepUp) =>
      `*Dalal Investments* તરફથી તમારો *${isStepUp ? "સ્ટેપ-અપ SWP" : "સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP)"}* નીચે મુજબ છે:`,
    waCorpus: "શરૂઆતનું કુલ ફંડ",
    waMonthlySwp: "શરૂઆતની માસિક આવક",
    waStepUp: "વાર્ષિક આવક વધારો",
    waDuration: "ઉપાડ સમયગાળો",
    waReturn: "અંદાજિત વળતર",
    waTotalWithdrawn: "કુલ મળેલી આવક",
    waFinalCorpus: "અંતે બાકી ફંડ",
    waTotalValue: "કુલ લાભ",
    pdfTitle: "સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) રિપોર્ટ",
  },
};

const DEFAULT_PLAN_1 = {
  initialCorpus: 5000000,
  monthlyWithdrawal: 30000,
  stepUpPct: 5,
  annualReturn: 9,
  years: 20,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, stepUpPct: 0 };

function evaluateSwpPlan(plan) {
  const startCap = Math.max(0, Number(plan.initialCorpus) || 0);
  const startSwp = Math.max(0, Number(plan.monthlyWithdrawal) || 0);
  const step = Number(plan.stepUpPct) || 0;
  const rate = (Number(plan.annualReturn) || 0) / 100 / 12;
  const yrs = Math.max(1, Number(plan.years) || 1);

  let balance = startCap;
  let cumWithdrawn = 0;
  let currentSwp = startSwp;
  let depletedAtYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    let yearOutflow = 0;
    for (let m = 1; m <= 12; m++) {
      if (balance <= 0) {
        balance = 0;
        continue;
      }
      balance *= 1 + rate;
      const actualDraw = Math.min(balance, currentSwp);
      balance -= actualDraw;
      cumWithdrawn += actualDraw;
      yearOutflow += actualDraw;
      if (balance <= 0 && depletedAtYear === null) {
        depletedAtYear = yr;
      }
    }

    yearlySchedule.push({
      year: yr,
      monthlySwp: Math.round(currentSwp),
      yearOutflow: Math.round(yearOutflow),
      cumWithdrawn: Math.round(cumWithdrawn),
      endBalance: Math.round(balance),
    });

    currentSwp *= 1 + step / 100;
  }

  const initialAnnualRatePct = startCap > 0 ? (((startSwp * 12) / startCap) * 100).toFixed(1) : "0.0";
  const finalMonthlySwp = Math.round(startSwp * Math.pow(1 + step / 100, Math.max(0, yrs - 1)));
  const totalValueCreated = Math.round(cumWithdrawn + balance);
  const totalMult = startCap > 0 ? (totalValueCreated / startCap).toFixed(2) : "1.00";

  return {
    initialCorpus: Math.round(startCap),
    totalWithdrawn: Math.round(cumWithdrawn),
    finalBalance: Math.round(balance),
    totalValueCreated,
    totalMult,
    initialAnnualRatePct,
    finalMonthlySwp,
    depletedAtYear,
    yearlySchedule,
  };
}

const CustomSwpTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
            {formatINR(row.monthlySwp)}/mo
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
              <span className="text-amber-600">{t.legendWithdrawn}:</span>
              <span className="font-bold text-amber-600">{formatINRCompact(row.cumWithdrawn)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.colEndBalance}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.endBalance)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SwpCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [showStepUpPanel, setShowStepUpPanel] = useState(false);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);
  const [activeDeepTab, setActiveDeepTab] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1280 ? "chart" : null
  );
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const recalcTimerRef = useRef(null);

  const triggerRecalc = () => {
    setIsRecalculating(true);
    if (recalcTimerRef.current) clearTimeout(recalcTimerRef.current);
    recalcTimerRef.current = setTimeout(() => setIsRecalculating(false), 260);
  };

  const updatePlan1 = (patch) => {
    triggerRecalc();
    setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const updatePlan2 = (patch) => {
    triggerRecalc();
    setPlan2((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateSwpPlan(plan1), [plan1]);
  const result2 = useMemo(() => evaluateSwpPlan(plan2), [plan2]);

  const result = result1;
  const activePlanObj = plan1;
  const { initialCorpus, monthlyWithdrawal, stepUpPct, annualReturn, years } = activePlanObj;

  const withdrawnPct =
    result.totalValueCreated > 0
      ? Math.min(100, Math.round((result.totalWithdrawn / result.totalValueCreated) * 100))
      : 0;
  const balancePct = 100 - withdrawnPct;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.yearlySchedule.length, result2.yearlySchedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Bal: result1.yearlySchedule[idx]?.endBalance ?? null,
      plan2Bal: result2.yearlySchedule[idx]?.endBalance ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightRateTitle,
        body: t.insightRateBody(result.initialAnnualRatePct, annualReturn),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(
          formatINR(monthlyWithdrawal),
          formatINR(result.finalMonthlySwp),
          years,
          stepUpPct
        ),
      },
      {
        icon: Wallet,
        title: t.insightMultTitle,
        body: t.insightMultBody(
          formatINRCompact(result.totalValueCreated),
          formatINRCompact(result.initialCorpus),
          result.totalMult
        ),
      },
    ],
    [t, result, annualReturn, monthlyWithdrawal, years, stepUpPct]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.initialCorpus),
        formatINR(monthlyWithdrawal),
        years,
        formatINRCompact(result.totalWithdrawn),
        formatINRCompact(result.finalBalance),
        stepUpPct
      ),
    [t, result, monthlyWithdrawal, years, stepUpPct]
  );

  const unifiedStoryProof = useMemo(() => {
    const steps = [
      {
        label: "Starting Lumpsum Corpus",
        detail: "Initial capital generating monthly pension",
        value: formatINR(result.initialCorpus),
      },
      {
        label: "Initial Annual Withdrawal Rate",
        detail: `${formatINR(monthlyWithdrawal)}/mo × 12 = ${formatINR(monthlyWithdrawal * 12)}/yr ÷ ${formatINRCompact(
          result.initialCorpus
        )}`,
        value: `${result.initialAnnualRatePct}% p.a.`,
      },
      {
        label: `Total Income Paid Out (${years} Years)`,
        detail:
          stepUpPct > 0
            ? `Payout grows ${stepUpPct}% yearly from ${formatINR(monthlyWithdrawal)}/mo to ${formatINR(
                result.finalMonthlySwp
              )}/mo`
            : `Fixed ${formatINR(monthlyWithdrawal)}/mo across ${years * 12} months`,
        value: formatINR(result.totalWithdrawn),
      },
      {
        label: `Remaining Corpus at Year ${years} (@ ${annualReturn}% p.a.)`,
        detail:
          result.depletedAtYear !== null
            ? `Depletes to ₹0 in Year ${result.depletedAtYear}`
            : `Remains positive across all ${years} years`,
        value: formatINR(result.finalBalance),
      },
      {
        label: "Combined Total Value Created (Cash + Remaining)",
        detail: `${formatINR(result.totalWithdrawn)} + ${formatINR(result.finalBalance)} (${result.totalMult}x capital)`,
        value: formatINR(result.totalValueCreated),
      },
    ];

    const auditTable = {
      title: `Year-by-Year SWP Cashflow Ledger (${years} Years)`,
      headers: ["Year", "Monthly SWP", "Annual Draw", "Total Drawn", "End Corpus"],
      rows: result.yearlySchedule.map((r) => [
        `Yr ${r.year}`,
        `${formatINR(r.monthlySwp)}/mo`,
        formatINRCompact(r.yearOutflow),
        formatINRCompact(r.cumWithdrawn),
        formatINRCompact(r.endBalance),
      ]),
    };

    return {
      title: `Simple SWP Arithmetic (${years}-Year Cashflow)`,
      resultValue: formatINRCompact(result.finalBalance),
      exactValue: `Total Benefit: ${formatINRCompact(result.totalValueCreated)} (${result.totalMult}x)`,
      rule: "Every month your remaining balance earns returns first, then pays your monthly withdrawal. Inspect every year below.",
      steps,
      auditTable,
    };
  }, [result, monthlyWithdrawal, years, stepUpPct, annualReturn]);

  const totalDiffTop = result2.totalValueCreated - result1.totalValueCreated;
  const plan1SummaryTop = `${formatINR(plan1.monthlyWithdrawal)}/mo • +${plan1.stepUpPct}% • ${plan1.years}y`;
  const plan2SummaryTop = `${formatINR(plan2.monthlyWithdrawal)}/mo • +${plan2.stepUpPct}% • ${plan2.years}y`;

  useEffect(() => {
    const storyChapters = isCompareMode
      ? [
          {
            tag: "Plan 1 • Baseline",
            title: "Total Benefit (Out + Balance)",
            amount: formatINRCompact(result1.totalValueCreated),
            body: `${plan1SummaryTop} • Drawn ${formatINRCompact(result1.totalWithdrawn)} + Remaining ${formatINRCompact(result1.finalBalance)}`,
          },
          {
            tag: "Plan 2 • Alternative",
            title: "Total Benefit (Out + Balance)",
            amount: formatINRCompact(result2.totalValueCreated),
            body: `${plan2SummaryTop} • Drawn ${formatINRCompact(result2.totalWithdrawn)} + Remaining ${formatINRCompact(result2.finalBalance)}`,
          },
          {
            tag: "Net Advantage",
            title: totalDiffTop >= 0 ? "Plan 2 Leads By" : "Plan 1 Leads By",
            amount: `${totalDiffTop >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(totalDiffTop))}`,
            body:
              totalDiffTop === 0
                ? "Identical total benefit across both SWP plans."
                : `Generates ${formatINRCompact(Math.abs(totalDiffTop))} more combined cashflow + ending balance.`,
          },
        ]
      : [
          {
            tag: t.step1Tag,
            title: t.step1Title,
            amount: formatINRCompact(result.initialCorpus),
            body: t.step1Desc(
              formatINRCompact(result.initialCorpus),
              formatINR(monthlyWithdrawal),
              result.initialAnnualRatePct,
              stepUpPct
            ),
          },
          {
            tag: t.step2Tag,
            title: t.step2Title,
            amount: formatINRCompact(result.totalWithdrawn),
            body: t.step2Desc(
              years,
              formatINRCompact(result.totalWithdrawn),
              formatINR(result.finalMonthlySwp),
              stepUpPct
            ),
          },
          {
            tag: t.step3Tag,
            title: t.step3Title,
            amount: formatINRCompact(result.finalBalance),
            body: t.step3Desc(
              years,
              formatINRCompact(result.finalBalance),
              formatINRCompact(result.totalValueCreated),
              result.totalMult
            ),
          },
        ];

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(stepUpPct > 0)}\n\n` +
      `• ${t.waCorpus}: *${formatINRCompact(result.initialCorpus)}*\n` +
      `• ${t.waMonthlySwp}: *${formatINR(monthlyWithdrawal)}/mo* (+${stepUpPct}%/yr)\n` +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}* @ *${annualReturn}% p.a.*\n\n` +
      `📊 *Projected Cashflow & Balance*\n` +
      `• ${t.waTotalWithdrawn}: *${formatINRCompact(result.totalWithdrawn)}*\n` +
      `• ${t.waFinalCorpus}: *${formatINRCompact(result.finalBalance)}*\n` +
      `• *${t.waTotalValue}: ${formatINRCompact(result.totalValueCreated)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestoneStep = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % milestoneStep === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: `${formatINR(r.monthlySwp)}/mo`,
        invested: formatINRCompact(result.initialCorpus),
        profit: `Out: ${formatINRCompact(r.cumWithdrawn)}`,
        total: formatINRCompact(r.endBalance),
      }));

    const fullTable = {
      title: `${t.viewTable} (${years} ${t.yearsUnit})`,
      headers: [t.colYear, t.colMonthlySwp, t.colYearOutflow, t.colCumWithdrawn, t.colEndBalance],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === result.depletedAtYear,
        cells: [
          `${t.yrShort} ${row.year}${row.year === result.depletedAtYear ? " ★" : ""}`,
          `${formatINR(row.monthlySwp)}/mo`,
          formatINRCompact(row.yearOutflow),
          formatINRCompact(row.cumWithdrawn),
          formatINRCompact(row.endBalance),
        ],
      })),
    };

    onSummaryChange({
      title: isCompareMode ? "SWP Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${formatINRCompact(result.initialCorpus)} Corpus • ${formatINR(monthlyWithdrawal)}/mo (+${stepUpPct}%/yr)`,
      takeaway: takeawaySentence,
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      whatsappText: text,
      assumptions: [
        { label: t.waCorpus, value: formatINRCompact(result.initialCorpus) },
        { label: t.waMonthlySwp, value: `${formatINR(monthlyWithdrawal)} (+${stepUpPct}%)` },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
        { label: t.waReturn, value: `${annualReturn}% p.a.` },
      ],
      highlights: [
        { label: t.totalWithdrawnLabel, sub: `Over ${years} ${t.yearsUnit}`, value: formatINRCompact(result.totalWithdrawn) },
        { label: t.totalBenefitLabel, sub: `${result.totalMult}x total value`, value: formatINRCompact(result.totalValueCreated) },
        { label: t.heroTitle, sub: `At end of Year ${years}`, value: formatINRCompact(result.finalBalance), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: isCompareMode
        ? {
            mode: "compare",
            data: twoPlanChartData.map((r) => ({
              year: r.year,
              plan1Corpus: r.plan1Bal,
              plan2Corpus: r.plan2Bal,
            })),
            showFd: false,
            crossoverYear: null,
            labels: {
              chartTitle: t.compareChartTitle,
              plan1: t.plan1Label,
              plan2: t.plan2Label,
            },
          }
        : {
            mode: "standard",
            data: result.yearlySchedule.map((r) => ({
              ...r,
              endBalance: r.endBalance,
              totalInvested: r.cumWithdrawn,
            })),
            showFd: false,
            crossoverYear: result.depletedAtYear,
            labels: {
              chartTitle: t.chartTitle,
              total: t.legendBalance,
              invested: t.legendWithdrawn,
            },
          },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlyWithdrawal, stepUpPct, annualReturn, years, result,
    result1, result2, isCompareMode, totalDiffTop, plan1SummaryTop, plan2SummaryTop,
    twoPlanChartData, advisoryInsights, takeawaySentence, unifiedStoryProof, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendBalance, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendWithdrawn, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINR(plan1.monthlyWithdrawal)}/mo • +${plan1.stepUpPct}% • ${plan1.years}y`;
  const plan2Summary = `${formatINR(plan2.monthlyWithdrawal)}/mo • +${plan2.stepUpPct}% • ${plan2.years}y`;
  const totalDiff = result2.totalValueCreated - result1.totalValueCreated;

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Growth Trajectory", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Yearly Table", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
    ...(isCompareMode ? [{ id: "compare", label: "Plan A vs Plan B", icon: Layers }] : []),
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          {t.withdrawalRateLabel}: {result.initialAnnualRatePct}% p.a.
        </span>
      </div>

      <CleanSlider
        id="swp-corpus"
        label={t.corpusLabel}
        value={initialCorpus}
        min={100000}
        max={25000000}
        step={100000}
        prefix="₹"
        presets={[
          { label: "₹25L", value: 2500000 },
          { label: "₹50L", value: 5000000 },
          { label: "₹1Cr", value: 10000000 },
          { label: "₹2Cr", value: 20000000 },
        ]}
        onChange={(val) => updatePlan1({ initialCorpus: val })}
      />

      <CleanSlider
        id="swp-withdrawal"
        label={t.withdrawalLabel}
        value={monthlyWithdrawal}
        min={2000}
        max={200000}
        step={1000}
        prefix="₹"
        presets={[
          { label: "₹20k", value: 20000 },
          { label: "₹30k", value: 30000 },
          { label: "₹50k", value: 50000 },
          { label: "₹1L", value: 100000 },
        ]}
        onChange={(val) => updatePlan1({ monthlyWithdrawal: val })}
      />

      <CleanSlider
        id="swp-return"
        label={t.returnLabel}
        value={annualReturn}
        min={5}
        max={16}
        step={0.5}
        suffix="% p.a."
        presets={[
          { label: "7.5%", value: 7.5 },
          { label: "9%", value: 9 },
          { label: "11%", value: 11 },
        ]}
        onChange={(val) => updatePlan1({ annualReturn: val })}
      />

      <CleanSlider
        id="swp-years"
        label={t.yearsLabel}
        value={years}
        min={1}
        max={35}
        step={1}
        suffix={` ${t.yearsUnit}`}
        presets={[
          { label: "10Y", value: 10 },
          { label: "15Y", value: 15 },
          { label: "20Y", value: 20 },
          { label: "25Y", value: 25 },
        ]}
        onChange={(val) => updatePlan1({ years: val })}
      />

      {/* Optional Add-ons */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Optional Assumptions"}
        </div>

        <InlineToggleRow
          label={t.addonStepUp || "Inflation Payout Step-Up"}
          description="Increase monthly withdrawal annually to offset inflation"
          active={showStepUpPanel || stepUpPct > 0}
          onToggle={() => {
            const next = !(showStepUpPanel || stepUpPct > 0);
            setShowStepUpPanel(next);
            updatePlan1({ stepUpPct: next ? stepUpPct || 5 : 0 });
          }}
        >
          <CleanSlider
            id="swp-stepup"
            label={t.stepUpLabel}
            value={stepUpPct}
            min={0}
            max={15}
            step={1}
            suffix="% / yr"
            presets={[
              { label: "5%", value: 5 },
              { label: "7%", value: 7 },
            ]}
            onChange={(val) => updatePlan1({ stepUpPct: val })}
          />
        </InlineToggleRow>

        <InlineToggleRow
          label="Compare with Plan B"
          description="Side-by-side comparison of two SWP withdrawal plans"
          active={isCompareMode}
          onToggle={() => {
            const next = !isCompareMode;
            setIsCompareMode(next);
            if (next) {
              updatePlan2({
                ...plan1,
                monthlyWithdrawal: Math.round(plan1.monthlyWithdrawal * 0.8),
              });
              setActiveDeepTab("compare");
            } else if (activeDeepTab === "compare") {
              setActiveDeepTab(null);
            }
            triggerRecalc();
          }}
        >
          <div className="space-y-3 pt-1">
            <div className="text-[11px] font-bold text-slate-600 dark:text-zinc-300">
              Plan B Adjustments
            </div>
            <CleanSlider
              id="swp-plan2-withdrawal"
              label={`Plan B ${t.withdrawalLabel}`}
              value={plan2.monthlyWithdrawal}
              min={2000}
              max={200000}
              step={1000}
              prefix="₹"
              onChange={(val) => updatePlan2({ monthlyWithdrawal: val })}
            />
            <CleanSlider
              id="swp-plan2-stepup"
              label={`Plan B ${t.stepUpLabel}`}
              value={plan2.stepUpPct}
              min={0}
              max={15}
              step={1}
              suffix="% / yr"
              onChange={(val) => updatePlan2({ stepUpPct: val })}
            />
          </div>
        </InlineToggleRow>
      </div>
    </div>
  );

  return (
    <div className="w-full font-sans">
      <CalculatorRangeStyles />
      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      {/* MOBILE STICKY SUMMARY + COLLAPSIBLE INPUT BAR */}
      <div className="lg:hidden mb-4 border border-slate-200 dark:border-white/[0.08] rounded-xl bg-white dark:bg-[#0d111a] overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              <span>{formatINR(monthlyWithdrawal)}/mo</span>
              <span>•</span>
              <span>{years} {t.yearsUnit}</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {formatINRCompact(result.finalBalance)}
              </span>
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                +{formatINRCompact(result.totalWithdrawn)} drawn
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileInputsOpen((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-400/20 shrink-0 cursor-pointer"
          >
            {mobileInputsOpen ? "Done" : "Edit"}
          </button>
        </div>
        {mobileInputsOpen && (
          <div className="px-3.5 pb-4 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
            {renderInputControls()}
          </div>
        )}
      </div>

      {/* DESKTOP 2-COLUMN HAIRLINE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-6 lg:gap-x-10 items-start">
        <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 lg:pr-8 lg:border-r lg:border-slate-200 lg:dark:border-white/[0.08]">
          {renderInputControls()}
        </aside>

        {/* RIGHT COLUMN: SPLIT-PANE PROJECTION + EXPLORE DEEPER TABS */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-300 leading-snug">
              {takeawaySentence}
            </p>
            {isRecalculating && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-600 dark:text-sky-400 shrink-0">
                <Loader2 size={12} className="animate-spin" />
                Re-calculating...
              </span>
            )}
          </div>

          {/* SPLIT-PANE HERO BOX */}
          <div
            className={`rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] overflow-hidden transition-opacity duration-150 ${
              isRecalculating ? "opacity-60" : "opacity-100"
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/[0.08]">
              <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      {t.heroTitle || "Remaining Corpus"}
                    </span>
                    {result.depletedAtYear !== null ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
                        <AlertTriangle size={11} />
                        {t.depletionAlert(result.depletedAtYear)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck size={11} />
                        {t.sustainableBadge(years)}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      {formatINRCompact(result.finalBalance)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
                      at Yr {years}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${withdrawnPct}%` }}
                    />
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${balancePct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="text-amber-600 dark:text-amber-400">
                      Withdrawn {withdrawnPct}%
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Remaining {balancePct}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    Starting Corpus
                  </span>
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    {formatINRCompact(result.initialCorpus)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.totalWithdrawnLabel}
                  </span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {formatINRCompact(result.totalWithdrawn)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.withdrawalRateLabel}
                  </span>
                  <span className="font-bold text-sky-700 dark:text-sky-300">
                    {result.initialAnnualRatePct}% p.a.
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    = {t.totalBenefitLabel}
                  </span>
                  <span className="font-black text-emerald-700 dark:text-emerald-300 text-sm">
                    {formatINRCompact(result.totalValueCreated)} ({result.totalMult}x)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ExploreDeeperTabs
            tabs={exploreTabs}
            activeTab={activeDeepTab}
            onToggle={(id) => setActiveDeepTab((prev) => (prev === id ? null : id))}
          />

          {activeDeepTab === "chart" && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200">
                    {isCompareMode ? t.compareChartTitle : t.chartTitle}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {isCompareMode ? t.compareChartSub : t.chartSub}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                  {chartLegends.map((leg) => (
                    <span key={leg.label} className={`inline-flex items-center gap-1.5 ${leg.textClass}`}>
                      <span className={`w-2.5 h-2.5 rounded-full ${leg.dotClass}`} />
                      {leg.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="w-full h-[220px] sm:h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={isCompareMode ? twoPlanChartData : result.yearlySchedule}
                    margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="swpBalGrad" x1="0" y1="0" x2="0" y2="1">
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
                      content={<CustomSwpTooltip t={t} isCompareMode={isCompareMode} />}
                    />
                    {!isCompareMode && result.depletedAtYear && (
                      <ReferenceLine
                        x={result.depletedAtYear}
                        stroke="#e11d48"
                        strokeDasharray="4 4"
                        label={{ value: t.depletedMarker(result.depletedAtYear), position: "top", fill: "#e11d48", fontSize: 10, fontWeight: 700 }}
                      />
                    )}
                    {isCompareMode ? (
                      <>
                        <Area type="monotone" dataKey="plan1Bal" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                        <Area type="monotone" dataKey="plan2Bal" stroke="#0284c7" strokeWidth={2.5} fill="url(#swpBalGrad)" />
                      </>
                    ) : (
                      <>
                        <Area type="monotone" dataKey="endBalance" stroke="#0284c7" strokeWidth={2.5} fill="url(#swpBalGrad)" />
                        <Area type="monotone" dataKey="cumWithdrawn" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" fillOpacity={0} />
                      </>
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeDeepTab === "table" && (
            <div className="space-y-3 pt-1">
              <div className="px-3 py-2 rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/20 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                {t.tableInsightBanner(result.depletedAtYear, years)}
              </div>

              <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl bg-white dark:bg-[#0d111a] max-h-[380px] overflow-y-auto">
                {result.yearlySchedule.map((row) => {
                  const isDep = row.year === result.depletedAtYear;
                  return (
                    <div key={row.year} className={`p-3 space-y-1.5 tabular-nums ${isDep ? "bg-rose-50/80 dark:bg-rose-500/15" : ""}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {t.yrShort} {row.year}{isDep ? " ★" : ""}
                        </span>
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {formatINRCompact(row.endBalance)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          SWP: {formatINR(row.monthlySwp)}/mo
                        </span>
                        <span>Cum. Drawn: {formatINRCompact(row.cumWithdrawn)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden sm:block max-h-[360px] overflow-y-auto border border-slate-200 dark:border-white/[0.08] rounded-xl">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                    <tr>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colMonthlySwp}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colYearOutflow}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colCumWithdrawn}</th>
                      <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colEndBalance}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    {result.yearlySchedule.map((row) => {
                      const isDep = row.year === result.depletedAtYear;
                      return (
                        <tr key={row.year} className={isDep ? "bg-rose-50/80 dark:bg-rose-500/15" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                          <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isDep ? " ★" : ""}</td>
                          <td className="py-2 px-2.5 text-amber-600 font-semibold whitespace-nowrap">{formatINR(row.monthlySwp)}/mo</td>
                          <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.yearOutflow)}</td>
                          <td className="py-2 px-2.5 font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">{formatINRCompact(row.cumWithdrawn)}</td>
                          <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">{formatINRCompact(row.endBalance)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeDeepTab === "insights" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {advisoryInsights.map((ins, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">{ins.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">{ins.body}</p>
                </div>
              ))}
            </div>
          )}

          {activeDeepTab === "math" && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    tag: t.step1Tag,
                    title: t.step1Title,
                    amount: formatINRCompact(result.initialCorpus),
                    body: t.step1Desc(formatINRCompact(result.initialCorpus), formatINR(monthlyWithdrawal), result.initialAnnualRatePct, stepUpPct),
                  },
                  {
                    tag: t.step2Tag,
                    title: t.step2Title,
                    amount: formatINRCompact(result.totalWithdrawn),
                    body: t.step2Desc(years, formatINRCompact(result.totalWithdrawn), formatINR(result.finalMonthlySwp), stepUpPct),
                  },
                  {
                    tag: t.step3Tag,
                    title: t.step3Title,
                    amount: formatINRCompact(result.finalBalance),
                    body: t.step3Desc(years, formatINRCompact(result.finalBalance), formatINRCompact(result.totalValueCreated), result.totalMult),
                  },
                ].map((ch) => (
                  <div key={ch.tag} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">{ch.tag}</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{ch.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">{ch.body}</p>
                    </div>
                    <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums shrink-0">{ch.amount}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowStoryMathModal(true)}
                className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                {t.howMathWorksBtn || "Open Full Mathematical Formula Proof →"}
              </button>
            </div>
          )}

          {activeDeepTab === "compare" && isCompareMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 tabular-nums">
              {[
                { label: t.plan1Label || "Plan A", summary: plan1Summary, res: result1, isWinner: totalDiff < 0 },
                { label: t.plan2Label || "Plan B", summary: plan2Summary, res: result2, isWinner: totalDiff > 0 },
              ].map((p) => (
                <div
                  key={p.label}
                  className={`p-4 rounded-xl border ${
                    p.isWinner
                      ? "border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20"
                      : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a]"
                  } space-y-2`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">{p.label}</span>
                    {p.isWinner && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                        {t.compareWinnerBadge || "Higher Benefit"}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{p.summary}</p>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {formatINRCompact(p.res.totalValueCreated)}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] space-y-1 text-[11px] text-slate-600 dark:text-zinc-300">
                    <div className="flex justify-between">
                      <span>{t.totalWithdrawnLabel}</span>
                      <span className="font-bold">{formatINRCompact(p.res.totalWithdrawn)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.heroTitle}</span>
                      <span className="font-bold">{formatINRCompact(p.res.finalBalance)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            Illustrative calculation for investor education &amp; systematic withdrawal planning purposes only. Mutual Fund investments are subject to market risks; assumed returns are not guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SwpCalculator;
