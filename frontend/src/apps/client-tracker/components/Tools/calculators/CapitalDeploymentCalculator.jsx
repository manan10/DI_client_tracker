import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Lightbulb,
  ShieldAlert,
  Repeat,
  Sparkles,
  BarChart3,
  ListOrdered,
  CalendarRange,
  Info,
  Calculator,
  ChevronDown,
  Loader2,
  MessageSquareText,
  Zap,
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
import { CustomDropdown } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TaxTreatmentSwitch,
  CalculationProofModal,
  CalculatorRangeStyles,
  CleanSlider,
  InlineToggleRow,
  ExploreDeeperTabs,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    storyBadge: "Your Deployment Story",
    storyHeadline: (reason, winnerName, yrs, val, leadDiff) =>
      `In ${reason}, ${winnerName} leads at ${val} over ${yrs} years (+${leadDiff} ahead).`,
    step1Tag: "Chapter 1 • Idle Capital Pool",
    step1Title: "3 Ways to Deploy Your Cash",
    step1Desc: (pool, months, inst) =>
      `Comparing Day-1 Lumpsum of ${pool} vs. staggering ${inst}/mo over ${months} months via Liquid → Equity STP or Bank Savings SIP.`,
    step2Tag: "Chapter 2 • Waiting Cash & Timing",
    step2Title: "Liquid Yield Advantage During Stagger",
    step2Desc: (liqRate, savRate, stpEdge, reason) =>
      `During ${reason}, waiting STP cash earns ${liqRate}% in Liquid/Arbitrage vs. ${savRate}% in Bank Savings — adding +${stpEdge} over plain SIP.`,
    step3Tag: "Chapter 3 • Best Strategy Outcome",
    step3Title: "Your Winning Deployment Strategy",
    step3Desc: (winnerName, val, mult, runnerName, leadDiff, isPost) =>
      `${winnerName} finishes highest at ${val} (${mult}x${isPost ? " post-tax" : ""}) — beating ${runnerName} by +${leadDiff}.`,
    addonYields: "Liquid & Savings Rates",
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

    // Views & Monthly Breakdown
    viewMonthlyChart: "Story Chart",
    viewMonthlyTable: "Monthly Ledger",
    viewYearlyTable: "Yearly Summary",
    scopeDeployOnly: (m) => `Deployment Phase (M1–M${m})`,
    scopeFullJourney: (totalM) => `Full Journey (M1–M${totalM})`,
    assumptionsStripTitle: "Assumed Return Sequence Used in This Calculation:",
    monthlyChartTitle: (m) => `How Capital Moves & Grows (${m}-Month Deployment → Compounding)`,
    monthlyChartSub: "Watch Liquid Source fund equity purchases during early market moves",
    monthlyTableTitle: "Month-by-Month Audit Ledger",
    monthlyTableSub: "Click any month row below to inspect its exact interest & equity math",
    legendStpSource: "STP Liquid Left",
    legendStpEquity: "STP Equity Bucket",
    legendStpCombined: "STP Total Corpus",
    legendLumpsum: "Day-1 Lumpsum",
    colMonth: "Month (Eq %)",
    colTransfer: "STP Shift",
    colStpSource: "Liquid Left",
    colStpEquity: "STP Equity",
    colStpTotal: "STP Total",
    colLumpsum: "Day-1 Lumpsum",
    colStpEdge: "STP vs Lump",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "Leader",
    yrTableTitle: "Full Holding Horizon (Year-by-Year)",
    yrTableSub: "Annual compounding trajectory across the entire holding period",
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
    storyBadge: "आपकी डिप्लॉयमेंट स्टोरी",
    storyHeadline: (reason, winnerName, yrs, val, leadDiff) =>
      `${reason} में ${yrs} वर्षों में ${winnerName} सर्वाधिक ${val} देता है (+${leadDiff} आगे)।`,
    step1Tag: "अध्याय 1 • उपलब्ध कुल पूंजी",
    step1Title: "पूंजी लगाने के 3 तरीके",
    step1Desc: (pool, months, inst) =>
      `पहले दिन ${pool} Lumpsum लगाने की तुलना ${months} महीनों तक ${inst}/माह की Liquid → Equity STP और बैंक SIP से।`,
    step2Tag: "अध्याय 2 • प्रतीक्षारत राशि पर ब्याज",
    step2Title: "STP का लिक्विड रिटर्न लाभ",
    step2Desc: (liqRate, savRate, stpEdge, reason) =>
      `${reason} के दौरान बची हुई STP राशि ${liqRate}% लिक्विड रिटर्न कमाती है बनाम बैंक बचत में ${savRate}% — बैंक SIP से +${stpEdge} अधिक।`,
    step3Tag: "अध्याय 3 • सर्वश्रेष्ठ रणनीति",
    step3Title: "विजेता पूंजी निवेश रणनीति",
    step3Desc: (winnerName, val, mult, runnerName, leadDiff, isPost) =>
      `${winnerName} सर्वाधिक ${val} (${mult}x${isPost ? " पोस्ट-टैक्स" : ""}) तक पहुँचता है — ${runnerName} से +${leadDiff} आगे।`,
    addonYields: "लिक्विड और बचत दरें",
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

    viewMonthlyChart: "स्टोरी चार्ट",
    viewMonthlyTable: "मासिक लेजर",
    viewYearlyTable: "वार्षिक रिपोर्ट",
    scopeDeployOnly: (m) => `निवेश चरण (M1–M${m})`,
    scopeFullJourney: (totalM) => `संपूर्ण यात्रा (M1–M${totalM})`,
    assumptionsStripTitle: "इस गणना में उपयोग की गई वार्षिक रिटर्न दरें:",
    monthlyChartTitle: (m) => `पूंजी ट्रांसफर और ग्रोथ (${m}-महीने STP → कंपाउंडिंग)`,
    monthlyChartSub: "देखें कि कैसे लिक्विड फंड से पैसा इक्विटी में जाता है",
    monthlyTableTitle: "महीना-दर-महीना ऑडिट लेजर",
    monthlyTableSub: "किसी भी महीने की पंक्ति पर क्लिक करके उसकी सटीक गणना देखें",
    legendStpSource: "STP लिक्विड शेष",
    legendStpEquity: "STP इक्विटी फंड",
    legendStpCombined: "STP कुल फंड",
    legendLumpsum: "Day-1 Lumpsum",
    colMonth: "महीना (Eq %)",
    colTransfer: "STP किस्त",
    colStpSource: "लिक्विड शेष",
    colStpEquity: "STP इक्विटी",
    colStpTotal: "STP कुल",
    colLumpsum: "Day-1 Lumpsum",
    colStpEdge: "STP बढ़त",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "अग्रणी",
    yrTableTitle: "संपूर्ण निवेश अवधि (वार्षिक)",
    yrTableSub: "निवेश पूरा होने के बाद लंबी अवधि की ग्रोथ",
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
    storyBadge: "તમારી ડિપ્લોયમેન્ટ સ્ટોરી",
    storyHeadline: (reason, winnerName, yrs, val, leadDiff) =>
      `${reason} માં ${yrs} વર્ષમાં ${winnerName} સૌથી વધુ ${val} આપે છે (+${leadDiff} આગળ).`,
    step1Tag: "પ્રકરણ 1 • ઉપલબ્ધ કુલ મૂડી",
    step1Title: "મૂડી રોકાણની 3 રીતો",
    step1Desc: (pool, months, inst) =>
      `પ્રથમ દિવસે ${pool} Lumpsum ની સરખામણી ${months} મહિના સુધી ${inst}/માસ ના Liquid → Equity STP અને બેંક SIP સાથે.`,
    step2Tag: "પ્રકરણ 2 • બાકી રહેલી રકમ પર વળતર",
    step2Title: "STP નો લિક્વિડ વળતર ફાયદો",
    step2Desc: (liqRate, savRate, stpEdge, reason) =>
      `${reason} દરમિયાન બાકી રહેલી STP રકમ ${liqRate}% લિક્વિડ વળતર કમાય છે વિ. બેંક બચતમાં ${savRate}% — બેંક SIP કરતાં +${stpEdge} વધુ.`,
    step3Tag: "પ્રકરણ 3 • શ્રેષ્ઠ વ્યૂહરચના",
    step3Title: "વિજેતા મૂડી રોકાણ વ્યૂહરચના",
    step3Desc: (winnerName, val, mult, runnerName, leadDiff, isPost) =>
      `${winnerName} સૌથી વધુ ${val} (${mult}x${isPost ? " પોસ્ટ-ટેક્સ" : ""}) સુધી પહોંચે છે — ${runnerName} કરતાં +${leadDiff} આગળ.`,
    addonYields: "લિક્વિડ અને બચત દર",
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

    viewMonthlyChart: "સ્ટોરી ચાર્ટ",
    viewMonthlyTable: "માસિક લેજર",
    viewYearlyTable: "વાર્ષિક રિપોર્ટ",
    scopeDeployOnly: (m) => `રોકાણ તબક્કો (M1–M${m})`,
    scopeFullJourney: (totalM) => `સંપૂર્ણ સફર (M1–M${totalM})`,
    assumptionsStripTitle: "આ ગણતરીમાં વપરાયેલ વાર્ષિક વળતર દર:",
    monthlyChartTitle: (m) => `મૂડી ટ્રાન્સફર અને ગ્રોથ (${m}-મહિના STP → કમ્પાઉન્ડિંગ)`,
    monthlyChartSub: "જુઓ કે કેવી રીતે લિક્વિડ ફંડમાંથી પૈસા ઇક્વિટીમાં જાય છે",
    monthlyTableTitle: "મહિના-દર-મહિના ઓડિટ લેજર",
    monthlyTableSub: "કોઈપણ મહિનાની હરોળ પર ક્લિક કરીને તેની ચોક્કસ ગણતરી જુઓ",
    legendStpSource: "STP લિક્વિડ બાકી",
    legendStpEquity: "STP ઇક્વિટી ફંડ",
    legendStpCombined: "STP કુલ ફંડ",
    legendLumpsum: "Day-1 Lumpsum",
    colMonth: "મહિનો (Eq %)",
    colTransfer: "STP હપ્તો",
    colStpSource: "લિક્વિડ બાકી",
    colStpEquity: "STP ઇક્વિટી",
    colStpTotal: "STP કુલ",
    colLumpsum: "Day-1 Lumpsum",
    colStpEdge: "STP સરસાઈ",
    colStp: "Liquid → Eq STP",
    colSip: "Savings → SIP",
    colWinner: "અગ્રેસર",
    yrTableTitle: "સંપૂર્ણ રોકાણ સમયગાળો (વાર્ષિક)",
    yrTableSub: "રોકાણ પૂર્ણ થયા પછી લાંબા ગાળાની ગ્રોથ",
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

const CustomMonthlyTooltip = ({ active, payload, t }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  const edge = row.stpCombined - row.lumpsumBal;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[235px] max-w-[295px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">
          M{row.month} ({t.yrShort} {row.year} • Eq {row.yrEquityRetPct > 0 ? "+" : ""}
          {row.yrEquityRetPct}%/yr)
        </span>
        <span
          className={`text-[10px] font-extrabold ${
            edge >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-sky-600 dark:text-sky-400"
          }`}
        >
          {edge >= 0 ? `STP +${formatINRCompact(edge)}` : `Lump +${formatINRCompact(Math.abs(edge))}`}
        </span>
      </div>
      <div className="space-y-1.5 tabular-nums">
        {row.stpTransfer > 0 && (
          <div className="flex justify-between gap-3 text-[11px]">
            <span className="text-slate-500">Monthly STP Shift:</span>
            <span className="font-semibold text-slate-700 dark:text-zinc-300">
              {formatINR(row.stpTransfer)}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <span className="text-amber-600 font-semibold">{t.legendStpSource}:</span>
          <span className="font-bold text-amber-600">{formatINRCompact(row.stpSourceBal)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-indigo-600 font-semibold">{t.legendStpEquity}:</span>
          <span className="font-bold text-indigo-600">{formatINRCompact(row.stpEquityBal)}</span>
        </div>
        <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
          <span className="text-emerald-700 dark:text-emerald-300 font-bold">{t.legendStpCombined}:</span>
          <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
            {formatINRCompact(row.stpCombined)}
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-sky-600 font-semibold">{t.legendLumpsum}:</span>
          <span className="font-bold text-sky-600">{formatINRCompact(row.lumpsumBal)}</span>
        </div>
      </div>
    </div>
  );
};

const CapitalDeploymentCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [regime, setRegime] = useState("sideways");
  const [totalPool, setTotalPool] = useState(1200000);
  const [staggerMonths, setStaggerMonths] = useState(12);
  const [liquidReturnPct, setLiquidReturnPct] = useState(6.5);
  const [savingsReturnPct, setSavingsReturnPct] = useState(3.0);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [taxView, setTaxView] = useState("pre");

  const [activeScheduleView, setActiveScheduleView] = useState("monthlyChart");
  const [monthlyScope, setMonthlyScope] = useState("journey"); // 'deploy' | 'journey'
  const [inspectedMonth, setInspectedMonth] = useState(1);
  const [showYieldSettings, setShowYieldSettings] = useState(false);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const recalcTimerRef = useRef(null);

  const triggerRecalc = () => {
    setIsRecalculating(true);
    if (recalcTimerRef.current) clearTimeout(recalcTimerRef.current);
    recalcTimerRef.current = setTimeout(() => setIsRecalculating(false), 260);
  };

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
    let totalStpShifted = 0;
    const mLiqRate = Math.pow(1 + (Number(liquidReturnPct) || 0) / 100, 1 / 12) - 1;

    // 3. Savings A/c -> SIP (Waiting cash earns Bank Savings yield)
    let sipBankBal = poolCap;
    let sipEquityBal = 0;
    const mSavRate = Math.pow(1 + (Number(savingsReturnPct) || 0) / 100, 1 / 12) - 1;

    let monthsRemaining = effectiveStaggerMonths;
    let monthCounter = 0;
    const yearlySchedule = [];
    const fullMonthlySchedule = [];

    for (let yr = 1; yr <= yrs; yr++) {
      const yrEquityRetPct = getAnnualReturnForYear({
        year: yr,
        regime,
        expectedReturn: expRet,
      });
      const mEqRate = Math.pow(1 + yrEquityRetPct / 100, 1 / 12) - 1;

      for (let m = 1; m <= 12; m++) {
        monthCounter += 1;

        const prevLump = lumpEquityBal;
        const prevStpSource = stpSourceBal;
        const prevStpTarget = stpTargetBal;

        lumpEquityBal *= 1 + mEqRate;

        // STP
        const liquidInterestEarned = stpSourceBal * mLiqRate;
        stpSourceBal += liquidInterestEarned;
        let actualStpTransfer = 0;
        if (monthsRemaining > 0) {
          actualStpTransfer =
            monthsRemaining === 1 ? stpSourceBal : Math.min(stpSourceBal, monthlyInstallment);
          stpSourceBal = Math.max(0, stpSourceBal - actualStpTransfer);
          stpTargetBal = (stpTargetBal + actualStpTransfer) * (1 + mEqRate);
          totalStpShifted += actualStpTransfer;
        } else {
          stpTargetBal *= 1 + mEqRate;
        }

        // Bank Savings SIP
        sipBankBal *= 1 + mSavRate;
        let actualSipTransfer = 0;
        if (monthsRemaining > 0) {
          actualSipTransfer =
            monthsRemaining === 1 ? sipBankBal : Math.min(sipBankBal, monthlyInstallment);
          sipBankBal = Math.max(0, sipBankBal - actualSipTransfer);
          sipEquityBal = (sipEquityBal + actualSipTransfer) * (1 + mEqRate);
          monthsRemaining -= 1;
        } else {
          sipEquityBal *= 1 + mEqRate;
        }

        const stpCombined = Math.round(stpSourceBal + stpTargetBal);
        const lumpsumBal = Math.round(lumpEquityBal);

        fullMonthlySchedule.push({
          month: monthCounter,
          year: yr,
          monthInYear: m,
          yrEquityRetPct,
          mEqRatePct: (mEqRate * 100).toFixed(3),
          mLiqRatePct: (mLiqRate * 100).toFixed(3),
          prevLump: Math.round(prevLump),
          prevStpSource: Math.round(prevStpSource),
          prevStpTarget: Math.round(prevStpTarget),
          liquidInterestEarned: Math.round(liquidInterestEarned),
          stpTransfer: Math.round(actualStpTransfer),
          stpSourceBal: Math.round(stpSourceBal),
          stpEquityBal: Math.round(stpTargetBal),
          stpCombined,
          sipBankBal: Math.round(sipBankBal),
          sipEquityBal: Math.round(sipEquityBal),
          sipCombined: Math.round(sipBankBal + sipEquityBal),
          lumpsumBal,
          stpOverLumpEdge: stpCombined - lumpsumBal,
          isDeploying: monthCounter <= effectiveStaggerMonths,
          isFinalInstallment: monthCounter === effectiveStaggerMonths,
        });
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

    // Chart data: all months during deployment + quarterly checkpoints thereafter so the whole story (deployment + breakout) is visible without overcrowding
    const storyChartSeries = fullMonthlySchedule.filter(
      (row) => row.month <= effectiveStaggerMonths || row.month % 3 === 0 || row.month === yrs * 12
    );

    return {
      poolInvested: finalRow.poolInvested,
      totalStpShifted: Math.round(totalStpShifted),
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
      fullMonthlySchedule,
      storyChartSeries,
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

  // Visible monthly rows based on scope toggle
  const displayedMonthlyRows = useMemo(() => {
    if (monthlyScope === "deploy") {
      return simulation.fullMonthlySchedule.slice(0, effectiveStaggerMonths);
    }
    return simulation.fullMonthlySchedule;
  }, [monthlyScope, simulation.fullMonthlySchedule, effectiveStaggerMonths]);

  const inspectedRow = useMemo(() => {
    return (
      simulation.fullMonthlySchedule.find((r) => r.month === inspectedMonth) ||
      simulation.fullMonthlySchedule[0]
    );
  }, [simulation.fullMonthlySchedule, inspectedMonth]);

  // Build explicit Year-by-Year Return Sequence badges so client sees the exact assumptions
  const returnSequenceBadges = useMemo(() => {
    const sampleYears = Math.min(years, 4);
    const badges = [];
    for (let y = 1; y <= sampleYears; y++) {
      const ret = getAnnualReturnForYear({ year: y, regime, expectedReturn: annualReturn });
      badges.push({
        label: y === 4 && years > 4 ? `Yr 4–${years}` : `Yr ${y}`,
        ret,
      });
    }
    return badges;
  }, [years, regime, annualReturn]);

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

  const winnerMult =
    simulation.poolInvested > 0
      ? (simulation.winner.val / simulation.poolInvested).toFixed(2)
      : "1.00";
  const poolSharePct =
    simulation.winner.val > 0
      ? Math.min(100, Math.round((simulation.poolInvested / simulation.winner.val) * 100))
      : 0;
  const winnerProfitPct = 100 - poolSharePct;

  const storyHeadlineText = useMemo(
    () =>
      t.storyHeadline(
        reasonText,
        simulation.winner.label,
        years,
        formatINRCompact(simulation.winner.val),
        formatINRCompact(simulation.leadDiff)
      ),
    [t, reasonText, simulation.winner, simulation.leadDiff, years]
  );

  const unifiedStoryProof = useMemo(() => {
    const isPost = taxView === "post";
    const steps = [
      {
        label: "Idle Capital Available on Day 1",
        detail: `Deployed either 100% upfront or staggered at ${formatINR(monthlyInstallment)}/mo over ${effectiveStaggerMonths} months`,
        value: formatINR(simulation.poolInvested),
      },
      {
        label: "Strategy 1: 100% Day-1 Lumpsum",
        detail: `Entire ${formatINRCompact(simulation.poolInvested)} rides equity returns from Month 1 (${simulation.lumpsumMultiple}x)`,
        value: formatINR(simulation.lumpsumFinal),
      },
      {
        label: `Strategy 2: Liquid → Equity STP (${liquidReturnPct}% source yield)`,
        detail: `Waiting cash earns ${liquidReturnPct}% p.a. in Liquid/Arbitrage while shifting ${formatINR(monthlyInstallment)}/mo (${simulation.stpMultiple}x)`,
        value: formatINR(simulation.stpFinal),
      },
      {
        label: `Strategy 3: Bank Savings → SIP (${savingsReturnPct}% savings yield)`,
        detail: `Waiting cash earns ${savingsReturnPct}% p.a. in Bank Savings — trails STP by ${formatINR(simulation.stpOverSipDiff)}`,
        value: formatINR(simulation.sipFinal),
      },
      {
        label: `Best Strategy (${simulation.winner.label})`,
        detail: `Outperforms ${simulation.runnerUp.label} by +${formatINR(simulation.leadDiff)}${isPost ? " (after LTCG tax)" : " (pre-tax)"}`,
        value: formatINR(simulation.winner.val),
      },
    ];

    const auditTable = {
      title: `Year-by-Year 3-Strategy Comparison (${isPost ? t.taxPostLabel : t.taxPreLabel})`,
      headers: ["Year (Eq %)", "Day-1 Lumpsum", "Liquid → Eq STP", "Savings → SIP", "Leader"],
      rows: simulation.yearlySchedule.map((r) => [
        `Yr ${r.year} (${r.annualReturnUsed > 0 ? "+" : ""}${r.annualReturnUsed}%)`,
        formatINRCompact(r.lumpsumDisplay),
        formatINRCompact(r.stpDisplay),
        formatINRCompact(r.sipDisplay),
        r.winnerShort,
      ]),
    };

    return {
      title: `Simple Deployment Comparison (${effectiveStaggerMonths}m Stagger • ${years}Y)`,
      resultValue: formatINRCompact(simulation.winner.val),
      exactValue: `${simulation.winner.label}: ${formatINR(simulation.winner.val)} (${winnerMult}x)`,
      rule: "Every month, waiting STP cash earns Liquid yield before a fixed installment shifts into Equity. Inspect the exact year-by-year numbers below.",
      steps,
      auditTable,
    };
  }, [
    taxView,
    monthlyInstallment,
    effectiveStaggerMonths,
    simulation,
    liquidReturnPct,
    savingsReturnPct,
    years,
    winnerMult,
    t,
  ]);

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

    const storyChapters = [
      {
        tag: t.step1Tag,
        title: t.step1Title,
        amount: formatINRCompact(simulation.poolInvested),
        body: t.step1Desc(
          formatINRCompact(simulation.poolInvested),
          effectiveStaggerMonths,
          formatINR(monthlyInstallment)
        ),
      },
      {
        tag: t.step2Tag,
        title: t.step2Title,
        amount: `+${formatINRCompact(simulation.stpOverSipDiff)} STP Edge`,
        body: t.step2Desc(
          liquidReturnPct,
          savingsReturnPct,
          formatINRCompact(simulation.stpOverSipDiff),
          reasonText
        ),
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount: formatINRCompact(simulation.winner.val),
        body: t.step3Desc(
          simulation.winner.label,
          formatINRCompact(simulation.winner.val),
          winnerMult,
          simulation.runnerUp.label,
          formatINRCompact(simulation.leadDiff),
          isPost
        ),
      },
    ];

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
      title: `${t.yrTableTitle} — ${isPost ? t.taxPostLabel : t.taxPreLabel}`,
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
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote: `Liquid → Equity STP beats Bank Savings SIP by +${formatINRCompact(simulation.stpOverSipDiff)} (${liquidReturnPct}% liquid vs. ${savingsReturnPct}% bank savings).`,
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
      printChart: {
        mode: "compare",
        data: simulation.yearlySchedule.map((r) => ({
          year: r.year,
          plan1Corpus: r.lumpsumDisplay,
          plan2Corpus: r.stpDisplay,
        })),
        showFd: false,
        crossoverYear: null,
        labels: {
          chartTitle: "Day-1 Lumpsum vs. Liquid → Equity STP",
          plan1: t.lumpsumLabel,
          plan2: t.stpLabel,
        },
      },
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
    reasonText,
    winnerMult,
    takeawaySentence,
    advisoryInsights,
    unifiedStoryProof,
    t,
    onSummaryChange,
  ]);

  const winnerBadgeText =
    simulation.winner.key === "lumpsum"
      ? `${t.lumpsumWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`
      : simulation.winner.key === "stp"
      ? `${t.stpWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`
      : `${t.sipWinsBadge} (+${formatINRCompact(simulation.leadDiff)})`;

  const monthlyChartLegends = [
    { label: t.legendStpCombined, textClass: "text-emerald-700 dark:text-emerald-300", dotClass: "bg-emerald-600" },
    { label: t.legendLumpsum, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
    { label: t.legendStpEquity, textClass: "text-indigo-700 dark:text-indigo-300", dotClass: "bg-indigo-600" },
    { label: t.legendStpSource, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
  ];

  const scenarioQuickChips = [
    { id: "steady", label: t.chipSteady },
    { id: "sideways", label: t.chipSideways },
    { id: "pullback12", label: t.chipPullback },
    { id: "crashY1", label: t.chipCrash },
    { id: "lateDip", label: t.chipLateDip },
  ];

  const deepTabs = [
    { id: "monthlyChart", label: t.viewMonthlyChart, icon: BarChart3 },
    { id: "monthlyTable", label: t.viewMonthlyTable, icon: ListOrdered },
    { id: "yearlyTable", label: t.viewYearlyTable, icon: CalendarRange },
    { id: "talking", label: "Talking Points", icon: MessageSquareText },
  ];

  const toggleDeepTab = (tabId) => {
    setActiveScheduleView((prev) => (prev === tabId ? null : tabId));
  };

  return (
    <div className="w-full font-sans">
      <CalculatorRangeStyles />
      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      {/* MOBILE (< xl): COMPACT COLLAPSIBLE INPUT SUMMARY BAR */}
      <div className="xl:hidden mb-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 block">
              Capital Deployment
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate tabular-nums">
              {formatINRCompact(totalPool)} · {effectiveStaggerMonths}m · {years}Y
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileInputsOpen((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-slate-200 dark:border-white/10 text-xs font-bold text-sky-600 dark:text-sky-400 bg-white dark:bg-[#16161A] shrink-0 cursor-pointer"
          >
            <span>{mobileInputsOpen ? "Done" : "Edit"}</span>
            <ChevronDown
              size={14}
              className={`transition-transform ${mobileInputsOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {mobileInputsOpen && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-5">
            <div className="space-y-2">
              <label className="text-[12px] font-semibold text-slate-700 dark:text-zinc-300 block">
                {t.marketRegimeLabel}
              </label>
              <CustomDropdown
                value={regime}
                onChange={(v) => {
                  triggerRecalc();
                  setRegime(v);
                }}
                options={[
                  { value: "steady", label: t.regimeSteady },
                  { value: "sideways", label: t.regimeSideways },
                  { value: "pullback12", label: t.regimePullback12 },
                  { value: "crashY1", label: t.regimeCrashY1 },
                  { value: "crash2008", label: t.regimeCrash2008 },
                  { value: "lateDip", label: t.regimeLateDip },
                ]}
              />
            </div>

            <CleanSlider
              id="m-cd-pool"
              label={t.totalPoolLabel}
              value={totalPool}
              min={50000}
              max={10000000}
              step={50000}
              prefix="₹"
              presets={[
                { label: "₹5L", value: 500000 },
                { label: "₹12L", value: 1200000 },
                { label: "₹25L", value: 2500000 },
                { label: "₹50L", value: 5000000 },
              ]}
              onChange={(v) => {
                triggerRecalc();
                setTotalPool(v);
              }}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  {t.staggerMonthsLabel}
                </label>
                <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                  {formatINR(monthlyInstallment)}/mo
                </span>
              </div>
              <CustomDropdown
                value={staggerMonths}
                onChange={(v) => {
                  triggerRecalc();
                  setStaggerMonths(v);
                }}
                options={STAGGER_OPTIONS}
              />
            </div>

            {regime !== "crash2008" && (
              <CleanSlider
                id="m-cd-ret"
                label={t.returnLabel}
                value={annualReturn}
                min={6}
                max={22}
                step={0.5}
                suffix="%"
                presets={[
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                  { label: "15%", value: 15 },
                ]}
                onChange={(v) => {
                  triggerRecalc();
                  setAnnualReturn(v);
                }}
              />
            )}

            <CleanSlider
              id="m-cd-yrs"
              label={t.yearsLabel}
              value={years}
              min={1}
              max={35}
              step={1}
              suffix={t.yearsUnit}
              presets={[
                { label: "3Y", value: 3 },
                { label: "5Y", value: 5 },
                { label: "10Y", value: 10 },
                { label: "15Y", value: 15 },
                { label: "20Y", value: 20 },
              ]}
              onChange={(v) => {
                triggerRecalc();
                setYears(v);
              }}
            />

            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] divide-y divide-slate-100 dark:divide-white/[0.06]">
              <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                2 · {t.addonsLabel}
              </p>
              <InlineToggleRow
                label={t.addonYields}
                description="Adjust Liquid & Bank Savings rates"
                active={showYieldSettings}
                onToggle={() => setShowYieldSettings((prev) => !prev)}
              >
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">
                      {t.liquidReturnLabel}
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step={0.25}
                      min={3}
                      max={10}
                      value={liquidReturnPct}
                      onChange={(e) => {
                        triggerRecalc();
                        setLiquidReturnPct(Number(e.target.value));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/15 font-bold outline-none tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">
                      {t.savingsReturnLabel}
                    </label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step={0.25}
                      min={0}
                      max={7}
                      value={savingsReturnPct}
                      onChange={(e) => {
                        triggerRecalc();
                        setSavingsReturnPct(Number(e.target.value));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/15 font-bold outline-none tabular-nums"
                    />
                  </div>
                </div>
              </InlineToggleRow>
            </div>

            <button
              type="button"
              onClick={() => setMobileInputsOpen(false)}
              className="w-full py-2 rounded-md bg-sky-600 text-white text-xs font-bold cursor-pointer"
            >
              Done · View Projection
            </button>
          </div>
        )}
      </div>

      {/* 2-COLUMN HAIRLINE WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-9 items-start">
        {/* LEFT COLUMN (Desktop >= xl) */}
        <aside className="hidden xl:block xl:col-span-5 xl:pr-7 xl:border-r border-slate-200/80 dark:border-white/[0.08] space-y-6">
          <div className="space-y-5">
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
              1 · Core Plan
            </span>

            <div className="space-y-2">
              <label className="text-[12px] font-semibold text-slate-700 dark:text-zinc-300 block">
                {t.marketRegimeLabel}
              </label>
              <CustomDropdown
                value={regime}
                onChange={(v) => {
                  triggerRecalc();
                  setRegime(v);
                }}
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
                      onClick={() => {
                        triggerRecalc();
                        setRegime(chip.id);
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? "bg-sky-600 text-white border-sky-600"
                          : "bg-slate-50 dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 border-slate-200/90 dark:border-white/[0.09] hover:border-sky-400"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <CleanSlider
              id="cd-pool"
              label={t.totalPoolLabel}
              value={totalPool}
              min={50000}
              max={10000000}
              step={50000}
              prefix="₹"
              presets={[
                { label: "₹5L", value: 500000 },
                { label: "₹12L", value: 1200000 },
                { label: "₹25L", value: 2500000 },
                { label: "₹50L", value: 5000000 },
              ]}
              onChange={(v) => {
                triggerRecalc();
                setTotalPool(v);
              }}
            />

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  {t.staggerMonthsLabel}
                </label>
                <span className="text-[11px] font-bold text-emerald-600 tabular-nums">
                  {formatINR(monthlyInstallment)}/mo
                </span>
              </div>
              <CustomDropdown
                value={staggerMonths}
                onChange={(v) => {
                  triggerRecalc();
                  setStaggerMonths(v);
                }}
                options={STAGGER_OPTIONS}
              />
            </div>

            {regime !== "crash2008" && (
              <CleanSlider
                id="cd-ret"
                label={t.returnLabel}
                value={annualReturn}
                min={6}
                max={22}
                step={0.5}
                suffix="%"
                presets={[
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                  { label: "15%", value: 15 },
                ]}
                onChange={(v) => {
                  triggerRecalc();
                  setAnnualReturn(v);
                }}
              />
            )}

            <CleanSlider
              id="cd-yrs"
              label={t.yearsLabel}
              value={years}
              min={1}
              max={35}
              step={1}
              suffix={t.yearsUnit}
              presets={[
                { label: "3Y", value: 3 },
                { label: "5Y", value: 5 },
                { label: "10Y", value: 10 },
                { label: "15Y", value: 15 },
                { label: "20Y", value: 20 },
              ]}
              onChange={(v) => {
                triggerRecalc();
                setYears(v);
              }}
            />
          </div>

          <div className="pt-5 border-t border-slate-200/80 dark:border-white/[0.08] divide-y divide-slate-100 dark:divide-white/[0.06]">
            <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
              2 · {t.addonsLabel}
            </p>
            <InlineToggleRow
              label={t.addonYields}
              description="Adjust Liquid/Arbitrage & Bank Savings rates"
              active={showYieldSettings}
              onToggle={() => setShowYieldSettings((prev) => !prev)}
            >
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">
                    {t.liquidReturnLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={0.25}
                    min={3}
                    max={10}
                    value={liquidReturnPct}
                    onChange={(e) => {
                      triggerRecalc();
                      setLiquidReturnPct(Number(e.target.value));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/15 font-bold outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">
                    {t.savingsReturnLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={0.25}
                    min={0}
                    max={7}
                    value={savingsReturnPct}
                    onChange={(e) => {
                      triggerRecalc();
                      setSavingsReturnPct(Number(e.target.value));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/15 font-bold outline-none tabular-nums"
                  />
                </div>
              </div>
            </InlineToggleRow>
          </div>
        </aside>

        {/* RIGHT COLUMN: Split-Pane Deployment Projection + 3. Explore Deeper */}
        <div className="xl:col-span-7 space-y-6 min-w-0">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  Deployment Projection · {years} {t.yearsUnit}
                </h2>
                {isRecalculating && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300">
                    <Loader2 size={10} className="animate-spin" />
                    Re-calculating...
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
                <button
                  type="button"
                  onClick={() => setShowStoryMathModal(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-sky-600 cursor-pointer transition-colors"
                >
                  <Calculator size={13} className="text-sky-600 dark:text-sky-400" />
                  <span>{t.howMathWorksBtn}</span>
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] font-semibold text-slate-700 dark:text-slate-200">
              {storyHeadlineText}
            </p>

            {/* Split-Pane Deployment Projection */}
            <div
              className={`rounded-xl border border-slate-200/90 dark:border-white/[0.1] overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-opacity duration-150 ${
                isRecalculating ? "opacity-60" : "opacity-100"
              }`}
            >
              <div className="md:col-span-5 bg-slate-50/85 dark:bg-white/[0.03] p-4 sm:p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/[0.08]">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <Sparkles size={11} />
                      {winnerBadgeText}
                    </span>
                    <p className="text-3xl sm:text-[36px] font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white mt-1.5 leading-none">
                      {formatINRCompact(simulation.winner.val)}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-2.5 px-2 py-0.5 rounded text-[11px] font-extrabold tabular-nums bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      <Zap size={11} />
                      {winnerMult}x Multiple
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-full rounded-sm overflow-hidden flex gap-0.5 bg-slate-200/70 dark:bg-white/10">
                      <div
                        className="h-full bg-slate-600 dark:bg-slate-400 transition-all duration-300"
                        style={{ width: `${poolSharePct}%` }}
                      />
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${winnerProfitPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      <span>{poolSharePct}% Capital</span>
                      <span className="text-emerald-700 dark:text-emerald-400">{winnerProfitPct}% Gain</span>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] tabular-nums">
                  Capital Deployed: <strong>{formatINRCompact(simulation.poolInvested)}</strong> ({effectiveStaggerMonths}m stagger)
                </p>
              </div>

              <div className="md:col-span-7 p-4 sm:p-5 space-y-3 bg-white dark:bg-white/[0.01] tabular-nums">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-sky-700 dark:text-sky-300 block">
                      {t.lumpsumLabel}
                    </span>
                    <span className="text-[11px] text-slate-400">100% Day-1 Equity</span>
                  </div>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white">
                    {formatINRCompact(simulation.lumpsumFinal)}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-emerald-700 dark:text-emerald-300 block">
                      {t.stpLabel}
                    </span>
                    <span className="text-[11px] text-slate-400">Waiting cash @ {liquidReturnPct}% Liquid</span>
                  </div>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white">
                    {formatINRCompact(simulation.stpFinal)}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-indigo-700 dark:text-indigo-300 block">
                      {t.sipLabel}
                    </span>
                    <span className="text-[11px] text-slate-400">Waiting cash @ {savingsReturnPct}% Bank</span>
                  </div>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white">
                    {formatINRCompact(simulation.sipFinal)}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200 dark:border-white/[0.1] text-xs">
                  <span className="font-bold text-slate-600 dark:text-slate-300">
                    STP Liquid Edge over Bank SIP
                  </span>
                  <strong className="text-sm font-extrabold text-emerald-600">
                    +{formatINRCompact(simulation.stpOverSipDiff)}
                  </strong>
                </div>
              </div>
            </div>

            {/* Return Sequence Transparency Bar */}
            <div className="p-2.5 sm:p-3 rounded-lg bg-slate-50/80 dark:bg-[#16161A] border border-slate-200/80 dark:border-white/[0.08] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5">
                  <Info size={13} className="text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>{t.assumptionsStripTitle}</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                  STP Liquid: <strong>{liquidReturnPct}%</strong> • Bank SIP: <strong>{savingsReturnPct}%</strong>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                {returnSequenceBadges.map((b) => (
                  <span
                    key={b.label}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      b.ret < 0
                        ? "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/25"
                        : b.ret <= 3
                        ? "bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/25"
                        : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25"
                    }`}
                  >
                    {b.label}: {b.ret > 0 ? "+" : ""}
                    {b.ret}%/yr
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* 3 · EXPLORE DEEPER */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-4">
            <ExploreDeeperTabs tabs={deepTabs} activeTab={activeScheduleView} onToggle={toggleDeepTab} />

            {activeScheduleView === "talking" && (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border-b border-slate-200/80 dark:border-white/[0.08]">
                {advisoryInsights.map((ins) => (
                  <div key={ins.title} className="py-3">
                    <h4 className="text-xs font-extrabold text-sky-700 dark:text-sky-300">{ins.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{ins.body}</p>
                  </div>
                ))}
              </div>
            )}

              {/* VIEW 1: FULL STORY CHART (DEPLOYMENT + POST-DEPLOYMENT COMPOUNDING) */}
              {activeScheduleView === "monthlyChart" && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3.5 text-[11px] font-semibold">
                    {monthlyChartLegends.map((item, i) => (
                      <span key={i} className={`inline-flex items-center gap-1.5 ${item.textClass}`}>
                        <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotClass}`} />
                        {item.label}
                      </span>
                    ))}
                  </div>

                  <div className="w-full h-[235px] sm:h-[275px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={simulation.storyChartSeries}
                        margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="cdMonthlyStpGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#059669" stopOpacity={0.01} />
                          </linearGradient>
                          <linearGradient id="cdMonthlyEqGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.14} />
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="rgba(148, 163, 184, 0.22)"
                        />
                        <XAxis
                          dataKey="month"
                          tickFormatter={(m) => (m % 12 === 0 ? `Yr ${m / 12}` : `M${m}`)}
                          tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
                          axisLine={false}
                          tickLine={false}
                          minTickGap={22}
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
                          cursor={{ stroke: "#059669", strokeWidth: 1.5, strokeDasharray: "4 4" }}
                          content={<CustomMonthlyTooltip t={t} />}
                        />
                        {effectiveStaggerMonths < years * 12 && (
                          <ReferenceLine
                            x={effectiveStaggerMonths}
                            stroke="#059669"
                            strokeDasharray="4 4"
                            label={{
                              value: `M${effectiveStaggerMonths}: 100% Deployed`,
                              position: "top",
                              fill: "#059669",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          />
                        )}
                        <Area
                          type="monotone"
                          dataKey="stpCombined"
                          stroke="#059669"
                          strokeWidth={2.5}
                          fill="url(#cdMonthlyStpGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="lumpsumBal"
                          stroke="#0284c7"
                          strokeWidth={2.3}
                          fillOpacity={0}
                        />
                        <Area
                          type="monotone"
                          dataKey="stpEquityBal"
                          stroke="#4f46e5"
                          strokeWidth={1.8}
                          fill="url(#cdMonthlyEqGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="stpSourceBal"
                          stroke="#d97706"
                          strokeWidth={1.8}
                          strokeDasharray="4 3"
                          fillOpacity={0}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* VIEW 2: MONTH-BY-MONTH AUDIT LEDGER WITH LIVE ROW FORMULA INSPECTOR */}
              {activeScheduleView === "monthlyTable" && (
                <div className="space-y-2">
                  {/* Scope Pill Switcher: Deployment Phase vs Full Journey */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-[#16161A] p-0.5 rounded-lg border border-slate-200 dark:border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setMonthlyScope("deploy")}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          monthlyScope === "deploy"
                            ? "bg-white dark:bg-[#1E1E24] text-sky-700 dark:text-sky-300 shadow-2xs"
                            : "text-slate-500 dark:text-zinc-400"
                        }`}
                      >
                        {t.scopeDeployOnly(effectiveStaggerMonths)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMonthlyScope("journey")}
                        className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                          monthlyScope === "journey"
                            ? "bg-white dark:bg-[#1E1E24] text-sky-700 dark:text-sky-300 shadow-2xs"
                            : "text-slate-500 dark:text-zinc-400"
                        }`}
                      >
                        {t.scopeFullJourney(years * 12)}
                      </button>
                    </div>

                    <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                      Click any row to verify its exact calculation
                    </span>
                  </div>

                  {/* Interactive Single-Month Calculation Breakdown Strip */}
                  {inspectedRow && (
                    <div className="p-2.5 sm:p-3 rounded-lg bg-sky-50/80 dark:bg-sky-400/[0.07] border border-sky-200/90 dark:border-sky-400/25 text-[11px] space-y-1 tabular-nums">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-sky-900 dark:text-sky-200">
                        <span>
                          Math Breakdown for Month {inspectedRow.month} (Year {inspectedRow.year})
                        </span>
                        <span
                          className={
                            inspectedRow.stpOverLumpEdge >= 0
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-sky-700 dark:text-sky-300"
                          }
                        >
                          {inspectedRow.stpOverLumpEdge >= 0
                            ? `STP Ahead by +${formatINR(inspectedRow.stpOverLumpEdge)}`
                            : `Lumpsum Ahead by +${formatINR(Math.abs(inspectedRow.stpOverLumpEdge))}`}
                        </span>
                      </div>
                      <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                        • <strong>STP Liquid Source:</strong> {formatINR(inspectedRow.prevStpSource)} earned{" "}
                        <span className="text-amber-700 dark:text-amber-300 font-semibold">
                          +{formatINR(inspectedRow.liquidInterestEarned)}
                        </span>{" "}
                        ({liquidReturnPct}% p.a.)
                        {inspectedRow.stpTransfer > 0
                          ? `, then shifted ${formatINR(inspectedRow.stpTransfer)} to Equity → ${formatINR(
                              inspectedRow.stpSourceBal
                            )} left.`
                          : " (100% already shifted to Equity)."}
                      </p>
                      <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                        • <strong>STP Equity vs. Day-1 Lumpsum (@ {inspectedRow.yrEquityRetPct}%/yr Eq):</strong>{" "}
                        STP Equity grew to <strong>{formatINR(inspectedRow.stpEquityBal)}</strong> (Total STP:{" "}
                        <strong className="text-emerald-700 dark:text-emerald-300">
                          {formatINR(inspectedRow.stpCombined)}
                        </strong>
                        ) vs. Day-1 Lumpsum at{" "}
                        <strong className="text-sky-700 dark:text-sky-300">
                          {formatINR(inspectedRow.lumpsumBal)}
                        </strong>
                        .
                      </p>
                    </div>
                  )}

                  <div className="max-h-[340px] overflow-y-auto overflow-x-auto no-scrollbar border-y border-slate-200 dark:border-white/[0.08]">
                    {/* Mobile (< sm): Compact 4-column monthly breakdown */}
                    <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                      <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                        <tr>
                          <th className="py-2 px-2">{t.colMonth}</th>
                          <th className="py-2 px-1.5 text-amber-700">{t.colStpSource}</th>
                          <th className="py-2 px-1.5 text-emerald-700">{t.colStpTotal}</th>
                          <th className="py-2 px-2 text-right text-sky-700">{t.colLumpsum}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                        {displayedMonthlyRows.map((row) => {
                          const isSelected = row.month === inspectedMonth;
                          return (
                            <tr
                              key={row.month}
                              onClick={() => setInspectedMonth(row.month)}
                              className={`cursor-pointer ${
                                isSelected
                                  ? "bg-sky-100/80 dark:bg-sky-400/[0.14]"
                                  : row.isFinalInstallment
                                  ? "bg-emerald-50/80 dark:bg-emerald-400/[0.08]"
                                  : ""
                              }`}
                            >
                              <td className="py-2 px-2">
                                <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                                  M{row.month} ({row.yrEquityRetPct > 0 ? "+" : ""}
                                  {row.yrEquityRetPct}%)
                                </span>
                                <span className="text-[10px] text-slate-500 block">
                                  {row.stpTransfer > 0 ? `Shift ${formatINRCompact(row.stpTransfer)}` : "Compounding"}
                                </span>
                              </td>
                              <td className="py-2 px-1.5 font-semibold text-amber-700 dark:text-amber-300">
                                {formatINRCompact(row.stpSourceBal)}
                              </td>
                              <td className="py-2 px-1.5">
                                <span className="font-extrabold text-emerald-700 dark:text-emerald-300 block">
                                  {formatINRCompact(row.stpCombined)}
                                </span>
                                <span className="text-[10px] text-indigo-600 dark:text-indigo-300 block">
                                  Eq: {formatINRCompact(row.stpEquityBal)}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-right">
                                <span className="font-extrabold text-sky-700 dark:text-sky-300 block">
                                  {formatINRCompact(row.lumpsumBal)}
                                </span>
                                <span
                                  className={`text-[10px] font-bold block ${
                                    row.stpOverLumpEdge >= 0 ? "text-emerald-600" : "text-slate-500"
                                  }`}
                                >
                                  {row.stpOverLumpEdge >= 0
                                    ? `STP +${formatINRCompact(row.stpOverLumpEdge)}`
                                    : `Lump +${formatINRCompact(Math.abs(row.stpOverLumpEdge))}`}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* Desktop (>= sm): Complete 7-column monthly ledger with Eq % & STP vs Lumpsum Edge */}
                    <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                      <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                        <tr>
                          <th className="py-2 px-2.5 whitespace-nowrap">{t.colMonth}</th>
                          <th className="py-2 px-2.5 whitespace-nowrap">{t.colTransfer}</th>
                          <th className="py-2 px-2.5 text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            {t.colStpSource}
                          </th>
                          <th className="py-2 px-2.5 text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                            {t.colStpEquity}
                          </th>
                          <th className="py-2 px-2.5 text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                            {t.colStpTotal}
                          </th>
                          <th className="py-2 px-2.5 text-sky-700 dark:text-sky-300 whitespace-nowrap">
                            {t.colLumpsum}
                          </th>
                          <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colStpEdge}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                        {displayedMonthlyRows.map((row) => {
                          const isSelected = row.month === inspectedMonth;
                          return (
                            <tr
                              key={row.month}
                              onClick={() => setInspectedMonth(row.month)}
                              className={`cursor-pointer transition-colors ${
                                isSelected
                                  ? "bg-sky-100/80 dark:bg-sky-400/[0.14]"
                                  : row.isFinalInstallment
                                  ? "bg-emerald-50/90 dark:bg-emerald-400/[0.09] font-semibold"
                                  : row.monthInYear === 12
                                  ? "bg-slate-50/90 dark:bg-white/[0.03]"
                                  : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                              }`}
                            >
                              <td className="py-2 px-2.5 font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                                M{row.month}{" "}
                                <span
                                  className={`text-[10px] font-semibold ${
                                    row.yrEquityRetPct < 0
                                      ? "text-rose-600"
                                      : row.yrEquityRetPct <= 3
                                      ? "text-amber-600"
                                      : "text-emerald-600"
                                  }`}
                                >
                                  ({row.yrEquityRetPct > 0 ? "+" : ""}
                                  {row.yrEquityRetPct}%)
                                </span>
                              </td>
                              <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-300 whitespace-nowrap">
                                {row.stpTransfer > 0 ? formatINR(row.stpTransfer) : "—"}
                              </td>
                              <td className="py-2 px-2.5 font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                                {formatINRCompact(row.stpSourceBal)}
                              </td>
                              <td className="py-2 px-2.5 font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                                {formatINRCompact(row.stpEquityBal)}
                              </td>
                              <td className="py-2 px-2.5 font-extrabold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                                {formatINRCompact(row.stpCombined)}
                              </td>
                              <td className="py-2 px-2.5 font-extrabold text-sky-700 dark:text-sky-300 whitespace-nowrap">
                                {formatINRCompact(row.lumpsumBal)}
                              </td>
                              <td
                                className={`py-2 px-2.5 text-right font-extrabold whitespace-nowrap ${
                                  row.stpOverLumpEdge >= 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-sky-600 dark:text-sky-400"
                                }`}
                              >
                                {row.stpOverLumpEdge >= 0
                                  ? `STP +${formatINRCompact(row.stpOverLumpEdge)}`
                                  : `Lump +${formatINRCompact(Math.abs(row.stpOverLumpEdge))}`}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* VIEW 3: YEAR-BY-YEAR SUMMARY */}
              {activeScheduleView === "yearlyTable" && (
                <div className="max-h-[340px] overflow-y-auto overflow-x-auto no-scrollbar border-y border-slate-200 dark:border-white/[0.08]">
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
            </div>

            <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed pt-1">
              {t.sebiFootnote}
            </p>
          </div>
        </div>
      </div>
    );
  };

export default CapitalDeploymentCalculator;