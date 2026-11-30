import React, { useState, useMemo, useEffect } from "react";
import {
  Compass,
  GraduationCap,
  Heart,
  Home,
  Car,
  Plane,
  Umbrella,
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

const GOAL_PRESETS = [
  { id: "retirement", icon: Umbrella, defaultCost: 15000000, defaultYears: 20, defaultInflation: 7, defaultReturn: 12, names: { en: "Retirement", hi: "रिटायरमेंट", gu: "નિવૃત્તિ" } },
  { id: "education", icon: GraduationCap, defaultCost: 2500000, defaultYears: 15, defaultInflation: 10, defaultReturn: 12, names: { en: "Education", hi: "उच्च शिक्षा", gu: "ઉચ્ચ શિક્ષણ" } },
  { id: "marriage", icon: Heart, defaultCost: 3000000, defaultYears: 18, defaultInflation: 8, defaultReturn: 12, names: { en: "Marriage", hi: "शादी", gu: "લગ્ન" } },
  { id: "home", icon: Home, defaultCost: 5000000, defaultYears: 7, defaultInflation: 7, defaultReturn: 11, names: { en: "Home", hi: "सपनों का घर", gu: "ઘર" } },
  { id: "car", icon: Car, defaultCost: 1500000, defaultYears: 5, defaultInflation: 6, defaultReturn: 10, names: { en: "Car", hi: "नई कार", gu: "નવી કાર" } },
  { id: "vacation", icon: Plane, defaultCost: 500000, defaultYears: 3, defaultInflation: 7, defaultReturn: 9.5, names: { en: "Vacation", hi: "वेकेशन", gu: "વેકેશન" } },
];

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    chooseGoalLabel: "Select Life Goal",
    todayCostLabel: "Goal Cost Today",
    todayCostTip: "What this milestone would cost if paid in today's prices.",
    yearsLabel: "Years Until Goal",
    yearsTip: "Time remaining until you need to withdraw for this goal.",
    inflationLabel: "Annual Inflation (%)",
    inflationTip: "Education typically inflates at ~10%, general lifestyle at ~6%–7%.",
    existingLabel: "Existing Savings Allocated",
    existingTip: "Current savings already earmarked specifically for this goal.",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Assumed annual return on your goal-linked portfolio.",
    stepUpLabel: "Annual SIP Step-Up (%)",
    stepUpTip: "Increase monthly SIP annually as income rises (0% = fixed).",
    stepUpLiveHint: (start, end, yrs) => `Scales ${start} → ${end}/mo by Yr ${yrs}`,
    stepUpZeroHint: "Constant monthly SIP (0% annual step-up)",
    resultHeader: "Inflation-Adjusted Goal Plan",
    heroTitlePre: "Required Starting Monthly SIP",
    heroTitlePost: "Required SIP (Net Post-Tax Goal)",
    goalCoveredTitle: "Existing Savings Already Cover This Goal!",
    goalCoveredDesc: (fv) =>
      `Your allocated savings grow to ${fv}, covering the inflation-adjusted future cost with zero extra SIP.`,
    todayCostCard: "Today's Cost",
    futureCostCard: "Future Cost",
    inflationImpactCard: "Inflation Impact",
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `${goalName} costing ${todayCost} today grows to ${futureCost} in ${yrs} yrs (@ ${inf}% inf.). Start ${reqSip}/mo${stepUp > 0 ? ` (+${stepUp}%/yr)` : ""} to achieve 100%${isPost ? " net post-tax" : ""}.`,
    insightInfTitle: "Inflation Multiplier",
    insightInfBody: (today, future, pct) =>
      `Inflation adds +${pct}% (+${future}) over ${today} today — why investing above inflation is essential.`,
    insightStepUpTitle: "Step-Up Relief",
    insightStepUpBody: (step, altSip, reqSip) =>
      step > 0
        ? `Your ${step}% annual step-up lowers Year-1 SIP from ${altSip} to ${reqSip}/mo.`
        : `Adding a 10% step-up lowers your starting SIP down to ${altSip}/mo.`,
    insightCompTitle: "Compounding Share",
    insightCompBody: (profitPct, gain) =>
      `Market compounding contributes ${profitPct}% (${gain}) of your future goal corpus.`,
    chartTitle: "Goal Funding Trajectory",
    chartSub: "Synced with inflation-adjusted target & tax settings",
    legendFund: "Projected Fund",
    legendInvested: "Total Put In",
    targetMarker: "Future Goal",
    halfwayMarker: (yr) => `Yr ${yr}: 50% Funded`,
    viewChart: "Progress Chart",
    colSip: "Monthly SIP",
    colInvested: "Put In",
    colProfit: "Wealth Gain",
    colBalance: "Fund Value",
    colPct: "Goal %",
    tableInsightBanner: (yr, futureCost) =>
      yr
        ? `Highlighted Row (Year ${yr}): Fund reaches 50% of your ${futureCost} inflation-adjusted target.`
        : `Target Goal: ${futureCost} (inflation-adjusted)`,
    metricReqSip: "Starting Monthly SIP",
    metricFutureCost: "Inflation-Adjusted Goal",
    metricOutflow: "Total SIP Put In",
    metricFinalCorpus: "Projected Final Fund",
    verdictBetter: (planName, sipDiff) =>
      `${planName} lowers your starting monthly SIP commitment by ${sipDiff}/mo.`,
    waIntro: (goalName) =>
      `Here is your personalized *${goalName} Financial Plan* prepared by *Dalal Investments*:`,
    waTodayCost: "Today's Cost",
    waHorizon: "Time Horizon",
    waInflation: "Assumed Inflation",
    waFutureCost: "Inflation-Adjusted Target",
    waReturn: "Expected Return",
    waReqSip: "Required Monthly SIP",
    waTotalOutflow: "Total SIP Put In",
    pdfTitle: (goalName) => `${goalName} — Goal Financial Plan`,
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    chooseGoalLabel: "जीवन का लक्ष्य चुनें",
    todayCostLabel: "आज की लागत",
    todayCostTip: "यदि आज यह लक्ष्य पूरा करना हो तो कितनी कीमत होगी।",
    yearsLabel: "लक्ष्य तक समय (साल)",
    yearsTip: "अब से कितने साल बाद आपको यह फंड चाहिए।",
    inflationLabel: "सालाना महंगाई (%)",
    inflationTip: "शिक्षा की महंगाई ~10% और सामान्य खर्च ~6%–7% बढ़ते हैं।",
    existingLabel: "मौजूदा बचत (वैकल्पिक)",
    existingTip: "इस लक्ष्य के लिए पहले से रखी गई बचत।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "लक्ष्य-आधारित पोर्टफोलियो का अनुमानित वार्षिक रिटर्न।",
    stepUpLabel: "सालाना SIP स्टेप-अप (%)",
    stepUpTip: "आय बढ़ने के साथ हर साल मासिक SIP बढ़ाएं (0% = समान)।",
    stepUpLiveHint: (start, end, yrs) => `वर्ष ${yrs} तक ${start} → ${end}/माह`,
    stepUpZeroHint: "समान मासिक SIP (0% बढ़ोतरी)",
    resultHeader: "महंगाई-समायोजित लक्ष्य योजना",
    heroTitlePre: "आवश्यक शुरुआती मासिक SIP",
    heroTitlePost: "आवश्यक SIP (पोस्ट-टैक्स लक्ष्य)",
    goalCoveredTitle: "मौजूदा बचत ही इस लक्ष्य के लिए पर्याप्त है!",
    goalCoveredDesc: (fv) =>
      `आपकी मौजूदा बचत बढ़कर ${fv} हो जाएगी, जिससे अतिरिक्त SIP की जरूरत नहीं।`,
    todayCostCard: "आज की लागत",
    futureCostCard: "भविष्य की लागत",
    inflationImpactCard: "महंगाई का असर",
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `आज ${todayCost} का '${goalName}' लक्ष्य ${yrs} साल बाद (${inf}% महंगाई पर) ${futureCost} होगा। ${reqSip}/माह${stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""} SIP से 100%${isPost ? " पोस्ट-टैक्स" : ""} लक्ष्य पूरा होगा।`,
    insightInfTitle: "महंगाई का प्रभाव",
    insightInfBody: (today, future, pct) =>
      `महंगाई आज की लागत (${today}) में +${pct}% (+${future}) जोड़ देती है।`,
    insightStepUpTitle: "स्टेप-अप राहत",
    insightStepUpBody: (step, altSip, reqSip) =>
      step > 0
        ? `${step}% स्टेप-अप से शुरुआती SIP ${altSip} से घटकर ${reqSip}/माह रह जाती है।`
        : `10% स्टेप-अप जोड़ने से शुरुआती SIP घटकर ${altSip}/माह हो जाएगी।`,
    insightCompTitle: "कंपाउंडिंग हिस्सा",
    insightCompBody: (profitPct, gain) =>
      `बाजार कंपाउंडिंग से आपके भविष्य के फंड का ${profitPct}% (${gain}) हिस्सा बनता है।`,
    chartTitle: "लक्ष्य फंड निर्माण ग्राफ",
    chartSub: "महंगाई-समायोजित लक्ष्य और टैक्स सेटिंग्स के साथ सिंक",
    legendFund: "अनुमानित फंड",
    legendInvested: "कुल जमा पूंजी",
    targetMarker: "भविष्य लक्ष्य",
    halfwayMarker: (yr) => `वर्ष ${yr}: 50% पूर्ण`,
    viewChart: "प्रोग्रेस चार्ट",
    colSip: "मासिक SIP",
    colInvested: "कुल जमा",
    colProfit: "वेल्थ लाभ",
    colBalance: "फंड वैल्यू",
    colPct: "लक्ष्य %",
    tableInsightBanner: (yr, futureCost) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): फंड ${futureCost} लक्ष्य का 50% पार कर लेता है।`
        : `लक्ष्य राशि: ${futureCost} (महंगाई समायोजित)`,
    metricReqSip: "शुरुआती मासिक SIP",
    metricFutureCost: "भविष्य लक्ष्य राशि",
    metricOutflow: "कुल नया SIP निवेश",
    metricFinalCorpus: "अनुमानित अंतिम फंड",
    verdictBetter: (planName, sipDiff) =>
      `${planName} आपकी शुरुआती मासिक SIP को ${sipDiff}/माह कम करता है।`,
    waIntro: (goalName) =>
      `*Dalal Investments* की ओर से आपकी *${goalName} वित्तीय योजना* नीचे प्रस्तुत है:`,
    waTodayCost: "आज की लागत",
    waHorizon: "समय अवधि",
    waInflation: "अनुमानित महंगाई",
    waFutureCost: "भविष्य की कुल लागत",
    waReturn: "अनुमानित रिटर्न",
    waReqSip: "आवश्यक मासिक SIP",
    waTotalOutflow: "कुल SIP निवेश",
    pdfTitle: (goalName) => `${goalName} — लक्ष्य वित्तीय योजना`,
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    chooseGoalLabel: "જીવનનું લક્ષ્ય પસંદ કરો",
    todayCostLabel: "આજનો ખર્ચ",
    todayCostTip: "આજે આ લક્ષ્ય પૂરું કરવું હોય તો કેટલો ખર્ચ થાય.",
    yearsLabel: "લક્ષ્ય સુધીનો સમય (વર્ષ)",
    yearsTip: "હવેથી કેટલા વર્ષ પછી તમને આ ફંડની જરૂર પડશે.",
    inflationLabel: "વાર્ષિક મોંઘવારી (%)",
    inflationTip: "શિક્ષણની મોંઘવારી ~10% અને સામાન્ય ખર્ચ ~6%–7% ના દરે વધે છે.",
    existingLabel: "હાલની બચત (વૈકલ્પિક)",
    existingTip: "આ લક્ષ્ય માટે પહેલેથી ફાળવેલી બચત.",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "લક્ષ્ય-આધારિત પોર્ટફોલિયોનું અંદાજિત વાર્ષિક વળતર.",
    stepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    stepUpTip: "આવક વધતા દર વર્ષે માસિક SIP વધારો (0% = એકસરખી).",
    stepUpLiveHint: (start, end, yrs) => `વર્ષ ${yrs} સુધીમાં ${start} → ${end}/માસ`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વધારો)",
    resultHeader: "મોંઘવારી-સમાયોજિત લક્ષ્ય યોજના",
    heroTitlePre: "જરૂરી શરૂઆતની માસિક SIP",
    heroTitlePost: "જરૂરી SIP (પોસ્ટ-ટેક્સ લક્ષ્ય)",
    goalCoveredTitle: "હાલની બચત જ આ લક્ષ્ય માટે પૂરતી છે!",
    goalCoveredDesc: (fv) =>
      `તમારી હાલની બચત વધીને ${fv} થઈ જશે, જેથી વધારાની SIP ની જરૂર નથી.`,
    todayCostCard: "આજનો ખર્ચ",
    futureCostCard: "ભવિષ્યનો ખર્ચ",
    inflationImpactCard: "મોંઘવારીની અસર",
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `આજે ${todayCost} નું '${goalName}' લક્ષ્ય ${yrs} વર્ષ પછી (${inf}% મોંઘવારી પર) ${futureCost} થશે. ${reqSip}/માસ${stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""} SIP થી 100%${isPost ? " પોસ્ટ-ટેક્સ" : ""} લક્ષ્ય પૂર્ણ થશે.`,
    insightInfTitle: "મોંઘવારીની અસર",
    insightInfBody: (today, future, pct) =>
      `મોંઘવારી આજના ખર્ચ (${today}) માં +${pct}% (+${future}) ઉમેરી દે છે.`,
    insightStepUpTitle: "સ્ટેપ-અપ રાહત",
    insightStepUpBody: (step, altSip, reqSip) =>
      step > 0
        ? `${step}% સ્ટેપ-અપ થી શરૂઆતની SIP ${altSip} થી ઘટીને ${reqSip}/માસ થઈ જાય છે.`
        : `10% સ્ટેપ-અપ ઉમેરવાથી શરૂઆતની SIP ઘટીને ${altSip}/માસ થઈ જશે.`,
    insightCompTitle: "કમ્પાઉન્ડિંગ હિસ્સો",
    insightCompBody: (profitPct, gain) =>
      `બજાર કમ્પાઉન્ડિંગથી તમારા ભવિષ્યના ફંડનો ${profitPct}% (${gain}) હિસ્સો બને છે.`,
    chartTitle: "લક્ષ્ય ફંડ નિર્માણ ગ્રાફ",
    chartSub: "મોંઘવારી-સમાયોજિત લક્ષ્ય અને ટેક્સ સેટિંગ્સ સાથે સિંક",
    legendFund: "અંદાજિત ફંડ",
    legendInvested: "કુલ જમા મૂડી",
    targetMarker: "ભવિષ્ય લક્ષ્ય",
    halfwayMarker: (yr) => `વર્ષ ${yr}: 50% પૂર્ણ`,
    viewChart: "પ્રોગ્રેસ ચાર્ટ",
    colSip: "માસિક SIP",
    colInvested: "કુલ જમા",
    colProfit: "વેલ્થ નફો",
    colBalance: "ફંડ મૂલ્ય",
    colPct: "લક્ષ્ય %",
    tableInsightBanner: (yr, futureCost) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): ફંડ ${futureCost} લક્ષ્યના 50% પાર કરી લે છે.`
        : `લક્ષ્ય રકમ: ${futureCost} (મોંઘવારી સમાયોજિત)`,
    metricReqSip: "શરૂઆતની માસિક SIP",
    metricFutureCost: "ભવિષ્ય લક્ષ્ય રકમ",
    metricOutflow: "કુલ નવું SIP રોકાણ",
    metricFinalCorpus: "અંદાજિત અંતિમ ફંડ",
    verdictBetter: (planName, sipDiff) =>
      `${planName} તમારી શરૂઆતની માસિક SIP ${sipDiff}/માસ ઘટાડે છે.`,
    waIntro: (goalName) =>
      `*Dalal Investments* તરફથી તમારી *${goalName} નાણાકીય યોજના* નીચે મુજબ છે:`,
    waTodayCost: "આજનો ખર્ચ",
    waHorizon: "સમયગાળો",
    waInflation: "અંદાજિત મોંઘવારી",
    waFutureCost: "ભવિષ્યનો કુલ ખર્ચ",
    waReturn: "અંદાજિત વળતર",
    waReqSip: "જરૂરી માસિક SIP",
    waTotalOutflow: "કુલ SIP રોકાણ",
    pdfTitle: (goalName) => `${goalName} — લક્ષ્ય નાણાકીય યોજના`,
  },
};

const DEFAULT_PLAN_1 = {
  selectedGoalId: "education",
  todayCost: 2500000,
  years: 15,
  inflationRate: 10,
  existingSavings: 0,
  annualReturn: 12,
  stepUpPct: 5,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, stepUpPct: 10 };

function evaluateGoalPlan(plan, taxView) {
  const baseCost = Math.max(50000, Number(plan.todayCost) || 500000);
  const yrs = Math.max(1, Number(plan.years) || 10);
  const inf = Math.max(0, Number(plan.inflationRate) || 0);
  const existing = Math.max(0, Number(plan.existingSavings) || 0);
  const rate = Number(plan.annualReturn) || 12;
  const step = Number(plan.stepUpPct) || 0;

  const futureGoalCost = Math.round(baseCost * Math.pow(1 + inf / 100, yrs));
  const inflationAddedCost = Math.max(0, futureGoalCost - baseCost);
  const infAddedPct = baseCost > 0 ? Math.round((inflationAddedCost / baseCost) * 100) : 0;

  const solveSip = (stepRate) => {
    let low = 0;
    let high = futureGoalCost * 2;
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      const sim = calculateStepUpSip({ monthlySip: mid, annualReturnPct: rate, years: yrs, stepUpPct: stepRate });
      const fvEx = existing * Math.pow(1 + rate / 100, yrs);
      const gross = fvEx + sim.futureValue;
      const totalIn = existing + sim.totalInvested;
      const achieved = taxView === "post" ? computeEquityMfPostTax(gross, totalIn, yrs).postTaxValue : gross;
      if (achieved < futureGoalCost) low = mid;
      else high = mid;
    }
    return high <= 10 ? 0 : Math.ceil(high / 100) * 100;
  };

  const requiredMonthlySip = solveSip(step);
  const altMonthlySip = solveSip(step > 0 ? 0 : 10);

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
    const progressPct = Math.min(100, Math.round((displayEnd / futureGoalCost) * 100));
    if (halfwayYear === null && progressPct >= 50) halfwayYear = yr;

    yearlySchedule.push({
      year: yr,
      monthlySip: Math.round(currentSip),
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
    requiredMonthlySip > 0 ? Math.round(requiredMonthlySip * Math.pow(1 + step / 100, Math.max(0, yrs - 1))) : 0;

  return {
    todayCost: Math.round(baseCost),
    futureGoalCost,
    inflationAddedCost,
    infAddedPct,
    existing: Math.round(existing),
    futureValueOfExisting,
    requiredMonthlySip,
    altMonthlySip,
    finalMonthlySip,
    totalSipInvested: Math.round(totalSipInvested),
    totalPrincipalIn: Math.round(existing + totalSipInvested),
    projectedFinalCorpus: finalRow.displayEnd,
    totalWealthGained: finalRow.displayGain,
    halfwayYear,
    yearlySchedule,
  };
}

const CustomGoalTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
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
              <span className="text-slate-500">{t.colInvested}:</span>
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

const GoalPlannerCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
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

  const handleSelectGoalPreset = (preset) => {
    updateCurrentPlan({
      selectedGoalId: preset.id,
      todayCost: preset.defaultCost,
      years: preset.defaultYears,
      inflationRate: preset.defaultInflation,
      annualReturn: preset.defaultReturn,
    });
  };

  const result1 = useMemo(() => evaluateGoalPlan(plan1, taxView), [plan1, taxView]);
  const result2 = useMemo(() => evaluateGoalPlan(plan2, taxView), [plan2, taxView]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const { selectedGoalId, todayCost, years, inflationRate, existingSavings, annualReturn, stepUpPct } = activePlanObj;

  const activeGoalObj = GOAL_PRESETS.find((g) => g.id === selectedGoalId) || GOAL_PRESETS[0];
  const localizedGoalName = activeGoalObj.names[lang] || activeGoalObj.names.en;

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
        title: t.insightInfTitle,
        body: t.insightInfBody(formatINRCompact(result.todayCost), formatINRCompact(result.inflationAddedCost), result.infAddedPct),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(stepUpPct, formatINR(result.altMonthlySip), formatINR(result.requiredMonthlySip)),
      },
      {
        icon: Wallet,
        title: t.insightCompTitle,
        body: t.insightCompBody(profitRatio, formatINRCompact(result.totalWealthGained)),
      },
    ],
    [t, result, stepUpPct, profitRatio]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        localizedGoalName,
        formatINRCompact(result.todayCost),
        years,
        inflationRate,
        formatINRCompact(result.futureGoalCost),
        formatINR(result.requiredMonthlySip),
        stepUpPct,
        taxView === "post"
      ),
    [t, localizedGoalName, result, years, inflationRate, stepUpPct, taxView]
  );

  useEffect(() => {
    const isPost = taxView === "post";
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(localizedGoalName)}\n\n` +
      `• ${t.waTodayCost}: *${formatINRCompact(result.todayCost)}*\n` +
      `• ${t.waHorizon}: *${years} ${t.yearsUnit}* (@ ${inflationRate}% inf.)\n` +
      `• *${t.waFutureCost}: ${formatINRCompact(result.futureGoalCost)}*\n\n` +
      `📊 *Required SIP Action Plan*\n` +
      `• *${t.waReqSip}: ${formatINR(result.requiredMonthlySip)}/mo*${stepUpPct > 0 ? ` (+${stepUpPct}%/yr)` : ""}\n` +
      `• ${t.waTotalOutflow}: *${formatINRCompact(result.totalSipInvested)}*\n` +
      `• ${t.waReturn}: *${annualReturn}% p.a.*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const step = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % step === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: `${formatINR(r.monthlySip)}/mo`,
        invested: formatINRCompact(r.totalPrincipalIn),
        profit: `+${formatINRCompact(r.displayGain)}`,
        total: `${formatINRCompact(r.displayEnd)} (${r.progressPct}%)`,
      }));

    const fullTable = {
      title: `${t.viewTable} — ${localizedGoalName}`,
      headers: [t.colYear, t.colSip, t.colInvested, t.colProfit, t.colPct, t.colBalance],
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
      title: t.pdfTitle(localizedGoalName),
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${years} ${t.yearsUnit} @ ${inflationRate}% Inflation`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waTodayCost, value: formatINRCompact(result.todayCost) },
        { label: `${t.waHorizon} & Inf.`, value: `${years}y @ ${inflationRate}%` },
        { label: t.waFutureCost, value: formatINRCompact(result.futureGoalCost) },
        { label: t.waReturn, value: `${annualReturn}% (${stepUpPct}% Step-Up)` },
      ],
      highlights: [
        { label: t.futureCostCard, sub: `Adjusted @ ${inflationRate}% inf.`, value: formatINRCompact(result.futureGoalCost) },
        { label: t.waTotalOutflow, sub: `${investedRatio}% of target funded`, value: formatINRCompact(result.totalSipInvested) },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: stepUpPct > 0 ? `Grows to ${formatINR(result.finalMonthlySip)}/mo` : `Fixed for ${years} ${t.yearsUnit}`, value: `${formatINR(result.requiredMonthlySip)} / mo`, isHero: true },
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
          total: t.legendFund,
          invested: t.legendInvested,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, localizedGoalName, years, inflationRate, annualReturn,
    stepUpPct, taxView, result, investedRatio, advisoryInsights,
    takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendFund, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendInvested, textClass: "text-slate-600 dark:text-zinc-300", dotClass: "bg-slate-400" },
        { label: `${t.targetMarker} (${formatINRCompact(result.futureGoalCost)})`, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINRCompact(plan1.todayCost)} • ${plan1.stepUpPct}% • ${plan1.years}y → ${formatINR(result1.requiredMonthlySip)}/mo`;
  const plan2Summary = `${formatINRCompact(plan2.todayCost)} • ${plan2.stepUpPct}% • ${plan2.years}y → ${formatINR(result2.requiredMonthlySip)}/mo`;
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
    { label: t.metricFutureCost, v1: formatINRCompact(result1.futureGoalCost), v2: formatINRCompact(result2.futureGoalCost), diff: null },
    { label: t.metricOutflow, v1: formatINRCompact(result1.totalSipInvested), v2: formatINRCompact(result2.totalSipInvested), diff: null },
    { label: t.metricFinalCorpus, v1: formatINRCompact(result1.projectedFinalCorpus), v2: formatINRCompact(result2.projectedFinalCorpus), diff: null },
  ];

  const renderCompareBtn = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 truncate">
        {localizedGoalName} • {formatINRCompact(result.futureGoalCost)}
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
        compareLeft={{ label: "Plan 1", value: `${formatINR(result1.requiredMonthlySip)}/mo` }}
        compareRight={{ label: "Plan 2", value: `${formatINR(result2.requiredMonthlySip)}/mo` }}
        title={`${localizedGoalName} (${years} ${t.yearsUnit})`}
        heroValue={`${formatINR(result.requiredMonthlySip)}/mo`}
        kpis={[
          { label: t.futureCostCard, value: formatINRCompact(result.futureGoalCost) },
          {
            label: t.inflationImpactCard,
            value: `+${formatINRCompact(result.inflationAddedCost)}`,
            labelClass: "text-amber-600 dark:text-amber-400",
            valueClass: "text-amber-600 dark:text-amber-400 font-extrabold",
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
                    ? t.verdictBetter(t.plan2Label, formatINR(Math.abs(sipDiff)))
                    : t.verdictBetter(t.plan1Label, formatINR(sipDiff))
                }
              />
            ) : result.requiredMonthlySip === 0 ? (
              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-700/60 p-4 sm:p-5 flex items-start gap-3">
                <CheckCircle2 size={20} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100">
                    {t.goalCoveredTitle}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {t.goalCoveredDesc(formatINRCompact(result.futureValueOfExisting))}
                  </p>
                </div>
              </div>
            ) : (
              <HeroResultBanner
                badgeIcon={Compass}
                badgeText={`${localizedGoalName} • ${taxView === "post" ? t.heroTitlePost : t.heroTitlePre}`}
                futureValue={result.requiredMonthlySip}
                subtitleNote={takeawaySentence}
                kpis={[
                  { label: t.todayCostCard, value: formatINRCompact(result.todayCost), sub: "Current price" },
                  { label: t.inflationImpactCard, value: `+${formatINRCompact(result.inflationAddedCost)}`, sub: `${inflationRate}%/yr inf.` },
                  { label: t.futureCostCard, value: formatINRCompact(result.futureGoalCost), sub: `In ${years} ${t.yearsUnit}` },
                ]}
                splitBar={{
                  leftPct: investedRatio,
                  rightPct: profitRatio,
                  leftLabel: t.colInvested,
                  leftValue: formatINRCompact(result.totalPrincipalIn),
                  rightLabel: t.colProfit,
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

            <div className="pt-1 pb-2 border-b border-slate-200/80 dark:border-white/[0.08] space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                {t.chooseGoalLabel}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {GOAL_PRESETS.map((preset) => {
                  const Icon = preset.icon;
                  const isSelected = selectedGoalId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectGoalPreset(preset)}
                      className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer truncate ${
                        isSelected
                          ? "bg-sky-600 text-white border-sky-600 shadow-2xs"
                          : "bg-slate-50 dark:bg-[#16161A] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:bg-slate-100"
                      }`}
                    >
                      <Icon size={12} className="shrink-0" />
                      <span className="truncate">{preset.names[lang] || preset.names.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.todayCostLabel}
                tooltip={t.todayCostTip}
                value={todayCost}
                onChange={(val) => updateCurrentPlan({ todayCost: val })}
                min={100000}
                max={100000000}
                sliderMax={25000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹5L", value: 500000 },
                  { label: "₹15L", value: 1500000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1.5Cr", value: 15000000 },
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
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.inflationLabel}
                tooltip={t.inflationTip}
                value={inflationRate}
                onChange={(val) => updateCurrentPlan({ inflationRate: val })}
                min={4}
                max={14}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "6%", value: 6 },
                  { label: "8%", value: 8 },
                  { label: "10%", value: 10 },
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
                ]}
              />

              <TactileSliderInput
                compact
                label={t.stepUpLabel}
                tooltip={t.stepUpTip}
                value={stepUpPct}
                onChange={(val) => updateCurrentPlan({ stepUpPct: val })}
                min={0}
                max={20}
                step={1}
                suffix="%"
                quickChips={[
                  { label: "0%", value: 0 },
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
                ]}
                footerNote={
                  stepUpPct > 0
                    ? t.stepUpLiveHint(formatINR(result.requiredMonthlySip), formatINR(result.finalMonthlySip), years)
                    : t.stepUpZeroHint
                }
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
                        <linearGradient id="goalFundGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis dataKey="year" tickFormatter={(v) => `${t.yrShort} ${v}`} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} minTickGap={24} interval="preserveStartEnd" />
                      <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={54} tickCount={5} />
                      <Tooltip cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }} content={<CustomGoalTooltip t={t} isCompareMode={isCompareMode} />} />
                      {!isCompareMode && <ReferenceLine y={result.futureGoalCost} stroke="#d97706" strokeDasharray="5 3" strokeWidth={1.8} />}
                      {!isCompareMode && result.halfwayYear && (
                        <ReferenceLine
                          x={result.halfwayYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.halfwayMarker(result.halfwayYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area type="monotone" dataKey="plan1Corpus" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Corpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#goalFundGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="displayEnd" stroke="#0284c7" strokeWidth={2.5} fill="url(#goalFundGrad)" />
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
                    {t.tableInsightBanner(result.halfwayYear, formatINRCompact(result.futureGoalCost))}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colInvested}</th>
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
                              <span className="font-bold text-slate-900 dark:text-zinc-100 block">{t.yrShort} {row.year}{isHalf ? " ★" : ""}</span>
                              <span className="text-[10px] text-slate-500 block">{formatINRCompact(row.monthlySip)}/mo</span>
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300">{formatINRCompact(row.totalPrincipalIn)}</td>
                            <td className="py-2 px-1.5 font-semibold text-emerald-600">+{formatINRCompact(row.displayGain)}</td>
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
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colInvested}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colProfit}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colPct}</th>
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

export default GoalPlannerCalculator;
