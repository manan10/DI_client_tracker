import React, { useState, useMemo, useEffect } from "react";
import {
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Repeat,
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
import { TactileSliderInput, CustomDropdown } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TaxTreatmentSwitch,
  AdvisoryInsightsGrid,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    marketRegimeLabel: "Market Timing Scenario",
    regimeSteady: "1. Steady Bull Market (Smooth Growth)",
    regimeSideways: "2. Sideways Consolidation (Flat 2 Yrs → Breakout)",
    regimePullback12: "3. Peak Valuation Pullback (-12% Yr 1 → Rebound)",
    regimeCrashY1: "4. Sharp Crash & Recovery (-25% Yr 1 → +24% Yr 2)",
    regimeCrash2008: "5. 2008 GFC Historical Nifty Cycle (-52% Yr 1)",
    regimeLateDip: "6. Rally First, Dip Later (+22% Yr 1 → -15% Yr 3)",
    chipSteady: "Steady Bull",
    chipSideways: "Sideways (0% Y1)",
    chipPullback: "-12% Dip",
    chipCrash: "-25% Crash",
    chipLateDip: "Late Dip",
    totalPoolLabel: "Idle Capital Available Today",
    totalPoolTip: "Total lumpsum cash in hand (e.g., bonus, FD maturity, property sale).",
    staggerMonthsLabel: "STP / SIP Deployment Period",
    staggerMonthsTip:
      "Number of months over which to stagger the capital into equity via STP or SIP.",
    liquidReturnLabel: "Liquid / Arbitrage Yield (%)",
    liquidReturnTip: "Yield earned on waiting capital in STP Source Fund (typically 6%–7% p.a.).",
    savingsReturnLabel: "Savings Account Yield (%)",
    savingsReturnTip:
      "Interest earned on idle cash waiting in bank savings for SIP (typically 2.5%–3.5% p.a.).",
    returnLabel: "Base Equity Return (% p.a.)",
    returnTip: "Diversified equity funds have historically averaged 11%–13% p.a. over 10+ years.",
    yearsLabel: "Total Holding Horizon",
    yearsTip: "Total duration you stay invested to let compounding work.",
    resultHeader: "Capital Deployment Comparison (Lumpsum vs. STP vs. SIP)",
    lumpsumWinsBadge: "100% Day-1 Lumpsum Wins",
    stpWinsBadge: "Liquid → Equity STP Wins",
    sipWinsBadge: "Bank Savings SIP Wins",
    tieBadge: "Equal Maturity Outcome",
    lumpsumLabel: "Day-1 Lumpsum",
    stpLabel: "Liquid → Equity STP",
    sipLabel: "Savings A/c → SIP",
    takeawayLumpsum: (pool, months, yrs, lumpVal, stpVal, sipVal, reason) =>
      `In this scenario (${reason}), deploying ${pool} upfront on Day 1 wins at ${lumpVal} over ${yrs} years — beating ${months}-month Liquid → Equity STP (${stpVal}) and Bank Savings SIP (${sipVal}) because early equity compounding dominates.`,
    takeawayStp: (pool, months, yrs, stpVal, lumpVal, sipVal, diff, reason) =>
      `In this scenario (${reason}), parking ${pool} in a Liquid/Arbitrage fund and running a ${months}-month STP wins at ${stpVal} over ${yrs} years — beating Day-1 Lumpsum (${lumpVal}) by +${diff} and Bank Savings SIP (${sipVal}).`,
    reasonSteady: "smooth upward compounding from Month 1",
    reasonSideways: "2 years of flat sideways consolidation before breakout",
    reasonPullback12: "a routine 12% valuation pullback in Year 1",
    reasonCrashY1: "a sharp 25% Year-1 correction followed by recovery",
    reasonCrash2008: "the 2008 Global Financial Crisis sequence",
    reasonLateDip: "a strong 2-year rally before a Year-3 dip",
    insight1Title: "Why STP Beats Plain Bank SIP",
    insight1Body: (months, stpEdge, liqRate, savRate) =>
      `In every scenario, STP beats leaving cash in a savings account by +${stpEdge} over ${months} months because waiting money earns ~${liqRate}% in Liquid/Arbitrage vs. ~${savRate}% in savings.`,
    insight2Title: "When STP Beats Lumpsum",
    insight2Body:
      "STP wins whenever Year 1–2 is sideways (0%–3%) or sees even a modest 10%–25% dip—because waiting cash earns ~6.5% while buying cheaper equity units.",
    insight3Title: "When Day-1 Lumpsum Wins",
    insight3Body:
      "Lumpsum wins when markets rally early (Years 1–2) without a near-term pullback, putting 100% of capital to work from Day 1.",
    chartTitle: "Capital Deployment Growth Trajectory",
    chartSub: "Toggle Market Timing Scenarios on the left to see when Lumpsum vs. STP wins",
    staggerEndMarker: (yr) => `Yr ${yr}: Fully Deployed`,
    colLumpsum: "Day-1 Lumpsum",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "Leader",
    tableInsightBanner: (winnerName, val, stpEdge) =>
      `${winnerName} finishes highest at ${val}. Liquid-to-Equity STP beats bank-account SIP by +${stpEdge}.`,
    waIntro: () =>
      "Here is your personalized *Capital Deployment Plan* prepared by *Dalal Investments*:",
    waScenario: "Market Timing Scenario",
    waPool: "Capital to Deploy",
    waStagger: "STP / SIP Deployment Period",
    waHorizon: "Total Holding Horizon",
    waReturn: "Base Equity Return",
    waOutcomeHeader: "📊 *3-Way Deployment Outcome*",
    pdfTitle: "Capital Deployment Strategy Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    marketRegimeLabel: "बाजार परिदृश्य (Market Timing)",
    regimeSteady: "1. स्थिर बुल मार्केट (लगातार ग्रोथ)",
    regimeSideways: "2. साइडवेज बाजार (पहले 2 साल फ्लैट → फिर तेजी)",
    regimePullback12: "3. शुरुआती गिरावट (-12% साल 1 → रिकवरी)",
    regimeCrashY1: "4. तेज गिरावट और रिकवरी (-25% साल 1 → +24% साल 2)",
    regimeCrash2008: "5. 2008 ऐतिहासिक निफ्टी चक्र (-52% साल 1)",
    regimeLateDip: "6. पहले तेजी, बाद में गिरावट (+22% साल 1 → -15% साल 3)",
    chipSteady: "स्थिर तेजी",
    chipSideways: "साइडवेज (0% Y1)",
    chipPullback: "-12% गिरावट",
    chipCrash: "-25% क्रैश",
    chipLateDip: "बाद में गिरावट",
    totalPoolLabel: "आज उपलब्ध कुल पूंजी",
    totalPoolTip: "आपके पास उपलब्ध एकमुश्त राशि (बोनस, FD मैच्योरिटी या प्रॉपर्टी बिक्री)।",
    staggerMonthsLabel: "STP / SIP निवेश अवधि (महीने)",
    staggerMonthsTip: "इस पूंजी को कितने महीनों की किस्तों में इक्विटी में निवेश करना है।",
    liquidReturnLabel: "लिक्विड / आर्बिट्राज रिटर्न (%)",
    liquidReturnTip: "STP सोर्स फंड में रखी राशि पर मिलने वाला अनुमानित रिटर्न (6%–7%)।",
    savingsReturnLabel: "बचत खाता ब्याज (%)",
    savingsReturnTip: "बैंक खाते में पड़ी राशि पर मिलने वाला ब्याज (2.5%–3.5%)।",
    returnLabel: "अनुमानित इक्विटी रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    yearsLabel: "कुल निवेश अवधि",
    yearsTip: "कंपाउंडिंग का पूरा लाभ लेने के लिए कुल समय।",
    resultHeader: "पूंजी निवेश तुलना (Lumpsum vs. STP vs. SIP)",
    lumpsumWinsBadge: "100% Day-1 Lumpsum जीतता है",
    stpWinsBadge: "Liquid → Equity STP जीतता है",
    sipWinsBadge: "Savings A/c SIP जीतता है",
    tieBadge: "समान परिणाम",
    lumpsumLabel: "Day-1 Lumpsum",
    stpLabel: "Liquid → Equity STP",
    sipLabel: "Savings A/c → SIP",
    takeawayLumpsum: (pool, months, yrs, lumpVal, stpVal, sipVal, reason) =>
      `इस परिदृश्य (${reason}) में ${yrs} वर्षों में ${pool} को पहले दिन Lumpsum लगाने पर सर्वाधिक ${lumpVal} बनते हैं — जो ${months} महीने के STP (${stpVal}) और बैंक SIP (${sipVal}) से आगे है।`,
    takeawayStp: (pool, months, yrs, stpVal, lumpVal, sipVal, diff, reason) =>
      `इस परिदृश्य (${reason}) में ${pool} को लिक्विड फंड में रखकर ${months} महीने का STP चलाने से सर्वाधिक ${stpVal} बनते हैं — जो Day-1 Lumpsum (${lumpVal}) से +${diff} अधिक है।`,
    reasonSteady: "पहले महीने से लगातार तेजी",
    reasonSideways: "शुरुआती 2 साल बाजार फ्लैट रहने के बाद तेजी",
    reasonPullback12: "पहले साल 12% की सामान्य गिरावट",
    reasonCrashY1: "पहले साल 25% की तेज गिरावट और रिकवरी",
    reasonCrash2008: "2008 बाजार गिरावट चक्र",
    reasonLateDip: "शुरुआती 2 साल तेजी के बाद तीसरे साल गिरावट",
    insight1Title: "STP, बैंक-खाता SIP से हमेशा बेहतर क्यों?",
    insight1Body: (months, stpEdge, liqRate, savRate) =>
      `${months} महीने की किस्तों के दौरान STP बची हुई राशि पर ~${liqRate}% रिटर्न कमाता है जबकि बैंक बचत में केवल ~${savRate}% मिलता है (+${stpEdge} अतिरिक्त लाभ)।`,
    insight2Title: "STP कब Lumpsum को हराता है?",
    insight2Body:
      "जब शुरुआती 1–2 साल बाजार फ्लैट (0%–3%) रहे या 10%–25% भी गिरे, तो STP सस्ती यूनिट्स खरीदकर Lumpsum से आगे निकल जाता है।",
    insight3Title: "Day-1 Lumpsum कब जीतता है?",
    insight3Body:
      "जब निवेश के तुरंत बाद बाजार में बिना बड़ी गिरावट के तेजी आती है, तो पहले दिन पूरा निवेश करने पर अधिकतम लाभ मिलता है।",
    chartTitle: "पूंजी निवेश ग्रोथ चार्ट",
    chartSub: "बाजार परिदृश्य बदलकर देखें कि कब Lumpsum और कब STP जीतता है",
    staggerEndMarker: (yr) => `वर्ष ${yr}: पूर्ण निवेशित`,
    colLumpsum: "Day-1 Lumpsum",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "अग्रणी",
    tableInsightBanner: (winnerName, val, stpEdge) =>
      `अवधि के अंत में ${winnerName} (${val}) सबसे आगे रहता है। STP, बैंक SIP से +${stpEdge} बेहतर है।`,
    waIntro: () =>
      "*Dalal Investments* की ओर से आपकी *पूंजी निवेश योजना (Capital Deployment Plan)* नीचे प्रस्तुत है:",
    waScenario: "बाजार परिदृश्य",
    waPool: "निवेश हेतु कुल पूंजी",
    waStagger: "STP / SIP किस्त अवधि",
    waHorizon: "कुल निवेश अवधि",
    waReturn: "अनुमानित इक्विटी रिटर्न",
    waOutcomeHeader: "📊 *तीनों विकल्पों का परिणाम*",
    pdfTitle: "पूंजी निवेश रणनीति रिपोर्ट (Capital Deployment)",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    marketRegimeLabel: "બજાર પરિસ્થિતિ (Market Timing)",
    regimeSteady: "1. સ્થિર બુલ માર્કેટ (સતત ગ્રોથ)",
    regimeSideways: "2. સાઇડવેઝ બજાર (પ્રથમ 2 વર્ષ ફ્લેટ → પછી તેજી)",
    regimePullback12: "3. શરૂઆતનો ઘટાડો (-12% વર્ષ 1 → રિકવરી)",
    regimeCrashY1: "4. તીવ્ર ઘટાડો અને રિકવરી (-25% વર્ષ 1 → +24% વર્ષ 2)",
    regimeCrash2008: "5. 2008 ઐતિહાસિક નિફ્ટી ચક્ર (-52% વર્ષ 1)",
    regimeLateDip: "6. પહેલા તેજી, પછી ઘટાડો (+22% વર્ષ 1 → -15% વર્ષ 3)",
    chipSteady: "સ્થિર તેજી",
    chipSideways: "સાઇડવેઝ (0% Y1)",
    chipPullback: "-12% ઘટાડો",
    chipCrash: "-25% ક્રેશ",
    chipLateDip: "પછી ઘટાડો",
    totalPoolLabel: "આજે ઉપલબ્ધ કુલ મૂડી",
    totalPoolTip: "તમારી પાસે ઉપલબ્ધ એકસાથે રકમ (બોનસ, FD મેચ્યોરિટી અથવા પ્રોપર્ટી વેચાણ).",
    staggerMonthsLabel: "STP / SIP રોકાણ સમયગાળો (મહિના)",
    staggerMonthsTip: "આ મૂડીને કેટલા મહિનાના હપ્તામાં ઇક્વિટીમાં રોકવી છે.",
    liquidReturnLabel: "લિક્વિડ / આર્બિટ્રાજ વળતર (%)",
    liquidReturnTip: "STP સોર્સ ફંડમાં રહેલી રકમ પર મળતું અંદાજિત વળતર (6%–7%).",
    savingsReturnLabel: "બચત ખાતા વ્યાજ (%)",
    savingsReturnTip: "બેંક ખાતામાં પડેલી રકમ પર મળતું વ્યાજ (2.5%–3.5%).",
    returnLabel: "અંદાજિત ઇક્વિટી વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    yearsLabel: "કુલ રોકાણ સમયગાળો",
    yearsTip: "કમ્પાઉન્ડિંગનો પૂરો લાભ લેવા માટે કુલ સમય.",
    resultHeader: "મૂડી રોકાણ સરખામણી (Lumpsum vs. STP vs. SIP)",
    lumpsumWinsBadge: "100% Day-1 Lumpsum જીતે છે",
    stpWinsBadge: "Liquid → Equity STP જીતે છે",
    sipWinsBadge: "Savings A/c SIP જીતે છે",
    tieBadge: "સમાન પરિણામ",
    lumpsumLabel: "Day-1 Lumpsum",
    stpLabel: "Liquid → Equity STP",
    sipLabel: "Savings A/c → SIP",
    takeawayLumpsum: (pool, months, yrs, lumpVal, stpVal, sipVal, reason) =>
      `આ પરિસ્થિતિ (${reason}) માં ${yrs} વર્ષમાં ${pool} ને પ્રથમ દિવસે Lumpsum રોકવાથી સૌથી વધુ ${lumpVal} બને છે — જે ${months} મહિનાના STP (${stpVal}) અને બેંક SIP (${sipVal}) કરતાં આગળ છે.`,
    takeawayStp: (pool, months, yrs, stpVal, lumpVal, sipVal, diff, reason) =>
      `આ પરિસ્થિતિ (${reason}) માં ${pool} ને લિક્વિડ ફંડમાં રાખીને ${months} મહિનાનો STP ચલાવવાથી સૌથી વધુ ${stpVal} બને છે — જે Day-1 Lumpsum (${lumpVal}) કરતાં +${diff} વધુ છે.`,
    reasonSteady: "પ્રથમ મહિનાથી સતત તેજી",
    reasonSideways: "શરૂઆતના 2 વર્ષ બજાર ફ્લેટ રહ્યા પછી તેજી",
    reasonPullback12: "પ્રથમ વર્ષે 12% નો સામાન્ય ઘટાડો",
    reasonCrashY1: "પ્રથમ વર્ષે 25% નો તીવ્ર ઘટાડો અને રિકવરી",
    reasonCrash2008: "2008 બજાર ઘટાડાનું ચક્ર",
    reasonLateDip: "શરૂઆતના 2 વર્ષ તેજી પછી ત્રીજા વર્ષે ઘટાડો",
    insight1Title: "STP, બેંક-ખાતા SIP કરતાં હંમેશા શ્રેષ્ઠ કેમ?",
    insight1Body: (months, stpEdge, liqRate, savRate) =>
      `${months} મહિનાના હપ્તા દરમિયાન STP બાકીની રકમ પર ~${liqRate}% વળતર કમાય છે જ્યારે બેંક બચતમાં માત્ર ~${savRate}% મળે છે (+${stpEdge} વધારાનો ફાયદો).`,
    insight2Title: "STP ક્યારે Lumpsum ને હરાવે છે?",
    insight2Body:
      "જ્યારે શરૂઆતના 1–2 વર્ષ બજાર ફ્લેટ (0%–3%) રહે અથવા 10%–25% પણ ઘટે, ત્યારે STP સસ્તા યુનિટ્સ ખરીદીને Lumpsum કરતાં આગળ નીકળી જાય છે.",
    insight3Title: "Day-1 Lumpsum ક્યારે જીતે છે?",
    insight3Body:
      "જ્યારે રોકાણ પછી તરત જ બજારમાં મોટા ઘટાડા વિના તેજી આવે, ત્યારે પ્રથમ દિવસે પૂરું રોકાણ કરવાથી મહત્તમ લાભ મળે છે.",
    chartTitle: "મૂડી રોકાણ ગ્રોથ ચાર્ટ",
    chartSub: "બજાર પરિસ્થિતિ બદલીને જુઓ કે ક્યારે Lumpsum અને ક્યારે STP જીતે છે",
    staggerEndMarker: (yr) => `વર્ષ ${yr}: પૂર્ણ રોકાયેલ`,
    colLumpsum: "Day-1 Lumpsum",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "અગ્રેસર",
    tableInsightBanner: (winnerName, val, stpEdge) =>
      `સમયગાળાના અંતે ${winnerName} (${val}) સૌથી આગળ રહે છે. STP, બેંક SIP કરતાં +${stpEdge} વધુ ફાયદાકારક છે.`,
    waIntro: () =>
      "*Dalal Investments* તરફથી તમારો *મૂડી રોકાણ પ્લાન (Capital Deployment Plan)* નીચે મુજબ છે:",
    waScenario: "બજાર પરિસ્થિતિ",
    waPool: "રોકાણ માટે કુલ મૂડી",
    waStagger: "STP / SIP હપ્તા સમયગાળો",
    waHorizon: "કુલ રોકાણ સમયગાળો",
    waReturn: "અંદાજિત ઇક્વિટી વળતર",
    waOutcomeHeader: "📊 *ત્રણેય વિકલ્પોનું પરિણામ*",
    pdfTitle: "મૂડી રોકાણ વ્યૂહરચના રિપોર્ટ (Capital Deployment)",
  },
};

const STAGGER_OPTIONS = [
  { value: 6, label: "6 Months" },
  { value: 12, label: "12 Months (1 Yr)" },
  { value: 18, label: "18 Months (1.5 Yrs)" },
  { value: 24, label: "24 Months (2 Yrs)" },
  { value: 36, label: "36 Months (3 Yrs)" },
  { value: 60, label: "60 Months (5 Yrs)" },
];

const CRASH_2008_ANNUAL_RETURNS = [
  -52, 18, 15, -3, 11, 29, 3, -8, 28, 14, 22, -15, 25, 12, 19, -5, 24, 16, 11, 20, 18, -10, 22, 15, 12,
  28, 14, 19, 11, 15, 20, 22, 14, 16, 18,
];

function getAnnualReturnForYear({ year, regime, expectedReturn }) {
  if (regime === "sideways") {
    if (year === 1) return 0;
    if (year === 2) return 3;
    if (year === 3) return Math.max(expectedReturn + 3, 15);
    return expectedReturn;
  }
  if (regime === "pullback12") {
    if (year === 1) return -12;
    if (year === 2) return Math.max(expectedReturn + 6, 18);
    if (year === 3) return Math.max(expectedReturn + 2, 14);
    return expectedReturn;
  }
  if (regime === "crashY1") {
    if (year === 1) return -25;
    if (year === 2) return 24;
    if (year === 3) return 18;
    return expectedReturn;
  }
  if (regime === "crash2008") {
    return CRASH_2008_ANNUAL_RETURNS[(year - 1) % CRASH_2008_ANNUAL_RETURNS.length];
  }
  if (regime === "lateDip") {
    if (year === 1) return 22;
    if (year === 2) return 18;
    if (year === 3) return -15;
    return expectedReturn;
  }
  return expectedReturn;
}

const CustomDeploymentTooltip = ({ active, payload, t }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[215px] max-w-[275px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">
          {t.yrShort} {row.year} ({row.annualReturnUsed > 0 ? "+" : ""}
          {row.annualReturnUsed}%)
        </span>
        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
          {row.winnerShort}
        </span>
      </div>
      <div className="space-y-1.5 tabular-nums">
        <div className="flex justify-between gap-3">
          <span className="text-sky-600 font-semibold">{t.lumpsumLabel}:</span>
          <span className="font-extrabold text-sky-600">{formatINRCompact(row.lumpsumDisplay)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-emerald-600 font-semibold">{t.stpLabel}:</span>
          <span className="font-extrabold text-emerald-600">{formatINRCompact(row.stpDisplay)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-indigo-600 font-semibold">{t.sipLabel}:</span>
          <span className="font-extrabold text-indigo-600">{formatINRCompact(row.sipDisplay)}</span>
        </div>
      </div>
    </div>
  );
};

const CapitalDeploymentCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [regime, setRegime] = useState("sideways"); // Default to Sideways so STP vs Lumpsum trade-off is immediately clear
  const [totalPool, setTotalPool] = useState(1200000);
  const [staggerMonths, setStaggerMonths] = useState(12);
  const [liquidReturnPct, setLiquidReturnPct] = useState(6.5);
  const [savingsReturnPct, setSavingsReturnPct] = useState(3.0);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [taxView, setTaxView] = useState("pre");

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const effectiveStaggerMonths = Math.min(staggerMonths, years * 12);
  const monthlyInstallment = Math.round(totalPool / Math.max(1, effectiveStaggerMonths));

  const simulation = useMemo(() => {
    const yrs = Math.max(1, Number(years) || 1);
    const expRet = Number(annualReturn) || 0;
    const isPost = taxView === "post";
    const poolCap = Number(totalPool) || 0;

    // 1. Day-1 Lumpsum (100% Equity from Month 1)
    let lumpEquityBal = poolCap;

    // 2. Liquid -> Equity STP (Waiting cash earns Liquid/Arbitrage yield)
    let stpSourceBal = poolCap;
    let stpTargetBal = 0;
    const mLiqRate = Math.pow(1 + (Number(liquidReturnPct) || 0) / 100, 1 / 12) - 1;

    // 3. Savings A/c -> SIP (Waiting cash earns Bank Savings yield)
    let sipBankBal = poolCap;
    let sipEquityBal = 0;
    const mSavRate = Math.pow(1 + (Number(savingsReturnPct) || 0) / 100, 1 / 12) - 1;

    let monthsRemaining = effectiveStaggerMonths;
    const yearlySchedule = [];

    for (let yr = 1; yr <= yrs; yr++) {
      const yrEquityRetPct = getAnnualReturnForYear({
        year: yr,
        regime,
        expectedReturn: expRet,
      });
      const mEqRate = Math.pow(1 + yrEquityRetPct / 100, 1 / 12) - 1;

      for (let m = 1; m <= 12; m++) {
        lumpEquityBal *= 1 + mEqRate;

        // STP
        stpSourceBal *= 1 + mLiqRate;
        if (monthsRemaining > 0) {
          const transfer =
            monthsRemaining === 1 ? stpSourceBal : Math.min(stpSourceBal, monthlyInstallment);
          stpSourceBal = Math.max(0, stpSourceBal - transfer);
          stpTargetBal = (stpTargetBal + transfer) * (1 + mEqRate);
        } else {
          stpTargetBal *= 1 + mEqRate;
        }

        // Bank Savings SIP
        sipBankBal *= 1 + mSavRate;
        if (monthsRemaining > 0) {
          const transfer =
            monthsRemaining === 1 ? sipBankBal : Math.min(sipBankBal, monthlyInstallment);
          sipBankBal = Math.max(0, sipBankBal - transfer);
          sipEquityBal = (sipEquityBal + transfer) * (1 + mEqRate);
          monthsRemaining -= 1;
        } else {
          sipEquityBal *= 1 + mEqRate;
        }
      }

      const stpCombinedGross = stpSourceBal + stpTargetBal;
      const sipCombinedGross = sipBankBal + sipEquityBal;

      const lumpTax = computeEquityMfPostTax(lumpEquityBal, poolCap, yr);
      const stpTax = computeEquityMfPostTax(stpCombinedGross, poolCap, yr);
      const sipTax = computeEquityMfPostTax(sipCombinedGross, poolCap, yr);

      const lumpsumDisplay = isPost ? lumpTax.postTaxValue : Math.round(lumpEquityBal);
      const stpDisplay = isPost ? stpTax.postTaxValue : Math.round(stpCombinedGross);
      const sipDisplay = isPost ? sipTax.postTaxValue : Math.round(sipCombinedGross);

      let winnerShort = "Lumpsum";
      if (stpDisplay > lumpsumDisplay && stpDisplay >= sipDisplay) winnerShort = "STP";
      else if (sipDisplay > lumpsumDisplay && sipDisplay > stpDisplay) winnerShort = "SIP";

      yearlySchedule.push({
        year: yr,
        annualReturnUsed: yrEquityRetPct,
        poolInvested: Math.round(poolCap),
        lumpsumDisplay,
        stpDisplay,
        sipDisplay,
        winnerShort,
      });
    }

    const finalRow = yearlySchedule[yearlySchedule.length - 1];
    const candidates = [
      { key: "lumpsum", label: t.lumpsumLabel, val: finalRow.lumpsumDisplay },
      { key: "stp", label: t.stpLabel, val: finalRow.stpDisplay },
      { key: "sip", label: t.sipLabel, val: finalRow.sipDisplay },
    ];

    const sorted = [...candidates].sort((a, b) => b.val - a.val);
    const winner = sorted[0];
    const runnerUp = sorted[1];
    const leadDiff = Math.max(0, winner.val - runnerUp.val);
    const stpOverSipDiff = Math.max(0, finalRow.stpDisplay - finalRow.sipDisplay);

    return {
      poolInvested: finalRow.poolInvested,
      lumpsumFinal: finalRow.lumpsumDisplay,
      stpFinal: finalRow.stpDisplay,
      sipFinal: finalRow.sipDisplay,
      lumpsumMultiple:
        finalRow.poolInvested > 0
          ? (finalRow.lumpsumDisplay / finalRow.poolInvested).toFixed(2)
          : "1.00",
      stpMultiple:
        finalRow.poolInvested > 0
          ? (finalRow.stpDisplay / finalRow.poolInvested).toFixed(2)
          : "1.00",
      sipMultiple:
        finalRow.poolInvested > 0
          ? (finalRow.sipDisplay / finalRow.poolInvested).toFixed(2)
          : "1.00",
      winner,
      runnerUp,
      leadDiff,
      stpOverSipDiff,
      yearlySchedule,
    };
  }, [
    regime,
    totalPool,
    effectiveStaggerMonths,
    monthlyInstallment,
    liquidReturnPct,
    savingsReturnPct,
    annualReturn,
    years,
    taxView,
    t,
  ]);

  const reasonText = useMemo(() => {
    const map = {
      steady: t.reasonSteady,
      sideways: t.reasonSideways,
      pullback12: t.reasonPullback12,
      crashY1: t.reasonCrashY1,
      crash2008: t.reasonCrash2008,
      lateDip: t.reasonLateDip,
    };
    return map[regime] || t.reasonSteady;
  }, [regime, t]);

  const takeawaySentence = useMemo(() => {
    if (simulation.winner.key === "stp" || simulation.winner.key === "sip") {
      return t.takeawayStp(
        formatINRCompact(totalPool),
        effectiveStaggerMonths,
        years,
        formatINRCompact(simulation.stpFinal),
        formatINRCompact(simulation.lumpsumFinal),
        formatINRCompact(simulation.sipFinal),
        formatINRCompact(simulation.leadDiff),
        reasonText
      );
    }
    return t.takeawayLumpsum(
      formatINRCompact(totalPool),
      effectiveStaggerMonths,
      years,
      formatINRCompact(simulation.lumpsumFinal),
      formatINRCompact(simulation.stpFinal),
      formatINRCompact(simulation.sipFinal),
      reasonText
    );
  }, [simulation, totalPool, effectiveStaggerMonths, years, reasonText, t]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Repeat,
        title: t.insight1Title,
        body: t.insight1Body(
          effectiveStaggerMonths,
          formatINRCompact(simulation.stpOverSipDiff),
          liquidReturnPct,
          savingsReturnPct
        ),
      },
      {
        icon: ShieldAlert,
        title: t.insight2Title,
        body: t.insight2Body,
      },
      {
        icon: Lightbulb,
        title: t.insight3Title,
        body: t.insight3Body,
      },
    ],
    [t, effectiveStaggerMonths, simulation.stpOverSipDiff, liquidReturnPct, savingsReturnPct]
  );

  useEffect(() => {
    const isPost = taxView === "post";
    const regimeMap = {
      steady: t.regimeSteady,
      sideways: t.regimeSideways,
      pullback12: t.regimePullback12,
      crashY1: t.regimeCrashY1,
      crash2008: t.regimeCrash2008,
      lateDip: t.regimeLateDip,
    };
    const regimeText = regimeMap[regime] || t.regimeSteady;

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro()}\n\n` +
      `• ${t.waScenario}: *${regimeText}*\n` +
      `• ${t.waPool}: *${formatINRCompact(simulation.poolInvested)}*\n` +
      `• ${t.waStagger}: *${effectiveStaggerMonths} Months* (${formatINR(monthlyInstallment)}/mo)\n` +
      `• ${t.waHorizon}: *${years} ${t.yearsUnit}* @ *${annualReturn}% p.a. base*\n\n` +
      `${t.waOutcomeHeader}\n` +
      `• *${t.lumpsumLabel}:* ${formatINRCompact(simulation.lumpsumFinal)} (${simulation.lumpsumMultiple}x)\n` +
      `• *${t.stpLabel}:* ${formatINRCompact(simulation.stpFinal)} (${simulation.stpMultiple}x)\n` +
      `• *${t.sipLabel}:* ${formatINRCompact(simulation.sipFinal)} (${simulation.sipMultiple}x)\n` +
      `• *Scenario Winner:* ${simulation.winner.label} (+${formatINRCompact(
        simulation.leadDiff
      )} ahead)\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestoneStep = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = simulation.yearlySchedule
      .filter((r) => r.year === 1 || r.year % milestoneStep === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: `${effectiveStaggerMonths}m STP/SIP`,
        invested: `Lump: ${formatINRCompact(r.lumpsumDisplay)}`,
        profit: `STP: ${formatINRCompact(r.stpDisplay)}`,
        total: `SIP: ${formatINRCompact(r.sipDisplay)}`,
      }));

    const fullTable = {
      title: `${t.viewTable} — ${isPost ? t.taxPostLabel : t.taxPreLabel}`,
      headers: [t.colYear, t.colLumpsum, t.colStp, t.colSip, t.colWinner],
      rows: simulation.yearlySchedule.map((r) => ({
        highlight: r.year === years,
        cells: [
          `${t.yrShort} ${r.year} (${r.annualReturnUsed > 0 ? "+" : ""}${r.annualReturnUsed}%)`,
          formatINRCompact(r.lumpsumDisplay),
          formatINRCompact(r.stpDisplay),
          formatINRCompact(r.sipDisplay),
          r.winnerShort,
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${regimeText} • ${years} ${t.yearsUnit}`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waPool, value: formatINRCompact(simulation.poolInvested) },
        {
          label: t.waStagger,
          value: `${effectiveStaggerMonths}m (${formatINRCompact(monthlyInstallment)}/mo)`,
        },
        { label: t.waHorizon, value: `${years} ${t.yearsUnit}` },
        { label: t.waScenario, value: regimeText },
      ],
      highlights: [
        {
          label: t.lumpsumLabel,
          sub: `${simulation.lumpsumMultiple}x (100% Day 1)`,
          value: formatINRCompact(simulation.lumpsumFinal),
        },
        {
          label: t.stpLabel,
          sub: `${simulation.stpMultiple}x (${liquidReturnPct}% liquid yield)`,
          value: formatINRCompact(simulation.stpFinal),
        },
        {
          label: t.sipLabel,
          sub: `${simulation.sipMultiple}x (${savingsReturnPct}% bank yield)`,
          value: formatINRCompact(simulation.sipFinal),
        },
        {
          label: simulation.winner.label,
          sub: `Leads by +${formatINRCompact(simulation.leadDiff)} at Yr ${years}`,
          value: formatINRCompact(simulation.winner.val),
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName,
    regime,
    simulation,
    effectiveStaggerMonths,
    monthlyInstallment,
    liquidReturnPct,
    savingsReturnPct,
    years,
    annualReturn,
    taxView,
    takeawaySentence,
    advisoryInsights,
    t,
    onSummaryChange,
  ]);

  const staggerCompletionYear = Math.ceil(effectiveStaggerMonths / 12);

  const winnerBadgeText =
    simulation.winner.key === "lumpsum"
      ? `${t.lumpsumWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`
      : simulation.winner.key === "stp"
      ? `${t.stpWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`
      : `${t.sipWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`;

  const chartLegends = [
    { label: t.lumpsumLabel, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
    { label: t.stpLabel, textClass: "text-emerald-700 dark:text-emerald-300", dotClass: "bg-emerald-600" },
    { label: t.sipLabel, textClass: "text-indigo-700 dark:text-indigo-300", dotClass: "bg-indigo-600" },
  ];

  const scenarioQuickChips = [
    { id: "steady", label: t.chipSteady },
    { id: "sideways", label: t.chipSideways },
    { id: "pullback12", label: t.chipPullback },
    { id: "crashY1", label: t.chipCrash },
    { id: "lateDip", label: t.chipLateDip },
  ];

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode
        compareLeft={{ label: "Lumpsum", value: formatINRCompact(simulation.lumpsumFinal) }}
        compareRight={{ label: "STP", value: formatINRCompact(simulation.stpFinal) }}
      />

      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] rounded-xl p-3.5 sm:p-5 shadow-2xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] xl:bg-transparent xl:dark:bg-none xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none xl:dark:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div
            ref={heroAnchorRef}
            className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {t.resultHeader}
              </h3>
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            <HeroResultBanner
              badgeIcon={Sparkles}
              badgeText={winnerBadgeText}
              futureValue={simulation.winner.val}
              subtitleNote={takeawaySentence}
              kpis={[
                {
                  label: t.lumpsumLabel,
                  value: formatINRCompact(simulation.lumpsumFinal),
                  sub: `${simulation.lumpsumMultiple}x (Day 1 Equity)`,
                },
                {
                  label: t.stpLabel,
                  value: formatINRCompact(simulation.stpFinal),
                  sub: `${simulation.stpMultiple}x (+${formatINRCompact(simulation.stpOverSipDiff)} vs SIP)`,
                },
                {
                  label: t.sipLabel,
                  value: formatINRCompact(simulation.sipFinal),
                  sub: `${simulation.sipMultiple}x (Bank Savings)`,
                },
              ]}
            />
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            {/* Market Timing Scenario Selector + Instant Toggle Chips */}
            <div className="pb-2.5 space-y-2 border-b border-slate-200/80 dark:border-white/[0.06]">
              <label className="text-[12px] font-semibold text-slate-700 dark:text-zinc-300 block">
                {t.marketRegimeLabel}
              </label>
              <CustomDropdown
                value={regime}
                onChange={setRegime}
                options={[
                  { value: "steady", label: t.regimeSteady },
                  { value: "sideways", label: t.regimeSideways },
                  { value: "pullback12", label: t.regimePullback12 },
                  { value: "crashY1", label: t.regimeCrashY1 },
                  { value: "crash2008", label: t.regimeCrash2008 },
                  { value: "lateDip", label: t.regimeLateDip },
                ]}
              />
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {scenarioQuickChips.map((chip) => {
                  const active = regime === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setRegime(chip.id)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-sky-600 dark:bg-sky-500 text-white border-sky-600 dark:border-sky-400 shadow-2xs"
                          : "bg-slate-100/80 dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 border-slate-200/90 dark:border-white/[0.09] hover:bg-slate-200/70 dark:hover:bg-[#1D1D23]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.totalPoolLabel}
                tooltip={t.totalPoolTip}
                value={totalPool}
                onChange={setTotalPool}
                min={50000}
                max={50000000}
                sliderMax={10000000}
                step={50000}
                prefix="₹"
                quickChips={[
                  { label: "₹5L", value: 500000 },
                  { label: "₹12L", value: 1200000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
              />

              <div className="py-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-200">
                    {t.staggerMonthsLabel}
                  </label>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {formatINR(monthlyInstallment)}/mo
                  </span>
                </div>
                <CustomDropdown
                  value={staggerMonths}
                  onChange={setStaggerMonths}
                  options={STAGGER_OPTIONS}
                />
              </div>

              <div className="py-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
                    {t.liquidReturnLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={0.25}
                    min={3}
                    max={10}
                    value={liquidReturnPct}
                    onChange={(e) => setLiquidReturnPct(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-xs font-bold outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
                    {t.savingsReturnLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={0.25}
                    min={0}
                    max={7}
                    value={savingsReturnPct}
                    onChange={(e) => setSavingsReturnPct(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-xs font-bold outline-none tabular-nums"
                  />
                </div>
              </div>

              {regime !== "crash2008" && (
                <TactileSliderInput
                  compact
                  label={t.returnLabel}
                  tooltip={t.returnTip}
                  value={annualReturn}
                  onChange={setAnnualReturn}
                  min={6}
                  max={22}
                  step={0.5}
                  suffix="%"
                  quickChips={[
                    { label: "10%", value: 10 },
                    { label: "12%", value: 12 },
                    { label: "14%", value: 14 },
                    { label: "15%", value: 15 },
                  ]}
                />
              )}

              <TactileSliderInput
                compact
                label={t.yearsLabel}
                tooltip={t.yearsTip}
                value={years}
                onChange={setYears}
                min={1}
                max={35}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "3Y", value: 3 },
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                ]}
              />
            </div>
          </aside>

          {/* 3. CHART, TABLE & ADVISORY INSIGHTS */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0">
            <ScheduleViewerCard
              chartTitle={t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={t.chartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[220px] sm:h-[265px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={simulation.yearlySchedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="cdLumpGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="cdStpGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#059669" stopOpacity={0.18} />
                          <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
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
                        tickFormatter={(v) => formatINRCompact(v)}
                        tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        width={54}
                        tickCount={5}
                      />
                      <Tooltip
                        cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }}
                        content={<CustomDeploymentTooltip t={t} />}
                      />
                      {staggerCompletionYear && staggerCompletionYear < years && (
                        <ReferenceLine
                          x={staggerCompletionYear}
                          stroke="#059669"
                          strokeDasharray="4 4"
                          label={{
                            value: t.staggerEndMarker(staggerCompletionYear),
                            position: "top",
                            fill: "#059669",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        />
                      )}
                      <Area
                        type="monotone"
                        dataKey="lumpsumDisplay"
                        stroke="#0284c7"
                        strokeWidth={2.5}
                        fill="url(#cdLumpGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="stpDisplay"
                        stroke="#059669"
                        strokeWidth={2.3}
                        fill="url(#cdStpGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="sipDisplay"
                        stroke="#4f46e5"
                        strokeWidth={2}
                        strokeDasharray="5 3"
                        fillOpacity={0}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(
                      simulation.winner.label,
                      formatINRCompact(simulation.winner.val),
                      formatINRCompact(simulation.stpOverSipDiff)
                    )}
                  </div>

                  <table className="w-full text-left border-collapse text-[11px] sm:text-xs tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5">{t.colYear}</th>
                        <th className="py-2 px-2.5 text-sky-700 dark:text-sky-300">
                          {t.colLumpsum}
                        </th>
                        <th className="py-2 px-2.5 text-emerald-700 dark:text-emerald-300">
                          {t.colStp}
                        </th>
                        <th className="py-2 px-2.5 text-indigo-700 dark:text-indigo-300">
                          {t.colSip}
                        </th>
                        <th className="py-2 px-2.5 text-right">{t.colWinner}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {simulation.yearlySchedule.map((row) => {
                        const isFinal = row.year === years;
                        return (
                          <tr
                            key={row.year}
                            className={
                              isFinal
                                ? "bg-sky-50/90 dark:bg-sky-400/[0.08]"
                                : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                            }
                          >
                            <td className="py-2 px-2.5 font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                              {t.yrShort} {row.year}
                              <span
                                className={`ml-1 text-[10px] font-semibold ${
                                  row.annualReturnUsed < 0
                                    ? "text-rose-600"
                                    : row.annualReturnUsed === 0
                                    ? "text-amber-600"
                                    : "text-emerald-600"
                                }`}
                              >
                                ({row.annualReturnUsed > 0 ? "+" : ""}
                                {row.annualReturnUsed}%)
                              </span>
                            </td>
                            <td className="py-2 px-2.5 font-bold text-sky-700 dark:text-sky-300">
                              {formatINRCompact(row.lumpsumDisplay)}
                            </td>
                            <td className="py-2 px-2.5 font-bold text-emerald-700 dark:text-emerald-300">
                              {formatINRCompact(row.stpDisplay)}
                            </td>
                            <td className="py-2 px-2.5 font-bold text-indigo-700 dark:text-indigo-300">
                              {formatINRCompact(row.sipDisplay)}
                            </td>
                            <td className="py-2 px-2.5 text-right font-extrabold text-slate-800 dark:text-zinc-200">
                              {row.winnerShort}
                            </td>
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

export default CapitalDeploymentCalculator;