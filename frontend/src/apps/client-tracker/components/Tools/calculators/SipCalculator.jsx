import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  TrendingUp,
  Zap,
  Wallet,
  Lightbulb,
  Scale,
  X,
  Sigma,
  HelpCircle,
  Target,
  ArrowUp,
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
  calculateTargetSip,
  runMonteCarloSimulation,
  runHistoricalBacktest,
  computeEquityMfPostTax,
  formatINR,
  formatINRCompact,
} from "./mathUtils";
import { TactileSliderInput, CustomDropdown } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TAX_SLAB_OPTIONS,
  TaxTreatmentSwitch,
  TwoPlanSelectorDrawer,
  TwoPlanScorecard,
  AdvisoryInsightsGrid,
  FdBenchmarkCards,
  HeroResultBanner,
  ScheduleViewerCard,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    panelTitle: "Plan Parameters",
    calcBySip: "By Monthly SIP",
    calcByGoal: "By Target Goal",
    targetGoalLabel: "Target Maturity Goal",
    targetGoalTip: "Desired final corpus you want to build over the investment horizon.",
    goalSeekHeroBadge: "Required Starting Monthly SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `To reach ${target} in ${yrs} years${step > 0 ? ` with a ${step}% annual step-up` : " with a fixed SIP"}.`,
    simModelLabel: "Projection Model",
    modeStandard: "Steady Growth Projection",
    modeMonteCarlo: "Market Range (1,000-Trial Monte Carlo)",
    modeHistorical: "Historical Nifty 50 Cycles",
    modeHintStandard: "Steady annual compounding at expected return rate.",
    modeHintMonteCarlo:
      "1,000 Log-Normal simulations modeling Optimistic (P75), Expected (P50), and Conservative (P25) paths.",
    modeHintHistorical: "Backtests across real historical Nifty 50 market cycles.",
    monthlyLabel: "Monthly SIP Investment",
    monthlyTip: "Initial monthly SIP amount invested during Year 1.",
    stepUpLabel: "Annual SIP Step-Up (%)",
    stepUpTip: "Yearly percentage increase in your monthly SIP (0% = constant).",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `Scales ${startSip} → ${endSip}/mo by Yr ${yrs} (+${extraWealth} vs. flat SIP)`,
    stepUpZeroHint: "Constant monthly SIP (0% annual step-up)",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Diversified equity funds have averaged 11%–13% p.a. over 10+ years.",
    volatilityLabel: "Market Volatility (±% Std Dev)",
    volatilityTip: "Annualized standard deviation of returns (Nifty 50 long-term avg: ~15%).",
    historicalCycleLabel: "Historical Market Cycle",
    yearsLabel: "Investment Horizon",
    yearsTip: "Compounding accelerates substantially beyond Years 8–10.",
    resultHeader: "Projected Wealth & Insights",
    heroTitlePre: "Projected Maturity Value",
    heroTitlePost: "Net Post-Tax Maturity Value",
    investedLabel: "Capital Invested",
    profitLabelPre: "Wealth Gain",
    profitLabelPost: "Net Gain",
    multiplierLabel: "Multiple",
    takeawaySentence: (invested, profit, total, yrs, mult, isPostTax) =>
      `Over ${yrs} years, you invest ${invested} and earn ${profit} in ${
        isPostTax ? "post-tax " : ""
      }compounding gains — growing your capital ${mult}x to ${total}.`,
    mcProofTitle: "Monte Carlo Simulation Proof (1,000 Trials)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `1,000 independent ${yrs}-year market paths simulated via Log-Normal shocks R ~ exp((μ − 0.5σ²) + σZ) − 1 (Mean μ = ${mean}%, Volatility σ = ${vol}%). ${prob}% of paths ended above invested capital.`,
    mcP75Title: "Optimistic (P75)",
    mcP50Title: "Expected (P50)",
    mcP25Title: "Conservative (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% implied CAGR`,
    insightCrossoverTitle: "Compounding Inflection",
    insightCrossoverBody: (yr, annualGain, annualDep) =>
      yr
        ? `From Year ${yr}, annual return (${annualGain}/yr) exceeds your yearly deposit (${annualDep}/yr).`
        : "Extend horizon beyond 8–10 years for annual returns to surpass yearly deposits.",
    insightStepUpTitle: "Step-Up Advantage",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `Your ${pct}% annual step-up creates +${extra} more wealth than a constant SIP.`
        : "Currently 0% step-up. A 10% annual step-up accelerates wealth creation.",
    insightRealTitle: "Purchasing Power",
    insightRealBody: (realVal, inf) =>
      `At ${inf}% inflation, this corpus equals ${realVal} in today's lifestyle value.`,
    mcOptimistic: "Optimistic (P75)",
    mcExpected: "Expected (P50)",
    mcPessimistic: "Conservative (P25)",
    compareToggle: "Benchmark vs. Bank FD & Inflation",
    growthChartTitle: "Wealth Growth Trajectory",
    growthChartSub: "Synced with your tax & benchmark settings",
    crossoverMarkerLabel: (yr) => `Yr ${yr}: Inflection`,
    legendInvested: "Capital Invested",
    legendTotal: "MF Corpus",
    legendFdPost: "Bank FD (Post-Tax)",
    colSip: "Monthly SIP",
    colInvested: "Invested",
    colAnnualGain: "Annual Gain",
    colProfit: "Total Gain",
    colMultiple: "Multiple",
    colTotal: "Corpus",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Annual investment gains surpass your annual deposit.`
        : "Tip: Compounding gains accelerate significantly in the second half of your horizon.",
    waIntro: (isStepUp) =>
      `Here is your personalized *${isStepUp ? "Step-Up SIP" : "Monthly SIP"} Wealth Illustration* prepared by *Dalal Investments*:`,
    waSip: "Starting Monthly SIP",
    waStepUp: "Annual SIP Step-Up",
    waDuration: "Investment Horizon",
    waOutcomeHeader: "2️⃣ *Projected Wealth Outcome*",
    waInvested: "Total Capital Invested",
    waProfit: "Estimated Wealth Gain (Pre-Tax)",
    waMultiplier: "Wealth Multiple",
    waTotal: "Pre-Tax Maturity Value",
    waPostTaxTotal: "Post-Tax Maturity Value (net of 12.5% LTCG)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *Bank FD vs. Mutual Fund SIP (Pre-Tax & Post-Tax)*\n` +
      `• Bank FD (${fdRate}%): Pre-Tax *${fdPre}* | Post-Tax (${slab}% slab): *${fdPost}*\n` +
      `• Mutual Fund SIP: Post-Tax (12.5% LTCG): *${mfPost}*\n` +
      `• *Net Post-Tax Advantage with SIP: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• Purchasing Power in Today's Terms (at ${inf}% inflation): *${realVal}*\n`,
    pdfTitle: "Systematic Investment Plan (SIP) Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    panelTitle: "प्लान मापदंड",
    calcBySip: "मासिक SIP से",
    calcByGoal: "लक्ष्य राशि से",
    targetGoalLabel: "लक्ष्य मैच्योरिटी राशि",
    targetGoalTip: "निवेश अवधि के अंत में आप कितना कुल फंड बनाना चाहते हैं।",
    goalSeekHeroBadge: "आवश्यक शुरुआती मासिक SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `${yrs} वर्षों में ${target} का लक्ष्य पाने के लिए${step > 0 ? ` (${step}% सालाना स्टेप-अप के साथ)` : ""}।`,
    simModelLabel: "प्रोजेक्शन मॉडल",
    modeStandard: "स्टैंडर्ड ग्रोथ प्रोजेक्शन",
    modeMonteCarlo: "मार्केट रेंज (1,000-Trial Monte Carlo)",
    modeHistorical: "ऐतिहासिक निफ्टी 50 चक्र",
    modeHintStandard: "अनुमानित रिटर्न दर पर स्थिर वार्षिक कंपाउंडिंग।",
    modeHintMonteCarlo:
      "आशावादी (P75), संभावित (P50) और रूढ़िवादी (P25) परिणामों के लिए 1,000 बाजार सिमुलेशन।",
    modeHintHistorical: "निफ्टी 50 के वास्तविक ऐतिहासिक बाजार चक्रों पर बैकटेस्ट।",
    monthlyLabel: "मासिक SIP निवेश",
    monthlyTip: "पहले वर्ष हर महीने निवेश की जाने वाली शुरुआती राशि।",
    stepUpLabel: "सालाना SIP स्टेप-अप (%)",
    stepUpTip: "हर साल मासिक SIP में प्रतिशत वृद्धि (0% = समान राशि)।",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `वर्ष ${yrs} तक ${startSip} → ${endSip}/माह (+${extraWealth} अतिरिक्त वेल्थ)`,
    stepUpZeroHint: "समान मासिक SIP (0% सालाना बढ़ोतरी)",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    volatilityLabel: "बाजार उतार-चढ़ाव (±% Std Dev)",
    volatilityTip: "रिटर्न का वार्षिक मानक विचलन (निफ्टी 50 औसत: ~15%)।",
    historicalCycleLabel: "ऐतिहासिक बाजार चक्र",
    yearsLabel: "निवेश की अवधि",
    yearsTip: "8–10 वर्षों के बाद कंपाउंडिंग तेजी से बढ़ती है।",
    resultHeader: "अनुमानित वेल्थ और विश्लेषण",
    heroTitlePre: "अनुमानित मैच्योरिटी वैल्यू",
    heroTitlePost: "टैक्स के बाद शुद्ध मैच्योरिटी वैल्यू",
    investedLabel: "निवेशित पूंजी",
    profitLabelPre: "वेल्थ लाभ",
    profitLabelPost: "शुद्ध लाभ",
    multiplierLabel: "मल्टीप्लायर",
    takeawaySentence: (invested, profit, total, yrs, mult, isPostTax) =>
      `${yrs} वर्षों में आप कुल ${invested} निवेश करते हैं और ${
        isPostTax ? "टैक्स के बाद " : ""
      }${profit} का कंपाउंडिंग लाभ अर्जित करते हैं — जिससे आपकी पूंजी ${mult} गुना बढ़कर ${total} हो जाती है।`,
    mcProofTitle: "मोंटे कार्लो सिमुलेशन प्रमाण (1,000 ट्रायल)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `औसत μ = ${mean}% और अस्थिरता σ = ${vol}% के साथ ${yrs} वर्षों के 1,000 स्वतंत्र बाजार परिदृश्य सिमुलेट किए गए। ${prob}% परिदृश्यों में शुद्ध लाभ प्राप्त हुआ।`,
    mcP75Title: "आशावादी (P75)",
    mcP50Title: "संभावित (P50)",
    mcP25Title: "रूढ़िवादी (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% प्रभावी CAGR`,
    insightCrossoverTitle: "कंपाउंडिंग इन्फ्लेक्शन",
    insightCrossoverBody: (yr, annualGain, annualDep) =>
      yr
        ? `वर्ष ${yr} से सालाना रिटर्न (${annualGain}/वर्ष) आपके सालाना निवेश (${annualDep}/वर्ष) से अधिक हो जाता है।`
        : "सालाना रिटर्न को सालाना निवेश से आगे निकलने के लिए 8–10+ वर्ष चुनें।",
    insightStepUpTitle: "स्टेप-अप का प्रभाव",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% सालाना स्टेप-अप से समान SIP के मुकाबले +${extra} अधिक वेल्थ बनती है।`
        : "अभी 0% स्टेप-अप है। 10% सालाना बढ़ोतरी फंड निर्माण तेज करती है।",
    insightRealTitle: "आज की क्रय शक्ति",
    insightRealBody: (realVal, inf) =>
      `${inf}% महंगाई के बाद यह फंड आज के ${realVal} के बराबर है।`,
    mcOptimistic: "आशावादी (P75)",
    mcExpected: "संभावित (P50)",
    mcPessimistic: "रूढ़िवादी (P25)",
    compareToggle: "बैंक FD और महंगाई से तुलना करें",
    growthChartTitle: "वेल्थ ग्रोथ चार्ट",
    growthChartSub: "टैक्स और बेंचमार्क सेटिंग्स के साथ लाइव प्रोजेक्शन",
    crossoverMarkerLabel: (yr) => `वर्ष ${yr}: इन्फ्लेक्शन`,
    legendInvested: "निवेशित पूंजी",
    legendTotal: "MF फंड वैल्यू",
    legendFdPost: "बैंक FD (Post-Tax)",
    colSip: "मासिक SIP",
    colInvested: "निवेशित",
    colAnnualGain: "सालाना लाभ",
    colProfit: "कुल लाभ",
    colMultiple: "गुना",
    colTotal: "कुल वैल्यू",
    tableInsightBanner: (yr) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): सालाना लाभ आपके सालाना निवेश से अधिक हो जाता है।`
        : "सुझाव: अवधि के दूसरे भाग में कंपाउंडिंग लाभ तेजी से बढ़ता है।",
    waIntro: (isStepUp) =>
      `*Dalal Investments* की ओर से आपकी *${isStepUp ? "स्टेप-अप SIP" : "मासिक SIP"} निवेश योजना* नीचे प्रस्तुत है:`,
    waSip: "शुरुआती मासिक SIP",
    waStepUp: "सालाना SIP स्टेप-अप",
    waDuration: "निवेश की अवधि",
    waOutcomeHeader: "2️⃣ *अनुमानित वेल्थ परिणाम*",
    waInvested: "कुल निवेशित पूंजी",
    waProfit: "अनुमानित वेल्थ लाभ (Pre-Tax)",
    waMultiplier: "वेल्थ मल्टीप्लायर",
    waTotal: "प्रि-टैक्स मैच्योरिटी वैल्यू",
    waPostTaxTotal: "पोस्ट-टैक्स मैच्योरिटी वैल्यू (12.5% LTCG के बाद)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *बैंक FD बनाम म्यूचुअल फंड SIP (Pre-Tax और Post-Tax)*\n` +
      `• बैंक FD (${fdRate}%): प्रि-टैक्स *${fdPre}* | पोस्ट-टैक्स (${slab}% स्लैब): *${fdPost}*\n` +
      `• म्यूचुअल फंड SIP: पोस्ट-टैक्स (12.5% LTCG): *${mfPost}*\n` +
      `• *SIP के साथ शुद्ध पोस्ट-टैक्स लाभ: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• आज की क्रय शक्ति के अनुसार (${inf}% महंगाई पर): *${realVal}*\n`,
    pdfTitle: "सिस्टमैटिक इन्वेस्टमेंट प्लान (SIP) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    panelTitle: "પ્લાન માપદંડો",
    calcBySip: "માસિક SIP થી",
    calcByGoal: "લક્ષ્ય રકમ થી",
    targetGoalLabel: "લક્ષ્ય મેચ્યોરિટી રકમ",
    targetGoalTip: "રોકાણ સમયગાળાના અંતે તમે કેટલું કુલ ફંડ બનાવવા માંગો છો.",
    goalSeekHeroBadge: "જરૂરી શરૂઆતની માસિક SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `${yrs} વર્ષમાં ${target} નું લક્ષ્ય હાંસલ કરવા માટે${step > 0 ? ` (${step}% વાર્ષિક સ્ટેપ-અપ સાથે)` : ""}।`,
    simModelLabel: "પ્રોજેક્શન મોડેલ",
    modeStandard: "સ્ટાન્ડર્ડ ગ્રોથ પ્રોજેક્શન",
    modeMonteCarlo: "માર્કેટ રેન્જ (1,000-Trial Monte Carlo)",
    modeHistorical: "ઐતિહાસિક નિફ્ટી 50 ચક્ર",
    modeHintStandard: "અંદાજિત વળતર દરે સ્થિર વાર્ષિક કમ્પાઉન્ડિંગ.",
    modeHintMonteCarlo:
      "આશાવાદી (P75), સંભવિત (P50) અને રૂઢિચુસ્ત (P25) પરિણામો માટે 1,000 બજાર સિમ્યુલેશન.",
    modeHintHistorical: "નિફ્ટી 50 ના વાસ્તવિક ઐતિહાસિક બજાર ચક્રો પર બેકટેસ્ટ.",
    monthlyLabel: "માસિક SIP રોકાણ",
    monthlyTip: "પ્રથમ વર્ષે દર મહિને રોકાણ કરવામાં આવતી શરૂઆતની રકમ.",
    stepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    stepUpTip: "દર વર્ષે માસિક SIP માં ટકાવારી વધારો (0% = એકસરખી રકમ).",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `વર્ષ ${yrs} સુધીમાં ${startSip} → ${endSip}/મહિનો (+${extraWealth} વધારાની વેલ્થ)`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વાર્ષિક વધારો)",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    volatilityLabel: "બજાર અસ્થિરતા (±% Std Dev)",
    volatilityTip: "વળતરનું વાર્ષિક સ્ટાન્ડર્ડ ડેવિએશન (નિફ્ટી 50 સરેરાશ: ~15%).",
    historicalCycleLabel: "ઐતિહાસિક બજાર ચક્ર",
    yearsLabel: "રોકાણનો સમયગાળો",
    yearsTip: "8–10 વર્ષ પછી કમ્પાઉન્ડિંગ ઝડપથી વધે છે.",
    resultHeader: "અંદાજિત વેલ્થ અને વિશ્લેષણ",
    heroTitlePre: "અંદાજિત મેચ્યોરિટી મૂલ્ય",
    heroTitlePost: "ટેક્સ પછી ચોખ્ખું મેચ્યોરિટી મૂલ્ય",
    investedLabel: "રોકાયેલી મૂડી",
    profitLabelPre: "વેલ્થ નફો",
    profitLabelPost: "ચોખ્ખો નફો",
    multiplierLabel: "મલ્ટિપ્લાયર",
    takeawaySentence: (invested, profit, total, yrs, mult, isPostTax) =>
      `${yrs} વર્ષમાં તમે કુલ ${invested} રોકાણ કરો છો અને ${
        isPostTax ? "ટેક્સ પછી " : ""
      }${profit} નો કમ્પાઉન્ડિંગ નફો મેળવો છો — જેનાથી તમારી મૂડી ${mult} ગણી વધીને ${total} થાય છે.`,
    mcProofTitle: "મોન્ટે કાર્લો સિમ્યુલેશન પુરાવો (1,000 ટ્રાયલ)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `સરેરાશ μ = ${mean}% અને અસ્થિરતા σ = ${vol}% સાથે ${yrs} વર્ષના 1,000 સ્વતંત્ર બજાર પરિણામો સિમ્યુલેટ કરવામાં આવ્યા. ${prob}% પરિણામોમાં ચોખ્ખો નફો મળ્યો.`,
    mcP75Title: "આશાવાદી (P75)",
    mcP50Title: "સંભવિત (P50)",
    mcP25Title: "રૂઢિચુસ્ત (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% અસરકારક CAGR`,
    insightCrossoverTitle: "કમ્પાઉન્ડિંગ ઇન્ફ્લેક્શન",
    insightCrossoverBody: (yr, annualGain, annualDep) =>
      yr
        ? `વર્ષ ${yr} થી વાર્ષિક વળતર (${annualGain}/વર્ષ) તમારા વાર્ષિક રોકાણ (${annualDep}/વર્ષ) કરતાં વધી જાય છે.`
        : "વાર્ષિક વળતરને વાર્ષિક રોકાણ કરતાં આગળ નીકળવા 8–10+ વર્ષ પસંદ કરો.",
    insightStepUpTitle: "સ્ટેપ-અપ નો ફાયદો",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% વાર્ષિક સ્ટેપ-અપ થી એકસરખી SIP કરતાં +${extra} વધુ વેલ્થ બને છે.`
        : "હાલમાં 0% સ્ટેપ-અપ છે. 10% વાર્ષિક વધારો ફંડ નિર્માણ ઝડપી બનાવે છે.",
    insightRealTitle: "આજની ખરીદશક્તિ",
    insightRealBody: (realVal, inf) =>
      `${inf}% મોંઘવારી પછી આ ફંડ આજના ${realVal} ની બરાબર છે.`,
    mcOptimistic: "આશાવાદી (P75)",
    mcExpected: "સંભવિત (P50)",
    mcPessimistic: "રૂઢિચુસ્ત (P25)",
    compareToggle: "બેંક FD અને મોંઘવારી સાથે સરખામણી",
    growthChartTitle: "વેલ્થ ગ્રોથ ચાર્ટ",
    growthChartSub: "ટેક્સ અને બેન્ચમાર્ક સેટિંગ્સ સાથે લાઇવ પ્રોજેક્શન",
    crossoverMarkerLabel: (yr) => `વર્ષ ${yr}: ઇન્ફ્લેક્શન`,
    legendInvested: "રોકાયેલી મૂડી",
    legendTotal: "MF ફંડ મૂલ્ય",
    legendFdPost: "બેંક FD (Post-Tax)",
    colSip: "માસિક SIP",
    colInvested: "રોકાણ",
    colAnnualGain: "વાર્ષિક નફો",
    colProfit: "કુલ નફો",
    colMultiple: "ગણો",
    colTotal: "કુલ મૂલ્ય",
    tableInsightBanner: (yr) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): વાર્ષિક નફો તમારા વાર્ષિક રોકાણ કરતાં વધી જાય છે.`
        : "ટિપ: સમયગાળાના બીજા ભાગમાં કમ્પાઉન્ડિંગ નફો ઝડપથી વધે છે.",
    waIntro: (isStepUp) =>
      `*Dalal Investments* તરફથી તમારું *${isStepUp ? "સ્ટેપ-અપ SIP" : "માસિક SIP"} આયોજન* નીચે મુજબ છે:`,
    waSip: "શરૂઆતની માસિક SIP",
    waStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    waDuration: "રોકાણનો સમયગાળો",
    waOutcomeHeader: "2️⃣ *અંદાજિત વેલ્થ પરિણામ*",
    waInvested: "કુલ રોકાયેલી મૂડી",
    waProfit: "અંદાજિત વેલ્થ નફો (Pre-Tax)",
    waMultiplier: "વેલ્થ મલ્ટિપ્લાયર",
    waTotal: "પ્રિ-ટેક્સ મેચ્યોરિટી મૂલ્ય",
    waPostTaxTotal: "પોસ્ટ-ટેક્સ મેચ્યોરિટી મૂલ્ય (12.5% LTCG પછી)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *બેંક FD વિ. મ્યુચ્યુઅલ ફંડ SIP (Pre-Tax અને Post-Tax)*\n` +
      `• બેંક FD (${fdRate}%): પ્રિ-ટેક્સ *${fdPre}* | પોસ્ટ-ટેક્સ (${slab}% સ્લેબ): *${fdPost}*\n` +
      `• મ્યુચ્યુઅલ ફંડ SIP: પોસ્ટ-ટેક્સ (12.5% LTCG): *${mfPost}*\n` +
      `• *SIP સાથે ચોખ્ખો પોસ્ટ-ટેક્સ ફાયદો: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• આજની ખરીદશક્તિ મુજબ (${inf}% મોંઘવારી પર): *${realVal}*\n`,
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
  stepUpPct: 10,
  volatility: 15,
  historicalCycle: "bull2014",
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, monthlySip: 25000 };

function evaluateSipPlan(plan, { fdRate, taxSlab, inflationRate, taxView }) {
  const sip = Number(plan.monthlySip) || 0;
  const yrs = Math.max(1, Number(plan.years) || 1);
  const step = Number(plan.stepUpPct) || 0;

  let base;
  if (plan.simMode === "montecarlo") {
    const mc = runMonteCarloSimulation({
      monthlySip: sip,
      meanReturnPct: Number(plan.annualReturn) || 12,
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
    const hist = runHistoricalBacktest({
      monthlySip: sip,
      cycleKey: plan.historicalCycle,
      years: Math.min(yrs, 35),
      stepUpPct: step,
    });
    base = { ...hist, mcDetails: null };
  } else {
    base = {
      ...calculateStepUpSip({
        monthlySip: sip,
        annualReturnPct: Number(plan.annualReturn) || 0,
        years: yrs,
        stepUpPct: step,
      }),
      mcDetails: null,
    };
  }

  const flatBaseline =
    step > 0
      ? plan.simMode === "historical"
        ? runHistoricalBacktest({ monthlySip: sip, cycleKey: plan.historicalCycle, years: Math.min(yrs, 35), stepUpPct: 0 })
        : calculateStepUpSip({ monthlySip: sip, annualReturnPct: Number(plan.annualReturn) || 12, years: yrs, stepUpPct: 0 })
      : base;

  const monthlyFdPreRate = (Number(fdRate) || 0) / 100 / 12;
  const monthlyFdPostRate = (((Number(fdRate) || 0) / 100) * (1 - (Number(taxSlab) || 0) / 100)) / 12;

  let fdPreCorpus = 0;
  let fdPostCorpus = 0;
  let curSip = sip;
  const enrichedSchedule = base.yearlySchedule.map((row) => {
    for (let m = 1; m <= 12; m++) {
      fdPreCorpus = (fdPreCorpus + curSip) * (1 + monthlyFdPreRate);
      fdPostCorpus = (fdPostCorpus + curSip) * (1 + monthlyFdPostRate);
    }
    curSip *= 1 + step / 100;

    const grossEnd = row.endBalance || row.expected || 0;
    const taxRow = computeEquityMfPostTax(grossEnd, row.totalInvested, row.year);
    const displayEnd = taxView === "post" ? taxRow.postTaxValue : grossEnd;
    const displayGain = taxView === "post" ? taxRow.postTaxGain : row.wealthGained;

    return {
      ...row,
      displayEnd,
      displayGain,
      displayMultiple: row.totalInvested > 0 ? Number((displayEnd / row.totalInvested).toFixed(2)) : 1,
      fdPreTax: Math.round(fdPreCorpus),
      fdPostTax: Math.round(fdPostCorpus),
    };
  });

  const inflationFactor = Math.pow(1 + (Number(inflationRate) || 0) / 100, yrs);
  const activeCorpus = taxView === "post" ? base.postTaxValue : base.futureValue;
  const activeProfit = taxView === "post" ? base.postTaxGain : base.wealthGained;

  return {
    ...base,
    yearlySchedule: enrichedSchedule,
    activeCorpus,
    activeProfit,
    multiplier: base.totalInvested > 0 ? (activeCorpus / base.totalInvested).toFixed(2) : "1.00",
    stepUpExtraWealth: Math.max(0, base.futureValue - flatBaseline.futureValue),
    crossoverRow: base.crossoverYear ? enrichedSchedule.find((r) => r.year === base.crossoverYear) : null,
    finalMonthlySip: Math.round(sip * Math.pow(1 + step / 100, Math.max(0, yrs - 1))),
    fdPreTaxValue: Math.round(fdPreCorpus),
    fdFutureValue: Math.round(fdPostCorpus),
    sipOverFdPreEdge: Math.round(base.futureValue - fdPreCorpus),
    sipOverFdEdge: Math.round(base.postTaxValue - fdPostCorpus),
    inflationAdjustedValue: Math.round(activeCorpus / inflationFactor),
    fdRealPostTaxValue: Math.round(fdPostCorpus / inflationFactor),
  };
}

const CustomSimulationTooltip = ({ active, payload, t, simMode, showComparison, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-white/15 rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[180px] sm:min-w-[220px] max-w-[260px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/15 pb-1.5">
        <span className="font-bold text-slate-900 dark:text-white">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
            {t.colSip}: {formatINR(row.monthlySip)}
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
        ) : simMode === "montecarlo" ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.legendInvested}:</span>
              <span className="font-bold">{formatINRCompact(row.totalInvested)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/15">
              <span className="text-emerald-600">{t.mcOptimistic}:</span>
              <span className="font-bold text-emerald-600">{formatINRCompact(row.optimistic)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600">{t.mcExpected}:</span>
              <span className="font-bold text-indigo-600">{formatINRCompact(row.expected)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-amber-600">{t.mcPessimistic}:</span>
              <span className="font-bold text-amber-600">{formatINRCompact(row.pessimistic)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.legendInvested}:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{formatINRCompact(row.totalInvested)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/15">
              <span className="font-bold text-slate-900 dark:text-white">{t.colTotal}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.displayEnd)}</span>
            </div>
          </>
        )}
        {showComparison && !isCompareMode && row.fdPostTax !== undefined && (
          <div className="flex justify-between gap-3">
            <span className="text-amber-600">{t.legendFdPost}:</span>
            <span className="font-bold text-amber-600">{formatINRCompact(row.fdPostTax)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const SipCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [entryMode, setEntryMode] = useState("sip"); // 'sip' | 'goal'
  const [targetGoal, setTargetGoal] = useState(15000000); // ₹1.5 Cr default goal

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const [taxView, setTaxView] = useState("pre");
  const [showComparison, setShowComparison] = useState(false);
  const [fdRate, setFdRate] = useState(7);
  const [taxSlab, setTaxSlab] = useState(30);
  const [inflationRate, setInflationRate] = useState(6);
  const [showSimTip, setShowSimTip] = useState(false);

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

  const currentPlan = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  // Reverse Goal-Seek calculation when entryMode === 'goal'
  const goalSeekSolved = useMemo(() => {
    if (entryMode !== "goal") return null;
    return calculateTargetSip({
      targetCorpus: Number(targetGoal) || 1000000,
      existingSavings: 0,
      annualReturnPct: Number(plan1.annualReturn) || 12,
      years: Math.max(1, Number(plan1.years) || 15),
      stepUpPct: Number(plan1.stepUpPct) || 0,
    });
  }, [entryMode, targetGoal, plan1.annualReturn, plan1.years, plan1.stepUpPct]);

  const effectivePlan1 = useMemo(
    () =>
      entryMode === "goal" && goalSeekSolved
        ? { ...plan1, monthlySip: goalSeekSolved.requiredMonthlySip }
        : plan1,
    [entryMode, goalSeekSolved, plan1]
  );

  const result1 = useMemo(
    () => evaluateSipPlan(effectivePlan1, { fdRate, taxSlab, inflationRate, taxView }),
    [effectivePlan1, fdRate, taxSlab, inflationRate, taxView]
  );
  const result2 = useMemo(
    () => evaluateSipPlan(plan2, { fdRate, taxSlab, inflationRate, taxView }),
    [plan2, fdRate, taxSlab, inflationRate, taxView]
  );

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : effectivePlan1;
  const { simMode, monthlySip, annualReturn, years, stepUpPct, volatility, historicalCycle } = activePlanObj;

  const investedRatio =
    result.activeCorpus > 0 ? Math.min(100, Math.round((result.totalInvested / result.activeCorpus) * 100)) : 0;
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
        title: t.insightCrossoverTitle,
        body: t.insightCrossoverBody(
          result.crossoverYear,
          result.crossoverRow ? formatINRCompact(result.crossoverRow.annualGain) : null,
          result.crossoverRow ? formatINRCompact(result.crossoverRow.yearInvested) : null
        ),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(formatINRCompact(result.stepUpExtraWealth), stepUpPct),
      },
      {
        icon: Wallet,
        title: t.insightRealTitle,
        body: t.insightRealBody(formatINRCompact(result.inflationAdjustedValue), inflationRate),
      },
    ],
    [t, result, stepUpPct, inflationRate]
  );

  const takeawaySentence = useMemo(() => {
    const isPost = taxView === "post";
    return t.takeawaySentence(
      formatINRCompact(result.totalInvested),
      formatINRCompact(result.activeProfit),
      formatINRCompact(result.activeCorpus),
      years,
      result.multiplier,
      isPost
    );
  }, [t, result, years, taxView]);

  useEffect(() => {
    const modeLabel =
      simMode === "montecarlo" ? t.modeMonteCarlo : simMode === "historical" ? t.modeHistorical : t.modeStandard;
    const isPost = taxView === "post";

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
        ) + t.waRealLine(inflationRate, formatINRCompact(result.inflationAdjustedValue))
      : "";

    const twoPlanBlock = isCompareMode
      ? `\n⚖️ *Side-by-Side Plan Comparison*\n` +
        `• *Plan 1:* ${formatINR(effectivePlan1.monthlySip)}/mo (${effectivePlan1.stepUpPct}% step-up, ${effectivePlan1.years}y) → *${formatINRCompact(result1.activeCorpus)}*\n` +
        `• *Plan 2:* ${formatINR(plan2.monthlySip)}/mo (${plan2.stepUpPct}% step-up, ${plan2.years}y) → *${formatINRCompact(result2.activeCorpus)}*\n`
      : "";

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(stepUpPct > 0)}\n\n` +
      `• Mode: *${modeLabel}*\n• ${t.waSip}: *${formatINR(monthlySip)}*\n${stepUpLine}` +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}*\n\n📊 *${t.waOutcomeHeader}*\n` +
      `• ${t.waInvested}: *${formatINRCompact(result.totalInvested)}* (${investedRatio}%)\n` +
      `• ${t.waProfit}: *+${formatINRCompact(result.wealthGained)}*\n` +
      `• *${t.waTotal}: ${formatINRCompact(result.futureValue)}*\n` +
      `• *${t.waPostTaxTotal}: ${formatINRCompact(result.postTaxValue)}* (${result.multiplier}x)\n` +
      `${twoPlanBlock}${extraCompareText}\n${t.waTakeawayHeader}\n${takeawaySentence}\n\n_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestoneStep = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % milestoneStep === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: formatINR(r.monthlySip),
        invested: formatINRCompact(r.totalInvested),
        profit: formatINRCompact(r.displayGain),
        total: formatINRCompact(r.displayEnd),
      }));

    const fullTable =
      simMode === "montecarlo"
        ? {
            title: `${t.viewTable} — ${modeLabel}`,
            headers: [t.colYear, t.colSip, t.colInvested, t.mcPessimistic, t.mcExpected, t.mcOptimistic],
            rows: result.yearlySchedule.map((row) => ({
              highlight: row.year === result.crossoverYear,
              cells: [
                `${t.yrShort} ${row.year}${row.year === result.crossoverYear ? " ★" : ""}`,
                formatINR(row.monthlySip),
                formatINRCompact(row.totalInvested),
                formatINRCompact(row.pessimistic),
                formatINRCompact(row.expected),
                formatINRCompact(row.optimistic),
              ],
            })),
          }
        : {
            title: `${t.viewTable} — ${modeLabel}`,
            headers: [t.colYear, t.colSip, t.colInvested, t.colAnnualGain, t.colProfit, t.colMultiple, t.colTotal],
            rows: result.yearlySchedule.map((row) => ({
              highlight: row.year === result.crossoverYear,
              cells: [
                `${t.yrShort} ${row.year}${row.year === result.crossoverYear ? " ★" : ""}`,
                formatINR(row.monthlySip),
                formatINRCompact(row.totalInvested),
                `${row.annualGain >= 0 ? "+" : ""}${formatINRCompact(row.annualGain)}`,
                `+${formatINRCompact(row.displayGain)}`,
                `${row.displayMultiple}x`,
                formatINRCompact(row.displayEnd),
              ],
            })),
          };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${modeLabel}`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waSip, value: formatINR(monthlySip) },
        { label: "Annual Step-Up", value: `${stepUpPct}% / yr` },
        { label: simMode === "historical" ? "Cycle" : "Expected Return", value: simMode === "historical" ? modeLabel : `${annualReturn}% p.a.` },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
      ],
      highlights: [
        { label: t.investedLabel, sub: `${investedRatio}% of corpus`, value: formatINRCompact(result.totalInvested) },
        { label: isPost ? t.profitLabelPost : t.profitLabelPre, sub: `${profitRatio}% compounding gain`, value: `+${formatINRCompact(result.activeProfit)}` },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `${result.multiplier}x wealth multiple`, value: formatINRCompact(result.activeCorpus), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: simMode,
        data: result.yearlySchedule.map((r) => ({ ...r, endBalance: r.displayEnd })),
        showFd: showComparison,
        crossoverYear: result.crossoverYear,
        labels: {
          chartTitle: t.growthChartTitle,
          total: t.legendTotal,
          invested: t.legendInvested,
          fd: t.legendFdPost,
          optimistic: t.mcOptimistic,
          expected: t.mcExpected,
          pessimistic: t.mcPessimistic,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlySip, annualReturn, years, stepUpPct, simMode, taxView,
    showComparison, fdRate, taxSlab, inflationRate, result, result1, result2, effectivePlan1, plan2,
    isCompareMode, investedRatio, profitRatio, advisoryInsights, takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : simMode === "montecarlo" && result.mcDetails
    ? [
        { label: `${t.mcOptimistic} (${result.mcDetails.p75Cagr}% CAGR)`, textClass: "text-emerald-600", dotClass: "bg-emerald-500" },
        { label: `${t.mcExpected} (${result.mcDetails.p50Cagr}% CAGR)`, textClass: "text-indigo-600", dotClass: "bg-indigo-500" },
        { label: `${t.mcPessimistic} (${result.mcDetails.p25Cagr}% CAGR)`, textClass: "text-amber-600", dotClass: "bg-amber-500" },
        ...(showComparison ? [{ label: t.legendFdPost, textClass: "text-amber-700", dotClass: "bg-amber-600" }] : []),
      ]
    : [
        { label: t.legendTotal, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendInvested, textClass: "text-slate-600 dark:text-slate-300", dotClass: "bg-slate-400" },
        ...(showComparison ? [{ label: t.legendFdPost, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" }] : []),
      ];

  const plan1Summary = `${formatINR(effectivePlan1.monthlySip)}/mo • ${effectivePlan1.stepUpPct}% • ${effectivePlan1.annualReturn}% • ${effectivePlan1.years}y`;
  const plan2Summary = `${formatINR(plan2.monthlySip)}/mo • ${plan2.stepUpPct}% • ${plan2.annualReturn}% • ${plan2.years}y`;

  const scrollToHero = () => {
    heroAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderModeSwitcher = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-2 sm:inline-flex flex-1 sm:flex-initial items-center bg-slate-100 dark:bg-[#232B3D] p-0.5 rounded-lg sm:rounded-md border border-slate-200 dark:border-slate-600">
        <button
          type="button"
          onClick={() => setEntryMode("sip")}
          className={`px-2.5 py-1.5 sm:py-1 rounded-md sm:rounded text-[11px] font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
            entryMode === "sip"
              ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          {t.calcBySip}
        </button>
        <button
          type="button"
          onClick={() => {
            setEntryMode("goal");
            setIsCompareMode(false);
          }}
          className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-md sm:rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
            entryMode === "goal"
              ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-300 shadow-2xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          <Target size={11} />
          <span>{t.calcByGoal}</span>
        </button>
      </div>

      {entryMode === "sip" && (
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
      )}
    </div>
  );

  return (
    <div className="w-full font-sans">
      {/* MOBILE / TABLET (< xl): CONTEXTUAL FLOATING LIVE BAR (ONLY WHEN HERO SCROLLS OUT OF VIEW) */}
      <div
        className={`xl:hidden fixed top-2.5 left-3 right-3 z-40 transition-all duration-200 ${
          showFloatingPill
            ? "opacity-100 translate-y-0"
            : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={scrollToHero}
          aria-label="Scroll back to full summary"
          className="w-full text-left rounded-xl bg-white/95 dark:bg-[#161D2B]/95 backdrop-blur-md border border-slate-300/90 dark:border-slate-700 px-3 py-2 shadow-lg shadow-slate-900/10 dark:shadow-black/40 flex items-center justify-between gap-2.5 tabular-nums cursor-pointer active:scale-[0.99]"
        >
          {isCompareMode && entryMode === "sip" ? (
            <>
              <div className="min-w-0 flex items-center gap-3">
                <div>
                  <div className="text-[9px] font-bold uppercase text-indigo-600 dark:text-indigo-400">Plan 1</div>
                  <div className="text-sm font-black text-slate-900 dark:text-white leading-tight">{formatINRCompact(result1.activeCorpus)}</div>
                </div>
                <span className="text-[10px] font-bold text-slate-400">vs</span>
                <div>
                  <div className="text-[9px] font-bold uppercase text-sky-600 dark:text-sky-400">Plan 2</div>
                  <div className="text-sm font-black text-slate-900 dark:text-white leading-tight">{formatINRCompact(result2.activeCorpus)}</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 px-2 py-1 rounded-md shrink-0">
                <ArrowUp size={11} />
                Summary
              </span>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <div className="text-[9px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
                  {entryMode === "goal" ? t.goalSeekHeroBadge : taxView === "post" ? t.heroTitlePost : t.heroTitlePre} ({years} {t.yearsUnit})
                </div>
                <div className="text-base font-black text-slate-900 dark:text-white leading-tight truncate">
                  {entryMode === "goal" ? `${formatINR(monthlySip)}/mo` : formatINRCompact(result.activeCorpus)}
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-right shrink-0">
                <div>
                  <div className="text-[9px] text-slate-500 dark:text-slate-400 uppercase">{t.investedLabel}</div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">{formatINRCompact(result.totalInvested)}</div>
                </div>
                <div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 uppercase">
                    {taxView === "post" ? t.profitLabelPost : t.profitLabelPre} ({result.multiplier}x)
                  </div>
                  <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">+{formatINRCompact(result.activeProfit)}</div>
                </div>
                <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center">
                  <ArrowUp size={12} />
                </span>
              </div>
            </>
          )}
        </button>
      </div>

      {/* ===================================================================== */}
      {/* UNIFIED SHEET ON MOBILE/TABLET, OPEN-CANVAS SPLIT WORKBENCH ON XL     */}
      {/* ===================================================================== */}
      <div className="bg-white dark:bg-[#1B2230] border border-slate-200/90 dark:border-slate-700/80 rounded-xl p-3.5 sm:p-5 shadow-2xs xl:bg-transparent xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE (TOP ON MOBILE FOR INSTANT FEEDBACK, TOP-RIGHT ON XL) */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="xl:hidden">{renderModeSwitcher()}</div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.resultHeader}
              </h3>
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            {isCompareMode && entryMode === "sip" ? (
              <TwoPlanScorecard
                t={t}
                taxView={taxView}
                inflationRate={inflationRate}
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                res1={result1}
                res2={result2}
              />
            ) : (
              <HeroResultBanner
                badgeIcon={entryMode === "goal" ? Target : Zap}
                badgeText={
                  entryMode === "goal"
                    ? `${t.goalSeekHeroBadge} (${years} ${t.yearsUnit})`
                    : `${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`
                }
                futureValue={entryMode === "goal" ? monthlySip : result.activeCorpus}
                subtitleNote={
                  entryMode === "goal"
                    ? t.goalSeekSubNote(formatINRCompact(targetGoal), years, stepUpPct)
                    : takeawaySentence
                }
                kpis={[
                  { label: t.investedLabel, value: formatINRCompact(result.totalInvested), sub: `${investedRatio}% share` },
                  { label: taxView === "post" ? t.profitLabelPost : t.profitLabelPre, value: `+${formatINRCompact(result.activeProfit)}`, sub: `${profitRatio}% share` },
                  { label: t.multiplierLabel, value: `${result.multiplier}x`, sub: "Wealth growth" },
                ]}
                splitBar={{
                  leftPct: investedRatio,
                  rightPct: profitRatio,
                  leftLabel: t.investedLabel,
                  leftValue: formatINRCompact(result.totalInvested),
                  rightLabel: taxView === "post" ? t.profitLabelPost : t.profitLabelPre,
                  rightValue: `+${formatINRCompact(result.activeProfit)}`,
                }}
              />
            )}
          </div>

          {/* 2. PARAMETER CONTROLS RAIL (BELOW HERO ON MOBILE, STICKY LEFT RAIL ON XL) */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-slate-700/70 xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-slate-700/80 space-y-2.5">
            <div className="hidden xl:block">{renderModeSwitcher()}</div>

            {isCompareMode && entryMode === "sip" && (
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

            <div className="divide-y divide-slate-200/80 dark:divide-slate-700/70">
              {entryMode === "goal" ? (
                <TactileSliderInput
                  compact
                  label={t.targetGoalLabel}
                  tooltip={t.targetGoalTip}
                  value={targetGoal}
                  onChange={setTargetGoal}
                  min={500000}
                  max={200000000}
                  sliderMax={50000000}
                  step={500000}
                  prefix="₹"
                  quickChips={[
                    { label: "₹50L", value: 5000000 },
                    { label: "₹1Cr", value: 10000000 },
                    { label: "₹2Cr", value: 20000000 },
                    { label: "₹5Cr", value: 50000000 },
                  ]}
                />
              ) : (
                <TactileSliderInput
                  compact
                  label={t.monthlyLabel}
                  tooltip={t.monthlyTip}
                  value={currentPlan.monthlySip}
                  onChange={(val) => updateCurrentPlan({ monthlySip: val })}
                  min={500}
                  max={1000000}
                  sliderMax={200000}
                  step={500}
                  prefix="₹"
                  quickChips={[
                    { label: "₹10k", value: 10000 },
                    { label: "₹15k", value: 15000 },
                    { label: "₹25k", value: 25000 },
                    { label: "₹50k", value: 50000 },
                    { label: "₹1L", value: 100000 },
                  ]}
                />
              )}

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
                    ? t.stepUpLiveHint(formatINR(monthlySip), formatINR(result.finalMonthlySip), years, formatINRCompact(result.stepUpExtraWealth))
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
                  { label: "25Y", value: 25 },
                ]}
              />

              {entryMode === "sip" && (
                <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                      {t.simModelLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowSimTip((prev) => !prev)}
                      title={simMode === "montecarlo" ? t.modeHintMonteCarlo : simMode === "historical" ? t.modeHintHistorical : t.modeHintStandard}
                      aria-label={t.simModelLabel}
                      className={`transition-colors cursor-pointer p-0.5 -m-0.5 rounded ${
                        showSimTip ? "text-sky-600 dark:text-sky-400" : "text-slate-400 hover:text-sky-600"
                      }`}
                    >
                      <HelpCircle size={13} />
                    </button>
                  </div>
                  {showSimTip && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-snug pb-0.5">
                      {simMode === "montecarlo" ? t.modeHintMonteCarlo : simMode === "historical" ? t.modeHintHistorical : t.modeHintStandard}
                    </p>
                  )}
                  <CustomDropdown
                    value={simMode}
                    options={[
                      { value: "standard", label: t.modeStandard },
                      { value: "montecarlo", label: t.modeMonteCarlo },
                      { value: "historical", label: t.modeHistorical },
                    ]}
                    onChange={(val) => updateCurrentPlan({ simMode: val })}
                  />
                </div>
              )}

              {simMode === "historical" && entryMode === "sip" ? (
                <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 block">
                    {t.historicalCycleLabel}
                  </label>
                  <CustomDropdown
                    value={historicalCycle}
                    options={HISTORICAL_CYCLE_OPTIONS}
                    onChange={(val) => updateCurrentPlan({ historicalCycle: val })}
                  />
                </div>
              ) : (
                <TactileSliderInput
                  compact
                  label={t.returnLabel}
                  tooltip={t.returnTip}
                  value={annualReturn}
                  onChange={(val) => updateCurrentPlan({ annualReturn: val })}
                  min={simMode === "montecarlo" ? 8 : 6}
                  max={simMode === "montecarlo" ? 18 : 22}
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

              {simMode === "montecarlo" && entryMode === "sip" && (
                <TactileSliderInput
                  compact
                  label={t.volatilityLabel}
                  tooltip={t.volatilityTip}
                  value={volatility}
                  onChange={(val) => updateCurrentPlan({ volatility: val })}
                  min={5}
                  max={30}
                  step={1}
                  suffix="%"
                />
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
              <label className="flex items-center gap-2 cursor-pointer select-none py-0.5">
                <input
                  type="checkbox"
                  checked={showComparison}
                  onChange={(e) => setShowComparison(e.target.checked)}
                  className="w-4 h-4 sm:w-3.5 sm:h-3.5 rounded accent-sky-600 cursor-pointer"
                />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{t.compareToggle}</span>
              </label>

              {showComparison && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-2 pt-1 animate-in fade-in duration-150">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">{t.fdRateLabel}</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step={0.25}
                      value={fdRate}
                      onChange={(e) => setFdRate(Number(e.target.value))}
                      className="w-full px-2.5 sm:px-2 py-2 sm:py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#232B3D] border border-slate-300 dark:border-slate-600 text-xs font-bold outline-none tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">{t.inflationLabel}</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step={0.5}
                      value={inflationRate}
                      onChange={(e) => setInflationRate(Number(e.target.value))}
                      className="w-full px-2.5 sm:px-2 py-2 sm:py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#232B3D] border border-slate-300 dark:border-slate-600 text-xs font-bold outline-none tabular-nums"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">{t.taxSlabLabel}</label>
                    <CustomDropdown value={taxSlab} options={TAX_SLAB_OPTIONS} onChange={setTaxSlab} />
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* 3. TRAJECTORY CHART / TABLE, INSIGHTS, BENCHMARKS & PROOF */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-slate-700/70 xl:pt-0 xl:border-t-0">
            <ScheduleViewerCard
              chartTitle={t.growthChartTitle}
              tableTitle={t.viewTable}
              subtitle={t.growthChartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[210px] sm:h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={isCompareMode && entryMode === "sip" ? twoPlanChartData : result.yearlySchedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="sipCorpusGrad" x1="0" y1="0" x2="0" y2="1">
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
                        content={<CustomSimulationTooltip t={t} simMode={simMode} showComparison={showComparison} isCompareMode={isCompareMode && entryMode === "sip"} />}
                      />
                      {!(isCompareMode && entryMode === "sip") && result.crossoverYear && (
                        <ReferenceLine
                          x={result.crossoverYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.crossoverMarkerLabel(result.crossoverYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode && entryMode === "sip" ? (
                        <>
                          <Area type="monotone" dataKey="plan1Corpus" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Corpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#sipCorpusGrad)" />
                        </>
                      ) : simMode === "montecarlo" && entryMode === "sip" ? (
                        <>
                          <Area type="monotone" dataKey="optimistic" stroke="#10b981" strokeWidth={2} fillOpacity={0.1} fill="#10b981" />
                          <Area type="monotone" dataKey="expected" stroke="#6366f1" strokeWidth={2.5} fillOpacity={0.18} fill="#6366f1" />
                          <Area type="monotone" dataKey="pessimistic" stroke="#f59e0b" strokeWidth={2} fillOpacity={0.08} fill="#f59e0b" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="displayEnd" stroke="#0284c7" strokeWidth={2.5} fill="url(#sipCorpusGrad)" />
                          <Area type="monotone" dataKey="totalInvested" stroke="#64748b" strokeWidth={1.6} fill="#64748b" fillOpacity={0.06} />
                        </>
                      )}
                      {showComparison && !(isCompareMode && entryMode === "sip") && (
                        <Area type="monotone" dataKey="fdPostTax" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" fillOpacity={0} />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-500/15 border-b border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.crossoverYear)}
                  </div>

                  {/* Mobile (< sm): Zero-scroll compact 4-column ledger */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#131C31] border-b border-slate-300 dark:border-white/15 font-extrabold text-slate-800 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colInvested}</th>
                        {simMode === "montecarlo" && entryMode === "sip" ? (
                          <>
                            <th className="py-2 px-1.5 text-amber-700">P25</th>
                            <th className="py-2 px-2 text-right text-indigo-700">P50 / P75</th>
                          </>
                        ) : (
                          <>
                            <th className="py-2 px-1.5">{t.colProfit}</th>
                            <th className="py-2 px-2 text-right">{t.colTotal}</th>
                          </>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.yearlySchedule.map((row) => {
                        const isCrossover = row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className={isCrossover ? "bg-sky-50/90 dark:bg-sky-500/15" : ""}>
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-white block">
                                {t.yrShort} {row.year}{isCrossover ? " ★" : ""}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                                {formatINRCompact(row.monthlySip)}/mo
                              </span>
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-slate-300 font-medium">
                              {formatINRCompact(row.totalInvested)}
                            </td>
                            {simMode === "montecarlo" && entryMode === "sip" ? (
                              <>
                                <td className="py-2 px-1.5 font-semibold text-amber-700">{formatINRCompact(row.pessimistic)}</td>
                                <td className="py-2 px-2 text-right">
                                  <span className="font-extrabold text-indigo-700 block">{formatINRCompact(row.expected)}</span>
                                  <span className="text-[10px] font-semibold text-emerald-600 block">{formatINRCompact(row.optimistic)}</span>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-2 px-1.5">
                                  <span className="font-semibold text-emerald-600 block">+{formatINRCompact(row.displayGain)}</span>
                                  <span className="text-[10px] text-sky-700 dark:text-sky-300 block">
                                    {row.annualGain >= 0 ? "+" : ""}{formatINRCompact(row.annualGain)}/yr
                                  </span>
                                </td>
                                <td className="py-2 px-2 text-right">
                                  <span className="font-extrabold text-slate-900 dark:text-white block">{formatINRCompact(row.displayEnd)}</span>
                                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">{row.displayMultiple}x</span>
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Desktop (>= sm): Full detailed ledger */}
                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#131C31] border-b border-slate-300 dark:border-white/15 font-extrabold text-slate-800 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colSip}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colInvested}</th>
                        {simMode === "montecarlo" && entryMode === "sip" ? (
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
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.yearlySchedule.map((row) => {
                        const isCrossover = row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className={isCrossover ? "bg-sky-50/90 dark:bg-sky-500/15" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatINR(row.monthlySip)}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatINRCompact(row.totalInvested)}</td>
                            {simMode === "montecarlo" && entryMode === "sip" ? (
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
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            />

            {/* 2. 3 HAIRLINE-SEPARATED ADVISORY INSIGHTS */}
            <AdvisoryInsightsGrid insights={advisoryInsights} />

            {/* 3. BENCHMARK TABLE (IF TOGGLED) */}
            {showComparison && (
              <FdBenchmarkCards fdRate={fdRate} taxSlab={taxSlab} inflationRate={inflationRate} result={result} />
            )}

            {/* 4. MONTE CARLO PROOF STRIP (IF MONTE CARLO ACTIVE) */}
            {simMode === "montecarlo" && entryMode === "sip" && result.mcDetails && (
              <div className="pl-3 border-l-2 border-indigo-500 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                  <Sigma size={14} />
                  <span>{t.mcProofTitle}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.mcFormulaLine(annualReturn, volatility, years, result.mcDetails.profitProbabilityPct)}
                </p>
                <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-700 border-y border-slate-200 dark:border-slate-700 py-2 tabular-nums">
                  {[
                    { title: t.mcP75Title, val: taxView === "post" ? result.mcDetails.optimisticPostTax : result.mcDetails.optimisticFinal, cagr: result.mcDetails.p75Cagr, text: "text-emerald-600" },
                    { title: t.mcP50Title, val: taxView === "post" ? result.mcDetails.expectedPostTax : result.mcDetails.expectedFinal, cagr: result.mcDetails.p50Cagr, text: "text-indigo-600" },
                    { title: t.mcP25Title, val: taxView === "post" ? result.mcDetails.pessimisticPostTax : result.mcDetails.pessimisticFinal, cagr: result.mcDetails.p25Cagr, text: "text-amber-600" },
                  ].map((c) => (
                    <div key={c.title} className="px-2 sm:px-3 first:pl-0 last:pr-0 min-w-0">
                      <span className={`text-[10px] font-bold ${c.text} block leading-tight`}>{c.title}</span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white block mt-0.5">{formatINRCompact(c.val)}</span>
                      <span className="text-[10px] text-slate-500 block">{t.mcImpliedCagr(c.cagr)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SipCalculator;