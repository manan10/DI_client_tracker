import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowDownCircle,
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
import { formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TwoPlanSelectorDrawer,
  TwoPlanComparisonCards,
  AdvisoryInsightsGrid,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  MobileLiveSummaryStrip,
  useFloatingHeroPill,
  AddonTogglePill,
  StoryHeaderBar,
  StoryHeroSection,
  StoryChaptersTimeline,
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
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [showStepUpPanel, setShowStepUpPanel] = useState(false);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateSwpPlan(plan1), [plan1]);
  const result2 = useMemo(() => evaluateSwpPlan(plan2), [plan2]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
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

  const compareRows = [
    { label: t.metricDrawRate, v1: `${result1.initialAnnualRatePct}%`, v2: `${result2.initialAnnualRatePct}%`, diff: null },
    { label: t.metricWithdrawn, v1: formatINRCompact(result1.totalWithdrawn), v2: formatINRCompact(result2.totalWithdrawn), diff: null },
    { label: t.metricRemaining, v1: formatINRCompact(result1.finalBalance), v2: formatINRCompact(result2.finalBalance), diff: null },
    {
      label: t.metricTotalValue,
      v1: formatINRCompact(result1.totalValueCreated),
      v2: formatINRCompact(result2.totalValueCreated),
      diff: totalDiff === 0 ? "—" : `${totalDiff > 0 ? "+" : "-"}${formatINRCompact(Math.abs(totalDiff))}`,
      diffClass: "text-emerald-700 dark:text-emerald-300 font-extrabold",
      highlight: true,
    },
  ];

  const renderCompareBtn = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 truncate">
        {t.withdrawalRateLabel}: {result.initialAnnualRatePct}% p.a.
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
      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode}
        compareLeft={{ label: "Plan 1 Bal", value: formatINRCompact(result1.finalBalance) }}
        compareRight={{ label: "Plan 2 Bal", value: formatINRCompact(result2.finalBalance) }}
        title={`${t.heroTitle} (${t.yrShort} ${years})`}
        heroValue={formatINRCompact(result.finalBalance)}
        kpis={[
          { label: t.totalWithdrawnLabel, value: formatINRCompact(result.totalWithdrawn) },
          {
            label: t.withdrawalRateLabel,
            value: `${result.initialAnnualRatePct}%`,
            labelClass: "text-sky-600 dark:text-sky-400",
            valueClass: "text-sky-600 dark:text-sky-400 font-extrabold",
          },
        ]}
      />

      <div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-y-5 xl:gap-x-8 items-start">
          {/* STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:sticky xl:top-24 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            {renderCompareBtn()}

            <MobileLiveSummaryStrip
              onScrollToBreakdown={scrollToHero}
              isCompareMode={isCompareMode}
              compareLeft={{ label: "Plan 1 Bal", value: formatINRCompact(result1.finalBalance) }}
              compareRight={{ label: "Plan 2 Bal", value: formatINRCompact(result2.finalBalance) }}
              title={`${t.heroTitle} (${t.yrShort} ${years})`}
              heroValue={formatINRCompact(result.finalBalance)}
              kpis={[
                { label: t.totalWithdrawnLabel, value: formatINRCompact(result.totalWithdrawn) },
                {
                  label: t.withdrawalRateLabel,
                  value: `${result.initialAnnualRatePct}%`,
                  labelClass: "text-sky-700 dark:text-sky-400",
                  valueClass: "text-sky-700 dark:text-sky-400 font-bold",
                },
              ]}
            />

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
                corpus1={result1.finalBalance}
                corpus2={result2.finalBalance}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.corpusLabel}
                tooltip={t.corpusTip}
                value={initialCorpus}
                onChange={(val) => updateCurrentPlan({ initialCorpus: val })}
                min={100000}
                max={100000000}
                sliderMax={25000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                  { label: "₹2Cr", value: 20000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.withdrawalLabel}
                tooltip={t.withdrawalTip}
                value={monthlyWithdrawal}
                onChange={(val) => updateCurrentPlan({ monthlyWithdrawal: val })}
                min={2000}
                max={1000000}
                sliderMax={200000}
                step={1000}
                prefix="₹"
                quickChips={[
                  { label: "₹20k", value: 20000 },
                  { label: "₹30k", value: 30000 },
                  { label: "₹50k", value: 50000 },
                  { label: "₹1L", value: 100000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.returnLabel}
                tooltip={t.returnTip}
                value={annualReturn}
                onChange={(val) => updateCurrentPlan({ annualReturn: val })}
                min={5}
                max={16}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "7.5%", value: 7.5 },
                  { label: "9%", value: 9 },
                  { label: "11%", value: 11 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.yearsLabel}
                tooltip={t.yearsTip}
                value={years}
                onChange={(val) => updateCurrentPlan({ years: val })}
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

              {(showStepUpPanel || stepUpPct > 0) && (
                <TactileSliderInput
                  compact
                  label={t.stepUpLabel}
                  tooltip={t.stepUpTip}
                  value={stepUpPct}
                  onChange={(val) => updateCurrentPlan({ stepUpPct: val })}
                  min={0}
                  max={15}
                  step={1}
                  suffix="%"
                  quickChips={[
                    { label: "0%", value: 0 },
                    { label: "5%", value: 5 },
                    { label: "7%", value: 7 },
                  ]}
                  footerNote={
                    stepUpPct > 0
                      ? t.stepUpLiveHint(formatINR(monthlyWithdrawal), formatINR(result.finalMonthlySwp), years)
                      : t.stepUpZeroHint
                  }
                />
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {t.addonsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <AddonTogglePill
                  active={showStepUpPanel || stepUpPct > 0}
                  onClick={() => {
                    const next = !(showStepUpPanel || stepUpPct > 0);
                    setShowStepUpPanel(next);
                    updateCurrentPlan({ stepUpPct: next ? stepUpPct || 5 : 0 });
                  }}
                  label={t.addonStepUp}
                />
              </div>
            </div>
          </aside>

          {/* STORY HERO, TIMELINE, INSIGHTS, CHART & TABLE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 space-y-6 min-w-0 pt-5 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 scroll-mt-4">

            <StoryHeaderBar
              badge={isCompareMode ? t.compareStoryTitle : t.storyBadge}
              rightSlot={
                result.depletedAtYear !== null ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                    <AlertTriangle size={12} />
                    <span>{t.depletionAlert(result.depletedAtYear)}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    <ShieldCheck size={12} />
                    <span>{t.sustainableBadge(years)}</span>
                  </span>
                )
              }
            />

            {isCompareMode ? (
              <TwoPlanComparisonCards
                headline={
                  totalDiff === 0
                    ? t.compareVerdictEqual
                    : totalDiff > 0
                    ? t.verdictBetter(t.plan2Label, formatINRCompact(totalDiff))
                    : t.verdictBetter(t.plan1Label, formatINRCompact(Math.abs(totalDiff)))
                }
                subNote="Comparing combined total benefit (total cash withdrawn + remaining corpus). Click any plan card below to edit its sliders."
                activePlanSlot={activePlanSlot}
                onSelectSlot={setActivePlanSlot}
                howMathWorksLabel={t.howMathWorksBtn}
                onShowMath={() => setShowStoryMathModal(true)}
                plans={[
                  {
                    slot: 1,
                    name: t.plan1Label,
                    summary: plan1Summary,
                    metricLabel: t.metricTotalValue,
                    metricValue: formatINRCompact(result1.totalValueCreated),
                    isWinner: totalDiff < 0,
                    winnerBadgeText: t.compareWinnerBadge,
                    stats: [
                      { label: t.withdrawalRateLabel, value: `${result1.initialAnnualRatePct}%` },
                      { label: t.totalWithdrawnLabel, value: formatINRCompact(result1.totalWithdrawn) },
                      { label: t.heroTitle, value: formatINRCompact(result1.finalBalance), valueClass: "text-emerald-600 dark:text-emerald-400" },
                    ],
                  },
                  {
                    slot: 2,
                    name: t.plan2Label,
                    summary: plan2Summary,
                    metricLabel: t.metricTotalValue,
                    metricValue: formatINRCompact(result2.totalValueCreated),
                    isWinner: totalDiff > 0,
                    winnerBadgeText: t.compareWinnerBadge,
                    stats: [
                      { label: t.withdrawalRateLabel, value: `${result2.initialAnnualRatePct}%` },
                      { label: t.totalWithdrawnLabel, value: formatINRCompact(result2.totalWithdrawn) },
                      { label: t.heroTitle, value: formatINRCompact(result2.finalBalance), valueClass: "text-emerald-600 dark:text-emerald-400" },
                    ],
                  },
                ]}
              />
            ) : (
              <>
                <StoryHeroSection
                  headline={takeawaySentence}
                  heroValue={formatINRCompact(result.finalBalance)}
                  badge={{
                    icon: result.depletedAtYear !== null ? AlertTriangle : ArrowDownCircle,
                    text:
                      result.depletedAtYear !== null
                        ? t.depletionAlert(result.depletedAtYear)
                        : `${result.totalMult}x total value`,
                    tone: result.depletedAtYear !== null ? "rose" : "emerald",
                  }}
                  howMathWorksLabel={t.howMathWorksBtn}
                  onShowMath={() => setShowStoryMathModal(true)}
                  breakdownStrip={
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded-lg bg-sky-50/70 dark:bg-sky-400/[0.06] border border-sky-200/70 dark:border-sky-400/20 text-xs tabular-nums">
                      <span className="text-slate-600 dark:text-zinc-300">
                        {t.withdrawalRateLabel}: <strong>{result.initialAnnualRatePct}% p.a.</strong>
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-bold">
                        • {t.totalWithdrawnLabel}: <strong>{formatINRCompact(result.totalWithdrawn)}</strong>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-extrabold">
                        • {t.totalBenefitLabel}: <strong>{formatINRCompact(result.totalValueCreated)}</strong>
                      </span>
                    </div>
                  }
                  splitBar={{
                    leftPct: withdrawnPct,
                    rightPct: balancePct,
                    leftLabel: t.totalWithdrawnLabel,
                    leftValue: formatINRCompact(result.totalWithdrawn),
                    rightLabel: t.heroTitle,
                    rightValue: formatINRCompact(result.finalBalance),
                  }}
                />

                <StoryChaptersTimeline
                  chapters={[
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
                  ]}
                />
              </>
            )}

            <AdvisoryInsightsGrid insights={advisoryInsights} />

            <ScheduleViewerCard
              chartTitle={isCompareMode ? t.compareChartTitle : t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={isCompareMode ? t.compareChartSub : t.chartSub}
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
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.depletedAtYear, years)}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colMonthlySwp}</th>
                        <th className="py-2 px-1.5">{t.colCumWithdrawn}</th>
                        <th className="py-2 px-2 text-right">{t.colEndBalance}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDep = row.year === result.depletedAtYear;
                        return (
                          <tr key={row.year} className={isDep ? "bg-rose-50/80 dark:bg-rose-500/15" : ""}>
                            <td className="py-2 px-2 font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}{isDep ? " ★" : ""}</td>
                            <td className="py-2 px-1.5 text-amber-600 font-semibold">{formatINRCompact(row.monthlySwp)}</td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300">{formatINRCompact(row.cumWithdrawn)}</td>
                            <td className="py-2 px-2 text-right font-extrabold text-slate-900 dark:text-zinc-100">{formatINRCompact(row.endBalance)}</td>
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
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwpCalculator;
