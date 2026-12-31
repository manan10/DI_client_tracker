import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  TrendingUp,
  Zap,
  Sigma,
  Clock,
  Calculator,
  ArrowRight,
  Landmark,
  Activity,
  BarChart3,
  Table2,
  MessageSquareText,
  ChevronDown,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  calculateStepUpSip,
  calculateTargetSip,
  runMonteCarloSimulation,
  runHistoricalBacktest,
  computeEquityMfPostTax,
  formatINR,
  formatINRCompact,
} from "./mathUtils";
import {
  COMMON_TRANSLATIONS,
  CalculationProofModal,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    eyebrowProjection: (yrs) => `Wealth Projection • ${yrs} Years`,
    eyebrowGoal: (target, yrs) => `Goal Plan • ${target} in ${yrs} Years`,
    eyebrowCompare: "Side-by-Side Plan Comparison",
    storyHeadline: (sip, yrs) =>
      `Investing ${sip}/month consistently for ${yrs} years`,
    storyHeadlineStep: (sip, step, yrs) =>
      `Starting at ${sip}/month with a ${step}% yearly increase for ${yrs} years`,
    storyHeadlineGoal: (target, yrs) =>
      `To reach ${target} in ${yrs} years, start with:`,
    heroPreTaxLabel: "Pre-Tax Maturity Value",
    ltcgTaxLabel: (yrs) =>
      yrs > 1 ? "Est. LTCG Tax (12.5%)" : "Est. STCG Tax (20%)",
    ltcgExemptNote: "₹1.25L/yr gain exempt",
    postTaxInHandLabel: "Net Post-Tax In-Hand",
    buyingPowerText: (val, inf) =>
      `${val} in today's purchasing power (@ ${inf}% inflation)`,
    investedLabel: "Capital Invested",
    investedSub: (sip, endSip, yrs, step) =>
      step > 0
        ? `${sip} → ${endSip}/mo over ${yrs} yrs`
        : `${sip}/mo × ${yrs * 12} months`,
    profitLabelPre: "Compounding Profit",
    profitSub: (yr, rate) =>
      yr
        ? `Assumed @ ${rate}% p.a. • Turning point: Yr ${yr}`
        : `Assumed @ ${rate}% p.a.`,
    talkingPointsLabel: "Client Talking Points",
    pillDelay: (loss) => `1-Yr Delay Cost: -${loss}`,
    pillStepUp: (extra, pct) =>
      pct > 0 ? `+${pct}% Step-Up: +${extra}` : `+10% Step-Up: +${extra}`,
    pillMomentum: (gain) => `Yr-End Gain: ${gain}/yr`,
    insightDelayTitle: "Cost of Delaying 1 Year",
    insightDelayBody: (loss, yrs) =>
      yrs > 1
        ? `Waiting just 12 months to begin reduces your pre-tax corpus by ${loss} — even though you only skipped 1 year of SIPs.`
        : "Starting today gives every rupee maximum time to compound.",
    insightStepUpTitle: "Yearly Step-Up Advantage",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `Your ${pct}% annual SIP increase generates +${extra} in additional wealth compared to a flat SIP.`
        : `Increasing your SIP by 10% every year as your income grows adds +${extra} in extra wealth.`,
    insightMomentumTitle: "Year-End Return Momentum",
    insightMomentumBody: (gainFmt, gainRaw, sipRaw) =>
      `In the final year alone, your portfolio generates ${gainFmt} — equal to ~${Math.max(
        1,
        Math.round((Number(gainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} months of your starting SIP.`,
    applyStepUpBtn: "Apply 10% Step-Up",
    addonsLabel: "Scenarios & Comparisons",
    addonStepUp: "Yearly Step-Up",
    addonFd: "vs. Bank FD",
    addonCompare: "Compare 2 Plans",
    addonStress: "Market Cycles",
    planALabel: "Plan A",
    planBLabel: "Plan B",
    copyAToB: "Copy A → B",
    compareWinnerHeadline: (w, c, i) =>
      `${w} delivers ${c} more net post-tax wealth (${i} difference in capital invested).`,
    calcBySip: "By Monthly SIP",
    calcByGoal: "By Target Goal",
    targetGoalLabel: "Target Maturity Goal",
    targetGoalTip:
      "Desired final corpus you want to build over the investment horizon.",
    goalSeekHeroBadge: "Required SIP",
    monthlyLabel: "Monthly SIP Amount",
    monthlyTip: "Initial monthly SIP amount invested during Year 1.",
    yearsLabel: "Investment Horizon",
    yearsTip: "Compounding accelerates substantially beyond Years 8–10.",
    returnLabel: "Expected Return (% p.a.)",
    returnTip:
      "Diversified equity funds have averaged 11%–13% p.a. over 10+ years.",
    stepUpLabel: "Yearly SIP Increase (%)",
    stepUpTip:
      "Increase your monthly SIP every year as your income grows (0% = constant).",
    stepUpLiveHint: (s, e, y, x) =>
      `Grows ${s} → ${e}/mo by Yr ${y} (+${x} extra wealth)`,
    stepUpZeroHint: "Constant monthly SIP (0% yearly increase)",
    simModelLabel: "Return Scenario",
    modeStandard: "Steady Growth (Expected Rate)",
    modeMonteCarlo: "Market Ups & Downs (1,000 Scenarios)",
    modeHistorical: "Past Nifty 50 Market Cycles",
    modeHintStandard: "Assumes a steady annual return every year.",
    modeHintMonteCarlo:
      "Tests 1,000 realistic market journeys to show Strong, Expected, and Weak outcomes.",
    modeHintHistorical:
      "Shows what would have happened during actual past Nifty 50 market cycles.",
    historicalCycleLabel: "Past Market Cycle",
    mcProofTitle: "1,000-Scenario Market Stress-Test",
    mcFormulaLine: (m, y, p) =>
      `Tested 1,000 realistic ${y}-year market journeys around a ${m}% average return. ${p}% of scenarios ended in net profit.`,
    mcImpliedCagr: (c) => `${c}% avg return`,
    mcOptimistic: "Strong Market",
    mcExpected: "Expected Market",
    mcPessimistic: "Weak Market",
    growthChartTitle: "Wealth Growth Trajectory",
    growthChartSub:
      "See how compounding profit overtakes your out-of-pocket deposits",
    crossoverMarkerLabel: (yr) => `Yr ${yr}: Turning Point`,
    legendInvested: "Capital Invested",
    legendTotal: "Pre-Tax Wealth",
    legendFdPost: "Bank FD (Post-Tax)",
    colSip: "Monthly SIP",
    colInvested: "Invested",
    colAnnualGain: "Annual Gain",
    colProfit: "Total Gain",
    colMultiple: "Multiple",
    colTotal: "Pre-Tax Value",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Annual profit surpasses your annual deposit.`
        : "Tip: Compounding gains accelerate significantly in the second half of your horizon.",
    sebiFootnote:
      "*Illustrative arithmetic projection based on assumed rates of return for investor education only. Mutual Fund investments are subject to market risks, read all scheme related documents carefully. Dalal Investments • AMFI-Registered Mutual Fund Distributor (ARN-6217).",
    waIntro: (s) =>
      `Here is your personalized *${
        s ? "Step-Up SIP" : "Monthly SIP"
      } Wealth Illustration* prepared by *Dalal Investments*:`,
    waSip: "Starting Monthly SIP",
    waStepUp: "Annual SIP Step-Up",
    waDuration: "Investment Horizon",
    waOutcomeHeader: "2️⃣ *Projected Wealth Outcome*",
    waInvested: "Total Capital Invested",
    waProfit: "Estimated Wealth Gain (Pre-Tax)",
    waTotal: "Pre-Tax Maturity Value",
    waPostTaxTotal: "Post-Tax Maturity Value (net of 12.5% LTCG)",
    waFdBlock: (r, s, fp, fpost, mp, ep) =>
      `\n3️⃣ *Bank FD vs. Mutual Fund SIP*\n• Bank FD (${r}%): Pre-Tax *${fp}* | Post-Tax (${s}% slab): *${fpost}*\n• Mutual Fund SIP: Post-Tax (12.5% LTCG): *${mp}*\n• *Net Post-Tax Advantage with SIP: +${ep}*\n`,
    waRealLine: (inf, rv) =>
      `• Purchasing Power in Today's Terms (at ${inf}% inflation): *${rv}*\n`,
    pdfTitle: "Systematic Investment Plan (SIP) Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    eyebrowProjection: (yrs) => `वेल्थ प्रोजेक्शन • ${yrs} वर्ष`,
    eyebrowGoal: (target, yrs) => `लक्ष्य योजना • ${yrs} वर्षों में ${target}`,
    eyebrowCompare: "दो प्लान की सीधी तुलना",
    storyHeadline: (sip, yrs) =>
      `${yrs} वर्षों तक हर महीने ${sip} का नियमित निवेश`,
    storyHeadlineStep: (sip, step, yrs) =>
      `${sip}/माह से शुरुआत और हर साल ${step}% बढ़ोतरी (${yrs} वर्ष)`,
    storyHeadlineGoal: (target, yrs) =>
      `${yrs} वर्षों में ${target} बनाने के लिए आवश्यक मासिक SIP:`,
    heroPreTaxLabel: "प्रि-टैक्स मैच्योरिटी वैल्यू",
    ltcgTaxLabel: (yrs) =>
      yrs > 1 ? "अनुमानित LTCG टैक्स (12.5%)" : "अनुमानित STCG टैक्स (20%)",
    ltcgExemptNote: "₹1.25 लाख/वर्ष लाभ कर-मुक्त",
    postTaxInHandLabel: "टैक्स के बाद शुद्ध राशि",
    buyingPowerText: (val, inf) =>
      `आज की क्रय शक्ति में ${val} (${inf}% महंगाई के अनुसार)`,
    investedLabel: "निवेशित पूंजी",
    investedSub: (sip, endSip, yrs, step) =>
      step > 0 ? `${sip} → ${endSip}/माह (${yrs} वर्ष)` : `${sip}/माह × ${yrs * 12} महीने`,
    profitLabelPre: "कंपाउंडिंग लाभ",
    profitSub: (yr, rate) =>
      yr ? `अनुमानित @ ${rate}% p.a. • टर्निंग पॉइंट: वर्ष ${yr}` : `अनुमानित @ ${rate}% p.a.`,
    talkingPointsLabel: "क्लाइंट चर्चा बिंदु",
    pillDelay: (loss) => `1 साल देरी की कीमत: -${loss}`,
    pillStepUp: (extra, pct) =>
      pct > 0 ? `+${pct}% स्टेप-अप: +${extra}` : `+10% स्टेप-अप: +${extra}`,
    pillMomentum: (gain) => `अंतिम वर्ष लाभ: ${gain}/वर्ष`,
    insightDelayTitle: "1 साल देरी की कीमत",
    insightDelayBody: (loss, yrs) =>
      yrs > 1
        ? `सिर्फ 12 महीने देरी से शुरू करने पर आपका प्रि-टैक्स फंड ${loss} कम हो जाता है।`
        : "आज शुरुआत करने से हर रुपये को बढ़ने का पूरा समय मिलता है।",
    insightStepUpTitle: "सालाना बढ़ोतरी का लाभ",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% सालाना SIP बढ़ोतरी से समान SIP के मुकाबले +${extra} अतिरिक्त वेल्थ बनती है।`
        : `आय बढ़ने के साथ हर साल 10% SIP बढ़ाने से +${extra} अतिरिक्त वेल्थ बनती है।`,
    insightMomentumTitle: "अंतिम वर्ष रिटर्न गति",
    insightMomentumBody: (gainFmt, gainRaw, sipRaw) =>
      `अंतिम वर्ष में आपका पोर्टफोलियो ${gainFmt} कमाता है — जो आपकी शुरुआती SIP के ~${Math.max(
        1,
        Math.round((Number(gainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} महीनों के बराबर है।`,
    applyStepUpBtn: "10% स्टेप-अप लागू करें",
    addonsLabel: "अन्य परिदृश्य और तुलना",
    addonStepUp: "सालाना स्टेप-अप",
    addonFd: "बैंक FD से तुलना",
    addonCompare: "2 प्लान की तुलना",
    addonStress: "मार्केट चक्र",
    planALabel: "प्लान A",
    planBLabel: "प्लान B",
    copyAToB: "A → B कॉपी करें",
    compareWinnerHeadline: (w, c, i) =>
      `${w} में ${i} के निवेश अंतर के साथ ${c} अधिक पोस्ट-टैक्स वेल्थ बनती है।`,
    calcBySip: "मासिक SIP से",
    calcByGoal: "लक्ष्य राशि से",
    targetGoalLabel: "लक्ष्य मैच्योरिटी राशि",
    targetGoalTip: "निवेश अवधि के अंत में आप कितना कुल फंड बनाना चाहते हैं।",
    goalSeekHeroBadge: "आवश्यक SIP",
    monthlyLabel: "मासिक SIP राशि",
    monthlyTip: "पहले वर्ष हर महीने निवेश की जाने वाली शुरुआती राशि।",
    yearsLabel: "निवेश की अवधि",
    yearsTip: "8–10 वर्षों के बाद कंपाउंडिंग तेजी से बढ़ती है।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    stepUpLabel: "सालाना SIP बढ़ोतरी (%)",
    stepUpTip: "हर साल मासिक SIP में प्रतिशत वृद्धि (0% = समान राशि)।",
    stepUpLiveHint: (s, e, y, x) =>
      `वर्ष ${y} तक ${s} → ${e}/माह (+${x} अतिरिक्त वेल्थ)`,
    stepUpZeroHint: "समान मासिक SIP (0% सालाना बढ़ोतरी)",
    simModelLabel: "रिटर्न परिदृश्य",
    modeStandard: "स्थिर ग्रोथ (अनुमानित दर)",
    modeMonteCarlo: "बाजार उतार-चढ़ाव (1,000 परिदृश्य)",
    modeHistorical: "ऐतिहासिक निफ्टी 50 चक्र",
    modeHintStandard: "हर साल एक समान औसत रिटर्न मानता है।",
    modeHintMonteCarlo:
      "मजबूत, सामान्य और कमजोर बाजार दिखाने के लिए 1,000 परिदृश्यों का परीक्षण।",
    modeHintHistorical: "निफ्टी 50 के वास्तविक ऐतिहासिक बाजार चक्रों पर परिणाम।",
    historicalCycleLabel: "ऐतिहासिक बाजार चक्र",
    mcProofTitle: "1,000-परिदृश्य मार्केट स्ट्रेस-टेस्ट",
    mcFormulaLine: (m, y, p) =>
      `${m}% औसत रिटर्न के साथ ${y} वर्षों के 1,000 बाजार परिदृश्यों का परीक्षण किया गया। ${p}% परिदृश्यों में शुद्ध लाभ मिला।`,
    mcImpliedCagr: (c) => `${c}% औसत रिटर्न`,
    mcOptimistic: "मजबूत बाजार",
    mcExpected: "सामान्य बाजार",
    mcPessimistic: "कमजोर बाजार",
    growthChartTitle: "वेल्थ ग्रोथ यात्रा",
    growthChartSub:
      "देखें कि कैसे समय के साथ आपका मुनाफा आपके निवेश से आगे निकल जाता है",
    crossoverMarkerLabel: (yr) => `वर्ष ${yr}: टर्निंग पॉइंट`,
    legendInvested: "निवेशित पूंजी",
    legendTotal: "प्रि-टैक्स वेल्थ",
    legendFdPost: "बैंक FD (Post-Tax)",
    colSip: "मासिक SIP",
    colInvested: "निवेशित",
    colAnnualGain: "सालाना लाभ",
    colProfit: "कुल लाभ",
    colMultiple: "गुना",
    colTotal: "प्रि-टैक्स वैल्यू",
    tableInsightBanner: (yr) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): सालाना लाभ आपके सालाना निवेश से अधिक हो जाता है।`
        : "सुझाव: अवधि के दूसरे भाग में कंपाउंडिंग लाभ तेजी से बढ़ता है।",
    sebiFootnote:
      "*अनुमानित रिटर्न पर आधारित काल्पनिक गणितीय उदाहरण। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से संबंधित सभी दस्तावेज ध्यान से पढ़ें। Dalal Investments • AMFI-पंजीकृत MFD (ARN-6217)।",
    waIntro: (s) =>
      `*Dalal Investments* की ओर से आपकी *${
        s ? "स्टेप-अप SIP" : "मासिक SIP"
      } निवेश योजना* नीचे प्रस्तुत है:`,
    waSip: "शुरुआती मासिक SIP",
    waStepUp: "सालाना SIP स्टेप-अप",
    waDuration: "निवेश की अवधि",
    waOutcomeHeader: "2️⃣ *अनुमानित वेल्थ परिणाम*",
    waInvested: "कुल निवेशित पूंजी",
    waProfit: "अनुमानित वेल्थ लाभ (Pre-Tax)",
    waTotal: "प्रि-टैक्स मैच्योरिटी वैल्यू",
    waPostTaxTotal: "पोस्ट-टैक्स मैच्योरिटी वैल्यू (12.5% LTCG के बाद)",
    waFdBlock: (r, s, fp, fpost, mp, ep) =>
      `\n3️⃣ *बैंक FD बनाम म्यूचुअल फंड SIP*\n• बैंक FD (${r}%): प्रि-टैक्स *${fp}* | पोस्ट-टैक्स (${s}% स्लैब): *${fpost}*\n• म्यूचुअल फंड SIP: पोस्ट-टैक्स (12.5% LTCG): *${mp}*\n• *SIP के साथ शुद्ध पोस्ट-टैक्स लाभ: +${ep}*\n`,
    waRealLine: (inf, rv) =>
      `• आज की क्रय शक्ति के अनुसार (${inf}% महंगाई पर): *${rv}*\n`,
    pdfTitle: "सिस्टमैटिक इन्वेस्टमेंट प्लान (SIP) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    eyebrowProjection: (yrs) => `વેલ્થ પ્રોજેક્શન • ${yrs} વર્ષ`,
    eyebrowGoal: (target, yrs) => `લક્ષ્ય આયોજન • ${yrs} વર્ષમાં ${target}`,
    eyebrowCompare: "બે પ્લાનની સીધી સરખામણી",
    storyHeadline: (sip, yrs) =>
      `${yrs} વર્ષ સુધી દર મહિને ${sip} નું નિયમિત રોકાણ`,
    storyHeadlineStep: (sip, step, yrs) =>
      `${sip}/મહિનાથી શરૂ અને દર વર્ષે ${step}% વધારો (${yrs} વર્ષ)`,
    storyHeadlineGoal: (target, yrs) =>
      `${yrs} વર્ષમાં ${target} મેળવવા માટે જરૂરી માસિક SIP:`,
    heroPreTaxLabel: "પ્રિ-ટેક્સ મેચ્યોરિટી મૂલ્ય",
    ltcgTaxLabel: (yrs) =>
      yrs > 1 ? "અંદાજિત LTCG ટેક્સ (12.5%)" : "અંદાજિત STCG ટેક્સ (20%)",
    ltcgExemptNote: "₹1.25 લાખ/વર્ષ નફો કર-મુક્ત",
    postTaxInHandLabel: "ટેક્સ પછી ચોખ્ખી રકમ",
    buyingPowerText: (val, inf) =>
      `આજની ખરીદશક્તિમાં ${val} (${inf}% મોંઘવારી મુજબ)`,
    investedLabel: "રોકાયેલી મૂડી",
    investedSub: (sip, endSip, yrs, step) =>
      step > 0 ? `${sip} → ${endSip}/મહિનો (${yrs} વર્ષ)` : `${sip}/મહિનો × ${yrs * 12} મહિના`,
    profitLabelPre: "કમ્પાઉન્ડિંગ નફો",
    profitSub: (yr, rate) =>
      yr ? `અંદાજિત @ ${rate}% p.a. • ટર્નિંગ પોઈન્ટ: વર્ષ ${yr}` : `અંદાજિત @ ${rate}% p.a.`,
    talkingPointsLabel: "ક્લાયન્ટ ચર્ચાના મુદ્દા",
    pillDelay: (loss) => `1 વર્ષ મોડું: -${loss}`,
    pillStepUp: (extra, pct) =>
      pct > 0 ? `+${pct}% સ્ટેપ-અપ: +${extra}` : `+10% સ્ટેપ-અપ: +${extra}`,
    pillMomentum: (gain) => `અંતિમ વર્ષ નફો: ${gain}/વર્ષ`,
    insightDelayTitle: "1 વર્ષ મોડું કરવાની કિંમત",
    insightDelayBody: (loss, yrs) =>
      yrs > 1
        ? `માત્ર 12 મહિના મોડું શરૂ કરવાથી તમારું પ્રિ-ટેક્સ ફંડ ${loss} ઘટી જાય છે.`
        : "આજે શરૂઆત કરવાથી દરેક રૂપિયાને વધવાનો પૂરો સમય મળે છે.",
    insightStepUpTitle: "વાર્ષિક વધારાનો ફાયદો",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% વાર્ષિક SIP વધારાથી એકસરખી SIP કરતાં +${extra} વધુ વેલ્થ બને છે.`
        : `આવક વધવાની સાથે દર વર્ષે 10% SIP વધારવાથી +${extra} વધુ વેલ્થ બને છે.`,
    insightMomentumTitle: "અંતિમ વર્ષ રિટર્ન ગતિ",
    insightMomentumBody: (gainFmt, gainRaw, sipRaw) =>
      `અંતિમ વર્ષમાં તમારો પોર્ટફોલિયો ${gainFmt} કમાય છે — જે તમારી શરૂઆતની SIP ના ~${Math.max(
        1,
        Math.round((Number(gainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} મહિના બરાબર છે.`,
    applyStepUpBtn: "10% સ્ટેપ-અપ લાગુ કરો",
    addonsLabel: "અન્ય પરિદ્રશ્યો અને સરખામણી",
    addonStepUp: "વાર્ષિક સ્ટેપ-અપ",
    addonFd: "બેંક FD સાથે સરખામણી",
    addonCompare: "2 પ્લાનની સરખામણી",
    addonStress: "માર્કેટ ચક્ર",
    planALabel: "પ્લાન A",
    planBLabel: "પ્લાન B",
    copyAToB: "A → B કોપી કરો",
    compareWinnerHeadline: (w, c, i) =>
      `${w} માં ${i} ના રોકાણ તફાવત સાથે ${c} વધુ પોસ્ટ-ટેક્સ વેલ્થ બને છે.`,
    calcBySip: "માસિક SIP થી",
    calcByGoal: "લક્ષ્ય રકમ થી",
    targetGoalLabel: "લક્ષ્ય મેચ્યોરિટી રકમ",
    targetGoalTip: "રોકાણ સમયગાળાના અંતે તમે કેટલું કુલ ફંડ બનાવવા માંગો છો.",
    goalSeekHeroBadge: "જરૂરી SIP",
    monthlyLabel: "માસિક SIP રકમ",
    monthlyTip: "પ્રથમ વર્ષે દર મહિને રોકાણ કરવામાં આવતી શરૂઆતની રકમ.",
    yearsLabel: "રોકાણનો સમયગાળો",
    yearsTip: "8–10 વર્ષ પછી કમ્પાઉન્ડિંગ ઝડપથી વધે છે.",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    stepUpLabel: "વાર્ષિક SIP વધારો (%)",
    stepUpTip: "દર વર્ષે માસિક SIP માં ટકાવારી વધારો (0% = એકસરખી રકમ).",
    stepUpLiveHint: (s, e, y, x) =>
      `વર્ષ ${y} સુધીમાં ${s} → ${e}/મહિનો (+${x} વધારાની વેલ્થ)`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વાર્ષિક વધારો)",
    simModelLabel: "વળતર પરિદ્રશ્ય",
    modeStandard: "સ્થિર વળતર (અંદાજિત દર)",
    modeMonteCarlo: "બજાર વધઘટ (1,000 પરિદ્રશ્યો)",
    modeHistorical: "ઐતિહાસિક નિફ્ટી 50 ચક્ર",
    modeHintStandard: "દર વર્ષે એકસરખું સરેરાશ વળતર માને છે.",
    modeHintMonteCarlo:
      "મજબૂત, સામાન્ય અને નબળા બજાર બતાવવા માટે 1,000 પરિદ્રશ્યોનું પરીક્ષણ.",
    modeHintHistorical: "નિફ્ટી 50 ના વાસ્તવિક ઐતિહાસિક બજાર ચક્રો પર પરિણામ.",
    historicalCycleLabel: "ઐતિહાસિક બજાર ચક્ર",
    mcProofTitle: "1,000-પરિદ્રશ્ય માર્કેટ સ્ટ્રેસ-ટેસ્ટ",
    mcFormulaLine: (m, y, p) =>
      `${m}% સરેરાશ વળતર સાથે ${y} વર્ષના 1,000 બજાર પરિદ્રશ્યોનું પરીક્ષણ કરવામાં આવ્યું. ${p}% પરિદ્રશ્યોમાં ચોખ્ખો નફો મળ્યો.`,
    mcImpliedCagr: (c) => `${c}% સરેરાશ વળતર`,
    mcOptimistic: "મજબૂત બજાર",
    mcExpected: "સામાન્ય બજાર",
    mcPessimistic: "નબળું બજાર",
    growthChartTitle: "વેલ્થ ગ્રોથ સફર",
    growthChartSub:
      "જુઓ કે કેવી રીતે સમય સાથે તમારો નફો તમારા રોકાણથી આગળ નીકળી જાય છે",
    crossoverMarkerLabel: (yr) => `વર્ષ ${yr}: ટર્નિંગ પોઈન્ટ`,
    legendInvested: "રોકાયેલી મૂડી",
    legendTotal: "પ્રિ-ટેક્સ વેલ્થ",
    legendFdPost: "બેંક FD (Post-Tax)",
    colSip: "માસિક SIP",
    colInvested: "રોકાણ",
    colAnnualGain: "વાર્ષિક નફો",
    colProfit: "કુલ નફો",
    colMultiple: "ગણો",
    colTotal: "પ્રિ-ટેક્સ મૂલ્ય",
    tableInsightBanner: (yr) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): વાર્ષિક નફો તમારા વાર્ષિક રોકાણ કરતાં વધી જાય છે.`
        : "ટિપ: સમયગાળાના બીજા ભાગમાં કમ્પાઉન્ડિંગ નફો ઝડપથી વધે છે.",
    sebiFootnote:
      "*અંદાજિત વળતર પર આધારિત કાલ્પનિક ગાણિતિક ઉદાહરણ. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. Dalal Investments • AMFI-રજિસ્ટર્ડ MFD (ARN-6217).",
    waIntro: (s) =>
      `*Dalal Investments* તરફથી તમારું *${
        s ? "સ્ટેપ-અપ SIP" : "માસિક SIP"
      } આયોજન* નીચે મુજબ છે:`,
    waSip: "શરૂઆતની માસિક SIP",
    waStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    waDuration: "રોકાણનો સમયગાળો",
    waOutcomeHeader: "2️⃣ *અંદાજિત વેલ્થ પરિણામ*",
    waInvested: "કુલ રોકાયેલી મૂડી",
    waProfit: "અંદાજિત વેલ્થ નફો (Pre-Tax)",
    waTotal: "પ્રિ-ટેક્સ મેચ્યોરિટી મૂલ્ય",
    waPostTaxTotal: "પોસ્ટ-ટેક્સ મેચ્યોરિટી મૂલ્ય (12.5% LTCG પછી)",
    waFdBlock: (r, s, fp, fpost, mp, ep) =>
      `\n3️⃣ *બેંક FD વિ. મ્યુચ્યુઅલ ફંડ SIP*\n• બેંક FD (${r}%): પ્રિ-ટેક્સ *${fp}* | પોસ્ટ-ટેક્સ (${s}% સ્લેબ): *${fpost}*\n• મ્યુચ્યુઅલ ફંડ SIP: પોસ્ટ-ટેક્સ (12.5% LTCG): *${mp}*\n• *SIP સાથે ચોખ્ખો પોસ્ટ-ટેક્સ ફાયદો: +${ep}*\n`,
    waRealLine: (inf, rv) =>
      `• આજની ખરીદશક્તિ મુજબ (${inf}% મોંઘવારી પર): *${rv}*\n`,
    pdfTitle: "સિસ્ટમેટિક ઇન્વેસ્ટમેન્ટ પ્લાન (SIP) રિપોર્ટ",
  },
};

const HISTORICAL_CYCLE_OPTIONS = [
  { value: "bull2014", label: "2014 Structural Bull Run Cycle" },
  { value: "crash2008", label: "2008 Global Financial Crisis Cycle" },
  { value: "covid2020", label: "2020 Post-COVID Recovery Cycle" },
];

const DEFAULT_PLAN_1 = {
  simMode: "standard",
  monthlySip: 15000,
  annualReturn: 12,
  years: 15,
  stepUpPct: 0,
  volatility: 15,
  historicalCycle: "bull2014",
};
const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1 };

const TAX_SLABS = [0, 5, 10, 20, 30];

function formatSignedCompactDelta(diff) {
  if (diff === 0) return "—";
  const sign = diff > 0 ? "+" : "−";
  return `${sign}${formatINRCompact(Math.abs(diff))}`;
}

function CleanSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  prefix,
  suffix,
  presets,
  onChange,
}) {
  const clamped = Math.min(max, Math.max(min, value));
  const fillPct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-slate-700 dark:text-slate-200"
        >
          {label}
        </label>
        <div className="inline-flex items-center rounded-md border border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-[#141923] px-2.5 py-1 focus-within:border-sky-500 focus-within:bg-white dark:focus-within:bg-[#10141D] transition-colors">
          {prefix && (
            <span className="text-xs font-semibold text-slate-400 mr-0.5 select-none">
              {prefix}
            </span>
          )}
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") {
                onChange(0);
                return;
              }
              const parsed = Number(raw);
              if (!Number.isNaN(parsed)) {
                onChange(Math.max(0, parsed));
              }
            }}
            className="w-[76px] bg-transparent text-right text-sm font-bold tabular-nums text-slate-900 dark:text-white focus:outline-none"
          />
          {suffix && (
            <span className="text-[11px] font-semibold text-slate-400 ml-1 select-none">
              {suffix}
            </span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        style={{
          background: `linear-gradient(to right, #0284c7 0%, #0284c7 ${fillPct}%, rgba(148, 163, 184, 0.22) ${fillPct}%, rgba(148, 163, 184, 0.22) 100%)`,
        }}
        className="sip-pro-range w-full h-[3px] rounded-full appearance-none cursor-pointer"
      />

      {presets && presets.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => onChange(p.value)}
              className={`px-2.5 py-1 sm:px-2 sm:py-0.5 rounded text-[11px] font-semibold tabular-nums transition-all cursor-pointer touch-manipulation ${
                value === p.value
                  ? "bg-sky-600/10 text-sky-700 dark:text-sky-300 ring-1 ring-sky-600/30 font-bold"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-white/5"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function InlineToggleRow({ label, description, active, onToggle, children }) {
  return (
    <div className="py-3.5">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
      >
        <div>
          <p className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
            {label}
          </p>
          {description && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
              {description}
            </p>
          )}
        </div>

        <span
          className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 shrink-0 ${
            active
              ? "bg-sky-600 shadow-[0_0_0_2px_rgba(2,132,199,0.12)]"
              : "bg-slate-200 dark:bg-white/10"
          }`}
        >
          <span
            className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform duration-200 ${
              active ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </span>
      </button>

      {active && children && (
        <div className="mt-3.5 pl-3.5 border-l-2 border-sky-500/40 space-y-3.5">
          {children}
        </div>
      )}
    </div>
  );
}

function ChartTooltip({ active, payload, label, showFd, chartType }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  if (chartType === "bar") {
    return (
      <div className="rounded-md border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#141923]/95 backdrop-blur-md shadow-lg px-3.5 py-2.5 text-xs space-y-1.5 tabular-nums">
        <p className="font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-white/[0.08] pb-1">
          Year {row.year} ({label})
        </p>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-500 dark:text-slate-400">
            Invested This Year
          </span>
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {formatINRCompact(row.yearInvested ?? (row.monthlySip || 0) * 12)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-500 dark:text-slate-400">
            Profit This Year
          </span>
          <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
            +{formatINRCompact(row.annualGain)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5 pt-1 border-t border-slate-100 dark:border-white/[0.08]">
          <span className="text-slate-500 dark:text-slate-400">
            Year-End Value
          </span>
          <span className="font-bold text-slate-900 dark:text-white">
            {formatINRCompact(row.endBalance || row.expected || 0)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#141923]/95 backdrop-blur-md shadow-lg px-3.5 py-2.5 text-xs space-y-1.5 tabular-nums">
      <p className="font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-white/[0.08] pb-1">
        Year {row.year} ({label})
      </p>
      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-500 dark:text-slate-400">
          Pre-Tax Wealth
        </span>
        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
          {formatINRCompact(row.endBalance || row.expected || 0)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-500 dark:text-slate-400">
          Capital Invested
        </span>
        <span className="font-bold text-slate-700 dark:text-slate-200">
          {formatINRCompact(row.totalInvested)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-500 dark:text-slate-400">
          Total Profit
        </span>
        <span className="font-bold text-sky-600 dark:text-sky-400">
          +{formatINRCompact(row.wealthGained)}
        </span>
      </div>
      {showFd && (
        <div className="flex items-center justify-between gap-5 pt-1 border-t border-slate-100 dark:border-white/[0.08]">
          <span className="text-amber-600 dark:text-amber-400">
            Bank FD (Post-Tax)
          </span>
          <span className="font-bold text-amber-600 dark:text-amber-400">
            {formatINRCompact(row.fdPostTax)}
          </span>
        </div>
      )}
    </div>
  );
}

function evaluateSipPlan(plan, { fdRate, taxSlab, inflationRate }) {
  const sip = Number(plan.monthlySip) || 0;
  const yrs = Math.max(1, Number(plan.years) || 1);
  const step = Number(plan.stepUpPct) || 0;
  const rate = Number(plan.annualReturn) || 0;

  let base;
  if (plan.simMode === "montecarlo") {
    const mc = runMonteCarloSimulation({
      monthlySip: sip,
      meanReturnPct: rate || 12,
      volatilityPct: Number(plan.volatility) || 15,
      years: yrs,
      stepUpPct: step,
      trials: 1000,
    });
    base = {
      totalInvested: mc.totalInvested,
      futureValue: mc.expectedFinal,
      wealthGained: Math.max(0, mc.expectedFinal - mc.totalInvested),
      postTaxValue: mc.expectedPostTax,
      postTaxGain: Math.max(0, mc.expectedPostTax - mc.totalInvested),
      mfTaxAmount: mc.mfTaxAmount,
      crossoverYear: mc.crossoverYear,
      yearlySchedule: mc.yearlySchedule,
      mcDetails: mc,
    };
  } else if (plan.simMode === "historical") {
    base = {
      ...runHistoricalBacktest({
        monthlySip: sip,
        cycleKey: plan.historicalCycle,
        years: Math.min(yrs, 35),
        stepUpPct: step,
      }),
      mcDetails: null,
    };
  } else {
    base = {
      ...calculateStepUpSip({
        monthlySip: sip,
        annualReturnPct: rate,
        years: yrs,
        stepUpPct: step,
      }),
      mcDetails: null,
    };
  }

  const flatBaseline =
    step > 0
      ? calculateStepUpSip({
          monthlySip: sip,
          annualReturnPct: rate || 12,
          years: yrs,
          stepUpPct: 0,
        })
      : base;
  const tenPctStepBaseline =
    step === 0
      ? calculateStepUpSip({
          monthlySip: sip,
          annualReturnPct: rate || 12,
          years: yrs,
          stepUpPct: 10,
        })
      : base;
  const delayedBaseline =
    yrs > 1
      ? calculateStepUpSip({
          monthlySip: sip,
          annualReturnPct: rate || 12,
          years: yrs - 1,
          stepUpPct: step,
        })
      : null;

  const monthlyFdPre = (Number(fdRate) || 0) / 100 / 12;
  const monthlyFdPost =
    (((Number(fdRate) || 0) / 100) * (1 - (Number(taxSlab) || 0) / 100)) / 12;
  let fdPreCorpus = 0;
  let fdPostCorpus = 0;
  let curSip = sip;

  const enrichedSchedule = base.yearlySchedule.map((row) => {
    for (let m = 1; m <= 12; m++) {
      fdPreCorpus = (fdPreCorpus + curSip) * (1 + monthlyFdPre);
      fdPostCorpus = (fdPostCorpus + curSip) * (1 + monthlyFdPost);
    }
    curSip *= 1 + step / 100;
    const grossEnd = row.endBalance || row.expected || 0;
    const taxRow = computeEquityMfPostTax(grossEnd, row.totalInvested, row.year);
    return {
      ...row,
      label: `Y${row.year}`,
      annualGainPositive: Math.max(0, row.annualGain || 0),
      displayEnd: grossEnd,
      displayPostTax: taxRow.postTaxValue,
      displayGain: row.wealthGained,
      displayMultiple:
        row.totalInvested > 0
          ? Number((grossEnd / row.totalInvested).toFixed(2))
          : 1,
      fdPreTax: Math.round(fdPreCorpus),
      fdPostTax: Math.round(fdPostCorpus),
    };
  });

  const lastRow = enrichedSchedule[enrichedSchedule.length - 1] || {};
  const inflationFactor = Math.pow(1 + (Number(inflationRate) || 0) / 100, yrs);

  return {
    ...base,
    yearlySchedule: enrichedSchedule,
    multiplier:
      base.totalInvested > 0
        ? (base.futureValue / base.totalInvested).toFixed(2)
        : "1.00",
    postTaxMultiplier:
      base.totalInvested > 0
        ? (base.postTaxValue / base.totalInvested).toFixed(2)
        : "1.00",
    stepUpPreviewWealth:
      step > 0
        ? Math.max(0, base.futureValue - flatBaseline.futureValue)
        : Math.max(0, tenPctStepBaseline.futureValue - base.futureValue),
    costOfOneYearDelay: delayedBaseline
      ? Math.max(0, base.futureValue - delayedBaseline.futureValue)
      : 0,
    finalYearAnnualGain: Math.max(0, lastRow.annualGain || 0),
    finalMonthlySip: Math.round(
      sip * Math.pow(1 + step / 100, Math.max(0, yrs - 1))
    ),
    fdPreTaxValue: Math.round(fdPreCorpus),
    fdFutureValue: Math.round(fdPostCorpus),
    sipOverFdPreEdge: Math.round(base.futureValue - fdPreCorpus),
    sipOverFdEdge: Math.round(base.postTaxValue - fdPostCorpus),
    inflationAdjustedValue: Math.round(base.postTaxValue / inflationFactor),
    fdRealPostTaxValue: Math.round(fdPostCorpus / inflationFactor),
  };
}

function buildSipMathProof({
  annualReturn,
  years,
  result,
  monthlySip,
  entryMode,
  targetGoal,
  stepUpPct,
  fdRate,
  taxSlab,
  inflationRate,
  showComparison,
}) {
  const rAnnual = Number(annualReturn) || 0;
  const grossGain = result.wealthGained;
  const taxableGain = years > 1 ? Math.max(0, grossGain - 125000) : grossGain;
  const taxPaid =
    result.mfTaxAmount ?? Math.round(taxableGain * (years > 1 ? 0.125 : 0.2));
  const infMult = Math.pow(1 + (Number(inflationRate) || 0) / 100, years);

  const steps = [
    {
      label: "1. Capital You Invest Out of Pocket",
      detail:
        stepUpPct > 0
          ? `Starts at ${formatINR(monthlySip)}/mo in Year 1 and rises ${stepUpPct}% each year up to ${formatINR(result.finalMonthlySip)}/mo`
          : `${formatINR(monthlySip)} per month × ${years * 12} months`,
      value: formatINR(result.totalInvested),
    },
    {
      label: "2. Compounding Profit Earned",
      detail: `At ${rAnnual}% per year (${(rAnnual / 12).toFixed(2)}% per month), each year's closing balance compounds in the next year`,
      value: `+${formatINR(grossGain)}`,
    },
    {
      label: "3. Pre-Tax Maturity Total",
      detail: `${formatINR(result.totalInvested)} + ${formatINR(grossGain)}`,
      value: formatINR(result.futureValue),
    },
    {
      label:
        years > 1
          ? "4. Less Equity LTCG Tax (12.5% above ₹1.25L/yr)"
          : "4. Less Short-Term Tax (20%)",
      detail:
        years > 1
          ? `${formatINR(grossGain)} Gain − ₹1,25,000 Exempt = ${formatINR(taxableGain)} Taxable × 12.5%`
          : `${formatINR(grossGain)} Gain × 20%`,
      value: `-${formatINR(taxPaid)}`,
    },
    {
      label: "5. Net Post-Tax In-Hand Wealth",
      detail: `${formatINR(result.futureValue)} − ${formatINR(taxPaid)}`,
      value: formatINR(result.postTaxValue),
    },
    {
      label: `6. Today's Purchasing Power (@ ${inflationRate}% Inflation)`,
      detail: `Prices rise ${infMult.toFixed(2)}x over ${years} years: ${formatINR(result.postTaxValue)} ÷ ${infMult.toFixed(2)}`,
      value: formatINR(result.inflationAdjustedValue),
    },
    ...(showComparison
      ? [
          {
            label: `7. Bank FD Benchmark (@ ${fdRate}% p.a., ${taxSlab}% Slab)`,
            detail: `FD gives ${formatINR(result.fdFutureValue)} post-tax vs. Mutual Fund ${formatINR(result.postTaxValue)}`,
            value: `${result.sipOverFdEdge >= 0 ? "+" : "-"}${formatINR(Math.abs(result.sipOverFdEdge))} SIP Edge`,
          },
        ]
      : []),
  ];

  return {
    title:
      entryMode === "goal"
        ? `Complete Math Audit (${formatINRCompact(targetGoal)} Goal)`
        : `Complete Math Audit (${years}-Year SIP Plan)`,
    resultValue: formatINRCompact(result.postTaxValue),
    exactValue: `Pre-Tax: ${formatINR(result.futureValue)} | Post-Tax: ${formatINR(result.postTaxValue)}`,
    rule: "Every year's closing balance equals Opening Balance + New SIP Deposits + That Year's Compounding Profit.",
    steps,
    auditTable: {
      title: "Year-by-Year Addition Ledger (Opening + SIP Added + Profit = Closing)",
      headers: ["Year", "Opening", "+ SIP Added", "+ Profit", "= Pre-Tax Closing"],
      rows: result.yearlySchedule.map((row, idx, arr) => [
        `Yr ${row.year}`,
        formatINRCompact(
          idx === 0 ? 0 : arr[idx - 1].endBalance || arr[idx - 1].expected || 0
        ),
        `+${formatINRCompact(row.yearInvested)}`,
        `+${formatINRCompact(row.annualGain)}`,
        formatINRCompact(row.endBalance || row.expected || 0),
      ]),
    },
  };
}

const SipCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [entryMode, setEntryMode] = useState("sip");
  const [targetGoal, setTargetGoal] = useState(15000000);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const [showStepUpPanel, setShowStepUpPanel] = useState(false);
  const [showSimModelPanel, setShowSimModelPanel] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  const [fdRate, setFdRate] = useState(7);
  const [taxSlab, setTaxSlab] = useState(30);
  const [inflationRate, setInflationRate] = useState(6);

  const [showStoryMathModal, setShowStoryMathModal] = useState(false);
  const [activeDeepTab, setActiveDeepTab] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1280 ? "chart" : null
  );
  const [chartType, setChartType] = useState("area"); // 'area' | 'bar'
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const recalcTimerRef = useRef(null);

  const triggerRecalc = () => {
    setIsRecalculating(true);
    if (recalcTimerRef.current) clearTimeout(recalcTimerRef.current);
    recalcTimerRef.current = setTimeout(() => {
      setIsRecalculating(false);
    }, 280);
  };

  useEffect(() => {
    return () => {
      if (recalcTimerRef.current) clearTimeout(recalcTimerRef.current);
    };
  }, []);

  const isCompare = isCompareMode && entryMode === "sip";

  const updatePlan1 = (patch) => {
    triggerRecalc();
    setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const goalSeekSolved = useMemo(
    () =>
      entryMode === "goal"
        ? calculateTargetSip({
            targetCorpus: Number(targetGoal) || 1000000,
            existingSavings: 0,
            annualReturnPct: Number(plan1.annualReturn) || 12,
            years: Math.max(1, Number(plan1.years) || 15),
            stepUpPct: Number(plan1.stepUpPct) || 0,
          })
        : null,
    [entryMode, targetGoal, plan1.annualReturn, plan1.years, plan1.stepUpPct]
  );

  const effectivePlan1 = useMemo(
    () =>
      entryMode === "goal" && goalSeekSolved
        ? { ...plan1, monthlySip: goalSeekSolved.requiredMonthlySip }
        : plan1,
    [entryMode, goalSeekSolved, plan1]
  );

  const result1 = useMemo(
    () => evaluateSipPlan(effectivePlan1, { fdRate, taxSlab, inflationRate }),
    [effectivePlan1, fdRate, taxSlab, inflationRate]
  );
  const result2 = useMemo(
    () => evaluateSipPlan(plan2, { fdRate, taxSlab, inflationRate }),
    [plan2, fdRate, taxSlab, inflationRate]
  );

  const result = result1;
  const activePlanObj = effectivePlan1;
  const { simMode, monthlySip, annualReturn, years, stepUpPct } =
    activePlanObj;

  const investedRatio =
    result.futureValue > 0
      ? Math.min(100, Math.round((result.totalInvested / result.futureValue) * 100))
      : 0;
  const profitRatio = 100 - investedRatio;

  const unifiedStoryProof = useMemo(
    () =>
      buildSipMathProof({
        annualReturn,
        years,
        result,
        monthlySip,
        entryMode,
        targetGoal,
        stepUpPct,
        fdRate,
        taxSlab,
        inflationRate,
        showComparison,
      }),
    [
      annualReturn,
      years,
      result,
      monthlySip,
      entryMode,
      targetGoal,
      stepUpPct,
      fdRate,
      taxSlab,
      inflationRate,
      showComparison,
    ]
  );

  const twoPlanChartData = useMemo(() => {
    if (!isCompare) return [];
    const maxLen = Math.max(
      result1.yearlySchedule.length,
      result2.yearlySchedule.length
    );
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      label: `Y${idx + 1}`,
      plan1Corpus: result1.yearlySchedule[idx]?.displayPostTax ?? null,
      plan2Corpus: result2.yearlySchedule[idx]?.displayPostTax ?? null,
    }));
  }, [isCompare, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        key: "delay",
        icon: Clock,
        title: t.insightDelayTitle,
        pillLabel: t.pillDelay(formatINRCompact(result.costOfOneYearDelay)),
        body: t.insightDelayBody(formatINRCompact(result.costOfOneYearDelay), years),
      },
      {
        key: "stepup",
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        pillLabel: t.pillStepUp(
          formatINRCompact(result.stepUpPreviewWealth),
          stepUpPct
        ),
        body: t.insightStepUpBody(
          formatINRCompact(result.stepUpPreviewWealth),
          stepUpPct
        ),
      },
      {
        key: "momentum",
        icon: Zap,
        title: t.insightMomentumTitle,
        pillLabel: t.pillMomentum(formatINRCompact(result.finalYearAnnualGain)),
        body: t.insightMomentumBody(
          formatINRCompact(result.finalYearAnnualGain),
          result.finalYearAnnualGain,
          monthlySip
        ),
      },
    ],
    [t, result, years, stepUpPct, monthlySip]
  );

  const postTaxDiff = result2.postTaxValue - result1.postTaxValue;
  const preTaxDiff = result2.futureValue - result1.futureValue;
  const investedDiff = result2.totalInvested - result1.totalInvested;


  const signedFmt = (v) =>
    `${v >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(v))}`;

  const twoPlanHeadline =
    postTaxDiff === 0
      ? t.compareTieHeadline
      : t.compareWinnerHeadline(
          postTaxDiff > 0 ? t.planBLabel : t.planALabel,
          `+${formatINRCompact(Math.abs(postTaxDiff))}`,
          signedFmt(postTaxDiff > 0 ? investedDiff : -investedDiff)
        );

  const singleTakeaway =
    entryMode === "goal"
      ? `To build ${formatINRCompact(targetGoal)} in ${years} years, start with ${formatINR(monthlySip)}/month (net post-tax value: ${formatINRCompact(result.postTaxValue)}).`
      : `Investing ${formatINR(monthlySip)}/month${
          stepUpPct > 0 ? ` (+${stepUpPct}%/yr)` : ""
        } for ${years} years builds ${formatINRCompact(
          result.futureValue
        )} pre-tax (${formatINRCompact(result.postTaxValue)} net after LTCG tax).`;

  const takeawaySentence = isCompare ? twoPlanHeadline : singleTakeaway;
  const plan1Summary = `${formatINR(effectivePlan1.monthlySip)}/mo • ${effectivePlan1.stepUpPct}% step-up • ${effectivePlan1.annualReturn}% • ${effectivePlan1.years}y`;
  const plan2Summary = `${formatINR(plan2.monthlySip)}/mo • ${plan2.stepUpPct}% step-up • ${plan2.annualReturn}% • ${plan2.years}y`;

  useEffect(() => {
    const modeLabel = isCompare
      ? "Head-to-Head Plan Comparison"
      : entryMode === "goal"
      ? `Target Goal Plan (${formatINRCompact(targetGoal)})`
      : simMode === "montecarlo"
      ? t.modeMonteCarlo
      : simMode === "historical"
      ? t.modeHistorical
      : t.modeStandard;

    const stepUpLine =
      stepUpPct > 0
        ? `• ${t.waStepUp}: *${stepUpPct}%* (Grows from ${formatINR(monthlySip)} to ${formatINR(result.finalMonthlySip)}/mo)\n`
        : `• ${t.waStepUp}: *0%* (Fixed monthly SIP)\n`;
    const extraCompareText = showComparison
      ? t.waFdBlock(
          fdRate,
          taxSlab,
          formatINRCompact(result.fdPreTaxValue),
          formatINRCompact(result.fdFutureValue),
          formatINRCompact(result.postTaxValue),
          formatINRCompact(result.sipOverFdEdge)
        ) +
        t.waRealLine(
          inflationRate,
          formatINRCompact(result.inflationAdjustedValue)
        )
      : "";
    const twoPlanBlock = isCompareMode
      ? `\n⚖️ *Side-by-Side Plan Comparison*\n• *Plan A:* ${plan1Summary} → *${formatINRCompact(result1.postTaxValue)}* post-tax\n• *Plan B:* ${plan2Summary} → *${formatINRCompact(result2.postTaxValue)}* post-tax\n`
      : "";

    const whatsappText = `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(
      stepUpPct > 0
    )}\n\n• Mode: *${modeLabel}*\n• ${t.waSip}: *${formatINR(
      monthlySip
    )}*\n${stepUpLine}• ${t.waDuration}: *${years} ${
      t.yearsUnit
    }*\n\n📊 *${t.waOutcomeHeader}*\n• ${
      t.waInvested
    }: *${formatINRCompact(result.totalInvested)}* (${investedRatio}%)\n• ${
      t.waProfit
    }: *+${formatINRCompact(result.wealthGained)}*\n• *${
      t.waTotal
    }: ${formatINRCompact(result.futureValue)}*\n• *${
      t.waPostTaxTotal
    }: ${formatINRCompact(result.postTaxValue)}* (${
      result.multiplier
    }x)\n${twoPlanBlock}${extraCompareText}\n${
      t.waTakeawayHeader
    }\n${takeawaySentence}\n\n_${
      t.waDisclaimer
    }_\n— *Dalal Investments | AMFI-Registered Mutual Fund Distributor (ARN-6217)*`;

    const activeScenarios = [
      ...(isCompare
        ? [
            {
              type: "compare",
              title: `${t.planALabel} vs. ${t.planBLabel}`,
              planA: {
                label: t.planALabel,
                summary: plan1Summary,
                invested: formatINRCompact(result1.totalInvested),
                preTax: formatINRCompact(result1.futureValue),
                postTax: formatINRCompact(result1.postTaxValue),
              },
              planB: {
                label: t.planBLabel,
                summary: plan2Summary,
                invested: formatINRCompact(result2.totalInvested),
                preTax: formatINRCompact(result2.futureValue),
                postTax: formatINRCompact(result2.postTaxValue),
              },
              diff: formatINRCompact(
                Math.abs(result2.postTaxValue - result1.postTaxValue)
              ),
              winner:
                result2.postTaxValue >= result1.postTaxValue
                  ? t.planBLabel
                  : t.planALabel,
            },
          ]
        : []),
      ...(showComparison
        ? [
            {
              type: "fd",
              title: `Bank FD vs. Mutual Fund SIP (${fdRate}% FD @ ${taxSlab}% Tax Slab)`,
              fdPostTax: formatINRCompact(result.fdPostTax),
              mfPostTax: formatINRCompact(result.postTaxValue),
              advantage: `+${formatINRCompact(
                result.postTaxValue - result.fdPostTax
              )}`,
            },
          ]
        : []),
      ...(result.mcDetails
        ? [
            {
              type: "cycles",
              title: `Market Stress Test (${result.mcDetails.profitProbabilityPct}% Profit Probability)`,
              optimistic: {
                label: t.mcOptimistic,
                val: formatINRCompact(result.mcDetails.optimisticFinal),
                cagr: t.mcImpliedCagr(result.mcDetails.p75Cagr),
              },
              expected: {
                label: t.mcExpected,
                val: formatINRCompact(result.mcDetails.expectedFinal),
                cagr: t.mcImpliedCagr(result.mcDetails.p50Cagr),
              },
              pessimistic: {
                label: t.mcPessimistic,
                val: formatINRCompact(result.mcDetails.pessimisticFinal),
                cagr: t.mcImpliedCagr(result.mcDetails.p25Cagr),
              },
            },
          ]
        : []),
    ];

    const subtitleParts = [modeLabel];
    if (stepUpPct > 0) subtitleParts.push(`${stepUpPct}% Annual Step-Up`);
    if (inflationRate > 0) subtitleParts.push(`${inflationRate}% Inflation-Adjusted`);

    onSummaryChange?.({
      title: isCompare ? "SIP Plan Comparison Illustration" : t.pdfTitle,
      subtitle: subtitleParts.join(" • "),
      takeaway: takeawaySentence,
      mathBreakdownSteps: unifiedStoryProof.steps,
      whatsappText,
      assumptions: [
        { label: t.waSip, value: formatINR(monthlySip) },
        { label: "Annual Step-Up", value: `${stepUpPct}% / yr` },
        { label: "Expected Return", value: `${annualReturn}% p.a.` },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
      ],
      mathWaterfall: {
        intro:
          stepUpPct > 0
            ? `Investing ${formatINR(monthlySip)}/mo with ${stepUpPct}% annual step-up for ${years} ${t.yearsUnit}`
            : `Investing ${formatINR(monthlySip)}/mo consistently for ${years} ${t.yearsUnit}`,
        invested: {
          label: `${t.investedLabel} (${investedRatio}%)`,
          sub:
            stepUpPct > 0
              ? `${formatINR(monthlySip)}/mo + ${stepUpPct}%/yr × ${years * 12} months`
              : `${formatINR(monthlySip)}/mo × ${years * 12} months`,
          value: formatINRCompact(result.totalInvested),
          pct: investedRatio,
        },
        profit: {
          label: `${t.profitLabelPre} (${profitRatio}%)`,
          sub: `Assumed @ ${annualReturn}% p.a.${
            result.crossoverYear ? ` • Turning point: Yr ${result.crossoverYear}` : ""
          }`,
          value: `+${formatINRCompact(result.wealthGained)}`,
          pct: profitRatio,
        },
        preTaxHero: {
          label: t.heroPreTaxLabel,
          multiplier: `${result.multiplier}x`,
          value: formatINRCompact(result.futureValue),
        },
        tax: {
          label: t.ltcgTaxLabel(years),
          sub: t.ltcgExemptNote,
          value: `-${formatINRCompact(result.mfTaxAmount)}`,
        },
        postTax: {
          label: t.postTaxInHandLabel,
          purchasingPower:
            inflationRate > 0
              ? t.buyingPowerText(
                  formatINRCompact(result.inflationAdjustedValue),
                  inflationRate
                )
              : "",
          value: formatINRCompact(result.postTaxValue),
        },
      },
      activeScenarios,
      highlights: [
        {
          label: t.investedLabel,
          sub: `${investedRatio}% of pre-tax value`,
          value: formatINRCompact(result.totalInvested),
        },
        {
          label: t.heroPreTaxLabel,
          sub: `+${formatINRCompact(result.wealthGained)} gain (${result.multiplier}x)`,
          value: formatINRCompact(result.futureValue),
        },
        {
          label: t.postTaxInHandLabel,
          sub: `After ${formatINR(result.mfTaxAmount)} LTCG tax`,
          value: formatINRCompact(result.postTaxValue),
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable: {
        title: "Year-by-Year Addition Ledger",
        headers: [t.colYear, t.colSip, t.colInvested, t.colAnnualGain, t.colTotal],
        rows: result.yearlySchedule.map((row) => ({
          highlight: row.year === result.crossoverYear,
          cells: [
            `${t.yrShort} ${row.year}`,
            formatINR(row.monthlySip),
            formatINRCompact(row.totalInvested),
            `+${formatINRCompact(row.annualGain)}`,
            formatINRCompact(row.displayEnd),
          ],
        })),
      },
      printChart: {
        mode: isCompare ? "compare" : result.mcDetails ? "montecarlo" : "standard",
        data: isCompare
          ? twoPlanChartData
          : result.yearlySchedule.map((r) => ({
              ...r,
              endBalance: r.displayEnd,
            })),
        showFd: showComparison,
        crossoverYear: result.crossoverYear,
        labels: {
          chartTitle: t.growthChartTitle,
          total: t.legendTotal,
          invested: t.legendInvested,
          fd: t.legendFdPost,
          plan1: t.planALabel,
          plan2: t.planBLabel,
        },
      },
      annualBarChart: !isCompare
        ? {
            title: "Annual Outlay vs. Gain",
            turningPointYear: result.crossoverYear,
            data: result.yearlySchedule.map((r) => ({
              year: r.year,
              label: r.label,
              yearInvested: r.yearInvested,
              annualGainPositive: r.annualGainPositive,
            })),
          }
        : null,
      milestones: result.yearlySchedule
        .filter((r) => r.year === 1 || r.year % 5 === 0 || r.year === years)
        .map((r) => ({
          year: r.year,
          sip: formatINR(r.monthlySip),
          invested: formatINRCompact(r.totalInvested),
          profit: formatINRCompact(r.displayGain),
          total: formatINRCompact(r.displayEnd),
        })),
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName,
    monthlySip,
    annualReturn,
    years,
    stepUpPct,
    simMode,
    entryMode,
    targetGoal,
    showComparison,
    fdRate,
    taxSlab,
    inflationRate,
    result,
    result1,
    result2,
    plan1Summary,
    plan2Summary,
    twoPlanChartData,
    isCompare,
    isCompareMode,
    investedRatio,
    profitRatio,
    advisoryInsights,
    takeawaySentence,
    unifiedStoryProof,
    t,
    onSummaryChange,
  ]);

  const deepTabs = [
    {
      id: "chart",
      label: lang === "en" ? "Growth Trajectory" : t.growthChartTitle,
      icon: BarChart3,
    },
    { id: "table", label: "Yearly Table", icon: Table2 },
    {
      id: "talking",
      label: lang === "en" ? "Talking Points" : t.talkingPointsLabel,
      icon: MessageSquareText,
    },
    ...(showComparison
      ? [{ id: "fd", label: t.addonFd, icon: Landmark }]
      : []),
    ...(isCompare
      ? [{ id: "compare", label: "Plan A vs B", icon: Activity }]
      : []),
  ];

  const toggleDeepTab = (tabId) => {
    setActiveDeepTab((prev) => (prev === tabId ? null : tabId));
  };

  return (
    <div className="w-full font-sans">
      <style>{`
        .sip-pro-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2.5px solid #0284c7;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
          cursor: pointer;
          transition: box-shadow 0.15s ease, transform 0.15s ease;
        }
        .sip-pro-range::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 0 0 5px rgba(2, 132, 199, 0.14);
        }
        .sip-pro-range::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2.5px solid #0284c7;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
          cursor: pointer;
        }
        @media (pointer: coarse) {
          .sip-pro-range::-webkit-slider-thumb {
            width: 20px;
            height: 20px;
          }
          .sip-pro-range::-moz-range-thumb {
            width: 20px;
            height: 20px;
          }
        }
      `}</style>

      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      {/* MOBILE VIEW (< xl): Projection-First + Collapsible Input Summary Bar */}
      <div className="xl:hidden mb-5">
        <div className="border-b border-slate-200/80 dark:border-white/[0.08] pb-3.5">
          <button
            type="button"
            onClick={() => setMobileInputsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                {entryMode === "goal" ? t.calcByGoal : t.calcBySip}
              </p>
              <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white truncate mt-0.5">
                {entryMode === "goal"
                  ? `${formatINRCompact(targetGoal)} Goal`
                  : `${formatINR(plan1.monthlySip)}/mo`}{" "}
                · {plan1.years}Y · {plan1.annualReturn}%
                {plan1.stepUpPct > 0 ? ` · +${plan1.stepUpPct}%/yr` : ""}
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141923] text-xs font-bold text-sky-600 dark:text-sky-400">
              <span>{mobileInputsOpen ? "Done" : "Edit"}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  mobileInputsOpen ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {mobileInputsOpen && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                    1 · Core Plan
                  </span>
                  <div className="inline-flex gap-3.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        triggerRecalc();
                        setEntryMode("sip");
                      }}
                      className={`pb-0.5 border-b-2 cursor-pointer ${
                        entryMode === "sip"
                          ? "border-sky-600 text-sky-600 dark:text-sky-400"
                          : "border-transparent text-slate-400"
                      }`}
                    >
                      {t.calcBySip}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerRecalc();
                        setEntryMode("goal");
                        setIsCompareMode(false);
                      }}
                      className={`pb-0.5 border-b-2 cursor-pointer ${
                        entryMode === "goal"
                          ? "border-sky-600 text-sky-600 dark:text-sky-400"
                          : "border-transparent text-slate-400"
                      }`}
                    >
                      {t.calcByGoal}
                    </button>
                  </div>
                </div>

                {entryMode === "sip" ? (
                  <CleanSlider
                    id="m-sip-monthly"
                    label={t.monthlyLabel}
                    value={plan1.monthlySip}
                    min={500}
                    max={100000}
                    step={500}
                    prefix="₹"
                    presets={[
                      { label: "₹10k", value: 10000 },
                      { label: "₹15k", value: 15000 },
                      { label: "₹25k", value: 25000 },
                      { label: "₹50k", value: 50000 },
                      { label: "₹1L", value: 100000 },
                    ]}
                    onChange={(v) => updatePlan1({ monthlySip: v })}
                  />
                ) : (
                  <CleanSlider
                    id="m-sip-target"
                    label={t.targetGoalLabel}
                    value={targetGoal}
                    min={500000}
                    max={100000000}
                    step={500000}
                    prefix="₹"
                    presets={[
                      { label: "₹50L", value: 5000000 },
                      { label: "₹1 Cr", value: 10000000 },
                      { label: "₹2 Cr", value: 20000000 },
                      { label: "₹5 Cr", value: 50000000 },
                    ]}
                    onChange={(v) => {
                      triggerRecalc();
                      setTargetGoal(v);
                    }}
                  />
                )}

                <CleanSlider
                  id="m-sip-years"
                  label={t.yearsLabel}
                  value={plan1.years}
                  min={1}
                  max={35}
                  step={1}
                  suffix={t.yearsUnit}
                  presets={[
                    { label: "5Y", value: 5 },
                    { label: "10Y", value: 10 },
                    { label: "15Y", value: 15 },
                    { label: "20Y", value: 20 },
                    { label: "25Y", value: 25 },
                  ]}
                  onChange={(v) => updatePlan1({ years: v })}
                />

                {plan1.simMode === "historical" && entryMode === "sip" ? (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                      {t.historicalCycleLabel}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {HISTORICAL_CYCLE_OPTIONS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => updatePlan1({ historicalCycle: c.value })}
                          className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                            plan1.historicalCycle === c.value
                              ? "bg-sky-600 text-white border-sky-600"
                              : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <CleanSlider
                    id="m-sip-return"
                    label={t.returnLabel}
                    value={plan1.annualReturn}
                    min={plan1.simMode === "montecarlo" ? 8 : 6}
                    max={plan1.simMode === "montecarlo" ? 18 : 22}
                    step={0.5}
                    suffix="%"
                    presets={[
                      { label: "10%", value: 10 },
                      { label: "12%", value: 12 },
                      { label: "14%", value: 14 },
                      { label: "15%", value: 15 },
                    ]}
                    onChange={(v) => updatePlan1({ annualReturn: v })}
                  />
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] divide-y divide-slate-100 dark:divide-white/[0.06]">
                <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                  2 · {t.addonsLabel}
                </p>

                <InlineToggleRow
                  label={t.addonStepUp}
                  description={t.stepUpTip}
                  active={showStepUpPanel || plan1.stepUpPct > 0}
                  onToggle={() => {
                    const next = !(showStepUpPanel || plan1.stepUpPct > 0);
                    setShowStepUpPanel(next);
                    updatePlan1({ stepUpPct: next ? plan1.stepUpPct || 10 : 0 });
                  }}
                >
                  <CleanSlider
                    id="m-sip-stepup"
                    label={t.stepUpLabel}
                    value={plan1.stepUpPct}
                    min={0}
                    max={25}
                    step={1}
                    suffix="%"
                    presets={[
                      { label: "0%", value: 0 },
                      { label: "5%", value: 5 },
                      { label: "10%", value: 10 },
                      { label: "15%", value: 15 },
                    ]}
                    onChange={(v) => updatePlan1({ stepUpPct: v })}
                  />
                </InlineToggleRow>

                {entryMode === "sip" && (
                  <InlineToggleRow
                    label={t.addonStress}
                    description={t.modeHintMonteCarlo}
                    active={showSimModelPanel || plan1.simMode !== "standard"}
                    onToggle={() => {
                      const next = !(showSimModelPanel || plan1.simMode !== "standard");
                      setShowSimModelPanel(next);
                      if (!next) updatePlan1({ simMode: "standard" });
                    }}
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: "standard", label: "Steady Rate" },
                        { id: "montecarlo", label: "1,000 Runs" },
                        { id: "historical", label: "Nifty 50 Cycles" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updatePlan1({ simMode: m.id })}
                          className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                            plan1.simMode === m.id
                              ? "bg-sky-600 text-white border-sky-600"
                              : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </InlineToggleRow>
                )}

                <InlineToggleRow
                  label={t.addonFd}
                  description="Compare post-tax Mutual Fund SIP vs. Bank FD"
                  active={showComparison}
                  onToggle={() => {
                    const next = !showComparison;
                    triggerRecalc();
                    setShowComparison(next);
                    if (next) setActiveDeepTab("fd");
                    else if (activeDeepTab === "fd") setActiveDeepTab(null);
                  }}
                >
                  <div className="space-y-2 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-slate-400 w-16">FD Rate:</span>
                      {[6, 7, 7.5].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            triggerRecalc();
                            setFdRate(r);
                          }}
                          className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                            fdRate === r
                              ? "bg-amber-600 text-white border-amber-600"
                              : "border-slate-200 dark:border-white/10"
                          }`}
                        >
                          {r}%
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-slate-400 w-16">Tax Slab:</span>
                      {TAX_SLABS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => {
                            triggerRecalc();
                            setTaxSlab(s);
                          }}
                          className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                            taxSlab === s
                              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent"
                              : "border-slate-200 dark:border-white/10"
                          }`}
                        >
                          {s}%
                        </button>
                      ))}
                    </div>
                  </div>
                </InlineToggleRow>

                {entryMode === "sip" && (
                  <InlineToggleRow
                    label={t.addonCompare}
                    description="Put a second SIP plan side by side"
                    active={isCompareMode}
                    onToggle={() => {
                      const next = !isCompareMode;
                      triggerRecalc();
                      setIsCompareMode(next);
                      if (next) {
                        setPlan2({ ...effectivePlan1 });
                        setActiveDeepTab("compare");
                      } else if (activeDeepTab === "compare") {
                        setActiveDeepTab(null);
                      }
                    }}
                  >
                    <div className="space-y-4">
                      <CleanSlider
                        id="m-planb-sip"
                        label="Plan B Monthly SIP"
                        value={plan2.monthlySip}
                        min={500}
                        max={100000}
                        step={500}
                        prefix="₹"
                        onChange={(v) => {
                          triggerRecalc();
                          setPlan2((p) => ({ ...p, monthlySip: v }));
                        }}
                      />
                      <CleanSlider
                        id="m-planb-years"
                        label="Plan B Duration"
                        value={plan2.years}
                        min={1}
                        max={35}
                        step={1}
                        suffix={t.yearsUnit}
                        onChange={(v) => {
                          triggerRecalc();
                          setPlan2((p) => ({ ...p, years: v }));
                        }}
                      />
                      <CleanSlider
                        id="m-planb-return"
                        label="Plan B Return"
                        value={plan2.annualReturn}
                        min={6}
                        max={22}
                        step={0.5}
                        suffix="%"
                        onChange={(v) => {
                          triggerRecalc();
                          setPlan2((p) => ({ ...p, annualReturn: v }));
                        }}
                      />
                      <CleanSlider
                        id="m-planb-step"
                        label="Plan B Step-Up"
                        value={plan2.stepUpPct}
                        min={0}
                        max={25}
                        step={1}
                        suffix="%"
                        onChange={(v) => {
                          triggerRecalc();
                          setPlan2((p) => ({ ...p, stepUpPct: v }));
                        }}
                      />
                    </div>
                  </InlineToggleRow>
                )}

                <InlineToggleRow
                  label="Adjust for 6% Inflation"
                  description="Show today's purchasing power"
                  active={inflationRate > 0}
                  onToggle={() => {
                    triggerRecalc();
                    setInflationRate((prev) => (prev > 0 ? 0 : 6));
                  }}
                />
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
      </div>

      {/* 2-COLUMN HAIRLINE WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-9 items-start">
        {/* LEFT COLUMN (Desktop >= xl): 1. Core Plan → 2. Optional Scenarios */}
        <aside className="hidden xl:block xl:col-span-5 xl:pr-7 xl:border-r border-slate-200/80 dark:border-white/[0.08] space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                1 · Core Plan
              </span>

              <div className="inline-flex gap-3.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    triggerRecalc();
                    setEntryMode("sip");
                  }}
                  className={`pb-0.5 border-b-2 cursor-pointer transition-colors ${
                    entryMode === "sip"
                      ? "border-sky-600 text-sky-600 dark:text-sky-400"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {t.calcBySip}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerRecalc();
                    setEntryMode("goal");
                    setIsCompareMode(false);
                  }}
                  className={`pb-0.5 border-b-2 cursor-pointer transition-colors ${
                    entryMode === "goal"
                      ? "border-sky-600 text-sky-600 dark:text-sky-400"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {t.calcByGoal}
                </button>
              </div>
            </div>

            {entryMode === "sip" ? (
              <CleanSlider
                id="d-sip-monthly"
                label={t.monthlyLabel}
                value={plan1.monthlySip}
                min={500}
                max={100000}
                step={500}
                prefix="₹"
                presets={[
                  { label: "₹10k", value: 10000 },
                  { label: "₹15k", value: 15000 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
                  { label: "₹1L", value: 100000 },
                ]}
                onChange={(v) => updatePlan1({ monthlySip: v })}
              />
            ) : (
              <CleanSlider
                id="d-sip-target"
                label={t.targetGoalLabel}
                value={targetGoal}
                min={500000}
                max={100000000}
                step={500000}
                prefix="₹"
                presets={[
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1 Cr", value: 10000000 },
                  { label: "₹2 Cr", value: 20000000 },
                  { label: "₹5 Cr", value: 50000000 },
                ]}
                onChange={(v) => {
                  triggerRecalc();
                  setTargetGoal(v);
                }}
              />
            )}

            <CleanSlider
              id="d-sip-years"
              label={t.yearsLabel}
              value={plan1.years}
              min={1}
              max={35}
              step={1}
              suffix={t.yearsUnit}
              presets={[
                { label: "5Y", value: 5 },
                { label: "10Y", value: 10 },
                { label: "15Y", value: 15 },
                { label: "20Y", value: 20 },
                { label: "25Y", value: 25 },
              ]}
              onChange={(v) => updatePlan1({ years: v })}
            />

            {plan1.simMode === "historical" && entryMode === "sip" ? (
              <div className="space-y-1.5">
                <span className="text-[13px] font-semibold text-slate-700 dark:text-slate-200 block">
                  {t.historicalCycleLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HISTORICAL_CYCLE_OPTIONS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => updatePlan1({ historicalCycle: c.value })}
                      className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer ${
                        plan1.historicalCycle === c.value
                          ? "bg-sky-600 text-white border-sky-600"
                          : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <CleanSlider
                id="d-sip-return"
                label={t.returnLabel}
                value={plan1.annualReturn}
                min={plan1.simMode === "montecarlo" ? 8 : 6}
                max={plan1.simMode === "montecarlo" ? 18 : 22}
                step={0.5}
                suffix="%"
                presets={[
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                  { label: "15%", value: 15 },
                ]}
                onChange={(v) => updatePlan1({ annualReturn: v })}
              />
            )}
          </div>

          <div className="pt-5 border-t border-slate-200/80 dark:border-white/[0.08] divide-y divide-slate-100 dark:divide-white/[0.06]">
            <p className="pb-2.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
              2 · {t.addonsLabel}
            </p>

            <InlineToggleRow
              label={t.addonStepUp}
              description={t.stepUpTip}
              active={showStepUpPanel || plan1.stepUpPct > 0}
              onToggle={() => {
                const next = !(showStepUpPanel || plan1.stepUpPct > 0);
                setShowStepUpPanel(next);
                updatePlan1({ stepUpPct: next ? plan1.stepUpPct || 10 : 0 });
              }}
            >
              <CleanSlider
                id="d-sip-stepup"
                label={t.stepUpLabel}
                value={plan1.stepUpPct}
                min={0}
                max={25}
                step={1}
                suffix="%"
                presets={[
                  { label: "0%", value: 0 },
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
                  { label: "15%", value: 15 },
                ]}
                onChange={(v) => updatePlan1({ stepUpPct: v })}
              />
            </InlineToggleRow>

            {entryMode === "sip" && (
              <InlineToggleRow
                label={t.addonStress}
                description={
                  lang === "en"
                    ? "Simulate 1,000 market runs or Nifty 50 cycles"
                    : t.modeHintMonteCarlo
                }
                active={showSimModelPanel || plan1.simMode !== "standard"}
                onToggle={() => {
                  const next = !(showSimModelPanel || plan1.simMode !== "standard");
                  setShowSimModelPanel(next);
                  if (!next) updatePlan1({ simMode: "standard" });
                }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "standard", label: "Steady Rate" },
                    { id: "montecarlo", label: "1,000 Runs" },
                    { id: "historical", label: "Nifty 50 Cycles" },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => updatePlan1({ simMode: m.id })}
                      className={`px-2.5 py-1 rounded text-xs font-bold border cursor-pointer transition-colors ${
                        plan1.simMode === m.id
                          ? "bg-sky-600 text-white border-sky-600"
                          : "border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-sky-400"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </InlineToggleRow>
            )}

            <InlineToggleRow
              label={t.addonFd}
              description="Compare post-tax Mutual Fund SIP vs. Bank FD"
              active={showComparison}
              onToggle={() => {
                const next = !showComparison;
                triggerRecalc();
                setShowComparison(next);
                if (next) setActiveDeepTab("fd");
                else if (activeDeepTab === "fd") setActiveDeepTab("chart");
              }}
            >
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-slate-400 w-16">FD Rate:</span>
                  {[6, 7, 7.5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        triggerRecalc();
                        setFdRate(r);
                      }}
                      className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                        fdRate === r
                          ? "bg-amber-600 text-white border-amber-600"
                          : "border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {r}%
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-slate-400 w-16">Tax Slab:</span>
                  {TAX_SLABS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        triggerRecalc();
                        setTaxSlab(s);
                      }}
                      className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                        taxSlab === s
                          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent"
                          : "border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {s}%
                    </button>
                  ))}
                </div>
              </div>
            </InlineToggleRow>

            {entryMode === "sip" && (
              <InlineToggleRow
                label={t.addonCompare}
                description="Put a second SIP plan side by side"
                active={isCompareMode}
                onToggle={() => {
                  const next = !isCompareMode;
                  triggerRecalc();
                  setIsCompareMode(next);
                  if (next) {
                    setPlan2({ ...effectivePlan1 });
                    setActiveDeepTab("compare");
                  } else if (activeDeepTab === "compare") {
                    setActiveDeepTab("chart");
                  }
                }}
              >
                <div className="space-y-4">
                  <CleanSlider
                    id="d-planb-sip"
                    label="Plan B Monthly SIP"
                    value={plan2.monthlySip}
                    min={500}
                    max={100000}
                    step={500}
                    prefix="₹"
                    onChange={(v) => {
                      triggerRecalc();
                      setPlan2((p) => ({ ...p, monthlySip: v }));
                    }}
                  />
                  <CleanSlider
                    id="d-planb-years"
                    label="Plan B Duration"
                    value={plan2.years}
                    min={1}
                    max={35}
                    step={1}
                    suffix={t.yearsUnit}
                    onChange={(v) => {
                      triggerRecalc();
                      setPlan2((p) => ({ ...p, years: v }));
                    }}
                  />
                  <CleanSlider
                    id="d-planb-return"
                    label="Plan B Return"
                    value={plan2.annualReturn}
                    min={6}
                    max={22}
                    step={0.5}
                    suffix="%"
                    onChange={(v) => {
                      triggerRecalc();
                      setPlan2((p) => ({ ...p, annualReturn: v }));
                    }}
                  />
                  <CleanSlider
                    id="d-planb-step"
                    label="Plan B Step-Up"
                    value={plan2.stepUpPct}
                    min={0}
                    max={25}
                    step={1}
                    suffix="%"
                    onChange={(v) => {
                      triggerRecalc();
                      setPlan2((p) => ({ ...p, stepUpPct: v }));
                    }}
                  />
                </div>
              </InlineToggleRow>
            )}

            <InlineToggleRow
              label="Adjust for 6% Inflation"
              description="Show what the final corpus buys in today's money"
              active={inflationRate > 0}
              onToggle={() => {
                triggerRecalc();
                setInflationRate((prev) => (prev > 0 ? 0 : 6));
              }}
            />
          </div>
        </aside>

        {/* RIGHT COLUMN: WEALTH PROJECTION HERO + EXPLORE DEEPER */}
        <div className="xl:col-span-7 space-y-7 min-w-0">
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                  {entryMode === "goal"
                    ? t.eyebrowGoal(formatINRCompact(targetGoal), years)
                    : t.eyebrowProjection(years)}
                </h2>
                {isRecalculating && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300">
                    <Loader2 size={10} className="animate-spin" />
                    Re-calculating...
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowStoryMathModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-sky-600 cursor-pointer transition-colors"
              >
                <Calculator size={13} className="text-sky-600 dark:text-sky-400" />
                <span>{t.howMathWorksBtn}</span>
              </button>
            </div>

            <p className="text-sm sm:text-[15px] font-semibold text-slate-700 dark:text-slate-200">
              {entryMode === "goal"
                ? `${t.storyHeadlineGoal(formatINRCompact(targetGoal), years)} ${formatINR(monthlySip)}/mo`
                : stepUpPct > 0
                ? t.storyHeadlineStep(formatINR(monthlySip), stepUpPct, years)
                : t.storyHeadline(formatINR(monthlySip), years)}
            </p>

            {/* Split-Pane Wealth Projection */}
            <div
              className={`rounded-xl border border-slate-200/90 dark:border-white/[0.1] overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-opacity duration-150 ${
                isRecalculating ? "opacity-60" : "opacity-100"
              }`}
            >
              {/* Left Pane: Hero Pre-Tax Maturity Value + Ratio Bar + Purchasing Power */}
              <div className="md:col-span-5 bg-slate-50/85 dark:bg-white/[0.03] p-4 sm:p-5 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-white/[0.08]">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
                      = {t.heroPreTaxLabel}
                    </span>
                    <p className="text-3xl sm:text-[36px] font-extrabold tracking-tight tabular-nums text-slate-900 dark:text-white mt-1.5 leading-none">
                      {formatINRCompact(result.futureValue)}
                    </p>
                    <span className="inline-flex items-center gap-1 mt-2.5 px-2 py-0.5 rounded text-[11px] font-extrabold tabular-nums bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      <Zap size={11} />
                      {result.multiplier}x Wealth Multiple
                    </span>
                  </div>

                  {/* Proportional Split Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-full rounded-sm overflow-hidden flex gap-0.5 bg-slate-200/70 dark:bg-white/10">
                      <div
                        className="h-full bg-slate-600 dark:bg-slate-400 transition-all duration-300"
                        style={{ width: `${investedRatio}%` }}
                      />
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${profitRatio}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      <span>{investedRatio}% Capital</span>
                      <span className="text-emerald-700 dark:text-emerald-400">{profitRatio}% Profit</span>
                    </div>
                  </div>
                </div>

                {inflationRate > 0 && (
                  <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300 mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex items-start gap-1.5 tabular-nums">
                    <ShieldCheck size={13} className="shrink-0 mt-0.5" />
                    <span>
                      {t.buyingPowerText(
                        formatINRCompact(result.inflationAdjustedValue),
                        inflationRate
                      )}
                    </span>
                  </p>
                )}
              </div>

              {/* Right Pane: Detailed Sequential Math Breakdown */}
              <div className="md:col-span-7 p-4 sm:p-5 space-y-3 bg-white dark:bg-white/[0.01] tabular-nums">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-300">
                      <span className="w-2 h-2 rounded-[2px] bg-slate-600 dark:bg-slate-400 shrink-0" />
                      <span>
                        {t.investedLabel} ({investedRatio}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 pl-3.5">
                      {t.investedSub(
                        formatINR(monthlySip),
                        formatINR(result.finalMonthlySip),
                        years,
                        stepUpPct
                      )}
                    </p>
                  </div>
                  <strong className="text-sm sm:text-base font-bold text-slate-900 dark:text-white shrink-0">
                    {formatINRCompact(result.totalInvested)}
                  </strong>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-emerald-700 dark:text-emerald-400">
                      <span className="text-xs font-extrabold leading-none">+</span>
                      <span>
                        {t.profitLabelPre} ({profitRatio}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 pl-3.5">
                      {t.profitSub(result.crossoverYear, annualReturn)}
                    </p>
                  </div>
                  <strong className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    +{formatINRCompact(result.wealthGained)}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200/80 dark:border-white/[0.08]">
                  <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-slate-700 dark:text-slate-200">
                    = {t.heroPreTaxLabel}
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white shrink-0">
                    {formatINRCompact(result.futureValue)}
                  </strong>
                </div>

                <div className="flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 block">
                      – {t.ltcgTaxLabel(years)}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                      ({t.ltcgExemptNote})
                    </span>
                  </div>
                  <strong className="text-sm font-bold text-rose-600 dark:text-rose-400 shrink-0">
                    {result.mfTaxAmount > 0
                      ? `−${formatINRCompact(result.mfTaxAmount)}`
                      : "₹0"}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200 dark:border-white/[0.1]">
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-900 dark:text-white">
                    = {t.postTaxInHandLabel}
                  </span>
                  <strong className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white shrink-0">
                    {formatINRCompact(result.postTaxValue)}
                  </strong>
                </div>
              </div>
            </div>

            {simMode === "montecarlo" &&
              entryMode === "sip" &&
              result.mcDetails && (
                <div className="pl-3.5 border-l-2 border-indigo-500 space-y-2 pt-1">
                  <div className="flex items-center gap-1.5 text-[13px] font-extrabold text-indigo-800 dark:text-indigo-300">
                    <Sigma size={14} />
                    <span>{t.mcProofTitle}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {t.mcFormulaLine(
                      annualReturn,
                      years,
                      result.mcDetails.profitProbabilityPct
                    )}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-y border-slate-100 dark:border-white/[0.06] py-2.5 tabular-nums">
                    {[
                      {
                        title: t.mcOptimistic,
                        val: result.mcDetails.optimisticFinal,
                        cagr: result.mcDetails.p75Cagr,
                        text: "text-emerald-600",
                      },
                      {
                        title: t.mcExpected,
                        val: result.mcDetails.expectedFinal,
                        cagr: result.mcDetails.p50Cagr,
                        text: "text-indigo-600",
                      },
                      {
                        title: t.mcPessimistic,
                        val: result.mcDetails.pessimisticFinal,
                        cagr: result.mcDetails.p25Cagr,
                        text: "text-amber-600",
                      },
                    ].map((c) => (
                      <div key={c.title}>
                        <span className={`text-[10px] font-bold ${c.text} block`}>
                          {c.title}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 dark:text-zinc-100 block">
                          {formatINRCompact(c.val)}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {t.mcImpliedCagr(c.cagr)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </section>

          {/* 3 · EXPLORE DEEPER (Mobile: Tappable Grid Buttons | Desktop: Underline Tabs) */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-4">
            <div className="space-y-2.5">
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                3 · Explore Deeper
              </span>

              {/* Mobile (< sm): Tappable 2-column button grid (no horizontal scroll) */}
              <div className="grid grid-cols-2 gap-2 sm:hidden">
                {deepTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeDeepTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => toggleDeepTab(tab.id)}
                      className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border text-xs font-semibold text-left transition-all cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? "bg-sky-50/90 dark:bg-sky-500/10 border-sky-500/70 dark:border-sky-400/50 text-sky-700 dark:text-sky-300 shadow-2xs"
                          : "bg-slate-50/70 dark:bg-white/[0.03] border-slate-200/90 dark:border-white/[0.09] text-slate-700 dark:text-zinc-200 hover:border-slate-300"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Icon
                          size={14}
                          className={`shrink-0 ${
                            isActive ? "text-sky-600 dark:text-sky-400" : "text-slate-400"
                          }`}
                        />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      <ChevronDown
                        size={13}
                        className={`shrink-0 transition-transform ${
                          isActive
                            ? "rotate-180 text-sky-600 dark:text-sky-400"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Desktop (>= sm): Single-row underline tabs */}
              <div className="hidden sm:flex items-center gap-4 xl:gap-5 text-[11px] xl:text-xs font-bold border-b border-slate-100 dark:border-white/[0.06] overflow-x-auto no-scrollbar">
                {deepTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeDeepTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => toggleDeepTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 pb-2.5 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        isActive
                          ? "border-sky-600 text-sky-600 dark:text-sky-400"
                          : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      <Icon size={13} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TAB 1: GROWTH TRAJECTORY */}
            {activeDeepTab === "chart" && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500 inline-block" />
                      {chartType === "bar" ? "Profit That Year" : t.legendTotal}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-500 inline-block" />
                      {chartType === "bar" ? "Invested That Year" : t.legendInvested}
                    </span>
                    {showComparison && chartType === "area" && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                        <span className="w-2.5 h-0.5 border-b-2 border-dashed border-amber-500 inline-block" />
                        {t.legendFdPost}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {result.crossoverYear && (
                      <span className="hidden sm:inline font-bold text-emerald-600 dark:text-emerald-400">
                        {t.crossoverMarkerLabel(result.crossoverYear)}
                      </span>
                    )}
                    <div className="inline-flex rounded-md border border-slate-200 dark:border-white/10 p-0.5 bg-slate-50 dark:bg-[#141923]">
                      <button
                        type="button"
                        onClick={() => setChartType("area")}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                          chartType === "area"
                            ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
                            : "text-slate-500"
                        }`}
                      >
                        Curve
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartType("bar")}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                          chartType === "bar"
                            ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
                            : "text-slate-500"
                        }`}
                      >
                        Annual Bars
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {chartType === "bar"
                    ? `Annual addition each year (not cumulative total): compare your yearly deposit against the profit earned that year${result.crossoverYear ? ` — profit overtakes your deposit in Year ${result.crossoverYear}` : ""}.`
                    : t.growthChartSub}
                </p>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === "area" ? (
                      <AreaChart
                        data={isCompare ? twoPlanChartData : result.yearlySchedule}
                        margin={{ top: 24, right: 12, left: 6, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="sipRealWealthGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="sipRealInvGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#64748b" stopOpacity={0.14} />
                            <stop offset="95%" stopColor="#64748b" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={72} />
                        {isCompare ? (
                          <Tooltip
                            formatter={(val, name) => [
                              formatINRCompact(val),
                              name === "plan2Corpus" ? t.planBLabel : t.planALabel,
                            ]}
                          />
                        ) : (
                          <Tooltip content={<ChartTooltip showFd={showComparison} chartType="area" />} />
                        )}
                        {!isCompare && result.crossoverYear && (
                          <ReferenceLine
                            x={`Y${result.crossoverYear}`}
                            stroke="#0284c7"
                            strokeDasharray="4 4"
                            label={{
                              value: `Yr ${result.crossoverYear}: Turning Point`,
                              position: "top",
                              fill: "#0284c7",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          />
                        )}
                        {isCompare ? (
                          <>
                            <Area type="monotone" dataKey="plan1Corpus" stroke="#0284c7" strokeWidth={2} fill="url(#sipRealInvGrad)" />
                            <Area type="monotone" dataKey="plan2Corpus" stroke="#10b981" strokeWidth={2.25} fill="url(#sipRealWealthGrad)" />
                          </>
                        ) : (
                          <>
                            <Area type="monotone" dataKey="totalInvested" stroke="#64748b" strokeWidth={1.75} fill="url(#sipRealInvGrad)" />
                            <Area type="monotone" dataKey="displayEnd" stroke="#10b981" strokeWidth={2.25} fill="url(#sipRealWealthGrad)" />
                            {showComparison && (
                              <Area type="monotone" dataKey="fdPostTax" stroke="#d97706" strokeWidth={1.75} strokeDasharray="5 4" fill="none" />
                            )}
                          </>
                        )}
                      </AreaChart>
                    ) : (
                      <BarChart
                        data={result.yearlySchedule}
                        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                        barGap={2}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                        <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={72} />
                        <Tooltip content={<ChartTooltip showFd={showComparison} chartType="bar" />} />
                        <Bar dataKey="yearInvested" fill="#64748b" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="annualGainPositive" fill="#10b981" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* TAB 2: YEARLY TABLE */}
            {activeDeepTab === "table" && (
              <div>
                <div className="sm:hidden max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06] border-b border-slate-200/80 dark:border-white/[0.08]">
                  {result.yearlySchedule.map((row) => {
                    const isTurn = row.year === result.crossoverYear;
                    return (
                      <div key={row.year} className="py-2.5 space-y-1 tabular-nums">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                              Year {row.year}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400">
                              {row.displayMultiple}x
                            </span>
                            {isTurn && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                Tipping Pt
                              </span>
                            )}
                          </div>
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {formatINRCompact(row.displayEnd)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>
                            {t.colInvested} {formatINRCompact(row.totalInvested)}
                            {stepUpPct > 0 ? ` · ${formatINR(row.monthlySip)}/mo` : ""}
                          </span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            +{formatINRCompact(row.annualGain)}/yr
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden sm:block max-h-72 overflow-y-auto border-b border-slate-200/80 dark:border-white/[0.08]">
                  <table className="w-full text-xs text-left">
                    <thead className="sticky top-0 bg-white dark:bg-[#0D1017] text-[10px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-200/80 dark:border-white/[0.08]">
                      <tr>
                        <th className="py-2.5 pr-3">Year</th>
                        <th className="py-2.5 px-3 text-right">{t.colSip}</th>
                        <th className="py-2.5 px-3 text-right">{t.colInvested}</th>
                        <th className="py-2.5 px-3 text-right">{t.colAnnualGain}</th>
                        <th className="py-2.5 px-3 text-right">{t.colMultiple}</th>
                        <th className="py-2.5 pl-3 text-right">{t.colTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] tabular-nums">
                      {result.yearlySchedule.map((row) => {
                        const isTurn = row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className="hover:bg-slate-50/70 dark:hover:bg-[#1B2230]/40">
                            <td className="py-2 pr-3 font-bold">
                              <span>Year {row.year}</span>
                              {isTurn && (
                                <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                                  Tipping Pt
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right text-slate-500">{formatINR(row.monthlySip)}</td>
                            <td className="py-2 px-3 text-right font-semibold">{formatINRCompact(row.totalInvested)}</td>
                            <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400 font-semibold">+{formatINRCompact(row.annualGain)}</td>
                            <td className="py-2 px-3 text-right text-slate-500">{row.displayMultiple}x</td>
                            <td className="py-2 pl-3 text-right font-extrabold">{formatINRCompact(row.displayEnd)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: CLIENT TALKING POINTS */}
            {activeDeepTab === "talking" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 py-2 text-xs">
                {advisoryInsights.map((ins) => (
                  <div key={ins.key} className="space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white">{ins.pillLabel}</p>
                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{ins.body}</p>
                    {ins.key === "stepup" && stepUpPct === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowStepUpPanel(true);
                          updatePlan1({ stepUpPct: 10 });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <span>{t.applyStepUpBtn}</span>
                        <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: FD COMPARISON */}
            {activeDeepTab === "fd" && showComparison && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">
                    Bank FD Post-Tax ({fdRate}% @ {taxSlab}% slab)
                  </span>
                  <p className="text-xl font-extrabold tabular-nums mt-1">
                    {formatINRCompact(result.fdFutureValue)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">
                    Mutual Fund SIP Post-Tax
                  </span>
                  <p className="text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                    {formatINRCompact(result.postTaxValue)}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-emerald-600">
                    Net SIP Advantage
                  </span>
                  <p className="text-xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400 mt-1">
                    +{formatINRCompact(Math.max(0, result.sipOverFdEdge))}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 5: PLAN A VS PLAN B */}
            {activeDeepTab === "compare" && isCompare && (
              <div className="space-y-3 py-1">
                <div className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-sky-500 pl-3 py-1">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {twoPlanHeadline}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      triggerRecalc();
                      setPlan2({ ...effectivePlan1 });
                    }}
                    className="text-xs font-bold text-sky-600 hover:underline cursor-pointer shrink-0"
                  >
                    {t.copyAToB}
                  </button>
                </div>

                <div className="sm:hidden divide-y divide-slate-100 dark:divide-white/[0.06] border-y border-slate-200/80 dark:border-white/[0.08] tabular-nums">
                  {[
                    {
                      label: "Monthly SIP",
                      a: formatINR(effectivePlan1.monthlySip),
                      b: formatINR(plan2.monthlySip),
                      delta: formatSignedCompactDelta(plan2.monthlySip - effectivePlan1.monthlySip),
                      positive: null,
                    },
                    {
                      label: t.investedLabel,
                      a: formatINRCompact(result1.totalInvested),
                      b: formatINRCompact(result2.totalInvested),
                      delta: signedFmt(investedDiff),
                      positive: null,
                    },
                    {
                      label: t.heroPreTaxLabel,
                      a: formatINRCompact(result1.futureValue),
                      b: formatINRCompact(result2.futureValue),
                      delta: signedFmt(preTaxDiff),
                      positive: preTaxDiff >= 0,
                    },
                    {
                      label: t.postTaxInHandLabel,
                      a: formatINRCompact(result1.postTaxValue),
                      b: formatINRCompact(result2.postTaxValue),
                      delta: signedFmt(postTaxDiff),
                      positive: postTaxDiff >= 0,
                      bold: true,
                    },
                  ].map((row) => (
                    <div key={row.label} className="py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs ${row.bold ? "font-extrabold text-slate-900 dark:text-white" : "font-semibold text-slate-700 dark:text-slate-200"}`}>
                          {row.label}
                        </span>
                        <span className={`text-xs font-extrabold ${row.positive === true ? "text-emerald-600 dark:text-emerald-400" : row.positive === false ? "text-rose-600 dark:text-rose-400" : "text-slate-400"}`}>
                          {row.delta}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{t.planALabel}: <strong className="text-slate-800 dark:text-slate-200">{row.a}</strong></span>
                        <span>{t.planBLabel}: <strong className="text-sky-600 dark:text-sky-400">{row.b}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="hidden sm:block">
                  <table className="w-full text-xs tabular-nums">
                    <thead>
                      <tr className="text-[10px] font-extrabold uppercase text-slate-400 border-b border-slate-200/80 dark:border-white/[0.08]">
                        <th className="py-2 text-left">Metric</th>
                        <th className="py-2 text-right">{t.planALabel}</th>
                        <th className="py-2 text-right text-sky-600 dark:text-sky-400">{t.planBLabel}</th>
                        <th className="py-2 text-right">Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      <tr>
                        <td className="py-2 text-slate-500">Monthly SIP</td>
                        <td className="py-2 text-right">{formatINR(effectivePlan1.monthlySip)}</td>
                        <td className="py-2 text-right font-semibold">{formatINR(plan2.monthlySip)}</td>
                        <td className="py-2 text-right text-slate-400">{formatSignedCompactDelta(plan2.monthlySip - effectivePlan1.monthlySip)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 text-slate-500">Duration / Step-Up</td>
                        <td className="py-2 text-right">{effectivePlan1.years}Y • {effectivePlan1.stepUpPct}%</td>
                        <td className="py-2 text-right font-semibold">{plan2.years}Y • {plan2.stepUpPct}%</td>
                        <td className="py-2 text-right text-slate-400">—</td>
                      </tr>
                      <tr>
                        <td className="py-2 font-semibold">{t.investedLabel}</td>
                        <td className="py-2 text-right">{formatINRCompact(result1.totalInvested)}</td>
                        <td className="py-2 text-right font-bold">{formatINRCompact(result2.totalInvested)}</td>
                        <td className="py-2 text-right text-slate-500">{signedFmt(investedDiff)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 font-semibold">{t.heroPreTaxLabel}</td>
                        <td className="py-2 text-right">{formatINRCompact(result1.futureValue)}</td>
                        <td className="py-2 text-right font-bold">{formatINRCompact(result2.futureValue)}</td>
                        <td className="py-2 text-right text-emerald-600 dark:text-emerald-400 font-semibold">{signedFmt(preTaxDiff)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-extrabold">{t.postTaxInHandLabel}</td>
                        <td className="py-2.5 text-right font-extrabold">{formatINRCompact(result1.postTaxValue)}</td>
                        <td className="py-2.5 text-right font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(result2.postTaxValue)}</td>
                        <td className={`py-2.5 text-right font-extrabold ${postTaxDiff >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {signedFmt(postTaxDiff)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            {t.sebiFootnote}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SipCalculator;
