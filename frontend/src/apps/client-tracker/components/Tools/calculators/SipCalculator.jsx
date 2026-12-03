import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  TrendingUp,
  Zap,
  Scale,
  X,
  Sigma,
  HelpCircle,
  Target,
  ArrowUp,
  Plus,
  Check,
  Calculator,
  Trophy,
  Clock,
  Receipt,
  Sparkles,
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
  SegmentedTabs,
  TaxTreatmentSwitch,
  TwoPlanSelectorDrawer,
  FdBenchmarkCards,
  ScheduleViewerCard,
  CalculationProofModal,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    storyBadge: "Your Wealth Story",
    storyHeadline: (sip, yrs, total) =>
      `Investing ${sip}/month for ${yrs} years builds ${total}.`,
    storyHeadlineStep: (sip, step, yrs, total) =>
      `Starting at ${sip}/month (+${step}% yearly) for ${yrs} years builds ${total}.`,
    storyHeadlineGoal: (target, yrs, sip) =>
      `To build ${target} in ${yrs} years, start with ${sip}/month.`,
    howMathWorksBtn: "How the math works",

    step1Tag: "Chapter 1 • Your Discipline",
    step1Title: "What You Contribute Out of Pocket",
    step1Desc: (sip, yrs, step, endSip, monthlyAvg) =>
      step > 0
        ? `Starts at ${sip}/mo and increases ${step}% every year to ${endSip}/mo in Year ${yrs} (averaging ${monthlyAvg}/mo).`
        : `A steady habit of ${sip} every month for ${yrs} years (${yrs * 12} monthly installments).`,

    step2Tag: "Chapter 2 • The Snowball Effect",
    step2Title: "What Compounding Builds For You",
    step2Desc: (yr, annualGain, annualDep, finalYrGain) =>
      yr
        ? `In Year ${yr}, your annual profit (${annualGain}/yr) overtakes your yearly deposit (${annualDep}/yr). By maturity, your corpus earns ${finalYrGain}/yr on its own!`
        : `Returns earn returns on themselves—reaching ${finalYrGain}/yr in passive gains by the end of your tenure.`,

    step3Tag: "Chapter 3 • Real-World Value",
    step3Title: "Your Final Wealth & Today's Buying Power",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `After paying ${taxPaid} in LTCG tax, your ` : "Your "}money multiplies ${mult}x. Adjusted for ${inf}% annual inflation, it buys what ${realVal} buys today.`,

    insightDelayTitle: "Cost of Delaying 1 Year",
    insightDelayBody: (delayLoss, yrs) =>
      yrs > 1
        ? `Waiting just 12 months to start reduces your final corpus by ${delayLoss} — even though you only skipped 1 year of SIPs.`
        : "Starting today gives every rupee maximum time to compound.",
    insightStepUpTitle: "Yearly Increase Impact",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `Your ${pct}% annual SIP step-up generates +${extra} in extra wealth compared to keeping your SIP flat.`
        : "Adding a 10% yearly SIP step-up as your income grows can dramatically boost your final corpus.",
    insightMomentumTitle: "Passive Income Engine",
    insightMomentumBody: (finalYrGainFormatted, finalYrGainRaw, sipRaw) =>
      `In your final year alone, your portfolio generates ${finalYrGainFormatted} in returns — equal to ${Math.max(
        1,
        Math.round((Number(finalYrGainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} months of your starting SIP!`,

    compareStoryTitle: "Head-to-Head Plan Story",
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} builds ${extraCorpus} more final wealth (${extraProfit} more market profit for ${extraInvested} difference in investment).`,
    compareTieHeadline: "Both plans currently have identical inputs and projected outcomes.",
    compareChartTitle: "Side-by-Side Wealth Trajectory",
    compareChartSub: "Watch how the gap between Plan 1 and Plan 2 widens through compounding",

    addonsLabel: "Explore Scenarios & Comparisons",
    addonStepUp: "Yearly SIP Increase",
    addonSimModel: "Market Stress-Test",
    addonFd: "Compare vs. Bank FD",

    panelTitle: "Plan Parameters",
    calcBySip: "By Monthly SIP",
    calcByGoal: "By Target Goal",
    targetGoalLabel: "Target Maturity Goal",
    targetGoalTip: "Desired final corpus you want to build over the investment horizon.",
    goalSeekHeroBadge: "Required Starting Monthly SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `To reach ${target} in ${yrs} years${step > 0 ? ` with a ${step}% annual step-up` : " with a fixed SIP"}.`,
    simModelLabel: "Return Scenario",
    modeStandard: "Steady Growth (Expected Rate)",
    modeMonteCarlo: "Market Ups & Downs (1,000 Scenarios)",
    modeHistorical: "Past Nifty 50 Market Cycles",
    modeHintStandard: "Assumes a steady annual return every year.",
    modeHintMonteCarlo:
      "Tests 1,000 realistic market ups & downs to show Good (P75), Expected (P50), and Weak (P25) outcomes.",
    modeHintHistorical: "Shows what would have happened during actual past Nifty 50 market cycles.",
    monthlyLabel: "Monthly SIP Investment",
    monthlyTip: "Initial monthly SIP amount invested during Year 1.",
    stepUpLabel: "Yearly SIP Increase (%)",
    stepUpTip: "Increase your monthly SIP every year as your income grows (0% = constant).",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `Grows ${startSip} → ${endSip}/mo by Yr ${yrs} (+${extraWealth} extra wealth vs. flat SIP)`,
    stepUpZeroHint: "Constant monthly SIP (0% yearly increase)",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Diversified equity funds have averaged 11%–13% p.a. over 10+ years.",
    volatilityLabel: "Market Swing Range (±% Volatility)",
    volatilityTip: "How sharply returns fluctuate year-to-year (Nifty 50 long-term avg: ~15%).",
    historicalCycleLabel: "Past Market Cycle",
    yearsLabel: "Investment Horizon",
    yearsTip: "Compounding accelerates substantially beyond Years 8–10.",
    resultHeader: "Your Wealth Story",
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
    mcProofTitle: "Market Range Stress-Test (1,000 Scenarios)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `Tested 1,000 realistic ${yrs}-year market journeys around a ${mean}% average return with ±${vol}% annual market swings. ${prob}% of scenarios ended in net profit.`,
    mcP75Title: "Good Market (P75)",
    mcP50Title: "Expected Market (P50)",
    mcP25Title: "Weak Market (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% avg return`,
    mcOptimistic: "Good Market (P75)",
    mcExpected: "Expected (P50)",
    mcPessimistic: "Weak Market (P25)",
    compareToggle: "Benchmark vs. Bank FD & Inflation",
    growthChartTitle: "Wealth Growth Journey",
    growthChartSub: "Watch how your compounding profit overtakes your out-of-pocket deposits",
    crossoverMarkerLabel: (yr) => `Yr ${yr}: Turning Point`,
    legendInvested: "Capital Invested",
    legendTotal: "Total Wealth",
    legendFdPost: "Bank FD (Post-Tax)",
    colSip: "Monthly SIP",
    colInvested: "Invested",
    colAnnualGain: "Annual Gain",
    colProfit: "Total Gain",
    colMultiple: "Multiple",
    colTotal: "Total Corpus",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Annual profit surpasses your annual deposit.`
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
    storyBadge: "आपकी वेल्थ स्टोरी",
    storyHeadline: (sip, yrs, total) =>
      `${yrs} वर्षों तक हर महीने ${sip} निवेश करने से ${total} तैयार होते हैं।`,
    storyHeadlineStep: (sip, step, yrs, total) =>
      `${sip}/माह से शुरुआत (+${step}% सालाना बढ़ोतरी) करके ${yrs} वर्षों में ${total} बनते हैं।`,
    storyHeadlineGoal: (target, yrs, sip) =>
      `${yrs} वर्षों में ${target} बनाने के लिए ${sip}/माह से शुरुआत करें।`,
    howMathWorksBtn: "पूरी गणना समझें",

    step1Tag: "अध्याय 1 • आपका योगदान",
    step1Title: "आपने अपनी जेब से कितना लगाया",
    step1Desc: (sip, yrs, step, endSip, monthlyAvg) =>
      step > 0
        ? `${sip}/माह से शुरू कर हर साल ${step}% बढ़ाते हुए वर्ष ${yrs} तक ${endSip}/माह तक पहुँचते हैं (औसत ${monthlyAvg}/माह)।`
        : `${yrs} वर्षों (${yrs * 12} महीनों) तक हर महीने ${sip} का नियमित निवेश।`,

    step2Tag: "अध्याय 2 • कंपाउंडिंग का जादू",
    step2Title: "बाज़ार ने आपके लिए कितना कमाया",
    step2Desc: (yr, annualGain, annualDep, finalYrGain) =>
      yr
        ? `वर्ष ${yr} में आपका सालाना मुनाफा (${annualGain}/वर्ष) आपके सालाना निवेश (${annualDep}/वर्ष) से आगे निकल जाता है — और अंतिम वर्ष में फंड अकेले ${finalYrGain}/वर्ष कमाता है!`
        : `मुनाफे पर मुनाफा जुड़ता है — अंतिम वर्ष में आपका फंड अकेले ${finalYrGain}/वर्ष कमाता है।`,

    step3Tag: "अध्याय 3 • वास्तविक मूल्य",
    step3Title: "कुल वेल्थ और आज की क्रय शक्ति",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `${taxPaid} LTCG टैक्स चुकाने के बाद आपका ` : "आपका "}पैसा ${mult} गुना बढ़ा। ${inf}% महंगाई के बाद यह आज के ${realVal} के बराबर है।`,

    insightDelayTitle: "1 साल देरी की कीमत",
    insightDelayBody: (delayLoss, yrs) =>
      yrs > 1
        ? `सिर्फ 12 महीने देरी से शुरू करने पर आपका अंतिम फंड ${delayLoss} कम हो जाता है।`
        : "आज शुरुआत करने से हर रुपये को बढ़ने का पूरा समय मिलता है।",
    insightStepUpTitle: "सालाना बढ़ोतरी का प्रभाव",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% सालाना SIP बढ़ोतरी से समान SIP के मुकाबले +${extra} अतिरिक्त वेल्थ बनती है।`
        : "आय बढ़ने के साथ 10% सालाना SIP बढ़ोतरी जोड़ने से फंड कई गुना तेजी से बढ़ता है।",
    insightMomentumTitle: "पैसिव इनकम इंजन",
    insightMomentumBody: (finalYrGainFormatted, finalYrGainRaw, sipRaw) =>
      `अंतिम वर्ष में आपका पोर्टफोलियो अकेले ${finalYrGainFormatted} कमाता है — जो आपकी शुरुआती SIP के ${Math.max(
        1,
        Math.round((Number(finalYrGainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} महीनों के बराबर है!`,

    compareStoryTitle: "दोनों प्लान की सीधी तुलना",
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} में ${extraInvested} के निवेश अंतर के साथ ${extraCorpus} अधिक अंतिम वेल्थ (${extraProfit} अधिक मुनाफा) बनती है।`,
    compareTieHeadline: "दोनों प्लान के मापदंड और अंतिम परिणाम समान हैं।",
    compareChartTitle: "दोनों प्लान की ग्रोथ तुलना",
    compareChartSub: "देखें कि समय के साथ प्लान 1 और प्लान 2 के बीच अंतर कैसे बढ़ता है",

    addonsLabel: "अन्य परिदृश्य और तुलना देखें",
    addonStepUp: "सालाना SIP बढ़ोतरी",
    addonSimModel: "मार्केट उतार-चढ़ाव टेस्ट",
    addonFd: "बैंक FD से तुलना",

    panelTitle: "प्लान मापदंड",
    calcBySip: "मासिक SIP से",
    calcByGoal: "लक्ष्य राशि से",
    targetGoalLabel: "लक्ष्य मैच्योरिटी राशि",
    targetGoalTip: "निवेश अवधि के अंत में आप कितना कुल फंड बनाना चाहते हैं।",
    goalSeekHeroBadge: "आवश्यक शुरुआती मासिक SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `${yrs} वर्षों में ${target} का लक्ष्य पाने के लिए${step > 0 ? ` (${step}% सालाना स्टेप-अप के साथ)` : ""}।`,
    simModelLabel: "रिटर्न परिदृश्य",
    modeStandard: "स्थिर ग्रोथ (अनुमानित दर)",
    modeMonteCarlo: "बाजार उतार-चढ़ाव (1,000 परिदृश्य)",
    modeHistorical: "ऐतिहासिक निफ्टी 50 चक्र",
    modeHintStandard: "हर साल एक समान औसत रिटर्न मानता है।",
    modeHintMonteCarlo:
      "अच्छे (P75), सामान्य (P50) और कमजोर (P25) बाजार के लिए 1,000 परिदृश्यों का परीक्षण।",
    modeHintHistorical: "निफ्टी 50 के वास्तविक ऐतिहासिक बाजार चक्रों पर परिणाम।",
    monthlyLabel: "मासिक SIP निवेश",
    monthlyTip: "पहले वर्ष हर महीने निवेश की जाने वाली शुरुआती राशि।",
    stepUpLabel: "सालाना SIP बढ़ोतरी (%)",
    stepUpTip: "हर साल मासिक SIP में प्रतिशत वृद्धि (0% = समान राशि)।",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `वर्ष ${yrs} तक ${startSip} → ${endSip}/माह (+${extraWealth} अतिरिक्त वेल्थ)`,
    stepUpZeroHint: "समान मासिक SIP (0% सालाना बढ़ोतरी)",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    volatilityLabel: "बाजार उतार-चढ़ाव (±% Volatility)",
    volatilityTip: "रिटर्न का वार्षिक उतार-चढ़ाव (निफ्टी 50 औसत: ~15%)।",
    historicalCycleLabel: "ऐतिहासिक बाजार चक्र",
    yearsLabel: "निवेश की अवधि",
    yearsTip: "8–10 वर्षों के बाद कंपाउंडिंग तेजी से बढ़ती है।",
    resultHeader: "आपकी वेल्थ स्टोरी",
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
    mcProofTitle: "मार्केट रेंज सिमुलेशन (1,000 परिदृश्य)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `${mean}% औसत रिटर्न और ±${vol}% वार्षिक उतार-चढ़ाव के साथ ${yrs} वर्षों के 1,000 बाजार परिदृश्यों का परीक्षण किया गया। ${prob}% परिदृश्यों में शुद्ध लाभ मिला।`,
    mcP75Title: "अच्छा बाजार (P75)",
    mcP50Title: "सामान्य बाजार (P50)",
    mcP25Title: "कमजोर बाजार (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% औसत रिटर्न`,
    mcOptimistic: "अच्छा बाजार (P75)",
    mcExpected: "सामान्य (P50)",
    mcPessimistic: "कमजोर बाजार (P25)",
    compareToggle: "बैंक FD और महंगाई से तुलना करें",
    growthChartTitle: "वेल्थ ग्रोथ यात्रा",
    growthChartSub: "देखें कि कैसे समय के साथ आपका मुनाफा आपके निवेश से आगे निकल जाता है",
    crossoverMarkerLabel: (yr) => `वर्ष ${yr}: टर्निंग पॉइंट`,
    legendInvested: "निवेशित पूंजी",
    legendTotal: "कुल वेल्थ",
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
    storyBadge: "તમારી વેલ્થ સ્ટોરી",
    storyHeadline: (sip, yrs, total) =>
      `${yrs} વર્ષ સુધી દર મહિને ${sip} રોકાણ કરવાથી ${total} તૈયાર થાય છે.`,
    storyHeadlineStep: (sip, step, yrs, total) =>
      `${sip}/મહિનાથી શરૂ (+${step}% વાર્ષિક વધારો) કરીને ${yrs} વર્ષમાં ${total} બને છે.`,
    storyHeadlineGoal: (target, yrs, sip) =>
      `${yrs} વર્ષમાં ${target} મેળવવા માટે ${sip}/મહિનાથી શરૂઆત કરો.`,
    howMathWorksBtn: "સંપૂર્ણ ગણતરી સમજો",

    step1Tag: "પ્રકરણ 1 • તમારો પ્રયાસ",
    step1Title: "તમે ખિસ્સામાંથી કેટલું રોકાણ કર્યું",
    step1Desc: (sip, yrs, step, endSip, monthlyAvg) =>
      step > 0
        ? `${sip}/મહિનાથી શરૂ કરી દર વર્ષે ${step}% વધારતા વર્ષ ${yrs} સુધી ${endSip}/મહિના સુધી પહોંચો છો (સરેરાશ ${monthlyAvg}/મહિનો).`
        : `${yrs} વર્ષ (${yrs * 12} મહિના) સુધી દર મહિને ${sip} નું નિયમિત રોકાણ.`,

    step2Tag: "પ્રકરણ 2 • કમ્પાઉન્ડિંગનો જાદુ",
    step2Title: "બજારે તમારા માટે કેટલું કમાયું",
    step2Desc: (yr, annualGain, annualDep, finalYrGain) =>
      yr
        ? `વર્ષ ${yr} માં તમારો વાર્ષિક નફો (${annualGain}/વર્ષ) તમારા વાર્ષિક રોકાણ (${annualDep}/વર્ષ) કરતાં વધી જાય છે — અને અંતિમ વર્ષમાં ફંડ એકલું ${finalYrGain}/વર્ષ કમાય છે!`
        : `નફા પર નફો ઉમેરાય છે — અંતિમ વર્ષમાં તમારું ફંડ એકલું ${finalYrGain}/વર્ષ કમાય છે.`,

    step3Tag: "પ્રકરણ 3 • વાસ્તવિક મૂલ્ય",
    step3Title: "કુલ વેલ્થ અને આજની ખરીદશક્તિ",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `${taxPaid} LTCG ટેક્સ ચૂકવ્યા પછી તમારા ` : "તમારા "}પૈસા ${mult} ગણા વધ્યા. ${inf}% મોંઘવારી પછી તે આજના ${realVal} ની બરાબર છે.`,

    insightDelayTitle: "1 વર્ષ મોડું કરવાની કિંમત",
    insightDelayBody: (delayLoss, yrs) =>
      yrs > 1
        ? `માત્ર 12 મહિના મોડું શરૂ કરવાથી તમારું અંતિમ ફંડ ${delayLoss} ઘટી જાય છે.`
        : "આજે શરૂઆત કરવાથી દરેક રૂપિયાને વધવાનો પૂરો સમય મળે છે.",
    insightStepUpTitle: "વાર્ષિક વધારાની અસર",
    insightStepUpBody: (extra, pct) =>
      pct > 0
        ? `${pct}% વાર્ષિક SIP વધારાથી એકસરખી SIP કરતાં +${extra} વધુ વેલ્થ બને છે.`
        : "આવક વધવાની સાથે 10% વાર્ષિક SIP વધારો ઉમેરવાથી ફંડ ઝડપથી વધે છે.",
    insightMomentumTitle: "પેસિવ ઇન્કમ એન્જિન",
    insightMomentumBody: (finalYrGainFormatted, finalYrGainRaw, sipRaw) =>
      `અંતિમ વર્ષમાં તમારો પોર્ટફોલિયો એકલો ${finalYrGainFormatted} કમાય છે — જે તમારી શરૂઆતની SIP ના ${Math.max(
        1,
        Math.round((Number(finalYrGainRaw) || 0) / Math.max(1, Number(sipRaw) || 1))
      )} મહિના બરાબર છે!`,

    compareStoryTitle: "બંને પ્લાનની સીધી સરખામણી",
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} માં ${extraInvested} ના રોકાણ તફાવત સાથે ${extraCorpus} વધુ અંતિમ વેલ્થ (${extraProfit} વધુ નફો) બને છે.`,
    compareTieHeadline: "બંને પ્લાનના માપદંડો અને અંતિમ પરિણામો સમાન છે.",
    compareChartTitle: "બંને પ્લાનની ગ્રોથ સરખામણી",
    compareChartSub: "જુઓ કે સમય સાથે પ્લાન 1 અને પ્લાન 2 વચ્ચેનો તફાવત કેવી રીતે વધે છે",

    addonsLabel: "અન્ય પરિદ્રશ્યો અને સરખામણી જુઓ",
    addonStepUp: "વાર્ષિક SIP વધારો",
    addonSimModel: "માર્કેટ વધઘટ ટેસ્ટ",
    addonFd: "બેંક FD સાથે સરખામણી",

    panelTitle: "પ્લાન માપદંડો",
    calcBySip: "માસિક SIP થી",
    calcByGoal: "લક્ષ્ય રકમ થી",
    targetGoalLabel: "લક્ષ્ય મેચ્યોરિટી રકમ",
    targetGoalTip: "રોકાણ સમયગાળાના અંતે તમે કેટલું કુલ ફંડ બનાવવા માંગો છો.",
    goalSeekHeroBadge: "જરૂરી શરૂઆતની માસિક SIP",
    goalSeekSubNote: (target, yrs, step) =>
      `${yrs} વર્ષમાં ${target} નું લક્ષ્ય હાંસલ કરવા માટે${step > 0 ? ` (${step}% વાર્ષિક સ્ટેપ-અપ સાથે)` : ""}।`,
    simModelLabel: "વળતર પરિદ્રશ્ય",
    modeStandard: "સ્થિર વૃદ્ધિ (અંદાજિત દર)",
    modeMonteCarlo: "બજાર વધઘટ (1,000 પરિદ્રશ્યો)",
    modeHistorical: "ઐતિહાસિક નિફ્ટી 50 ચક્ર",
    modeHintStandard: "દર વર્ષે એકસરખું સરેરાશ વળતર માને છે.",
    modeHintMonteCarlo:
      "સારા (P75), સામાન્ય (P50) અને નબળા (P25) બજાર માટે 1,000 પરિદ્રશ્યોનું પરીક્ષણ.",
    modeHintHistorical: "નિફ્ટી 50 ના વાસ્તવિક ઐતિહાસિક બજાર ચક્રો પર પરિણામ.",
    monthlyLabel: "માસિક SIP રોકાણ",
    monthlyTip: "પ્રથમ વર્ષે દર મહિને રોકાણ કરવામાં આવતી શરૂઆતની રકમ.",
    stepUpLabel: "વાર્ષિક SIP વધારો (%)",
    stepUpTip: "દર વર્ષે માસિક SIP માં ટકાવારી વધારો (0% = એકસરખી રકમ).",
    stepUpLiveHint: (startSip, endSip, yrs, extraWealth) =>
      `વર્ષ ${yrs} સુધીમાં ${startSip} → ${endSip}/મહિનો (+${extraWealth} વધારાની વેલ્થ)`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વાર્ષિક વધારો)",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    volatilityLabel: "બજાર અસ્થિરતા (±% Volatility)",
    volatilityTip: "વળતરની વાર્ષિક વધઘટ (નિફ્ટી 50 સરેરાશ: ~15%).",
    historicalCycleLabel: "ઐતિહાસિક બજાર ચક્ર",
    yearsLabel: "રોકાણનો સમયગાળો",
    yearsTip: "8–10 વર્ષ પછી કમ્પાઉન્ડિંગ ઝડપથી વધે છે.",
    resultHeader: "તમારી વેલ્થ સ્ટોરી",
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
    mcProofTitle: "માર્કેટ રેન્જ સિમ્યુલેશન (1,000 પરિદ્રશ્યો)",
    mcFormulaLine: (mean, vol, yrs, prob) =>
      `${mean}% સરેરાશ વળતર અને ±${vol}% વાર્ષિક વધઘટ સાથે ${yrs} વર્ષના 1,000 બજાર પરિદ્રશ્યોનું પરીક્ષણ કરવામાં આવ્યું. ${prob}% પરિદ્રશ્યોમાં ચોખ્ખો નફો મળ્યો.`,
    mcP75Title: "સારું બજાર (P75)",
    mcP50Title: "સામાન્ય બજાર (P50)",
    mcP25Title: "નબળું બજાર (P25)",
    mcImpliedCagr: (cagr) => `${cagr}% સરેરાશ વળતર`,
    mcOptimistic: "સારું બજાર (P75)",
    mcExpected: "સામાન્ય (P50)",
    mcPessimistic: "નબળું બજાર (P25)",
    compareToggle: "બેંક FD અને મોંઘવારી સાથે સરખામણી",
    growthChartTitle: "વેલ્થ ગ્રોથ સફર",
    growthChartSub: "જુઓ કે કેવી રીતે સમય સાથે તમારો નફો તમારા રોકાણથી આગળ નીકળી જાય છે",
    crossoverMarkerLabel: (yr) => `વર્ષ ${yr}: ટર્નિંગ પોઈન્ટ`,
    legendInvested: "રોકાયેલી મૂડી",
    legendTotal: "કુલ વેલ્થ",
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
  stepUpPct: 0,
  volatility: 15,
  historicalCycle: "bull2014",
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, monthlySip: 25000, stepUpPct: 10 };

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

  const delayedBaseline =
    yrs > 1
      ? calculateStepUpSip({
          monthlySip: sip,
          annualReturnPct: Number(plan.annualReturn) || 12,
          years: yrs - 1,
          stepUpPct: step,
        })
      : null;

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

  const lastRow = enrichedSchedule[enrichedSchedule.length - 1] || {};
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
    costOfOneYearDelay: delayedBaseline ? Math.max(0, base.futureValue - delayedBaseline.futureValue) : 0,
    finalYearAnnualGain: Math.max(0, lastRow.annualGain || 0),
    averageMonthlySip: Math.round(base.totalInvested / (yrs * 12)),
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
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[180px] sm:min-w-[220px] max-w-[260px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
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
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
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
              <span className="font-bold text-slate-800 dark:text-zinc-200">{formatINRCompact(row.totalInvested)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.colTotal}:</span>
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

  const [showStepUpPanel, setShowStepUpPanel] = useState(false);
  const [showSimModelPanel, setShowSimModelPanel] = useState(false);

  const [entryMode, setEntryMode] = useState("sip");
  const [targetGoal, setTargetGoal] = useState(15000000);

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
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);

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
  const { simMode, monthlySip, annualReturn, years, stepUpPct, volatility } = activePlanObj;

  const investedRatio =
    result.activeCorpus > 0 ? Math.min(100, Math.round((result.totalInvested / result.activeCorpus) * 100)) : 0;
  const profitRatio = 100 - investedRatio;

  const unifiedStoryProof = useMemo(() => {
    const rAnnual = Number(annualReturn) || 0;
    const rMonthlyPct = (rAnnual / 12).toFixed(2);
    const totalMonths = years * 12;
    const isPost = taxView === "post";

    const grossGain = result.wealthGained;
    const exemptLimit = 125000;
    const taxableGain = years > 1 ? Math.max(0, grossGain - exemptLimit) : grossGain;
    const taxRatePct = years > 1 ? 12.5 : 20;
    const taxPaid = result.mfTaxAmount ?? Math.round(taxableGain * (taxRatePct / 100));
    const infMultiplier = Math.pow(1 + (Number(inflationRate) || 0) / 100, years);

    const fullYearByYearLedger = {
      title: "Year-by-Year Addition Ledger (Opening + SIP Added + Profit = Closing)",
      headers: ["Year", "Opening", "+ SIP Added", "+ Profit Earned", "= Closing"],
      rows: result.yearlySchedule.map((row, idx, arr) => {
        const opening = idx === 0 ? 0 : (arr[idx - 1].endBalance || arr[idx - 1].expected || 0);
        const closing = row.endBalance || row.expected || 0;
        return [
          `Yr ${row.year}`,
          formatINRCompact(opening),
          `+${formatINRCompact(row.yearInvested)}`,
          `+${formatINRCompact(row.annualGain)}`,
          formatINRCompact(closing),
        ];
      }),
    };

    const steps = [
      {
        label: "Money You Put In (Simple Multiplication)",
        detail:
          stepUpPct > 0
            ? `Starts at ${formatINR(monthlySip)}/mo in Year 1 and rises ${stepUpPct}% each year up to ${formatINR(result.finalMonthlySip)}/mo`
            : `${formatINR(monthlySip)} per month × ${totalMonths} months`,
        value: formatINR(result.totalInvested),
      },
      {
        label: "How Compounding Grows Each Year",
        detail: `At ${rAnnual}% per year (${rMonthlyPct}% per month), each year's closing balance earns interest in the next year — see the Year-by-Year Addition Ledger below`,
        value: `+${formatINR(grossGain)} Profit`,
      },
      {
        label: "Pre-Tax Maturity Total (Your Money + Profit)",
        detail: `${formatINR(result.totalInvested)} + ${formatINR(grossGain)}`,
        value: formatINR(result.futureValue),
      },
      {
        label: years > 1 ? "Tax Deduction (12.5% LTCG above ₹1.25 Lakh)" : "Tax Deduction (20% Short-Term Tax)",
        detail:
          years > 1
            ? `${formatINR(grossGain)} Profit − ₹1,25,000 Tax-Free Limit = ${formatINR(taxableGain)} Taxable × 12.5%`
            : `${formatINR(grossGain)} Profit × 20%`,
        value: `-${formatINR(taxPaid)} Tax`,
      },
      {
        label: "Net In-Hand Wealth After Tax",
        detail: `${formatINR(result.futureValue)} − ${formatINR(taxPaid)}`,
        value: formatINR(result.postTaxValue),
      },
      {
        label: `Today's Purchasing Power (@ ${inflationRate}% Inflation)`,
        detail: `Prices rise ${infMultiplier.toFixed(2)}x over ${years} years, so ${formatINR(result.activeCorpus)} ÷ ${infMultiplier.toFixed(2)} equals`,
        value: formatINR(result.inflationAdjustedValue),
      },
      ...(showComparison
        ? [
            {
              label: `Bank FD Comparison (@ ${fdRate}% p.a., ${taxSlab}% Tax Slab)`,
              detail: `FD gives ${formatINR(result.fdFutureValue)} after tax vs. Mutual Fund ${formatINR(result.postTaxValue)}`,
              value: `${result.sipOverFdEdge >= 0 ? "+" : "-"}${formatINR(Math.abs(result.sipOverFdEdge))} SIP Advantage`,
            },
          ]
        : []),
    ];

    return {
      title:
        entryMode === "goal"
          ? `Simple Arithmetic Breakdown (${formatINRCompact(targetGoal)} Goal)`
          : `Simple Arithmetic Breakdown (${years}-Year Plan)`,
      resultValue: isPost ? formatINRCompact(result.postTaxValue) : formatINRCompact(result.futureValue),
      exactValue: isPost
        ? `Net Post-Tax: ${formatINR(result.postTaxValue)} (Tax: ${formatINR(taxPaid)})`
        : `Pre-Tax: ${formatINR(result.futureValue)} (After Tax: ${formatINR(result.postTaxValue)})`,
      rule: `No black-box formulas: every year's closing balance is simply Opening Balance + New SIP Deposits + That Year's Profit. Check every single year in the ledger below.`,
      steps,
      auditTable: fullYearByYearLedger,
    };
  }, [
    annualReturn,
    years,
    taxView,
    result,
    monthlySip,
    entryMode,
    targetGoal,
    stepUpPct,
    fdRate,
    taxSlab,
    inflationRate,
    showComparison,
  ]);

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
        icon: Clock,
        title: t.insightDelayTitle,
        body: t.insightDelayBody(formatINRCompact(result.costOfOneYearDelay), years),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(formatINRCompact(result.stepUpExtraWealth), stepUpPct),
      },
      {
        icon: Zap,
        title: t.insightMomentumTitle,
        body: t.insightMomentumBody(
          formatINRCompact(result.finalYearAnnualGain),
          result.finalYearAnnualGain,
          monthlySip
        ),
      },
    ],
    [t, result, years, stepUpPct, monthlySip]
  );

  const storyHeadlineText =
    entryMode === "goal"
      ? t.storyHeadlineGoal(formatINRCompact(targetGoal), years, formatINR(monthlySip))
      : stepUpPct > 0
      ? t.storyHeadlineStep(formatINR(monthlySip), stepUpPct, years, formatINRCompact(result.activeCorpus))
      : t.storyHeadline(formatINR(monthlySip), years, formatINRCompact(result.activeCorpus));

  const corpusDiff = result2.activeCorpus - result1.activeCorpus;
  const investedDiff = result2.totalInvested - result1.totalInvested;
  const profitDiff = result2.activeProfit - result1.activeProfit;
  const twoPlanHeadline =
    corpusDiff === 0
      ? t.compareTieHeadline
      : corpusDiff > 0
      ? t.compareWinnerHeadline(
          t.plan2Label,
          `+${formatINRCompact(corpusDiff)}`,
          `${investedDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(investedDiff))}`,
          `+${formatINRCompact(profitDiff)}`
        )
      : t.compareWinnerHeadline(
          t.plan1Label,
          `+${formatINRCompact(Math.abs(corpusDiff))}`,
          `${-investedDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(investedDiff))}`,
          `+${formatINRCompact(Math.abs(profitDiff))}`
        );

  const takeawaySentence = useMemo(() => {
    if (isCompareMode && entryMode === "sip") return twoPlanHeadline;
    return storyHeadlineText;
  }, [isCompareMode, entryMode, twoPlanHeadline, storyHeadlineText]);

  /* ============================================================================
     SYNC COMPLETE STORY, MATH STEPS & ADDITION LEDGER TO PDF, PNG & WHATSAPP
     ============================================================================ */
  const plan1Summary = `${formatINR(effectivePlan1.monthlySip)}/mo • ${effectivePlan1.stepUpPct}% step-up • ${effectivePlan1.annualReturn}% • ${effectivePlan1.years}y`;
  const plan2Summary = `${formatINR(plan2.monthlySip)}/mo • ${plan2.stepUpPct}% step-up • ${plan2.annualReturn}% • ${plan2.years}y`;

  useEffect(() => {
    const modeLabel =
      isCompareMode && entryMode === "sip"
        ? "Head-to-Head Plan Comparison"
        : entryMode === "goal"
        ? `Target Goal Plan (${formatINRCompact(targetGoal)})`
        : simMode === "montecarlo"
        ? t.modeMonteCarlo
        : simMode === "historical"
        ? t.modeHistorical
        : t.modeStandard;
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

// Inside SipCalculator.jsx -> useEffect -> replace storyChapters definition:
    const storyChapters =
      isCompareMode && entryMode === "sip"
        ? [
            {
              tag: "Plan 1 • Baseline",
              title: "Projected Corpus",
              amount: formatINRCompact(result1.activeCorpus),
              body: `${formatINR(effectivePlan1.monthlySip)}/mo (${effectivePlan1.stepUpPct}% step-up, ${effectivePlan1.years}y) • Invested ${formatINRCompact(result1.totalInvested)} (${result1.multiplier}x)`,
            },
            {
              tag: "Plan 2 • Alternative",
              title: "Projected Corpus",
              amount: formatINRCompact(result2.activeCorpus),
              body: `${formatINR(plan2.monthlySip)}/mo (${plan2.stepUpPct}% step-up, ${plan2.years}y) • Invested ${formatINRCompact(result2.totalInvested)} (${result2.multiplier}x)`,
            },
            {
              tag: "Net Advantage",
              title: corpusDiff >= 0 ? "Plan 2 Leads By" : "Plan 1 Leads By",
              amount: `${corpusDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(corpusDiff))}`,
              body:
                corpusDiff === 0
                  ? "Identical projected outcomes across both plans."
                  : `Builds ${formatINRCompact(Math.abs(corpusDiff))} more final wealth over the horizon.`,
            },
          ]
        : [
            {
              tag: t.step1Tag,
              title: t.step1Title,
              amount: formatINRCompact(result.totalInvested),
              body: t.step1Desc(
                formatINR(monthlySip),
                years,
                stepUpPct,
                formatINR(result.finalMonthlySip),
                formatINR(result.averageMonthlySip)
              ),
            },
            {
              tag: t.step2Tag,
              title: t.step2Title,
              amount: `+${formatINRCompact(result.activeProfit)}`,
              body: t.step2Desc(
                result.crossoverYear,
                result.crossoverRow ? formatINRCompact(result.crossoverRow.annualGain) : null,
                result.crossoverRow ? formatINRCompact(result.crossoverRow.yearInvested) : null,
                formatINRCompact(result.finalYearAnnualGain)
              ),
            },
            {
              tag: t.step3Tag,
              title: t.step3Title,
              amount: formatINRCompact(result.activeCorpus),
              body: t.step3Desc(
                result.multiplier,
                formatINRCompact(result.inflationAdjustedValue),
                inflationRate,
                isPost,
                formatINRCompact(result.mfTaxAmount)
              ),
            },
          ];

    const extraNotes = [];
    if (isPost) {
      extraNotes.push(
        `Tax Breakdown: Pre-Tax ${formatINRCompact(result.futureValue)} − ${
          years > 1 ? "12.5% LTCG" : "20% STCG"
        } Tax (${formatINR(result.mfTaxAmount)}) = Net In-Hand ${formatINRCompact(result.postTaxValue)}.`
      );
    }
    if (showComparison) {
      extraNotes.push(
        `Bank FD (@ ${fdRate}%, ${taxSlab}% tax slab): ${formatINRCompact(result.fdFutureValue)} post-tax vs. Mutual Fund ${formatINRCompact(
          result.postTaxValue
        )} (${result.sipOverFdEdge >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(result.sipOverFdEdge))} SIP Advantage).`
      );
    }
    if (simMode === "montecarlo" && entryMode === "sip" && result.mcDetails) {
      extraNotes.push(
        `1,000-Scenario Range: Good (P75) ${formatINRCompact(
          isPost ? result.mcDetails.optimisticPostTax : result.mcDetails.optimisticFinal
        )} | Expected (P50) ${formatINRCompact(result.activeCorpus)} | Weak (P25) ${formatINRCompact(
          isPost ? result.mcDetails.pessimisticPostTax : result.mcDetails.pessimisticFinal
        )}.`
      );
    }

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

    // Opening + SIP Added + Profit = Closing table for Print PDF so every row adds across cleanly
    const fullTable =
      isCompareMode && entryMode === "sip"
        ? {
            title: "Side-by-Side Plan Comparison Breakdown",
            headers: ["Metric", t.plan1Label, t.plan2Label, "Difference"],
            rows: [
              { cells: ["Plan Setup", plan1Summary, plan2Summary, "—"] },
              {
                cells: [
                  t.investedLabel,
                  formatINRCompact(result1.totalInvested),
                  formatINRCompact(result2.totalInvested),
                  `${investedDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(investedDiff))}`,
                ],
              },
              {
                cells: [
                  isPost ? t.profitLabelPost : t.profitLabelPre,
                  `+${formatINRCompact(result1.activeProfit)}`,
                  `+${formatINRCompact(result2.activeProfit)}`,
                  `${profitDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(profitDiff))}`,
                ],
              },
              {
                highlight: true,
                cells: [
                  isPost ? t.heroTitlePost : t.heroTitlePre,
                  `${formatINRCompact(result1.activeCorpus)} (${result1.multiplier}x)`,
                  `${formatINRCompact(result2.activeCorpus)} (${result2.multiplier}x)`,
                  `${corpusDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(corpusDiff))}`,
                ],
              },
              {
                cells: [
                  `Today's Value (@ ${inflationRate}% inf.)`,
                  formatINRCompact(result1.inflationAdjustedValue),
                  formatINRCompact(result2.inflationAdjustedValue),
                  "—",
                ],
              },
            ],
          }
        : simMode === "montecarlo"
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
            title: "Year-by-Year Addition Ledger (Opening + SIP Added + Profit = Closing)",
            headers: [t.colYear, "Opening", "+ SIP Added", "+ Profit Earned", "Total Invested", "= Closing"],
            rows: result.yearlySchedule.map((row, idx, arr) => {
              const opening = idx === 0 ? 0 : (arr[idx - 1].displayEnd || 0);
              return {
                highlight: row.year === result.crossoverYear,
                cells: [
                  `${t.yrShort} ${row.year}${row.year === result.crossoverYear ? " ★" : ""}`,
                  formatINRCompact(opening),
                  `+${formatINRCompact(row.yearInvested)}`,
                  `+${formatINRCompact(row.annualGain)}`,
                  formatINRCompact(row.totalInvested),
                  formatINRCompact(row.displayEnd),
                ],
              };
            }),
          };

    const assumptions =
      isCompareMode && entryMode === "sip"
        ? [
            { label: "Plan 1 SIP", value: `${formatINR(effectivePlan1.monthlySip)}/mo (${effectivePlan1.stepUpPct}%)` },
            { label: "Plan 2 SIP", value: `${formatINR(plan2.monthlySip)}/mo (${plan2.stepUpPct}%)` },
            { label: "Horizon", value: `${effectivePlan1.years}y vs ${plan2.years}y` },
            { label: "Tax Mode", value: isPost ? "Post-Tax (LTCG)" : "Pre-Tax" },
          ]
        : entryMode === "goal"
        ? [
            { label: t.targetGoalLabel, value: formatINRCompact(targetGoal) },
            { label: "Required Starting SIP", value: `${formatINR(monthlySip)}/mo` },
            { label: "Expected Return", value: `${annualReturn}% p.a.` },
            { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
          ]
        : [
            { label: t.waSip, value: formatINR(monthlySip) },
            { label: "Annual Step-Up", value: `${stepUpPct}% / yr` },
            {
              label: simMode === "historical" ? "Cycle" : "Expected Return",
              value: simMode === "historical" ? modeLabel : `${annualReturn}% p.a.`,
            },
            { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
          ];

    const highlights =
      isCompareMode && entryMode === "sip"
        ? [
            {
              label: t.plan1Label,
              sub: `Invested ${formatINRCompact(result1.totalInvested)} • ${result1.multiplier}x`,
              value: formatINRCompact(result1.activeCorpus),
              isHero: corpusDiff < 0,
            },
            {
              label: t.plan2Label,
              sub: `Invested ${formatINRCompact(result2.totalInvested)} • ${result2.multiplier}x`,
              value: formatINRCompact(result2.activeCorpus),
              isHero: corpusDiff >= 0,
            },
            {
              label: "Wealth Difference",
              sub: corpusDiff >= 0 ? "Plan 2 leads Plan 1" : "Plan 1 leads Plan 2",
              value: `${corpusDiff >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(corpusDiff))}`,
              isHero: true,
            },
          ]
        : entryMode === "goal"
        ? [
            {
              label: t.investedLabel,
              sub: `${investedRatio}% of target goal`,
              value: formatINRCompact(result.totalInvested),
            },
            {
              label: isPost ? t.profitLabelPost : t.profitLabelPre,
              sub: `${profitRatio}% compounding gain`,
              value: `+${formatINRCompact(result.activeProfit)}`,
            },
            {
              label: t.goalSeekHeroBadge,
              sub: `To reach ${formatINRCompact(targetGoal)} in ${years} yrs`,
              value: `${formatINR(monthlySip)}/mo`,
              isHero: true,
            },
          ]
        : [
            {
              label: t.investedLabel,
              sub: `${investedRatio}% of corpus`,
              value: formatINRCompact(result.totalInvested),
            },
            {
              label: isPost ? t.profitLabelPost : t.profitLabelPre,
              sub: `${profitRatio}% compounding gain`,
              value: `+${formatINRCompact(result.activeProfit)}`,
            },
            {
              label: isPost ? t.heroTitlePost : t.heroTitlePre,
              sub: `${result.multiplier}x wealth multiple`,
              value: formatINRCompact(result.activeCorpus),
              isHero: true,
            },
          ];

    const printChart =
      isCompareMode && entryMode === "sip"
        ? {
            mode: "compare",
            data: twoPlanChartData,
            showFd: false,
            crossoverYear: null,
            labels: {
              chartTitle: t.compareChartTitle,
              plan1: t.plan1Label,
              plan2: t.plan2Label,
            },
          }
        : {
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
          };

    // Inside SipCalculator.jsx -> useEffect -> right before onSummaryChange({...})
    const taxBridgeSummary = [
      `Pre-Tax: ${formatINRCompact(result.futureValue)}`,
      years > 1
        ? `12.5% LTCG Tax (above ₹1.25L): -${formatINR(result.mfTaxAmount)}`
        : `20% STCG Tax: -${formatINR(result.mfTaxAmount)}`,
      `Net In-Hand: ${formatINRCompact(result.postTaxValue)}`,
      `Today's Value (@ ${inflationRate}% inf.): ${formatINRCompact(result.inflationAdjustedValue)}`,
    ].join("   •   ");

    onSummaryChange({
      title: isCompareMode && entryMode === "sip" ? "SIP Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${modeLabel}`,
      takeaway: takeawaySentence,
      storyChapters,
      taxBridgeSummary,
      printExtraNote: extraNotes.filter((n) => !n.startsWith("Tax Breakdown:")).join("  |  "),
      whatsappText: text,
      assumptions,
      highlights,
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart,
      milestones,
      disclaimer: t.waDisclaimer,
    });

    onSummaryChange({
      title: isCompareMode && entryMode === "sip" ? "SIP Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${modeLabel}`,
      takeaway: takeawaySentence,
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote: extraNotes.join("  |  "),
      whatsappText: text,
      assumptions,
      highlights,
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart,
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName,
    monthlySip,
    annualReturn,
    years,
    stepUpPct,
    simMode,
    taxView,
    entryMode,
    targetGoal,
    showComparison,
    fdRate,
    taxSlab,
    inflationRate,
    result,
    result1,
    result2,
    effectivePlan1,
    plan2,
    plan1Summary,
    plan2Summary,
    twoPlanChartData,
    corpusDiff,
    investedDiff,
    profitDiff,
    isCompareMode,
    investedRatio,
    profitRatio,
    advisoryInsights,
    takeawaySentence,
    unifiedStoryProof,
    t,
    onSummaryChange,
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
        { label: t.legendInvested, textClass: "text-slate-600 dark:text-zinc-300", dotClass: "bg-slate-400" },
        ...(showComparison ? [{ label: t.legendFdPost, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" }] : []),
      ];

  const scrollToHero = () => {
    heroAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderModeSwitcher = () => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <SegmentedTabs
        value={entryMode}
        onChange={(val) => {
          setEntryMode(val);
          if (val === "goal") setIsCompareMode(false);
        }}
        className="w-full sm:w-auto"
        options={[
          { value: "sip", label: t.calcBySip },
          { value: "goal", label: t.calcByGoal, icon: Target },
        ]}
      />

      {entryMode === "sip" && (
        <button
          type="button"
          onClick={() => {
            setIsCompareMode((prev) => !prev);
            setActivePlanSlot(1);
          }}
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs sm:text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            isCompareMode
              ? "bg-slate-800 dark:bg-zinc-100 text-white dark:text-zinc-950"
              : "text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-400/[0.08]"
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
      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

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
          className="w-full text-left rounded-xl bg-white/95 dark:bg-[#141418]/95 backdrop-blur-md border border-slate-300/90 dark:border-white/[0.11] px-3 py-2 shadow-lg shadow-slate-900/10 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] flex items-center justify-between gap-2.5 tabular-nums cursor-pointer active:scale-[0.99]"
        >
          {isCompareMode && entryMode === "sip" ? (
            <>
              <div className="min-w-0 flex items-center gap-3">
                <div>
                  <div className="text-[9px] font-bold uppercase text-indigo-600 dark:text-indigo-400">Plan 1</div>
                  <div className="text-sm font-black text-slate-900 dark:text-zinc-100 leading-tight">{formatINRCompact(result1.activeCorpus)}</div>
                </div>
                <span className="text-[10px] font-bold text-slate-400">vs</span>
                <div>
                  <div className="text-[9px] font-bold uppercase text-sky-600 dark:text-sky-400">Plan 2</div>
                  <div className="text-sm font-black text-slate-900 dark:text-zinc-100 leading-tight">{formatINRCompact(result2.activeCorpus)}</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] px-2 py-1 rounded-md shrink-0">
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
                <div className="text-base font-black text-slate-900 dark:text-zinc-100 leading-tight truncate">
                  {entryMode === "goal" ? `${formatINR(monthlySip)}/mo` : formatINRCompact(result.activeCorpus)}
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-right shrink-0">
                <div>
                  <div className="text-[9px] text-slate-500 dark:text-zinc-400 uppercase">{t.investedLabel}</div>
                  <div className="text-[11px] font-bold text-slate-800 dark:text-zinc-200">{formatINRCompact(result.totalInvested)}</div>
                </div>
                <div>
                  <div className="text-[9px] text-emerald-600 dark:text-emerald-400 uppercase">
                    {taxView === "post" ? t.profitLabelPost : t.profitLabelPre} ({result.multiplier}x)
                  </div>
                  <div className="text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">+{formatINRCompact(result.activeProfit)}</div>
                </div>
                <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-300 flex items-center justify-center">
                  <ArrowUp size={12} />
                </span>
              </div>
            </>
          )}
        </button>
      </div>

      <div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-y-5 xl:gap-x-8 items-start">
          <aside className="xl:col-span-5 xl:sticky xl:top-24 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            {renderModeSwitcher()}

            {/* Mobile-only flat live summary above sliders for instant feedback without scrolling */}
            <div className="xl:hidden pb-3 pt-0.5 border-b border-slate-200/80 dark:border-white/[0.08] space-y-1.5 tabular-nums">
              {isCompareMode && entryMode === "sip" ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">Plan 1</div>
                      <div className="text-lg font-black text-slate-900 dark:text-zinc-100">{formatINRCompact(result1.activeCorpus)}</div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400">vs</span>
                    <div>
                      <div className="text-[10px] font-bold uppercase text-sky-600 dark:text-sky-400">Plan 2</div>
                      <div className="text-lg font-black text-slate-900 dark:text-zinc-100">{formatINRCompact(result2.activeCorpus)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={scrollToHero}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 shrink-0 cursor-pointer py-1"
                  >
                    <span>Breakdown</span>
                    <ArrowUp size={12} className="rotate-180" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400 truncate">
                      {entryMode === "goal" ? t.goalSeekHeroBadge : taxView === "post" ? t.heroTitlePost : t.heroTitlePre} ({years} {t.yearsUnit})
                    </span>
                    <button
                      type="button"
                      onClick={scrollToHero}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 dark:text-sky-300 shrink-0 cursor-pointer"
                    >
                      <span>Breakdown</span>
                      <ArrowUp size={11} className="rotate-180" />
                    </button>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
                        {entryMode === "goal" ? `${formatINR(monthlySip)}/mo` : formatINRCompact(result.activeCorpus)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        <Zap size={10} />
                        {result.multiplier}x
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-500 dark:text-zinc-400">
                        {t.investedLabel}: <strong className="text-slate-800 dark:text-zinc-200">{formatINRCompact(result.totalInvested)}</strong>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                        +{formatINRCompact(result.activeProfit)}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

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

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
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

              {simMode === "historical" && entryMode === "sip" ? (
                <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-100 block">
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

              {(showStepUpPanel || stepUpPct > 0) && (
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
                          formatINR(monthlySip),
                          formatINR(result.finalMonthlySip),
                          years,
                          formatINRCompact(result.stepUpExtraWealth)
                        )
                      : t.stepUpZeroHint
                  }
                />
              )}

              {(showSimModelPanel || simMode !== "standard") && entryMode === "sip" && (
                <div className="py-3 sm:py-3.5 px-0.5 space-y-2.5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-100">
                        {t.simModelLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowSimTip((prev) => !prev)}
                        title={
                          simMode === "montecarlo"
                            ? t.modeHintMonteCarlo
                            : simMode === "historical"
                            ? t.modeHintHistorical
                            : t.modeHintStandard
                        }
                        aria-label={t.simModelLabel}
                        className={`transition-colors cursor-pointer p-0.5 -m-0.5 rounded ${
                          showSimTip ? "text-sky-600 dark:text-sky-400" : "text-slate-400 hover:text-sky-600"
                        }`}
                      >
                        <HelpCircle size={13} />
                      </button>
                    </div>
                    {showSimTip && (
                      <p className="text-[11px] text-slate-500 dark:text-zinc-300 leading-snug pb-0.5">
                        {simMode === "montecarlo"
                          ? t.modeHintMonteCarlo
                          : simMode === "historical"
                          ? t.modeHintHistorical
                          : t.modeHintStandard}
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

                  {simMode === "montecarlo" && (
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
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {t.addonsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !(showStepUpPanel || stepUpPct > 0);
                    setShowStepUpPanel(next);
                    updateCurrentPlan({ stepUpPct: next ? stepUpPct || 10 : 0 });
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs sm:text-[11px] font-bold border transition-all cursor-pointer ${
                    showStepUpPanel || stepUpPct > 0
                      ? "bg-sky-600 text-white border-sky-600"
                      : "bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-sky-400"
                  }`}
                >
                  {showStepUpPanel || stepUpPct > 0 ? <Check size={11} /> : <Plus size={11} />}
                  <span>{t.addonStepUp}</span>
                </button>

                {entryMode === "sip" && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !(showSimModelPanel || simMode !== "standard");
                      setShowSimModelPanel(next);
                      if (!next) updateCurrentPlan({ simMode: "standard" });
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs sm:text-[11px] font-bold border transition-all cursor-pointer ${
                      showSimModelPanel || simMode !== "standard"
                        ? "bg-sky-600 text-white border-sky-600"
                        : "bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-sky-400"
                    }`}
                  >
                    {showSimModelPanel || simMode !== "standard" ? <Check size={11} /> : <Plus size={11} />}
                    <span>{t.addonSimModel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowComparison((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-3 py-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs sm:text-[11px] font-bold border transition-all cursor-pointer ${
                    showComparison
                      ? "bg-sky-600 text-white border-sky-600"
                      : "bg-slate-50 dark:bg-white/[0.04] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1] hover:border-sky-400"
                  }`}
                >
                  {showComparison ? <Check size={11} /> : <Plus size={11} />}
                  <span>{t.addonFd}</span>
                </button>
              </div>

              {showComparison && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-2 pt-2 animate-in fade-in duration-150">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1 truncate">{t.fdRateLabel}</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step={0.25}
                      value={fdRate}
                      onChange={(e) => setFdRate(Number(e.target.value))}
                      className="w-full px-2.5 sm:px-2 py-2 sm:py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-base sm:text-xs font-bold outline-none tabular-nums"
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
                      className="w-full px-2.5 sm:px-2 py-2 sm:py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-base sm:text-xs font-bold outline-none tabular-nums"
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

          <div ref={heroAnchorRef} className="xl:col-span-7 space-y-6 min-w-0 pt-5 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 scroll-mt-4">

            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                <Sparkles size={13} className="text-sky-600 dark:text-sky-400" />
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700 dark:text-sky-400">
                  {isCompareMode && entryMode === "sip" ? t.compareStoryTitle : t.storyBadge}
                </span>
              </div>
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            {isCompareMode && entryMode === "sip" ? (
              <section className="space-y-4">
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                    {twoPlanHeadline}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    {taxView === "post"
                      ? `Showing Net In-Hand wealth after deducting 12.5% LTCG tax (Plan 1 Tax: ${formatINRCompact(result1.mfTaxAmount)} | Plan 2 Tax: ${formatINRCompact(result2.mfTaxAmount)}).`
                      : "Showing pre-tax maturity figures across both plans. Click any plan card below to edit its sliders."}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 tabular-nums">
                  {[
                    {
                      slot: 1,
                      name: t.plan1Label,
                      summary: plan1Summary,
                      res: result1,
                      isWinner: corpusDiff < 0,
                      accentBorder: activePlanSlot === 1 ? "border-indigo-500 ring-2 ring-indigo-500/15" : "border-slate-200 dark:border-white/[0.1]",
                      badgeColor: "text-indigo-700 dark:text-indigo-300",
                    },
                    {
                      slot: 2,
                      name: t.plan2Label,
                      summary: plan2Summary,
                      res: result2,
                      isWinner: corpusDiff > 0,
                      accentBorder: activePlanSlot === 2 ? "border-sky-500 ring-2 ring-sky-500/15" : "border-slate-200 dark:border-white/[0.1]",
                      badgeColor: "text-sky-700 dark:text-sky-300",
                    },
                  ].map((p) => (
                    <div
                      key={p.slot}
                      onClick={() => setActivePlanSlot(p.slot)}
                      className={`rounded-xl bg-slate-50/70 dark:bg-white/[0.03] border p-4 space-y-3 cursor-pointer transition-all ${p.accentBorder}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-extrabold uppercase tracking-wider ${p.badgeColor}`}>
                          {p.name}
                        </span>
                        {p.isWinner && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            <Trophy size={10} />
                            Higher Wealth
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">{p.summary}</p>

                      <div className="pt-1 border-t border-slate-200/80 dark:border-white/[0.08]">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          {taxView === "post" ? t.heroTitlePost : t.heroTitlePre}
                        </div>
                        <div className="text-2xl font-black text-slate-950 dark:text-white mt-0.5">
                          {formatINRCompact(p.res.activeCorpus)}
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 ml-2">
                            ({p.res.multiplier}x)
                          </span>
                        </div>
                        {taxView === "post" && (
                          <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 mt-0.5">
                            Pre-Tax {formatINRCompact(p.res.futureValue)} − LTCG Tax {formatINRCompact(p.res.mfTaxAmount)}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.08] text-[11px]">
                        <div>
                          <span className="text-slate-400 block text-[10px]">{t.investedLabel}</span>
                          <strong className="text-slate-800 dark:text-zinc-200">{formatINRCompact(p.res.totalInvested)}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">
                            {taxView === "post" ? t.profitLabelPost : t.profitLabelPre}
                          </span>
                          <strong className="text-emerald-600 dark:text-emerald-400">+{formatINRCompact(p.res.activeProfit)}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Today's Value</span>
                          <strong className="text-slate-800 dark:text-zinc-200">{formatINRCompact(p.res.inflationAdjustedValue)}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : (
              <>
                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-slate-600 dark:text-zinc-300 leading-snug">
                        {storyHeadlineText}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-2.5 pt-0.5 tabular-nums">
                        <span className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
                          {entryMode === "goal" ? `${formatINR(monthlySip)}/mo` : formatINRCompact(result.activeCorpus)}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                          <Zap size={12} />
                          {result.multiplier}x growth
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowStoryMathModal(true)}
                      className="w-full sm:w-auto self-start sm:self-end inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-lg text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-400/[0.08] hover:bg-sky-100 dark:hover:bg-sky-400/[0.15] border border-sky-200/80 dark:border-sky-400/25 transition-colors cursor-pointer shrink-0"
                    >
                      <Calculator size={14} />
                      <span>{t.howMathWorksBtn}</span>
                    </button>
                  </div>

                  {taxView === "post" && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded-lg bg-amber-50/80 dark:bg-amber-400/[0.08] border border-amber-200/80 dark:border-amber-400/25 text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1 font-extrabold text-amber-800 dark:text-amber-300">
                        <Receipt size={13} />
                        Tax Breakdown:
                      </span>
                      <span className="text-slate-700 dark:text-zinc-200">
                        Pre-Tax Corpus <strong>{formatINRCompact(result.futureValue)}</strong>
                      </span>
                      <span className="text-rose-600 dark:text-rose-400 font-bold">
                        − {years > 1 ? "12.5% LTCG" : "20% STCG"} Tax <strong>{formatINR(result.mfTaxAmount)}</strong>
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-300 font-extrabold">
                        = Net In-Hand {formatINRCompact(result.postTaxValue)}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex p-0.5 border border-slate-200/80 dark:border-white/[0.08]">
                      <div
                        style={{ width: `${investedRatio}%` }}
                        className="h-full bg-slate-500 dark:bg-zinc-400 rounded-l-full transition-all duration-300"
                      />
                      <div
                        style={{ width: `${profitRatio}%` }}
                        className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-r-full transition-all duration-300"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between text-xs font-bold tabular-nums">
                      <span className="text-slate-600 dark:text-zinc-300">
                        {t.investedLabel}: <strong className="text-slate-900 dark:text-white">{formatINRCompact(result.totalInvested)}</strong> ({investedRatio}%)
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 text-right sm:text-left">
                        {taxView === "post" ? t.profitLabelPost : t.profitLabelPre}: <strong>+{formatINRCompact(result.activeProfit)}</strong> ({profitRatio}%)
                      </span>
                    </div>
                  </div>
                </section>

                <section className="relative pl-5 sm:pl-6 border-l-2 border-slate-200 dark:border-white/[0.12] space-y-4 py-1">
                  <div className="relative">
                    <span className="absolute -left-[27px] sm:-left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-slate-700 dark:bg-zinc-300 ring-4 ring-white dark:ring-[#121215]" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-400 block">
                          {t.step1Tag}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">{t.step1Title}</h4>
                      </div>
                      <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white tabular-nums">
                        {formatINRCompact(result.totalInvested)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {t.step1Desc(
                        formatINR(monthlySip),
                        years,
                        stepUpPct,
                        formatINR(result.finalMonthlySip),
                        formatINR(result.averageMonthlySip)
                      )}
                    </p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[27px] sm:-left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-[#121215]" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                          {t.step2Tag}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">{t.step2Title}</h4>
                      </div>
                      <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                        +{formatINRCompact(result.activeProfit)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                      {t.step2Desc(
                        result.crossoverYear,
                        result.crossoverRow ? formatINRCompact(result.crossoverRow.annualGain) : null,
                        result.crossoverRow ? formatINRCompact(result.crossoverRow.yearInvested) : null,
                        formatINRCompact(result.finalYearAnnualGain)
                      )}
                    </p>
                  </div>

                  <div className="relative">
                    <span className="absolute -left-[27px] sm:-left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-sky-500 ring-4 ring-white dark:ring-[#121215]" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                          {t.step3Tag}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-zinc-100">{t.step3Title}</h4>
                      </div>
                      <span className="text-base sm:text-lg font-black text-sky-700 dark:text-sky-300 tabular-nums">
                        {formatINRCompact(result.activeCorpus)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 mt-0.5 leading-relaxed">
                      {t.step3Desc(
                        result.multiplier,
                        formatINRCompact(result.inflationAdjustedValue),
                        inflationRate,
                        taxView === "post",
                        formatINRCompact(result.mfTaxAmount)
                      )}
                    </p>
                  </div>
                </section>
              </>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/[0.06] border-y border-slate-200 dark:border-white/[0.08] py-3">
              {advisoryInsights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="py-2.5 md:py-0 md:px-4 first:md:pl-0 last:md:pr-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                      <Icon size={13} />
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">{item.body}</p>
                  </div>
                );
              })}
            </div>

            <ScheduleViewerCard
              chartTitle={isCompareMode && entryMode === "sip" ? t.compareChartTitle : t.growthChartTitle}
              tableTitle={t.viewTable}
              subtitle={isCompareMode && entryMode === "sip" ? t.compareChartSub : t.growthChartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[215px] sm:h-[260px]">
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
                        content={
                          <CustomSimulationTooltip
                            t={t}
                            simMode={simMode}
                            showComparison={showComparison}
                            isCompareMode={isCompareMode && entryMode === "sip"}
                          />
                        }
                      />
                      {!(isCompareMode && entryMode === "sip") && result.crossoverYear && (
                        <ReferenceLine
                          x={result.crossoverYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{
                            value: t.crossoverMarkerLabel(result.crossoverYear),
                            position: "top",
                            fill: "#0284c7",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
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
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.crossoverYear)}
                  </div>

                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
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
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isCrossover = row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className={isCrossover ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}>
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                                {t.yrShort} {row.year}{isCrossover ? " ★" : ""}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">
                                {formatINRCompact(row.monthlySip)}/mo
                              </span>
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300 font-medium">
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
                                  <span className="font-extrabold text-slate-900 dark:text-zinc-100 block">{formatINRCompact(row.displayEnd)}</span>
                                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">{row.displayMultiple}x</span>
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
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
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isCrossover = row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className={isCrossover ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINR(row.monthlySip)}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.totalInvested)}</td>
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

            {showComparison && (
              <FdBenchmarkCards
                fdRate={fdRate}
                taxSlab={taxSlab}
                inflationRate={inflationRate}
                result={result}
              />
            )}

            {simMode === "montecarlo" && entryMode === "sip" && result.mcDetails && (
              <div className="pl-3.5 border-l-2 border-indigo-500 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 dark:text-indigo-300">
                  <Sigma size={14} />
                  <span>{t.mcProofTitle}</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {t.mcFormulaLine(annualReturn, volatility, years, result.mcDetails.profitProbabilityPct)}
                </p>
                <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-white/[0.06] border-y border-slate-200 dark:border-white/[0.08] py-2 tabular-nums">
                  {[
                    { title: t.mcP75Title, val: taxView === "post" ? result.mcDetails.optimisticPostTax : result.mcDetails.optimisticFinal, cagr: result.mcDetails.p75Cagr, text: "text-emerald-600" },
                    { title: t.mcP50Title, val: taxView === "post" ? result.mcDetails.expectedPostTax : result.mcDetails.expectedFinal, cagr: result.mcDetails.p50Cagr, text: "text-indigo-600" },
                    { title: t.mcP25Title, val: taxView === "post" ? result.mcDetails.pessimisticPostTax : result.mcDetails.pessimisticFinal, cagr: result.mcDetails.p25Cagr, text: "text-amber-600" },
                  ].map((c) => (
                    <div key={c.title} className="px-2 sm:px-3 first:pl-0 last:pr-0 min-w-0">
                      <span className={`text-[10px] font-bold ${c.text} block leading-tight`}>{c.title}</span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-zinc-100 block mt-0.5">{formatINRCompact(c.val)}</span>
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