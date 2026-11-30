import React, { useState, useMemo, useEffect } from "react";
import {
  Compass,
  Target,
  GraduationCap,
  Heart,
  Home,
  Car,
  Plane,
  CheckCircle2,
  Scale,
  X,
  Lightbulb,
  TrendingUp,
  Wallet,
  CreditCard,
  ArrowLeft,
  ArrowRight,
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
  SegmentedTabs,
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
  {
    id: "custom-corpus",
    icon: Target,
    defaultCost: 10000000,
    defaultYears: 15,
    defaultInflation: 0,
    defaultReturn: 12,
    supportsEmi: false,
    defaultFundingMode: "full",
    defaultLoanYears: 5,
    defaultLoanRate: 9.0,
    badgeClass:
      "bg-sky-50 text-sky-600 border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30",
    names: { en: "Target Corpus", hi: "टारगेट फंड", gu: "ટાર્ગેટ ફંડ" },
    descs: {
      en: "Round wealth milestone (₹1 Cr, ₹5 Cr) with 0% inflation.",
      hi: "सीधा वेल्थ लक्ष्य (₹1 Cr, ₹5 Cr) बिना महंगाई समायोजन के।",
      gu: "સીધું વેલ્થ લક્ષ્ય (₹1 Cr, ₹5 Cr) 0% મોંઘવારી સાથે.",
    },
  },
  {
    id: "education",
    icon: GraduationCap,
    defaultCost: 2500000,
    defaultYears: 15,
    defaultInflation: 10,
    defaultReturn: 12,
    supportsEmi: true,
    defaultFundingMode: "full",
    defaultLoanYears: 7,
    defaultLoanRate: 9.5,
    badgeClass:
      "bg-violet-50 text-violet-600 border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/30",
    names: { en: "Child Education", hi: "उच्च शिक्षा", gu: "ઉચ્ચ શિક્ષણ" },
    descs: {
      en: "College & overseas degrees (~10% education inflation + optional loan).",
      hi: "कॉलेज और उच्च शिक्षा (~10% महंगाई + एजुकेशन लोन विकल्प)।",
      gu: "કોલેજ અને ઉચ્ચ શિક્ષણ (~10% મોંઘવારી + એજ્યુકેશન લોન વિકલ્પ).",
    },
  },
  {
    id: "home",
    icon: Home,
    defaultCost: 7500000,
    defaultYears: 7,
    defaultInflation: 7,
    defaultReturn: 11.5,
    supportsEmi: true,
    defaultFundingMode: "emi",
    defaultLoanYears: 15,
    defaultLoanRate: 8.75,
    badgeClass:
      "bg-emerald-50 text-emerald-600 border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30",
    names: { en: "Dream Home", hi: "सपनों का घर", gu: "સપનાનું ઘર" },
    descs: {
      en: "100% upfront purchase or 20% down payment + Home Loan EMI draw.",
      hi: "पूरा भुगतान या 20% डाउन पेमेंट + होम लोन EMI निकासी।",
      gu: "પૂરું ચૂકવણું અથવા 20% ડાઉન પેમેન્ટ + હોમ લોન EMI ઉપાડ.",
    },
  },
  {
    id: "car",
    icon: Car,
    defaultCost: 1500000,
    defaultYears: 5,
    defaultInflation: 6,
    defaultReturn: 10.5,
    supportsEmi: true,
    defaultFundingMode: "emi",
    defaultLoanYears: 5,
    defaultLoanRate: 9.5,
    badgeClass:
      "bg-amber-50 text-amber-600 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30",
    names: { en: "Car Purchase", hi: "नई कार", gu: "નવી કાર" },
    descs: {
      en: "Buy outright in cash or fund down payment + Auto Loan EMIs via SWP.",
      hi: "नकद खरीद या डाउन पेमेंट + कार लोन EMI फंडिंग।",
      gu: "રોકડ ખરીદી અથવા ડાઉન પેમેન્ટ + કાર લોન EMI ફંડિંગ.",
    },
  },
  {
    id: "marriage",
    icon: Heart,
    defaultCost: 3000000,
    defaultYears: 18,
    defaultInflation: 8,
    defaultReturn: 12,
    supportsEmi: false,
    defaultFundingMode: "full",
    defaultLoanYears: 5,
    defaultLoanRate: 9.0,
    badgeClass:
      "bg-rose-50 text-rose-600 border-rose-200/80 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30",
    names: { en: "Child Marriage", hi: "शादी", gu: "લગ્ન" },
    descs: {
      en: "Debt-free wedding corpus adjusted for ~8% lifestyle inflation.",
      hi: "बिना कर्ज के शादी का फंड (~8% महंगाई समायोजित)।",
      gu: "દેવા વગર લગ્નનું ફંડ (~8% મોંઘવારી સમાયોજિત).",
    },
  },
  {
    id: "vacation",
    icon: Plane,
    defaultCost: 500000,
    defaultYears: 3,
    defaultInflation: 7,
    defaultReturn: 9.5,
    supportsEmi: false,
    defaultFundingMode: "full",
    defaultLoanYears: 3,
    defaultLoanRate: 9.0,
    badgeClass:
      "bg-cyan-50 text-cyan-700 border-cyan-200/80 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30",
    names: { en: "Family Vacation", hi: "वेकेशन", gu: "વેકેશન" },
    descs: {
      en: "International family holiday funded upfront without credit card debt.",
      hi: "बिना किसी कर्ज के परिवार की छुट्टियों के लिए एडवांस फंड।",
      gu: "કોઈપણ દેવા વગર પરિવારના પ્રવાસ માટે એડવાન્સ ફંડ.",
    },
  },
];

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    step1Title: "Step 1: What Goal Are You Planning For?",
    step1Subtitle:
      "Select a goal below to pre-load realistic inflation defaults and open the SIP & funding calculator.",
    emiSupportedTag: "Loan / EMI Option Available",
    lumpsumGoalTag: "One-Time Corpus Goal",
    changeGoalBtn: "Change Goal",
    payFullTab: "100% Full Payment",
    payEmiTab: "Down Payment + EMI Draw",
    downPaymentLabel: "Down Payment (%)",
    downPaymentTip: "Upfront down payment paid at goal year; remaining amount is financed via loan.",
    loanYearsLabel: "Loan Tenure (Yrs)",
    loanYearsTip: "Years over which monthly EMIs are drawn from your accumulated fund.",
    loanRateLabel: "Loan Interest (% p.a.)",
    loanRateTip: "Expected Home, Car, or Education Loan interest rate.",
    postGoalReturnLabel: "Fund Return During EMI (%)",
    postGoalReturnTip: "Conservative hybrid return earned on remaining fund while paying monthly EMIs.",
    todayCostLabel: "Goal / Asset Cost Today",
    todayCostTip: "Target wealth amount or asset price today (set 0% inflation for a nominal target).",
    yearsLabel: "Years Until Goal",
    yearsTip: "Accumulation years until you purchase the asset or reach the goal.",
    inflationLabel: "Annual Inflation (%)",
    inflationTip: "Set 0% for a fixed Target Corpus, or 6%–10% for inflation-adjusted life goals.",
    existingLabel: "Existing Savings Allocated",
    existingTip: "Current mutual fund balance or lumpsum earmarked for this goal today.",
    returnLabel: "Accumulation Return (% p.a.)",
    returnTip: "Equity mutual funds have averaged 11%–13% p.a. over 10+ years.",
    stepUpLabel: "Annual SIP Step-Up (%)",
    stepUpTip: "Start with a lower SIP today and increase yearly as income rises (0% = fixed).",
    stepUpLiveHint: (start, end, yrs) => `Scales ${start} → ${end}/mo by Yr ${yrs}`,
    stepUpZeroHint: "Constant monthly SIP (0% annual step-up)",
    resultHeader: "Goal & Target Corpus Roadmap",
    heroTitlePre: "Required Starting Monthly SIP",
    heroTitlePost: "Required SIP (Net Post-Tax Goal)",
    goalCoveredTitle: "Existing Savings Already Cover This Goal!",
    goalCoveredDesc: (fv) =>
      `Your allocated savings grow to ${fv}, covering the target requirement with zero extra SIP.`,
    todayCostCard: "Today's Cost",
    futureCostCard: "Future Goal Cost",
    corpusAtGoalCard: "Corpus Needed at Goal",
    inflationImpactCard: "Inflation Added",
    downPayAndEmiCard: "Down Pay + EMI",
    takeawayNominal: (target, yrs, reqSip, stepUp, totalOutflow, existing, isPost) =>
      existing > 0
        ? `With ${formatINRCompact(existing)} already allocated today, start a ${reqSip}/mo SIP${
            stepUp > 0 ? ` (+${stepUp}%/yr)` : ""
          } for ${yrs} yrs to reach ${target}${isPost ? " net post-tax" : ""}.`
        : `To build ${target}${
            isPost ? " net after LTCG tax" : ""
          } in ${yrs} yrs, start with ${reqSip}/mo${
            stepUp > 0 ? ` (+${stepUp}%/yr)` : ""
          } — contributing ${totalOutflow} while compounding builds the rest.`,
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `${goalName} costing ${todayCost} today grows to ${futureCost} in ${yrs} yrs (@ ${inf}% inf.). Start ${reqSip}/mo${
        stepUp > 0 ? ` (+${stepUp}%/yr)` : ""
      } to achieve 100%${isPost ? " net post-tax" : ""}.`,
    takeawayEmiMode: (
      goalName,
      futureCost,
      yrs,
      dpPct,
      dpAmt,
      emiAmt,
      loanYrs,
      corpusNeeded,
      reqSip,
      stepUp
    ) =>
      `For ${goalName} (future cost ${futureCost} in ${yrs} yrs): pay ${dpPct}% down (${dpAmt}) and let the remaining corpus fund ${emiAmt}/mo EMIs for ${loanYrs} yrs. You only need ${corpusNeeded} at Yr ${yrs} — requiring ${reqSip}/mo SIP${
        stepUp > 0 ? ` (+${stepUp}%/yr)` : ""
      }.`,
    insightInfTitle: "Inflation Impact",
    insightInfBody: (today, added, pct, inf) =>
      inf > 0
        ? `At ${inf}%/yr, inflation adds +${pct}% (+${added}) over ${today} today — why beating inflation matters.`
        : `0% inflation selected (nominal target). At 6% inflation, ${today} would need ${added} more in purchasing power.`,
    insightStepUpTitle: "Step-Up & EMI Relief",
    insightStepUpBody: (step, altSip, reqSip, isEmi, emiSavedCorpus) =>
      isEmi
        ? `Funding EMIs via SWP reduces the corpus needed at purchase by ${emiSavedCorpus} because remaining funds keep compounding!`
        : step > 0
        ? `Your ${step}% annual step-up lowers Year-1 SIP from ${altSip} to ${reqSip}/mo.`
        : `Adding a 10% annual step-up lowers your starting SIP down to ${altSip}/mo.`,
    insightCompTitle: "Compounding Share",
    insightCompBody: (profitPct, gain) =>
      `Market compounding contributes ${profitPct}% (${gain}) of your required goal corpus.`,
    chartTitle: "Path to Your Target Goal",
    chartSub: "Synced with your inflation, funding mode & tax settings",
    legendFund: "Projected Fund",
    legendInvested: "Total Put In",
    targetMarker: "Target Corpus",
    halfwayMarker: (yr) => `Yr ${yr}: 50% Funded`,
    goalYearMarker: (yr) => `Yr ${yr}: Goal & EMI Start`,
    viewChart: "Progress Chart",
    colSip: "Monthly Cashflow",
    colInvested: "Total Put In",
    colProfit: "Wealth Gain",
    colBalance: "Fund Value",
    colPct: "Goal %",
    tableInsightBanner: (yr, futureCost, isEmi, loanYrs) =>
      isEmi
        ? `Goal reached at Yr ${yr} (${futureCost} corpus needed), followed by ${loanYrs} yrs of automatic monthly EMI withdrawals.`
        : yr
        ? `Highlighted Row (Year ${yr}): Portfolio crosses 50% of your ${futureCost} target and accelerates.`
        : `Target Corpus: ${futureCost}`,
    metricReqSip: "Starting Monthly SIP",
    metricFutureCost: "Corpus Needed at Goal",
    metricOutflow: "Total SIP Put In",
    metricFinalCorpus: "Projected Fund at Goal",
    verdictBetter: (planName, sipDiff) =>
      `${planName} lowers your starting monthly SIP commitment by ${sipDiff}/mo.`,
    waIntro: (goalName) =>
      `Here is your personalized *${goalName} Action Plan* prepared by *Dalal Investments*:`,
    waTodayCost: "Today's Amount",
    waHorizon: "Time Horizon",
    waInflation: "Assumed Inflation",
    waFutureCost: "Future Goal / Asset Cost",
    waCorpusNeeded: "Corpus Needed at Goal",
    waReturn: "Accumulation Return",
    waReqSip: "Required Monthly SIP",
    waTotalOutflow: "Total SIP Put In",
    pdfTitle: (goalName) => `${goalName} — Wealth & Goal Action Plan`,
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    step1Title: "चरण 1: आप किस लक्ष्य के लिए योजना बना रहे हैं?",
    step1Subtitle:
      "महंगाई के सही अनुमान और SIP कैलकुलेटर खोलने के लिए नीचे अपना लक्ष्य चुनें।",
    emiSupportedTag: "लोन / EMI विकल्प उपलब्ध",
    lumpsumGoalTag: "एकमुश्त लक्ष्य",
    changeGoalBtn: "लक्ष्य बदलें",
    payFullTab: "100% पूरा भुगतान",
    payEmiTab: "डाउन पेमेंट + EMI निकासी",
    downPaymentLabel: "डाउन पेमेंट (%)",
    downPaymentTip: "खरीद के समय दिया जाने वाला शुरुआती भुगतान; बाकी राशि लोन से।",
    loanYearsLabel: "लोन अवधि (साल)",
    loanYearsTip: "जितने वर्षों तक फंड से मासिक EMI निकाली जाएगी।",
    loanRateLabel: "लोन ब्याज दर (% p.a.)",
    loanRateTip: "होम, कार या एजुकेशन लोन की अनुमानित ब्याज दर।",
    postGoalReturnLabel: "EMI के दौरान फंड रिटर्न (%)",
    postGoalReturnTip: "मासिक EMI देते समय बचे हुए फंड पर मिलने वाला रिटर्न।",
    todayCostLabel: "आज की राशि / कीमत",
    todayCostTip: "लक्ष्य राशि या संपत्ति की आज की कीमत (नॉमिनल टारगेट के लिए महंगाई 0% रखें)।",
    yearsLabel: "लक्ष्य तक समय (साल)",
    yearsTip: "खरीदारी या लक्ष्य पूरा होने तक के वर्ष।",
    inflationLabel: "सालाना महंगाई (%)",
    inflationTip: "सीधे टारगेट फंड के लिए 0% रखें, या जीवन के लक्ष्यों के लिए 6%–10% चुनें।",
    existingLabel: "मौजूदा बचत (वैकल्पिक)",
    existingTip: "इस लक्ष्य के लिए आज उपलब्ध मौजूदा बचत या म्यूचुअल फंड।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    stepUpLabel: "सालाना SIP स्टेप-अप (%)",
    stepUpTip: "आय बढ़ने के साथ हर साल मासिक SIP बढ़ाएं (0% = समान)।",
    stepUpLiveHint: (start, end, yrs) => `वर्ष ${yrs} तक ${start} → ${end}/माह`,
    stepUpZeroHint: "समान मासिक SIP (0% बढ़ोतरी)",
    resultHeader: "लक्ष्य और टारगेट फंड रोडमैप",
    heroTitlePre: "आवश्यक शुरुआती मासिक SIP",
    heroTitlePost: "आवश्यक SIP (पोस्ट-टैक्स लक्ष्य)",
    goalCoveredTitle: "मौजूदा बचत ही इस लक्ष्य के लिए पर्याप्त है!",
    goalCoveredDesc: (fv) =>
      `आपकी मौजूदा बचत बढ़कर ${fv} हो जाएगी, जिससे अतिरिक्त SIP की जरूरत नहीं।`,
    todayCostCard: "आज की कीमत",
    futureCostCard: "भविष्य की कीमत",
    corpusAtGoalCard: "लक्ष्य पर आवश्यक फंड",
    inflationImpactCard: "महंगाई का असर",
    downPayAndEmiCard: "डाउन पेमेंट + EMI",
    takeawayNominal: (target, yrs, reqSip, stepUp, totalOutflow, existing, isPost) =>
      existing > 0
        ? `आज ${formatINRCompact(existing)} की बचत के साथ, ${yrs} साल में ${target}${
            isPost ? " (टैक्स के बाद)" : ""
          } पाने के लिए ${reqSip}/माह${stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""} की SIP करें।`
        : `${yrs} साल में ${target}${
            isPost ? " (LTCG टैक्स के बाद)" : ""
          } बनाने के लिए ${reqSip}/माह${
            stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""
          } से शुरू करें — कुल निवेश ${totalOutflow} होगा।`,
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `आज ${todayCost} का '${goalName}' लक्ष्य ${yrs} साल बाद (${inf}% महंगाई पर) ${futureCost} होगा। ${reqSip}/माह${
        stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""
      } SIP से 100%${isPost ? " पोस्ट-टैक्स" : ""} लक्ष्य पूरा होगा।`,
    takeawayEmiMode: (
      goalName,
      futureCost,
      yrs,
      dpPct,
      dpAmt,
      emiAmt,
      loanYrs,
      corpusNeeded,
      reqSip,
      stepUp
    ) =>
      `'${goalName}' (भविष्य की कीमत ${futureCost}) के लिए: ${dpPct}% डाउन पेमेंट (${dpAmt}) दें और बाकी फंड से ${loanYrs} साल तक ${emiAmt}/माह की EMI भरें। वर्ष ${yrs} में केवल ${corpusNeeded} चाहिए — जिसके लिए ${reqSip}/माह SIP${
        stepUp > 0 ? ` (+${stepUp}%/वर्ष)` : ""
      } पर्याप्त है।`,
    insightInfTitle: "महंगाई का प्रभाव",
    insightInfBody: (today, added, pct, inf) =>
      inf > 0
        ? `${inf}% सालाना महंगाई आज की राशि (${today}) में +${pct}% (+${added}) जोड़ देती है।`
        : `0% महंगाई चुनी गई है (नॉमिनल टारगेट)। 6% महंगाई पर ${today} के लिए ${added} अतिरिक्त चाहिए।`,
    insightStepUpTitle: "स्टेप-अप और EMI राहत",
    insightStepUpBody: (step, altSip, reqSip, isEmi, emiSavedCorpus) =>
      isEmi
        ? `SWP से EMI भरने पर खरीद के समय आवश्यक फंड ${emiSavedCorpus} कम हो जाता है क्योंकि शेष राशि पर रिटर्न मिलता रहता है!`
        : step > 0
        ? `${step}% स्टेप-अप से शुरुआती SIP ${altSip} से घटकर ${reqSip}/माह रह जाती है।`
        : `10% स्टेप-अप जोड़ने से शुरुआती SIP घटकर ${altSip}/माह हो जाएगी।`,
    insightCompTitle: "कंपाउंडिंग हिस्सा",
    insightCompBody: (profitPct, gain) =>
      `बाजार कंपाउंडिंग से आपके भविष्य के फंड का ${profitPct}% (${gain}) हिस्सा बनता है।`,
    chartTitle: "लक्ष्य फंड निर्माण ग्राफ",
    chartSub: "महंगाई, भुगतान मोड और टैक्स सेटिंग्स के साथ सिंक",
    legendFund: "अनुमानित फंड",
    legendInvested: "कुल जमा पूंजी",
    targetMarker: "टारगेट लक्ष्य",
    halfwayMarker: (yr) => `वर्ष ${yr}: 50% पूर्ण`,
    goalYearMarker: (yr) => `वर्ष ${yr}: लक्ष्य और EMI शुरू`,
    viewChart: "प्रोग्रेस चार्ट",
    colSip: "मासिक कैशफ्लो",
    colInvested: "कुल जमा",
    colProfit: "वेल्थ लाभ",
    colBalance: "फंड वैल्यू",
    colPct: "लक्ष्य %",
    tableInsightBanner: (yr, futureCost, isEmi, loanYrs) =>
      isEmi
        ? `वर्ष ${yr} में लक्ष्य (${futureCost} आवश्यक), जिसके बाद ${loanYrs} साल तक मासिक EMI निकासी।`
        : yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): फंड ${futureCost} लक्ष्य का 50% पार कर लेता है।`
        : `टारगेट राशि: ${futureCost}`,
    metricReqSip: "शुरुआती मासिक SIP",
    metricFutureCost: "लक्ष्य पर आवश्यक फंड",
    metricOutflow: "कुल नया SIP निवेश",
    metricFinalCorpus: "अनुमानित अंतिम फंड",
    verdictBetter: (planName, sipDiff) =>
      `${planName} आपकी शुरुआती मासिक SIP को ${sipDiff}/माह कम करता है।`,
    waIntro: (goalName) =>
      `*Dalal Investments* की ओर से आपकी *${goalName} कार्ययोजना* नीचे प्रस्तुत है:`,
    waTodayCost: "आज की राशि",
    waHorizon: "समय अवधि",
    waInflation: "अनुमानित महंगाई",
    waFutureCost: "भविष्य की कीमत",
    waCorpusNeeded: "लक्ष्य पर आवश्यक फंड",
    waReturn: "अनुमानित रिटर्न",
    waReqSip: "आवश्यक मासिक SIP",
    waTotalOutflow: "कुल SIP निवेश",
    pdfTitle: (goalName) => `${goalName} — लक्ष्य और टारगेट फंड योजना`,
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    step1Title: "પગલું 1: તમે કયા લક્ષ્ય માટે આયોજન કરી રહ્યા છો?",
    step1Subtitle:
      "મોંઘવારીના યોગ્ય અંદાજ અને SIP કેલ્ક્યુલેટર ખોલવા માટે નીચે તમારું લક્ષ્ય પસંદ કરો.",
    emiSupportedTag: "લોન / EMI વિકલ્પ ઉપલબ્ધ",
    lumpsumGoalTag: "એકસાથે લક્ષ્ય",
    changeGoalBtn: "લક્ષ્ય બદલો",
    payFullTab: "100% પૂરું ચૂકવણું",
    payEmiTab: "ડાઉન પેમેન્ટ + EMI ઉપાડ",
    downPaymentLabel: "ડાઉન પેમેન્ટ (%)",
    downPaymentTip: "ખરીદી સમયે ચૂકવવાની શરૂઆતની રકમ; બાકીની રકમ લોન દ્વારા.",
    loanYearsLabel: "લોન સમયગાળો (વર્ષ)",
    loanYearsTip: "જેટલા વર્ષ સુધી ફંડમાંથી માસિક EMI ઉપાડવામાં આવશે.",
    loanRateLabel: "લોન વ્યાજ દર (% p.a.)",
    loanRateTip: "હોમ, કાર અથવા એજ્યુકેશન લોનનો અંદાજિત વ્યાજ દર.",
    postGoalReturnLabel: "EMI દરમિયાન ફંડ વળતર (%)",
    postGoalReturnTip: "માસિક EMI ચૂકવતી વખતે બાકીના ફંડ પર મળતું વળતર.",
    todayCostLabel: "આજની રકમ / કિંમત",
    todayCostTip: "લક્ષ્ય રકમ અથવા મિલકતની આજની કિંમત (નોમિનલ ટાર્ગેટ માટે મોંઘવારી 0% રાખો).",
    yearsLabel: "લક્ષ્ય સુધીનો સમય (વર્ષ)",
    yearsTip: "ખરીદી અથવા લક્ષ્ય પૂર્ણ થવા સુધીના વર્ષ.",
    inflationLabel: "વાર્ષિક મોંઘવારી (%)",
    inflationTip: "સીધા ટાર્ગેટ ફંડ માટે 0% રાખો, અથવા જીવનના લક્ષ્યો માટે 6%–10% પસંદ કરો.",
    existingLabel: "હાલની બચત (વૈકલ્પિક)",
    existingTip: "આ લક્ષ્ય માટે આજે ફાળવેલી હાલની બચત અથવા મ્યુચ્યુઅલ ફંડ.",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    stepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    stepUpTip: "આવક વધતા દર વર્ષે માસિક SIP વધારો (0% = એકસરખી).",
    stepUpLiveHint: (start, end, yrs) => `વર્ષ ${yrs} સુધીમાં ${start} → ${end}/માસ`,
    stepUpZeroHint: "એકસરખી માસિક SIP (0% વધારો)",
    resultHeader: "લક્ષ્ય અને ટાર્ગેટ ફંડ રોડમેપ",
    heroTitlePre: "જરૂરી શરૂઆતની માસિક SIP",
    heroTitlePost: "જરૂરી SIP (પોસ્ટ-ટેક્સ લક્ષ્ય)",
    goalCoveredTitle: "હાલની બચત જ આ લક્ષ્ય માટે પૂરતી છે!",
    goalCoveredDesc: (fv) =>
      `તમારી હાલની બચત વધીને ${fv} થઈ જશે, જેથી વધારાની SIP ની જરૂર નથી.`,
    todayCostCard: "આજની કિંમત",
    futureCostCard: "ભવિષ્યની કિંમત",
    corpusAtGoalCard: "લક્ષ્ય પર જરૂરી ફંડ",
    inflationImpactCard: "મોંઘવારીની અસર",
    downPayAndEmiCard: "ડાઉન પેમેન્ટ + EMI",
    takeawayNominal: (target, yrs, reqSip, stepUp, totalOutflow, existing, isPost) =>
      existing > 0
        ? `આજે ${formatINRCompact(existing)} ની બચત સાથે, ${yrs} વર્ષમાં ${target}${
            isPost ? " (ટેક્સ પછી)" : ""
          } મેળવવા ${reqSip}/માસ${stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""} ની SIP કરો.`
        : `${yrs} વર્ષમાં ${target}${
            isPost ? " (LTCG ટેક્સ પછી)" : ""
          } બનાવવા ${reqSip}/માસ${
            stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""
          } થી શરૂ કરો — કુલ રોકાણ ${totalOutflow} થશે.`,
    takeawaySentence: (goalName, todayCost, yrs, inf, futureCost, reqSip, stepUp, isPost) =>
      `આજે ${todayCost} નું '${goalName}' લક્ષ્ય ${yrs} વર્ષ પછી (${inf}% મોંઘવારી પર) ${futureCost} થશે. ${reqSip}/માસ${
        stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""
      } SIP થી 100%${isPost ? " પોસ્ટ-ટેક્સ" : ""} લક્ષ્ય પૂર્ણ થશે.`,
    takeawayEmiMode: (
      goalName,
      futureCost,
      yrs,
      dpPct,
      dpAmt,
      emiAmt,
      loanYrs,
      corpusNeeded,
      reqSip,
      stepUp
    ) =>
      `'${goalName}' (ભવિષ્યની કિંમત ${futureCost}) માટે: ${dpPct}% ડાઉન પેમેન્ટ (${dpAmt}) આપો અને બાકીના ફંડમાંથી ${loanYrs} વર્ષ સુધી ${emiAmt}/માસ ની EMI ભરો. વર્ષ ${yrs} માં ફક્ત ${corpusNeeded} જોઈએ — જેના માટે ${reqSip}/માસ SIP${
        stepUp > 0 ? ` (+${stepUp}%/વર્ષ)` : ""
      } પૂરતી છે.`,
    insightInfTitle: "મોંઘવારીની અસર",
    insightInfBody: (today, added, pct, inf) =>
      inf > 0
        ? `${inf}% વાર્ષિક મોંઘવારી આજની રકમ (${today}) માં +${pct}% (+${added}) ઉમેરી દે છે.`
        : `0% મોંઘવારી પસંદ કરેલ છે (નોમિનલ ટાર્ગેટ). 6% મોંઘવારી પર ${today} માટે ${added} વધારાના જોઈએ.`,
    insightStepUpTitle: "સ્ટેપ-અપ અને EMI રાહત",
    insightStepUpBody: (step, altSip, reqSip, isEmi, emiSavedCorpus) =>
      isEmi
        ? `SWP દ્વારા EMI ભરવાથી ખરીદી સમયે જરૂરી ફંડ ${emiSavedCorpus} ઘટી જાય છે કારણ કે બાકીની રકમ પર વળતર મળતું રહે છે!`
        : step > 0
        ? `${step}% સ્ટેપ-અપ થી શરૂઆતની SIP ${altSip} થી ઘટીને ${reqSip}/માસ થઈ જાય છે.`
        : `10% સ્ટેપ-અપ ઉમેરવાથી શરૂઆતની SIP ઘટીને ${altSip}/માસ થઈ જશે.`,
    insightCompTitle: "કમ્પાઉન્ડિંગ હિસ્સો",
    insightCompBody: (profitPct, gain) =>
      `બજાર કમ્પાઉન્ડિંગથી તમારા ભવિષ્યના ફંડનો ${profitPct}% (${gain}) હિસ્સો બને છે.`,
    chartTitle: "લક્ષ્ય ફંડ નિર્માણ ગ્રાફ",
    chartSub: "મોંઘવારી, ચુકવણી મોડ અને ટેક્સ સેટિંગ્સ સાથે સિંક",
    legendFund: "અંદાજિત ફંડ",
    legendInvested: "કુલ જમા મૂડી",
    targetMarker: "ટાર્ગેટ લક્ષ્ય",
    halfwayMarker: (yr) => `વર્ષ ${yr}: 50% પૂર્ણ`,
    goalYearMarker: (yr) => `વર્ષ ${yr}: લક્ષ્ય અને EMI શરૂ`,
    viewChart: "પ્રોગ્રેસ ચાર્ટ",
    colSip: "માસિક કેશફ્લો",
    colInvested: "કુલ જમા",
    colProfit: "વેલ્થ નફો",
    colBalance: "ફંડ મૂલ્ય",
    colPct: "લક્ષ્ય %",
    tableInsightBanner: (yr, futureCost, isEmi, loanYrs) =>
      isEmi
        ? `વર્ષ ${yr} માં લક્ષ્ય (${futureCost} જરૂરી), ત્યારબાદ ${loanYrs} વર્ષ સુધી માસિક EMI ઉપાડ.`
        : yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): ફંડ ${futureCost} લક્ષ્યના 50% પાર કરી લે છે.`
        : `ટાર્ગેટ રકમ: ${futureCost}`,
    metricReqSip: "શરૂઆતની માસિક SIP",
    metricFutureCost: "લક્ષ્ય પર જરૂરી ફંડ",
    metricOutflow: "કુલ નવું SIP રોકાણ",
    metricFinalCorpus: "અંદાજિત અંતિમ ફંડ",
    verdictBetter: (planName, sipDiff) =>
      `${planName} તમારી શરૂઆતની માસિક SIP ${sipDiff}/માસ ઘટાડે છે.`,
    waIntro: (goalName) =>
      `*Dalal Investments* તરફથી તમારી *${goalName} કાર્યયોજના* નીચે મુજબ છે:`,
    waTodayCost: "આજની રકમ",
    waHorizon: "સમયગાળો",
    waInflation: "અંદાજિત મોંઘવારી",
    waFutureCost: "ભવિષ્યની કિંમત",
    waCorpusNeeded: "લક્ષ્ય પર જરૂરી ફંડ",
    waReturn: "અંદાજિત વળતર",
    waReqSip: "જરૂરી માસિક SIP",
    waTotalOutflow: "કુલ SIP રોકાણ",
    pdfTitle: (goalName) => `${goalName} — લક્ષ્ય અને ટાર્ગેટ ફંડ યોજના`,
  },
};

const DEFAULT_PLAN_1 = {
  selectedGoalId: "custom-corpus",
  todayCost: 10000000,
  years: 15,
  inflationRate: 0,
  existingSavings: 0,
  annualReturn: 12,
  stepUpPct: 10,
  fundingMode: "full", // 'full' | 'emi'
  downPaymentPct: 20,
  loanYears: 15,
  loanRatePct: 8.75,
  postGoalReturnPct: 9.5,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, stepUpPct: 0 };

function computeMonthlyEmi(principal, annualRatePct, tenureYears) {
  const p = Math.max(0, principal);
  const n = Math.max(1, Math.round(tenureYears * 12));
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (p === 0) return 0;
  if (r === 0) return Math.round(p / n);
  const factor = Math.pow(1 + r, n);
  return Math.round((p * r * factor) / (factor - 1));
}

function evaluateGoalPlan(plan, taxView) {
  const baseCost = Math.max(50000, Number(plan.todayCost) || 500000);
  const yrs = Math.max(1, Number(plan.years) || 10);
  const inf = Math.max(0, Number(plan.inflationRate) || 0);
  const existing = Math.max(0, Number(plan.existingSavings) || 0);
  const rate = Number(plan.annualReturn) || 12;
  const step = Number(plan.stepUpPct) || 0;

  const presetMeta = GOAL_PRESETS.find((g) => g.id === plan.selectedGoalId) || GOAL_PRESETS[0];
  const isEmiMode = Boolean(presetMeta.supportsEmi && plan.fundingMode === "emi");

  const dpPct = Math.min(80, Math.max(10, Number(plan.downPaymentPct) || 20));
  const loanYrs = Math.max(1, Number(plan.loanYears) || 5);
  const loanRate = Math.max(1, Number(plan.loanRatePct) || 8.75);
  const postRet = Math.max(4, Number(plan.postGoalReturnPct) || 9.5);

  const futureGoalCost = Math.round(baseCost * Math.pow(1 + inf / 100, yrs));
  const inflationAddedCost =
    inf > 0
      ? Math.max(0, futureGoalCost - baseCost)
      : Math.max(0, Math.round(baseCost * Math.pow(1.06, yrs)) - baseCost);
  const infAddedPct = baseCost > 0 ? Math.round((inflationAddedCost / baseCost) * 100) : 0;

  const downPaymentAmount = isEmiMode ? Math.round((futureGoalCost * dpPct) / 100) : futureGoalCost;
  const loanPrincipal = isEmiMode ? Math.max(0, futureGoalCost - downPaymentAmount) : 0;
  const monthlyEmi = isEmiMode ? computeMonthlyEmi(loanPrincipal, loanRate, loanYrs) : 0;

  const mPostRate = postRet / 100 / 12;
  const loanMonths = loanYrs * 12;
  const pvOfEmis =
    isEmiMode && monthlyEmi > 0
      ? mPostRate > 0
        ? Math.round(monthlyEmi * ((1 - Math.pow(1 + mPostRate, -loanMonths)) / mPostRate))
        : monthlyEmi * loanMonths
      : 0;

  const targetCorpusAtGoalYear = isEmiMode ? downPaymentAmount + pvOfEmis : futureGoalCost;
  const emiSavedCorpus = Math.max(0, futureGoalCost - targetCorpusAtGoalYear);

  const solveSip = (stepRate) => {
    let low = 0;
    let high = targetCorpusAtGoalYear * 2;
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      const sim = calculateStepUpSip({
        monthlySip: mid,
        annualReturnPct: rate,
        years: yrs,
        stepUpPct: stepRate,
      });
      const fvEx = existing * Math.pow(1 + rate / 100, yrs);
      const gross = fvEx + sim.futureValue;
      const totalIn = existing + sim.totalInvested;
      const achieved =
        taxView === "post" ? computeEquityMfPostTax(gross, totalIn, yrs).postTaxValue : gross;
      if (achieved < targetCorpusAtGoalYear) low = mid;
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
    const displayGain =
      taxView === "post"
        ? taxRow.postTaxGain
        : Math.round(Math.max(0, corpus - totalPrincipalIn));
    const progressPct = Math.min(100, Math.round((displayEnd / targetCorpusAtGoalYear) * 100));
    if (halfwayYear === null && progressPct >= 50) halfwayYear = yr;

    yearlySchedule.push({
      year: yr,
      phase: "BUILD",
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

  if (isEmiMode) {
    let postGoalBal = Math.max(0, finalRow.displayEnd - downPaymentAmount);
    for (let lYr = 1; lYr <= loanYrs; lYr++) {
      for (let m = 1; m <= 12; m++) {
        postGoalBal = Math.max(0, postGoalBal * (1 + mPostRate) - monthlyEmi);
      }
      yearlySchedule.push({
        year: yrs + lYr,
        phase: "EMI",
        monthlySip: -monthlyEmi,
        totalPrincipalIn: finalRow.totalPrincipalIn,
        wealthGained: finalRow.displayGain,
        endBalance: Math.round(postGoalBal),
        displayEnd: Math.round(postGoalBal),
        displayGain: finalRow.displayGain,
        progressPct: 100,
      });
    }
  }

  const futureValueOfExisting = Math.round(existing * Math.pow(1 + rate / 100, yrs));
  const finalMonthlySip =
    requiredMonthlySip > 0
      ? Math.round(requiredMonthlySip * Math.pow(1 + step / 100, Math.max(0, yrs - 1)))
      : 0;

  return {
    isEmiMode,
    dpPct,
    downPaymentAmount,
    loanPrincipal,
    monthlyEmi,
    loanYrs,
    targetCorpusAtGoalYear,
    emiSavedCorpus,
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

  const isEmiRow = row.phase === "EMI";

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[195px] sm:min-w-[230px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">
          {t.yrShort} {row.year}
        </span>
        {!isCompareMode && (
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
              isEmiRow
                ? "bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                : "bg-sky-50 dark:bg-sky-400/[0.12] text-sky-700 dark:text-sky-300"
            }`}
          >
            {isEmiRow ? "EMI SWP" : `${row.progressPct}%`}
          </span>
        )}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {isCompareMode ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600 font-semibold">{t.plan1Label}:</span>
              <span className="font-extrabold text-indigo-600">
                {formatINRCompact(row.plan1Corpus)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-sky-600 font-semibold">{t.plan2Label}:</span>
              <span className="font-extrabold text-sky-600">
                {formatINRCompact(row.plan2Corpus)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{isEmiRow ? "EMI Draw:" : "Monthly SIP:"}</span>
              <span
                className={`font-bold ${
                  isEmiRow ? "text-amber-600" : "text-sky-600 dark:text-sky-400"
                }`}
              >
                {isEmiRow
                  ? `-${formatINR(Math.abs(row.monthlySip))}/mo`
                  : `${formatINR(row.monthlySip)}/mo`}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.colInvested}:</span>
              <span className="font-bold text-slate-800 dark:text-zinc-200">
                {formatINRCompact(row.totalPrincipalIn)}
              </span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.colBalance}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">
                {formatINRCompact(row.displayEnd)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const GoalPlannerCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // 2-Step Flow State: 'select' (Step 1) -> 'calculate' (Step 2)
  const [step, setStep] = useState("select");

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

  const handleChooseGoalStep1 = (preset) => {
    const initializedPlan = {
      selectedGoalId: preset.id,
      todayCost: preset.defaultCost,
      years: preset.defaultYears,
      inflationRate: preset.defaultInflation,
      existingSavings: 0,
      annualReturn: preset.defaultReturn,
      stepUpPct: 10,
      fundingMode: preset.supportsEmi ? preset.defaultFundingMode : "full",
      downPaymentPct: 20,
      loanYears: preset.defaultLoanYears,
      loanRatePct: preset.defaultLoanRate,
      postGoalReturnPct: 9.5,
    };
    setPlan1(initializedPlan);
    setPlan2({ ...initializedPlan, stepUpPct: 0 });
    setIsCompareMode(false);
    setActivePlanSlot(1);
    setStep("calculate");
  };

  const result1 = useMemo(() => evaluateGoalPlan(plan1, taxView), [plan1, taxView]);
  const result2 = useMemo(() => evaluateGoalPlan(plan2, taxView), [plan2, taxView]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const {
    selectedGoalId,
    todayCost,
    years,
    inflationRate,
    existingSavings,
    annualReturn,
    stepUpPct,
    fundingMode,
    downPaymentPct,
    loanYears,
    loanRatePct,
    postGoalReturnPct,
  } = activePlanObj;

  const activeGoalObj = GOAL_PRESETS.find((g) => g.id === selectedGoalId) || GOAL_PRESETS[0];
  const localizedGoalName = activeGoalObj.names[lang] || activeGoalObj.names.en;
  const localizedGoalDesc = activeGoalObj.descs[lang] || activeGoalObj.descs.en;
  const canUseEmi = Boolean(activeGoalObj.supportsEmi);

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
        body: t.insightInfBody(
          formatINRCompact(result.todayCost),
          formatINRCompact(result.inflationAddedCost),
          result.infAddedPct,
          inflationRate
        ),
      },
      {
        icon: TrendingUp,
        title: t.insightStepUpTitle,
        body: t.insightStepUpBody(
          stepUpPct,
          formatINR(result.altMonthlySip),
          formatINR(result.requiredMonthlySip),
          result.isEmiMode,
          formatINRCompact(result.emiSavedCorpus)
        ),
      },
      {
        icon: Wallet,
        title: t.insightCompTitle,
        body: t.insightCompBody(profitRatio, formatINRCompact(result.totalWealthGained)),
      },
    ],
    [t, result, inflationRate, stepUpPct, profitRatio]
  );

  const takeawaySentence = useMemo(() => {
    if (result.isEmiMode) {
      return t.takeawayEmiMode(
        localizedGoalName,
        formatINRCompact(result.futureGoalCost),
        years,
        result.dpPct,
        formatINRCompact(result.downPaymentAmount),
        formatINR(result.monthlyEmi),
        result.loanYrs,
        formatINRCompact(result.targetCorpusAtGoalYear),
        formatINR(result.requiredMonthlySip),
        stepUpPct
      );
    }
    if (inflationRate === 0) {
      return t.takeawayNominal(
        formatINRCompact(result.futureGoalCost),
        years,
        formatINR(result.requiredMonthlySip),
        stepUpPct,
        formatINRCompact(result.totalSipInvested),
        result.existing,
        taxView === "post"
      );
    }
    return t.takeawaySentence(
      localizedGoalName,
      formatINRCompact(result.todayCost),
      years,
      inflationRate,
      formatINRCompact(result.futureGoalCost),
      formatINR(result.requiredMonthlySip),
      stepUpPct,
      taxView === "post"
    );
  }, [t, localizedGoalName, result, years, inflationRate, stepUpPct, taxView]);

  useEffect(() => {
    const isPost = taxView === "post";
    const emiExtraLines = result.isEmiMode
      ? `• Down Payment (${result.dpPct}%): *${formatINRCompact(result.downPaymentAmount)}*\n` +
        `• Monthly Loan EMI (${result.loanYrs}y @ ${loanRatePct}%): *${formatINR(
          result.monthlyEmi
        )}/mo*\n` +
        `• *${t.waCorpusNeeded} (Yr ${years}): ${formatINRCompact(result.targetCorpusAtGoalYear)}*\n`
      : "";

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(localizedGoalName)}\n\n` +
      `• ${t.waTodayCost}: *${formatINRCompact(result.todayCost)}*\n` +
      `• ${t.waHorizon}: *${years} ${t.yearsUnit}* (@ ${inflationRate}% inf.)\n` +
      `• *${t.waFutureCost}: ${formatINRCompact(result.futureGoalCost)}*\n` +
      emiExtraLines +
      `\n📊 *Required SIP Action Plan*\n` +
      `• *${t.waReqSip}: ${formatINR(result.requiredMonthlySip)}/mo*${
        stepUpPct > 0 ? ` (+${stepUpPct}%/yr)` : ""
      }\n` +
      `• ${t.waTotalOutflow}: *${formatINRCompact(result.totalSipInvested)}*\n` +
      `• ${t.waReturn}: *${annualReturn}% p.a.*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const totalScheduleYears = result.yearlySchedule.length;
    const milestoneStep = totalScheduleYears <= 6 ? 1 : totalScheduleYears <= 18 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter(
        (r) =>
          r.year === 1 ||
          r.year === years ||
          r.year % milestoneStep === 0 ||
          r.year === totalScheduleYears
      )
      .map((r) => ({
        year: `${r.year}${r.phase === "EMI" ? " (EMI)" : ""}`,
        sip:
          r.phase === "EMI"
            ? `-${formatINR(Math.abs(r.monthlySip))}/mo`
            : `${formatINR(r.monthlySip)}/mo`,
        invested: formatINRCompact(r.totalPrincipalIn),
        profit: `+${formatINRCompact(r.displayGain)}`,
        total: formatINRCompact(r.displayEnd),
      }));

    const fullTable = {
      title: `${t.viewTable} — ${localizedGoalName}`,
      headers: [t.colYear, t.colSip, t.colInvested, t.colProfit, t.colPct, t.colBalance],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === (result.isEmiMode ? years : result.halfwayYear),
        cells: [
          `${t.yrShort} ${row.year}${
            row.year === (result.isEmiMode ? years : result.halfwayYear) ? " ★" : ""
          }`,
          row.phase === "EMI"
            ? `-${formatINR(Math.abs(row.monthlySip))}/mo`
            : `${formatINR(row.monthlySip)}/mo`,
          formatINRCompact(row.totalPrincipalIn),
          `+${formatINRCompact(row.displayGain)}`,
          row.phase === "EMI" ? "EMI SWP" : `${row.progressPct}%`,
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
        {
          label: result.isEmiMode ? t.waCorpusNeeded : t.waFutureCost,
          value: formatINRCompact(result.targetCorpusAtGoalYear),
        },
        { label: t.waReturn, value: `${annualReturn}% (${stepUpPct}% Step-Up)` },
      ],
      highlights: [
        {
          label: result.isEmiMode ? t.corpusAtGoalCard : t.futureCostCard,
          sub: result.isEmiMode
            ? `${result.dpPct}% down + ${result.loanYrs}y EMI SWP`
            : inflationRate > 0
            ? `Adjusted @ ${inflationRate}% inf.`
            : "Nominal target",
          value: formatINRCompact(result.targetCorpusAtGoalYear),
        },
        {
          label: t.waTotalOutflow,
          sub: `${investedRatio}% of corpus put in`,
          value: formatINRCompact(result.totalSipInvested),
        },
        {
          label: isPost ? t.heroTitlePost : t.heroTitlePre,
          sub:
            stepUpPct > 0
              ? `Grows to ${formatINR(result.finalMonthlySip)}/mo`
              : `Fixed for ${years} ${t.yearsUnit}`,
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
        crossoverYear: result.isEmiMode ? years : result.halfwayYear,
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
    clientName,
    localizedGoalName,
    years,
    inflationRate,
    annualReturn,
    stepUpPct,
    loanRatePct,
    taxView,
    result,
    investedRatio,
    advisoryInsights,
    takeawaySentence,
    t,
    onSummaryChange,
  ]);

  // =========================================================================
  // STEP 1: DEDICATED GOAL SELECTION STAGE
  // =========================================================================
  if (step === "select") {
    return (
      <div className="w-full font-sans py-2 sm:py-4 space-y-5 animate-in fade-in duration-150">
        <div className="max-w-2xl space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <Compass size={12} />
            <span>Life Goals & Target Corpus</span>
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-zinc-100">
            {t.step1Title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
            {t.step1Subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {GOAL_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const label = preset.names[lang] || preset.names.en;
            const desc = preset.descs[lang] || preset.descs.en;

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleChooseGoalStep1(preset)}
                className="group text-left rounded-xl bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] hover:border-sky-500 dark:hover:border-sky-400/60 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all duration-150 cursor-pointer flex flex-col justify-between gap-4 active:scale-[0.99]"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-transform group-hover:scale-105 ${preset.badgeClass}`}
                    >
                      <Icon size={20} strokeWidth={2} />
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        preset.supportsEmi
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                          : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-zinc-400"
                      }`}
                    >
                      {preset.supportsEmi ? t.emiSupportedTag : t.lumpsumGoalTag}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-zinc-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                      {label}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-zinc-300 tabular-nums">
                  <span>
                    Default: {formatINRCompact(preset.defaultCost)} • {preset.defaultYears}
                    {t.yrShort}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
                    Plan <ArrowRight size={13} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // =========================================================================
  // STEP 2: CALCULATOR & ROADMAP STAGE
  // =========================================================================
  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendFund, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        {
          label: t.legendInvested,
          textClass: "text-slate-600 dark:text-zinc-300",
          dotClass: "bg-slate-400",
        },
        {
          label: `${t.targetMarker} (${formatINRCompact(result.targetCorpusAtGoalYear)})`,
          textClass: "text-amber-700 dark:text-amber-300",
          dotClass: "bg-amber-500",
        },
      ];

  const plan1Summary = `${formatINRCompact(plan1.todayCost)} • ${plan1.stepUpPct}% • ${plan1.years}y → ${formatINR(result1.requiredMonthlySip)}/mo`;
  const plan2Summary = `${formatINRCompact(plan2.todayCost)} • ${plan2.stepUpPct}% • ${plan2.years}y → ${formatINR(result2.requiredMonthlySip)}/mo`;
  const sipDiff = result2.requiredMonthlySip - result1.requiredMonthlySip;

  const compareRows = [
    {
      label: t.metricReqSip,
      v1: `${formatINR(result1.requiredMonthlySip)}/mo`,
      v2: `${formatINR(result2.requiredMonthlySip)}/mo`,
      diff:
        sipDiff === 0 ? "—" : `${sipDiff > 0 ? "+" : "-"}${formatINR(Math.abs(sipDiff))}/mo`,
      diffClass:
        sipDiff <= 0
          ? "text-emerald-700 dark:text-emerald-300 font-extrabold"
          : "text-amber-600 font-bold",
      highlight: true,
    },
    {
      label: t.metricFutureCost,
      v1: formatINRCompact(result1.targetCorpusAtGoalYear),
      v2: formatINRCompact(result2.targetCorpusAtGoalYear),
      diff: null,
    },
    {
      label: t.metricOutflow,
      v1: formatINRCompact(result1.totalSipInvested),
      v2: formatINRCompact(result2.totalSipInvested),
      diff: null,
    },
    {
      label: t.metricFinalCorpus,
      v1: formatINRCompact(result1.projectedFinalCorpus),
      v2: formatINRCompact(result2.projectedFinalCorpus),
      diff: null,
    },
  ];

  const GoalIcon = activeGoalObj.icon;

  const renderTopControlsHeader = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <button
        type="button"
        onClick={() => setStep("select")}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-lg sm:rounded text-[11px] font-bold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.1] transition-colors cursor-pointer"
      >
        <ArrowLeft size={12} />
        <span>{t.changeGoalBtn}</span>
      </button>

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
    <div className="w-full font-sans space-y-5 animate-in fade-in duration-150">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode}
        compareLeft={{ label: "Plan 1", value: `${formatINR(result1.requiredMonthlySip)}/mo` }}
        compareRight={{ label: "Plan 2", value: `${formatINR(result2.requiredMonthlySip)}/mo` }}
        title={`${localizedGoalName} (${years} ${t.yearsUnit})`}
        heroValue={`${formatINR(result.requiredMonthlySip)}/mo`}
        kpis={[
          { label: t.corpusAtGoalCard, value: formatINRCompact(result.targetCorpusAtGoalYear) },
          {
            label: t.colProfit,
            value: `+${formatINRCompact(result.totalWealthGained)}`,
            labelClass: "text-emerald-600 dark:text-emerald-400",
            valueClass: "text-emerald-600 dark:text-emerald-400 font-extrabold",
          },
        ]}
      />

      {/* BIG GOAL HERO HEADER BANNER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pb-4 border-b border-slate-200 dark:border-white/[0.08]">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${activeGoalObj.badgeClass}`}
          >
            <GoalIcon size={26} strokeWidth={2.2} className="sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                {localizedGoalName}
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-white/[0.07] text-slate-600 dark:text-zinc-300">
                {years} {t.yearsUnit} • {formatINRCompact(result.targetCorpusAtGoalYear)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
              {localizedGoalDesc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStep("select")}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/[0.12] border border-slate-200/80 dark:border-white/[0.08] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft size={13} />
          <span>{t.changeGoalBtn}</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] rounded-xl p-3.5 sm:p-5 shadow-2xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] xl:bg-transparent xl:dark:bg-none xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none xl:dark:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div
            ref={heroAnchorRef}
            className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4"
          >
            <div className="xl:hidden">{renderTopControlsHeader()}</div>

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
                <CheckCircle2
                  size={20}
                  className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                />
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
                badgeIcon={GoalIcon}
                badgeText={`${localizedGoalName} • ${
                  taxView === "post" ? t.heroTitlePost : t.heroTitlePre
                }`}
                futureValue={result.requiredMonthlySip}
                subtitleNote={takeawaySentence}
                kpis={
                  result.isEmiMode
                    ? [
                        {
                          label: t.futureCostCard,
                          value: formatINRCompact(result.futureGoalCost),
                          sub: `In ${years} ${t.yearsUnit}`,
                        },
                        {
                          label: t.downPayAndEmiCard,
                          value: `${formatINRCompact(result.downPaymentAmount)} + ${formatINR(
                            result.monthlyEmi
                          )}/m`,
                          sub: `${result.dpPct}% down • ${result.loanYrs}y EMI`,
                        },
                        {
                          label: t.corpusAtGoalCard,
                          value: formatINRCompact(result.targetCorpusAtGoalYear),
                          sub: `Saves ${formatINRCompact(result.emiSavedCorpus)}`,
                        },
                      ]
                    : [
                        {
                          label: t.todayCostCard,
                          value: formatINRCompact(result.todayCost),
                          sub: "Current value",
                        },
                        {
                          label: inflationRate > 0 ? t.inflationImpactCard : t.colInvested,
                          value:
                            inflationRate > 0
                              ? `+${formatINRCompact(result.inflationAddedCost)}`
                              : formatINRCompact(result.totalPrincipalIn),
                          sub:
                            inflationRate > 0
                              ? `${inflationRate}%/yr inf.`
                              : `${investedRatio}% put in`,
                        },
                        {
                          label: t.futureCostCard,
                          value: formatINRCompact(result.futureGoalCost),
                          sub: `In ${years} ${t.yearsUnit}`,
                        },
                      ]
                }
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
            <div className="hidden xl:block">{renderTopControlsHeader()}</div>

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

            {/* Full Payment vs Down Payment + EMI Draw (ONLY for loan-eligible goals: Education, Home, Car) */}
            {canUseEmi && (
              <div className="pt-1 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08]">
                <SegmentedTabs
                  value={fundingMode}
                  onChange={(val) => updateCurrentPlan({ fundingMode: val })}
                  className="w-full"
                  options={[
                    { value: "full", label: t.payFullTab },
                    { value: "emi", label: t.payEmiTab, icon: CreditCard },
                  ]}
                />
              </div>
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.todayCostLabel}
                tooltip={t.todayCostTip}
                value={todayCost}
                onChange={(val) => updateCurrentPlan({ todayCost: val })}
                min={100000}
                max={250000000}
                sliderMax={50000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹15L", value: 1500000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹75L", value: 7500000 },
                  { label: "₹1Cr", value: 10000000 },
                  { label: "₹3Cr", value: 30000000 },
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
                  { label: "7Y", value: 7 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                ]}
              />

              {canUseEmi && fundingMode === "emi" && (
                <>
                  <TactileSliderInput
                    compact
                    label={t.downPaymentLabel}
                    tooltip={t.downPaymentTip}
                    value={downPaymentPct}
                    onChange={(val) => updateCurrentPlan({ downPaymentPct: val })}
                    min={10}
                    max={80}
                    step={5}
                    suffix="%"
                    accent="amber"
                    quickChips={[
                      { label: "15%", value: 15 },
                      { label: "20%", value: 20 },
                      { label: "30%", value: 30 },
                      { label: "50%", value: 50 },
                    ]}
                  />

                  <TactileSliderInput
                    compact
                    label={t.loanYearsLabel}
                    tooltip={t.loanYearsTip}
                    value={loanYears}
                    onChange={(val) => updateCurrentPlan({ loanYears: val })}
                    min={1}
                    max={25}
                    step={1}
                    suffix={t.yearsUnit}
                    accent="amber"
                    quickChips={[
                      { label: "5Y", value: 5 },
                      { label: "10Y", value: 10 },
                      { label: "15Y", value: 15 },
                      { label: "20Y", value: 20 },
                    ]}
                  />

                  <div className="py-3 grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
                        {t.loanRateLabel}
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        step={0.25}
                        min={5}
                        max={16}
                        value={loanRatePct}
                        onChange={(e) =>
                          updateCurrentPlan({ loanRatePct: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-xs font-bold outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
                        {t.postGoalReturnLabel}
                      </label>
                      <input
                        type="number"
                        inputMode="decimal"
                        step={0.25}
                        min={5}
                        max={15}
                        value={postGoalReturnPct}
                        onChange={(e) =>
                          updateCurrentPlan({ postGoalReturnPct: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-md bg-slate-50/80 sm:bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] dark:text-zinc-100 text-xs font-bold outline-none tabular-nums"
                      />
                    </div>
                  </div>
                </>
              )}

              <TactileSliderInput
                compact
                label={t.inflationLabel}
                tooltip={t.inflationTip}
                value={inflationRate}
                onChange={(val) => updateCurrentPlan({ inflationRate: val })}
                min={0}
                max={14}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "0% (Fixed)", value: 0 },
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
                    ? t.stepUpLiveHint(
                        formatINR(result.requiredMonthlySip),
                        formatINR(result.finalMonthlySip),
                        years
                      )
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
                        content={<CustomGoalTooltip t={t} isCompareMode={isCompareMode} />}
                      />
                      {!isCompareMode && (
                        <ReferenceLine
                          y={result.targetCorpusAtGoalYear}
                          stroke="#d97706"
                          strokeDasharray="5 3"
                          strokeWidth={1.8}
                        />
                      )}
                      {!isCompareMode && (result.isEmiMode ? years : result.halfwayYear) && (
                        <ReferenceLine
                          x={result.isEmiMode ? years : result.halfwayYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{
                            value: result.isEmiMode
                              ? t.goalYearMarker(years)
                              : t.halfwayMarker(result.halfwayYear),
                            position: "top",
                            fill: "#0284c7",
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area
                            type="monotone"
                            dataKey="plan1Corpus"
                            stroke="#4f46e5"
                            strokeWidth={2.2}
                            fill="#4f46e5"
                            fillOpacity={0.12}
                          />
                          <Area
                            type="monotone"
                            dataKey="plan2Corpus"
                            stroke="#0284c7"
                            strokeWidth={2.5}
                            fill="url(#goalFundGrad)"
                          />
                        </>
                      ) : (
                        <>
                          <Area
                            type="monotone"
                            dataKey="displayEnd"
                            stroke="#0284c7"
                            strokeWidth={2.5}
                            fill="url(#goalFundGrad)"
                          />
                          <Area
                            type="monotone"
                            dataKey="totalPrincipalIn"
                            stroke="#64748b"
                            strokeWidth={1.6}
                            fill="#64748b"
                            fillOpacity={0.06}
                          />
                        </>
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(
                      result.isEmiMode ? years : result.halfwayYear,
                      formatINRCompact(result.targetCorpusAtGoalYear),
                      result.isEmiMode,
                      result.loanYrs
                    )}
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
                        const isHighlight =
                          row.year === (result.isEmiMode ? years : result.halfwayYear);
                        const isEmiRow = row.phase === "EMI";
                        return (
                          <tr
                            key={row.year}
                            className={isHighlight ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}
                          >
                            <td className="py-2 px-2">
                              <span className="font-bold text-slate-900 dark:text-zinc-100 block">
                                {t.yrShort} {row.year}
                                {isHighlight ? " ★" : ""}
                              </span>
                              <span
                                className={`text-[10px] block ${
                                  isEmiRow ? "text-amber-600 font-bold" : "text-slate-500"
                                }`}
                              >
                                {isEmiRow
                                  ? `-${formatINRCompact(Math.abs(row.monthlySip))}/mo`
                                  : `${formatINRCompact(row.monthlySip)}/mo`}
                              </span>
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300">
                              {formatINRCompact(row.totalPrincipalIn)}
                            </td>
                            <td className="py-2 px-1.5 font-semibold text-emerald-600">
                              +{formatINRCompact(row.displayGain)}
                            </td>
                            <td className="py-2 px-2 text-right">
                              <span className="font-extrabold text-slate-900 dark:text-zinc-100 block">
                                {formatINRCompact(row.displayEnd)}
                              </span>
                              <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 block">
                                {isEmiRow ? "EMI SWP" : `${row.progressPct}%`}
                              </span>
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
                        const isHighlight =
                          row.year === (result.isEmiMode ? years : result.halfwayYear);
                        const isEmiRow = row.phase === "EMI";
                        return (
                          <tr
                            key={row.year}
                            className={
                              isHighlight
                                ? "bg-sky-50/90 dark:bg-sky-400/[0.08]"
                                : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                            }
                          >
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">
                              {t.yrShort} {row.year}
                              {isHighlight ? " ★" : ""}
                            </td>
                            <td
                              className={`py-2 px-2.5 whitespace-nowrap ${
                                isEmiRow
                                  ? "text-amber-600 font-semibold"
                                  : "text-slate-600 dark:text-zinc-400"
                              }`}
                            >
                              {isEmiRow
                                ? `-${formatINR(Math.abs(row.monthlySip))}/mo`
                                : `${formatINR(row.monthlySip)}/mo`}
                            </td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">
                              {formatINRCompact(row.totalPrincipalIn)}
                            </td>
                            <td className="py-2 px-2.5 font-semibold text-emerald-600 whitespace-nowrap">
                              +{formatINRCompact(row.displayGain)}
                            </td>
                            <td className="py-2 px-2.5 font-bold text-sky-700 dark:text-sky-300 whitespace-nowrap">
                              {isEmiRow ? "EMI SWP" : `${row.progressPct}%`}
                            </td>
                            <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">
                              {formatINRCompact(row.displayEnd)}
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

export default GoalPlannerCalculator;