import React, { useState, useMemo, useEffect } from "react";
import {
  Target,
  CheckCircle2,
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
import {
  calculateStepUpSip,
  computeEquityMfPostTax,
  formatINR,
  formatINRCompact,
} from "./mathUtils";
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
    targetLabel: "Target Wealth Goal",
    targetTip: "The exact final corpus you want ready at the end of your horizon.",
    existingLabel: "Existing Savings Allocated",
    existingTip: "Current mutual fund balance or lumpsum earmarked for this goal today.",
    yearsLabel: "Time to Reach Goal",
    yearsTip: "Longer horizons dramatically reduce the monthly SIP needed.",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Equity mutual funds have averaged 11%–13% p.a. over 10+ years.",
    stepUpLabel: "Annual SIP Step-Up (%)",
    stepUpTip: "Start with a lower SIP today and increase yearly as income rises (0% = fixed).",
    stepUpLiveHint: (startSip, endSip, yrs, flatSip) =>
      `Grows ${startSip} → ${endSip}/mo by Yr ${yrs} (saves ${flatSip}/mo vs. flat SIP initially)`,
    stepUpZeroHint: "Constant monthly SIP (0% annual step-up)",
    resultHeader: "Action Plan & Roadmap",
    heroTitlePre: "Required Starting Monthly SIP",
    heroTitlePost: "Required SIP (Net Post-Tax Goal)",
    goalAchievedTitle: "Existing Savings Already Cover This Goal!",
    goalAchievedDesc: (fv) =>
      `Your existing lumpsum alone is projected to grow to ${fv} — no additional monthly SIP is required.`,
    existingShortLabel: "Existing Growth",
    sipShortLabel: "New SIP Put In",
    profitShortLabel: "Compounding Gain",
    takeawaySentence: (target, yrs, startSip, stepUp, totalOutflow, existing, isPostTax) =>
      existing > 0
        ? `With ${formatINRCompact(existing)} already allocated today, you need ${startSip}/mo${stepUp > 0 ? ` (+${stepUp}%/yr)` : ""} for ${yrs} years to achieve ${target}${isPostTax ? " net post-tax" : ""}.`
        : `To build ${target}${isPostTax ? " net after LTCG tax" : ""} in ${yrs} years, start with ${startSip}/mo${stepUp > 0 ? ` (+${stepUp}%/yr)` : ""} — contributing ${totalOutflow} while compounding builds the rest.`,
    insightLeverageTitle: "Compounding Leverage",
    insightLeverageBody: (profitPct, profitVal) =>
      `${profitPct}% of your final goal (${profitVal}) comes purely from market compounding rather than your pocket.`,
    insightStepUpTitle: "Step-Up Relief",
    insightStepUpBody: (stepPct, flatSip, reqSip) =>
      stepPct > 0
        ? `A ${stepPct}% step-up lowers your Year-1 SIP from ${flatSip} to ${reqSip}/mo.`
        : `Adding a 10% annual step-up would cut your starting SIP down to ${flatSip}/mo.`,
    insightRealTitle: "Purchasing Power",
    insightRealBody: (realVal) =>
      `At 6% annual inflation, ${realVal} reflects this goal's purchasing power in today's terms.`,
    chartTitle: "Path to Your Target Corpus",
    chartSub: "Synced with your tax & step-up settings",
    legendTotal: "Projected Fund",
    legendInvested: "Total Put In",
    targetLineLabel: "Target Goal",
    halfwayMarkerLabel: (yr) => `Yr ${yr}: 50% Milestone`,
    viewChart: "Progress Chart",
    colSip: "Monthly SIP",
    colTotalIn: "Put In",
    colProfit: "Wealth Gain",
    colBalance: "Fund Value",
    colProgress: "Goal %",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Portfolio crosses 50% of your target goal and accelerates.`
        : "Tip: Compounding momentum builds rapidly in the second half of your timeline.",
    metricReqSip: "Starting Monthly SIP",
    metricFinalSip: "Final Year Monthly SIP",
    metricTotalOutflow: "Total New SIP Outflow",
    metricFinalCorpus: "Projected Final Corpus",
    verdictTargetBetter: (planName, sipDiff) =>
      `${planName} lowers your starting monthly commitment by ${sipDiff}/mo to reach the target goal.`,
    waIntro: (targetStr) =>
      `Here is your personalized *Target Corpus Action Plan (${targetStr})* prepared by *Dalal Investments*:`,
    waTarget: "Target Wealth Goal",
    waExisting: "Existing Savings Allocated",
    waDuration: "Time Horizon",
    waReturn: "Expected Return",
    waStepUp: "Annual SIP Step-Up",
    waReqSip: "Required Starting Monthly SIP",
    waFinalSip: "Final Year Monthly SIP",
    waTotalOutflow: "Total New SIP Outflow",
    waProjectedFinal: "Projected Final Corpus",
    pdfTitle: "Target Corpus Action Plan",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    targetLabel: "लक्ष्य राशि (Target Goal)",
    targetTip: "निवेश अवधि के अंत में आप कितना कुल फंड तैयार करना चाहते हैं।",
    existingLabel: "आज उपलब्ध मौजूदा बचत",
    existingTip: "इस लक्ष्य के लिए आज उपलब्ध कोई एकमुश्त बचत या मौजूदा म्यूचुअल फंड।",
    yearsLabel: "लक्ष्य पूरा करने का समय",
    yearsTip: "अधिक समय मिलने से आवश्यक मासिक SIP काफी कम हो जाती है।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    stepUpLabel: "सालाना SIP स्टेप-अप (%)",
    stepUpTip: "आज कम SIP से शुरू करें और आय बढ़ने पर हर साल बढ़ाएं (0% = समान)।",
    stepUpLiveHint: (startSip, endSip, yrs, flatSip) =>
      `वर्ष ${yrs} तक ${startSip} → ${endSip}/माह (समान SIP के मुकाबले ${flatSip}/माह की बचत)`,
    stepUpZeroHint: "समान मासिक SIP (0% सालाना बढ़ोतरी)",
    resultHeader: "लक्ष्य कार्ययोजना और रोडमैप",
    heroTitlePre: "आवश्यक शुरुआती मासिक SIP",
    heroTitlePost: "आवश्यक SIP (पोस्ट-टैक्स लक्ष्य)",
    goalAchievedTitle: "मौजूदा बचत ही लक्ष्य के लिए पर्याप्त है!",
    goalAchievedDesc: (fv) =>
      `आपकी मौजूदा एकमुश्त राशि ही बढ़कर ${fv} हो जाएगी — किसी अतिरिक्त SIP की जरूरत नहीं।`,
    existingShortLabel: "मौजूदा ग्रोथ",
    sipShortLabel: "नया SIP निवेश",
    profitShortLabel: "कंपाउंडिंग लाभ",
    takeawaySentence: (target, yrs, startSip, stepUp, totalOutflow, existing, isPostTax) =>
      existing > 0
        ? `आज ${formatINRCompact(existing)} के निवेश के साथ, ${yrs} साल में ${target}${isPostTax ? " (टैक्स के बाद)" : ""} पाने के लिए ${startSip}/माह${stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""} की SIP करें।`
        : `${yrs} साल में ${target}${isPostTax ? " (LTCG टैक्स के बाद)" : ""} बनाने के लिए ${startSip}/माह${stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""} से शुरू करें — कुल निवेश ${totalOutflow} होगा और बाकी कंपाउंडिंग से बनेगा।`,
    insightLeverageTitle: "कंपाउंडिंग योगदान",
    insightLeverageBody: (profitPct, profitVal) =>
      `आपके अंतिम लक्ष्य का ${profitPct}% (${profitVal}) हिस्सा बाजार कंपाउंडिंग से बनता है।`,
    insightStepUpTitle: "स्टेप-अप राहत",
    insightStepUpBody: (stepPct, flatSip, reqSip) =>
      stepPct > 0
        ? `${stepPct}% स्टेप-अप से पहले साल की SIP ${flatSip} से घटकर ${reqSip}/माह रह जाती है।`
        : `10% सालाना स्टेप-अप जोड़ने से आपकी शुरुआती SIP घटकर ${flatSip}/माह हो जाएगी।`,
    insightRealTitle: "आज की क्रय शक्ति",
    insightRealBody: (realVal) =>
      `6% सालाना महंगाई के बाद, ${realVal} आज की कीमत में इस लक्ष्य के बराबर है।`,
    chartTitle: "लक्ष्य तक पहुँचने का सफर",
    chartSub: "टैक्स और स्टेप-अप सेटिंग्स के साथ लाइव रोडमैप",
    legendTotal: "अनुमानित फंड",
    legendInvested: "कुल जमा पूंजी",
    targetLineLabel: "लक्ष्य राशि",
    halfwayMarkerLabel: (yr) => `वर्ष ${yr}: 50% लक्ष्य`,
    viewChart: "प्रोग्रेस चार्ट",
    colSip: "मासिक SIP",
    colTotalIn: "कुल जमा",
    colProfit: "कुल लाभ",
    colBalance: "फंड वैल्यू",
    colProgress: "लक्ष्य %",
    tableInsightBanner: (yr) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): पोर्टफोलियो आपके लक्ष्य का 50% पार कर लेता है।`
        : "सुझाव: अवधि के दूसरे भाग में कंपाउंडिंग तेजी से काम करती है।",
    metricReqSip: "शुरुआती मासिक SIP",
    metricFinalSip: "अंतिम वर्ष मासिक SIP",
    metricTotalOutflow: "कुल नया SIP निवेश",
    metricFinalCorpus: "अनुमानित अंतिम फंड",
    verdictTargetBetter: (planName, sipDiff) =>
      `${planName} लक्ष्य पाने के लिए आपकी शुरुआती मासिक SIP को ${sipDiff}/माह कम करता है।`,
    waIntro: (targetStr) =>
      `*Dalal Investments* की ओर से आपकी *लक्ष्य फंड कार्ययोजना (${targetStr})* नीचे प्रस्तुत है:`,
    waTarget: "लक्ष्य राशि",
    waExisting: "मौजूदा शुरुआती बचत",
    waDuration: "समय अवधि",
    waReturn: "अनुमानित रिटर्न",
    waStepUp: "सालाना SIP स्टेप-अप",
    waReqSip: "आवश्यक शुरुआती मासिक SIP",
    waFinalSip: "अंतिम वर्ष की मासिक SIP",
    waTotalOutflow: "कुल नया SIP निवेश",
    waProjectedFinal: "अनुमानित अंतिम फंड",
    pdfTitle: "लक्ष्य फंड कार्ययोजना (Target Corpus Plan)",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    targetLabel: "લક્ષ્ય રકમ (Target Goal)",
    targetTip: "રોકાણ સમયગાળાના અંતે તમે કેટલું કુલ ફંડ બનાવવા માંગો છો.",
    existingLabel: "આજે ઉપલબ્ધ હાલની બચત",
    existingTip: "આ લક્ષ્ય માટે આજે ફાળવેલી કોઈ એકસાથે બચત અથવા મ્યુચ્યુઅલ ફંડ.",
    yearsLabel: "લક્ષ્ય પૂરું કરવાનો સમય",
    yearsTip: "વધુ વર્ષ હોવાથી જરૂરી માસિક SIP ઘણી ઓછી થઈ જાય છે.",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    stepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    stepUpTip: "આજે ઓછી SIP થી શરૂ કરો અને આવક વધતા દર વર્ષે વધારો (0% = એકસરખી).",
    stepUpLiveHint: (startSip, endSip, yrs, flatSip) =>
      `વર્ષ ${yrs} સુધીમાં ${startSip} → ${endSip}/માસ (ફ્લેટ SIP કરતાં ${flatSip}/માસ ઓછું)`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વાર્ષિક વધારો)",
    resultHeader: "લક્ષ્ય કાર્યયોજના અને રોડમેપ",
    heroTitlePre: "જરૂરી શરૂઆતની માસિક SIP",
    heroTitlePost: "જરૂરી SIP (પોસ્ટ-ટેક્સ લક્ષ્ય)",
    goalAchievedTitle: "હાલની બચત જ લક્ષ્ય માટે પૂરતી છે!",
    goalAchievedDesc: (fv) =>
      `તમારી હાલની એકસાથે રકમ જ વધીને ${fv} થઈ જશે — કોઈ વધારાની SIP ની જરૂર નથી.`,
    existingShortLabel: "હાલની વૃદ્ધિ",
    sipShortLabel: "નવું SIP રોકાણ",
    profitShortLabel: "કમ્પાઉન્ડિંગ નફો",
    takeawaySentence: (target, yrs, startSip, stepUp, totalOutflow, existing, isPostTax) =>
      existing > 0
        ? `આજે ${formatINRCompact(existing)} ના રોકાણ સાથે, ${yrs} વર્ષમાં ${target}${isPostTax ? " (ટેક્સ પછી)" : ""} મેળવવા ${startSip}/માસ${stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""} ની SIP કરો.`
        : `${yrs} વર્ષમાં ${target}${isPostTax ? " (LTCG ટેક્સ પછી)" : ""} બનાવવા ${startSip}/માસ${stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""} થી શરૂ કરો — કુલ રોકાણ ${totalOutflow} થશે અને બાકી કમ્પાઉન્ડિંગથી બનશે.`,
    insightLeverageTitle: "કમ્પાઉન્ડિંગ ફાળો",
    insightLeverageBody: (profitPct, profitVal) =>
      `તમારા અંતિમ લક્ષ્યનો ${profitPct}% (${profitVal}) હિસ્સો બજાર કમ્પાઉન્ડિંગમાંથી આવે છે.`,
    insightStepUpTitle: "સ્ટેપ-અપ રાહત",
    insightStepUpBody: (stepPct, flatSip, reqSip) =>
      stepPct > 0
        ? `${stepPct}% સ્ટેપ-અપ થી વર્ષ-1 ની SIP ${flatSip} થી ઘટીને ${reqSip}/માસ થઈ જાય છે.`
        : `10% વાર્ષિક સ્ટેપ-અપ ઉમેરવાથી તમારી શરૂઆતની SIP ઘટીને ${flatSip}/માસ થઈ જશે.`,
    insightRealTitle: "આજની ખરીદશક્તિ",
    insightRealBody: (realVal) =>
      `6% વાર્ષિક મોંઘવારી પછી, ${realVal} આજના ભાવમાં આ લક્ષ્યની બરાબર છે.`,
    chartTitle: "લક્ષ્ય સુધી પહોંચવાની સફર",
    chartSub: "ટેક્સ અને સ્ટેપ-અપ સેટિંગ્સ સાથે લાઇવ રોડમેપ",
    legendTotal: "અંદાજિત ફંડ",
    legendInvested: "કુલ જમા મૂડી",
    targetLineLabel: "લક્ષ્ય રકમ",
    halfwayMarkerLabel: (yr) => `વર્ષ ${yr}: 50% લક્ષ્ય`,
    viewChart: "પ્રોગ્રેસ ચાર્ટ",
    colSip: "માસિક SIP",
    colTotalIn: "કુલ જમા",
    colProfit: "કુલ નફો",
    colBalance: "ફંડ મૂલ્ય",
    colProgress: "લક્ષ્ય %",
    tableInsightBanner: (yr) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): પોર્ટફોલિયો તમારા લક્ષ્યના 50% પાર કરી લે છે.`
        : "ટિપ: સમયગાળાના બીજા ભાગમાં કમ્પાઉન્ડિંગ ઝડપથી કામ કરે છે.",
    metricReqSip: "શરૂઆતની માસિક SIP",
    metricFinalSip: "અંતિમ વર્ષ માસિક SIP",
    metricTotalOutflow: "કુલ નવું SIP રોકાણ",
    metricFinalCorpus: "અંદાજિત અંતિમ ફંડ",
    verdictTargetBetter: (planName, sipDiff) =>
      `${planName} લક્ષ્ય હાંસલ કરવા તમારી શરૂઆતની માસિક SIP ${sipDiff}/માસ ઘટાડે છે.`,
    waIntro: (targetStr) =>
      `*Dalal Investments* તરફથી તમારી *લક્ષ્ય ફંડ કાર્યયોજના (${targetStr})* નીચે મુજબ છે:`,
    waTarget: "લક્ષ્ય રકમ",
    waExisting: "હાલની શરૂઆતની બચત",
    waDuration: "સમયગાળો",
    waReturn: "અંદાજિત વળતર",
    waStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    waReqSip: "જરૂરી શરૂઆતની માસિક SIP",
    waFinalSip: "અંતિમ વર્ષની માસિક SIP",
    waTotalOutflow: "કુલ નવું SIP રોકાણ",
    waProjectedFinal: "અંદાજિત અંતિમ ફંડ",
    pdfTitle: "લક્ષ્ય ફંડ કાર્યયોજના (Target Corpus Plan)",
  },
};

const DEFAULT_PLAN_1 = {
  targetCorpus: 10000000,
  existingSavings: 0,
  years: 15,
  annualReturn: 12,
  stepUpPct: 0,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, stepUpPct: 10 };

function evaluateTargetPlan(plan, taxView) {
  const goal = Math.max(100000, Number(plan.targetCorpus) || 10000000);
  const existing = Math.max(0, Number(plan.existingSavings) || 0);
  const yrs = Math.max(1, Number(plan.years) || 15);
  const rate = Number(plan.annualReturn) || 12;
  const step = Number(plan.stepUpPct) || 0;

  const evalSipOutcome = (monthlySipVal) => {
    const sim = calculateStepUpSip({
      monthlySip: monthlySipVal,
      annualReturnPct: rate,
      years: yrs,
      stepUpPct: step,
    });
    const fvExisting = existing * Math.pow(1 + rate / 100, yrs);
    const grossTotal = fvExisting + sim.futureValue;
    const totalIn = existing + sim.totalInvested;
    const taxRes = computeEquityMfPostTax(grossTotal, totalIn, yrs);
    return {
      grossTotal,
      postTaxTotal: taxRes.postTaxValue,
    };
  };

  let low = 0;
  let high = goal * 2;
  for (let i = 0; i < 65; i++) {
    const mid = (low + high) / 2;
    const out = evalSipOutcome(mid);
    const achieved = taxView === "post" ? out.postTaxTotal : out.grossTotal;
    if (achieved < goal) low = mid;
    else high = mid;
  }

  const requiredMonthlySip = high <= 10 ? 0 : Math.ceil(high / 100) * 100;

  // Also compute counterfactual (0% if step>0, or 10% if step===0) for live hint/insight
  const altStep = step > 0 ? 0 : 10;
  let altLow = 0;
  let altHigh = goal * 2;
  for (let i = 0; i < 55; i++) {
    const mid = (altLow + altHigh) / 2;
    const sim = calculateStepUpSip({ monthlySip: mid, annualReturnPct: rate, years: yrs, stepUpPct: altStep });
    const fvEx = existing * Math.pow(1 + rate / 100, yrs);
    const gross = fvEx + sim.futureValue;
    const totalIn = existing + sim.totalInvested;
    const achieved = taxView === "post" ? computeEquityMfPostTax(gross, totalIn, yrs).postTaxValue : gross;
    if (achieved < goal) altLow = mid;
    else altHigh = mid;
  }
  const altMonthlySip = altHigh <= 10 ? 0 : Math.ceil(altHigh / 100) * 100;

  const monthlyRate = rate / 100 / 12;
  let corpus = existing;
  let totalSipInvested = 0;
  let currentSip = requiredMonthlySip;
  let halfwayYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    for (let m = 1; m <= 12; m++) {
      totalSipInvested += currentSip;
      corpus = (corpus + currentSip) * (1 + monthlyRate);
    }

    const totalPrincipalIn = existing + totalSipInvested;
    const taxRow = computeEquityMfPostTax(corpus, totalPrincipalIn, yr);
    const displayEnd = taxView === "post" ? taxRow.postTaxValue : Math.round(corpus);
    const displayGain = taxView === "post" ? taxRow.postTaxGain : Math.round(Math.max(0, corpus - totalPrincipalIn));
    const progressPct = Math.min(100, Math.round((displayEnd / goal) * 100));

    if (halfwayYear === null && progressPct >= 50) {
      halfwayYear = yr;
    }

    yearlySchedule.push({
      year: yr,
      monthlySip: Math.round(currentSip),
      totalSipInvested: Math.round(totalSipInvested),
      totalPrincipalIn: Math.round(totalPrincipalIn),
      wealthGained: Math.round(Math.max(0, corpus - totalPrincipalIn)),
      endBalance: Math.round(corpus),
      displayEnd,
      displayGain,
      progressPct,
    });

    currentSip *= 1 + step / 100;
  }

  const finalRow = yearlySchedule[yearlySchedule.length - 1];
  const futureValueOfExisting = Math.round(existing * Math.pow(1 + rate / 100, yrs));
  const finalMonthlySip =
    requiredMonthlySip > 0
      ? Math.round(requiredMonthlySip * Math.pow(1 + step / 100, Math.max(0, yrs - 1)))
      : 0;
  const totalPrincipalIn = Math.round(existing + totalSipInvested);
  const realGoalValue = Math.round(goal / Math.pow(1.06, yrs));

  return {
    goal,
    existing,
    requiredMonthlySip,
    altMonthlySip,
    finalMonthlySip,
    futureValueOfExisting,
    totalSipInvested: Math.round(totalSipInvested),
    totalPrincipalIn,
    projectedFinalCorpus: finalRow.displayEnd,
    grossFinalCorpus: finalRow.endBalance,
    totalWealthGained: finalRow.displayGain,
    halfwayYear,
    realGoalValue,
    yearlySchedule,
  };
}

const CustomTargetTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[220px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-400/[0.12] text-sky-700 dark:text-sky-300 text-[10px] font-bold">
            {row.progressPct}%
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
              <span className="text-slate-500">{t.colSip}:</span>
              <span className="font-bold text-sky-600 dark:text-sky-400">{formatINR(row.monthlySip)}/mo</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.colTotalIn}:</span>
              <span className="font-bold text-slate-800 dark:text-zinc-200">{formatINRCompact(row.totalPrincipalIn)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.colBalance}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.displayEnd)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const TargetCorpusCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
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

  const result1 = useMemo(() => evaluateTargetPlan(plan1, taxView), [plan1, taxView]);
  const result2 = useMemo(() => evaluateTargetPlan(plan2, taxView), [plan2, taxView]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const { targetCorpus, existingSavings, years, annualReturn, stepUpPct } = activePlanObj;

  const investedRatio =
    result.projectedFinalCorpus > 0
      ? Math.min(100, Math.round((result.totalPrincipalIn / result.projectedFinalCorpus) * 100))
      : 0;
  const profitRatio = 100 - investedRatio;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.yearlySchedule.length, result2.yearlySchedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Corpus: result1.yearlySchedule[idx]?.displayEnd ?? null,
      plan2Corpus: result2.yearlySchedule[idx]?.displayEnd ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightLeverageTitle,
        body: t.insightLeverageBody(profitRatio, formatINRCompact(result.totalWealthGained)),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(
          stepUpPct,
          formatINR(result.altMonthlySip),
          formatINR(result.requiredMonthlySip)
        ),
      },
      {
        icon: Wallet,
        title: t.insightRealTitle,
        body: t.insightRealBody(formatINRCompact(result.realGoalValue)),
      },
    ],
    [t, profitRatio, result, stepUpPct]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.goal),
        years,
        formatINR(result.requiredMonthlySip),
        stepUpPct,
        formatINRCompact(result.totalSipInvested),
        result.existing,
        taxView === "post"
      ),
    [t, result, years, stepUpPct, taxView]
  );

  useEffect(() => {
    const targetCompact = formatINRCompact(result.goal);
    const isPost = taxView === "post";

    const stepUpLine =
      stepUpPct > 0 && result.requiredMonthlySip > 0
        ? `• ${t.waStepUp}: *${stepUpPct}%* (${t.waFinalSip}: ${formatINR(result.finalMonthlySip)}/mo)\n`
        : "";
    const existingLine =
      result.existing > 0
        ? `• ${t.waExisting}: *${formatINRCompact(result.existing)}* (Grows to *${formatINRCompact(result.futureValueOfExisting)}*)\n`
        : "";

    const twoPlanBlock = isCompareMode
      ? `\n⚖️ *Side-by-Side Plan Comparison*\n` +
        `• *Plan 1:* ${formatINR(result1.requiredMonthlySip)}/mo (${plan1.stepUpPct}% step-up, ${plan1.years}y) → *${formatINRCompact(result1.projectedFinalCorpus)}*\n` +
        `• *Plan 2:* ${formatINR(result2.requiredMonthlySip)}/mo (${plan2.stepUpPct}% step-up, ${plan2.years}y) → *${formatINRCompact(result2.projectedFinalCorpus)}*\n`
      : "";

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(targetCompact)}\n\n` +
      `• ${t.waTarget}: *${targetCompact}* (${isPost ? t.taxPostLabel : t.taxPreLabel})\n` +
      existingLine +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}*\n` +
      `• ${t.waReturn}: *${annualReturn}% p.a.*\n\n` +
      `📊 *Required Action Plan*\n` +
      `• *${t.waReqSip}: ${formatINR(result.requiredMonthlySip)}/mo*\n` +
      stepUpLine +
      `• ${t.waTotalOutflow}: *${formatINRCompact(result.totalSipInvested)}*\n` +
      `• ${t.waProjectedFinal}: *${formatINRCompact(result.projectedFinalCorpus)}*\n` +
      `${twoPlanBlock}\n${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestoneStep = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % milestoneStep === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: `${formatINR(r.monthlySip)}/mo`,
        invested: formatINRCompact(r.totalPrincipalIn),
        profit: `+${formatINRCompact(r.displayGain)}`,
        total: `${formatINRCompact(r.displayEnd)} (${r.progressPct}%)`,
      }));

    const fullTable = {
      title: `${t.viewTable} — ${targetCompact}`,
      headers: [t.colYear, t.colSip, t.colTotalIn, t.colProfit, t.colProgress, t.colBalance],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === result.halfwayYear,
        cells: [
          `${t.yrShort} ${row.year}${row.year === result.halfwayYear ? " ★" : ""}`,
          `${formatINR(row.monthlySip)}/mo`,
          formatINRCompact(row.totalPrincipalIn),
          `+${formatINRCompact(row.displayGain)}`,
          `${row.progressPct}%`,
          formatINRCompact(row.displayEnd),
        ],
      })),
    };

    onSummaryChange({
      title: `${t.pdfTitle} (${targetCompact})`,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${years} ${t.yearsUnit} @ ${annualReturn}% p.a.`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waTarget, value: targetCompact },
        { label: t.waExisting, value: result.existing > 0 ? formatINRCompact(result.existing) : "₹0" },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
        { label: t.waReturn, value: `${annualReturn}% (${stepUpPct}% Step-Up)` },
      ],
      highlights: [
        { label: t.sipShortLabel, sub: `${investedRatio}% of target funded`, value: formatINRCompact(result.totalPrincipalIn) },
        { label: t.profitShortLabel, sub: `${profitRatio}% compounding share`, value: `+${formatINRCompact(result.totalWealthGained)}` },
        {
          label: isPost ? t.heroTitlePost : t.heroTitlePre,
          sub: stepUpPct > 0 ? `Starts ${formatINR(result.requiredMonthlySip)} → ${formatINR(result.finalMonthlySip)}/mo` : `Fixed for ${years} ${t.yearsUnit}`,
          value: `${formatINR(result.requiredMonthlySip)} / mo`,
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: "standard",
        data: result.yearlySchedule.map((r) => ({
          ...r,
          endBalance: r.displayEnd,
          totalInvested: r.totalPrincipalIn,
        })),
        showFd: false,
        crossoverYear: result.halfwayYear,
        labels: {
          chartTitle: t.chartTitle,
          total: t.legendTotal,
          invested: t.legendInvested,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, years, annualReturn, stepUpPct, taxView, result, result1, result2,
    plan1, plan2, isCompareMode, investedRatio, profitRatio, advisoryInsights,
    takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendTotal, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendInvested, textClass: "text-slate-600 dark:text-zinc-300", dotClass: "bg-slate-400" },
        { label: `${t.targetLineLabel} (${formatINRCompact(result.goal)})`, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINRCompact(plan1.targetCorpus)} • ${plan1.stepUpPct}% • ${plan1.years}y → ${formatINR(result1.requiredMonthlySip)}/mo`;
  const plan2Summary = `${formatINRCompact(plan2.targetCorpus)} • ${plan2.stepUpPct}% • ${plan2.years}y → ${formatINR(result2.requiredMonthlySip)}/mo`;

  const sipDiff = result2.requiredMonthlySip - result1.requiredMonthlySip;
  const compareRows = [
    {
      label: t.metricReqSip,
      v1: `${formatINR(result1.requiredMonthlySip)}/mo`,
      v2: `${formatINR(result2.requiredMonthlySip)}/mo`,
      diff: sipDiff === 0 ? "—" : `${sipDiff > 0 ? "+" : "-"}${formatINR(Math.abs(sipDiff))}/mo`,
      diffClass: sipDiff <= 0 ? "text-emerald-700 dark:text-emerald-300 font-extrabold" : "text-amber-600 font-bold",
      highlight: true,
    },
    {
      label: t.metricFinalSip,
      v1: `${formatINR(result1.finalMonthlySip)}/mo`,
      v2: `${formatINR(result2.finalMonthlySip)}/mo`,
      diff: null,
    },
    {
      label: t.metricTotalOutflow,
      v1: formatINRCompact(result1.totalSipInvested),
      v2: formatINRCompact(result2.totalSipInvested),
      diff: result2.totalSipInvested === result1.totalSipInvested
        ? "—"
        : `${result2.totalSipInvested > result1.totalSipInvested ? "+" : "-"}${formatINRCompact(Math.abs(result2.totalSipInvested - result1.totalSipInvested))}`,
    },
    {
      label: t.metricFinalCorpus,
      v1: formatINRCompact(result1.projectedFinalCorpus),
      v2: formatINRCompact(result2.projectedFinalCorpus),
      diff: null,
    },
  ];

  const renderCompareBtn = () => (
    <div className="flex items-center justify-end pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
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
        compareLeft={{ label: "Plan 1", value: `${formatINR(result1.requiredMonthlySip)}/mo` }}
        compareRight={{ label: "Plan 2", value: `${formatINR(result2.requiredMonthlySip)}/mo` }}
        title={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
        heroValue={`${formatINR(result.requiredMonthlySip)}/mo`}
        kpis={[
          { label: t.sipShortLabel, value: formatINRCompact(result.totalPrincipalIn) },
          {
            label: t.profitShortLabel,
            value: `+${formatINRCompact(result.totalWealthGained)}`,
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
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                customRows={compareRows}
                verdictText={
                  sipDiff === 0
                    ? t.compareVerdictEqual
                    : sipDiff < 0
                    ? t.verdictTargetBetter(t.plan2Label, formatINR(Math.abs(sipDiff)))
                    : t.verdictTargetBetter(t.plan1Label, formatINR(sipDiff))
                }
              />
            ) : result.requiredMonthlySip === 0 ? (
              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-700/60 p-4 sm:p-5 flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100">
                    {t.goalAchievedTitle}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {t.goalAchievedDesc(formatINRCompact(result.futureValueOfExisting))}
                  </p>
                </div>
              </div>
            ) : (
              <HeroResultBanner
                badgeIcon={Target}
                badgeText={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
                futureValue={result.requiredMonthlySip}
                subtitleNote={takeawaySentence}
                kpis={[
                  {
                    label: result.existing > 0 ? t.existingShortLabel : t.waTarget,
                    value: result.existing > 0 ? formatINRCompact(result.futureValueOfExisting) : formatINRCompact(result.goal),
                    sub: result.existing > 0 ? `From ${formatINRCompact(result.existing)}` : `${years} ${t.yearsUnit} goal`,
                  },
                  { label: t.sipShortLabel, value: formatINRCompact(result.totalSipInvested), sub: `${investedRatio}% share` },
                  { label: t.profitShortLabel, value: `+${formatINRCompact(result.totalWealthGained)}`, sub: `${profitRatio}% compounding` },
                ]}
                splitBar={{
                  leftPct: investedRatio,
                  rightPct: profitRatio,
                  leftLabel: t.sipShortLabel,
                  leftValue: formatINRCompact(result.totalPrincipalIn),
                  rightLabel: t.profitShortLabel,
                  rightValue: `+${formatINRCompact(result.totalWealthGained)}`,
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
                corpus1={result1.requiredMonthlySip}
                corpus2={result2.requiredMonthlySip}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.targetLabel}
                tooltip={t.targetTip}
                value={targetCorpus}
                onChange={(val) => updateCurrentPlan({ targetCorpus: val })}
                min={500000}
                max={250000000}
                sliderMax={100000000}
                step={500000}
                prefix="₹"
                quickChips={[
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                  { label: "₹2Cr", value: 20000000 },
                  { label: "₹5Cr", value: 50000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.existingLabel}
                tooltip={t.existingTip}
                value={existingSavings}
                onChange={(val) => updateCurrentPlan({ existingSavings: val })}
                min={0}
                max={50000000}
                sliderMax={10000000}
                step={50000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹2L", value: 200000 },
                  { label: "₹5L", value: 500000 },
                  { label: "₹15L", value: 1500000 },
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
                  { label: "15%", value: 15 },
                ]}
                footerNote={
                  stepUpPct > 0
                    ? t.stepUpLiveHint(
                        formatINR(result.requiredMonthlySip),
                        formatINR(result.finalMonthlySip),
                        years,
                        formatINR(Math.max(0, result.altMonthlySip - result.requiredMonthlySip))
                      )
                    : t.stepUpZeroHint
                }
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
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.returnLabel}
                tooltip={t.returnTip}
                value={annualReturn}
                onChange={(val) => updateCurrentPlan({ annualReturn: val })}
                min={6}
                max={20}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                  { label: "15%", value: 15 },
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
                        <linearGradient id="targetTotalGrad" x1="0" y1="0" x2="0" y2="1">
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
                        content={<CustomTargetTooltip t={t} isCompareMode={isCompareMode} />}
                      />
                      {!isCompareMode && (
                        <ReferenceLine y={result.goal} stroke="#d97706" strokeDasharray="5 3" strokeWidth={1.8} />
                      )}
                      {!isCompareMode && result.halfwayYear && (
                        <ReferenceLine
                          x={result.halfwayYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.halfwayMarkerLabel(result.halfwayYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area type="monotone" dataKey="plan1Corpus" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Corpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#targetTotalGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="displayEnd" stroke="#0284c7" strokeWidth={2.5} fill="url(#targetTotalGrad)" />
                          <Area type="monotone" dataKey="totalPrincipalIn" stroke="#64748b" strokeWidth={1.6} fill="#64748b" fillOpacity={0.06} />
                        </>
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.halfwayYear)}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colTotalIn}</th>
                        <th className="py-2 px-1.5">{t.colProfit}</th>
                        <th className="py-2 px-2 text-right">{t.colBalance}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isHalf = row.year === result.halfwayYear;
                        return (
                          <tr key={row.year} className={isHalf ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}>
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                                {t.yrShort} {row.year}{isHalf ? " ★" : ""}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
                                {formatINRCompact(row.monthlySip)}/mo
                              </span>
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300 font-medium">
                              {formatINRCompact(row.totalPrincipalIn)}
                            </td>
                            <td className="py-2 px-1.5 font-semibold text-emerald-600">
                              +{formatINRCompact(row.displayGain)}
                            </td>
                            <td className="py-2 px-2 text-right">
                              <span className="font-extrabold text-slate-900 dark:text-zinc-100 block">{formatINRCompact(row.displayEnd)}</span>
                              <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 block">{row.progressPct}%</span>
                            </td>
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
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colSip}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colTotalIn}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colProfit}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colProgress}</th>
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colBalance}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isHalf = row.year === result.halfwayYear;
                        return (
                          <tr key={row.year} className={isHalf ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isHalf ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINR(row.monthlySip)}/mo</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.totalPrincipalIn)}</td>
                            <td className="py-2 px-2.5 font-semibold text-emerald-600 whitespace-nowrap">+{formatINRCompact(row.displayGain)}</td>
                            <td className="py-2 px-2.5 font-bold text-sky-700 dark:text-sky-300 whitespace-nowrap">{row.progressPct}%</td>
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

export default TargetCorpusCalculator;
