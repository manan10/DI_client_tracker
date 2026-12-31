import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Layers,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Wallet,
  Loader2,
  Calendar,
  Info,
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
    storyBadge: "Your Retirement Story",
    step1Tag: "Chapter 1 • Accumulation Phase",
    step1Title: "Corpus Built by Retirement",
    step1Desc: (invested, sipYrs, mult, built) =>
      `Over ${sipYrs} working years, ${invested} total capital multiplies ${mult}x to ${built} ready for retirement.`,
    step2Tag: "Chapter 2 • Monthly Pension (SWP)",
    step2Title: "Total Retirement Income Drawn",
    step2Desc: (swpAmt, swpStep, swpYrs, totalOut, drawPct) =>
      `Drawing ${swpAmt}/mo${swpStep > 0 ? ` (+${swpStep}%/yr)` : ""} over ${swpYrs} years provides ${totalOut} in total income (${drawPct}% starting draw rate).`,
    step3Tag: "Chapter 3 • Legacy & Total Value",
    step3Title: "Remaining Legacy Corpus",
    step3Desc: (legacy, totalBenefit, yrs) =>
      `At Year ${yrs}, ${legacy} remains as legacy — combining for ${totalBenefit} in total retirement value.`,
    addonExistingLump: "Existing Lumpsum",
    addonSipStepUp: "Yearly SIP Increase",
    addonSwpStepUp: "Inflation Pension Step-Up",
    compareWinnerBadge: "Higher Benefit",
    compareChartTitle: "Side-by-Side Retirement Trajectory",
    phase1Tab: "1. Build Corpus",
    phase2Tab: "2. Monthly Pension (SWP)",
    existingLumpsumLabel: "Existing Retirement Corpus / Lumpsum",
    existingLumpsumTip: "Existing savings invested today (set Monthly SIP to ₹0 for pure Lumpsum → SWP).",
    sipAmountLabel: "Monthly SIP Amount",
    sipAmountTip: "Ongoing monthly SIP during working years (set ₹0 if only compounding an existing lumpsum).",
    sipStepUpLabel: "Annual SIP Step-Up (%)",
    sipStepUpTip: "Increase SIP yearly as income grows (0% = fixed).",
    sipYearsLabel: "Years Until Retirement",
    sipYearsTip: "Accumulation years before monthly pension withdrawals begin.",
    sipReturnLabel: "Pre-Retirement Return (% p.a.)",
    sipReturnTip: "Expected annual return during your wealth-building phase.",
    swpAmountLabel: "Starting Monthly Pension (SWP)",
    swpAmountTip: "Initial monthly retirement income withdrawn once accumulation ends.",
    swpStepUpLabel: "Annual Pension Step-Up (Inflation %)",
    swpStepUpTip: "Increase monthly pension annually to beat inflation (0% = fixed).",
    swpYearsLabel: "Retirement Duration (SWP Years)",
    swpYearsTip: "Number of years you draw monthly retirement cashflows.",
    swpReturnLabel: "Post-Retirement Return (% p.a.)",
    swpReturnTip: "Conservative hybrid/balanced return expected during retirement.",
    resultHeader: "Retirement Accumulation & Pension Plan",
    corpusAtSwitchTitle: "Corpus at Retirement",
    totalWithdrawnTitle: "Total Pension Drawn",
    finalLegacyTitle: "Remaining Legacy Corpus",
    totalPocketInvested: "Total Capital Put In",
    depletionAlert: (yr) => `Depletes in Retirement Yr ${yr} — reduce SWP or extend build yrs`,
    sustainableBadge: "Sustainable Full Retirement",
    takeawayHybrid: (lumpAmt, sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      lumpAmt > 0 && sipAmt > 0
        ? `Combine ${formatINRCompact(lumpAmt)} today + ${sipAmt}/mo SIP for ${sipYrs} yrs to build ${builtCorpus}, then draw ${swpAmt}/mo pension for ${swpYrs} yrs (${totalWithdrawn} total) and still leave ${finalCorpus}.`
        : lumpAmt > 0
        ? `Let ${formatINRCompact(lumpAmt)} compound for ${sipYrs} yrs to reach ${builtCorpus}, then draw ${swpAmt}/mo pension for ${swpYrs} yrs (${totalWithdrawn} total) and still leave ${finalCorpus}.`
        : `Invest ${sipAmt}/mo for ${sipYrs} yrs to build ${builtCorpus}, then draw ${swpAmt}/mo pension for ${swpYrs} yrs (${totalWithdrawn} total) and still leave ${finalCorpus}.`,
    insightBuildTitle: "Accumulation Multiple",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `Your ${invested} total capital multiplies ${mult}x to ${switchCorpus} by retirement.`,
    insightSustainTitle: "Safe Withdrawal Check",
    insightSustainBody: (ratePct, swpRet) =>
      `Initial annual pension is ${ratePct}% of your retirement corpus vs. ${swpRet}% assumed return (≤ 6–7% is safest).`,
    insightTotalTitle: "Total Retirement Value",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `Combines ${totalOut} in pension payouts + ${legacy} legacy corpus = ${totalBenefit} total value.`,
    chartTitle: "Retirement Journey (Build → Pension SWP)",
    chartSub: "Corpus accumulation followed by systematic monthly retirement income",
    legendBalance: "Fund Balance",
    legendInvested: "Total Put In",
    legendWithdrawn: "Pension Drawn",
    switchMarker: (yr) => `Yr ${yr}: Pension Starts`,
    viewChart: "Journey Chart",
    colPhase: "Phase",
    phaseSipTag: "BUILD",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "Cashflow/mo",
    colCumInvested: "Total In",
    colCumWithdrawn: "Total Out",
    colEndBalance: "Balance",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `Highlighted Row (Year ${sipYrs}): Transition to retirement SWP. Note: Corpus depletes in SWP Year ${depletedYr}.`
        : `Highlighted Row (Year ${sipYrs}): Retirement transition point where monthly SWP pension begins.`,
    metricSwitchCorpus: "Corpus at Retirement",
    metricTotalWithdrawn: "Total Pension Drawn",
    metricLegacy: "Remaining Legacy Corpus",
    metricTotalValue: "Total Benefit (Out + Legacy)",
    verdictBetter: (planName, diff) =>
      `${planName} delivers ${diff} more in combined total benefit (pension withdrawn + remaining legacy).`,
    waIntro: "Here is your personalized *Retirement & Pension Plan (Build + SWP)* prepared by *Dalal Investments*:",
    waPhase1Header: "1️⃣ *Phase 1 — Retirement Corpus Building*",
    waExistingLump: "Existing Lumpsum Today",
    waSip: "Monthly SIP",
    waSipStepUp: "Annual SIP Step-Up",
    waSipDuration: "Years to Retirement",
    waTotalInvested: "Total Capital Put In",
    waCorpusBuilt: "Corpus at Retirement",
    waPhase2Header: "2️⃣ *Phase 2 — Monthly Pension (SWP)*",
    waSwp: "Starting Monthly Pension",
    waSwpStepUp: "Annual Pension Step-Up",
    waSwpDuration: "Retirement Duration",
    waTotalWithdrawn: "Total Pension Drawn",
    waFinalCorpus: "Remaining Legacy Corpus",
    pdfTitle: "Retirement & Monthly Pension Plan (Build + SWP)",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    storyBadge: "आपकी रिटायरमेंट स्टोरी",
    step1Tag: "अध्याय 1 • फंड निर्माण चरण",
    step1Title: "रिटायरमेंट पर तैयार कुल फंड",
    step1Desc: (invested, sipYrs, mult, built) =>
      `${sipYrs} कार्य वर्षों में आपकी ${invested} कुल पूंजी ${mult}x बढ़कर ${built} बन जाती है।`,
    step2Tag: "अध्याय 2 • मासिक पेंशन (SWP)",
    step2Title: "कुल प्राप्त रिटायरमेंट आय",
    step2Desc: (swpAmt, swpStep, swpYrs, totalOut, drawPct) =>
      `${swpYrs} वर्षों तक ${swpAmt}/माह${swpStep > 0 ? ` (+${swpStep}%/वर्ष)` : ""} निकालने पर कुल ${totalOut} पेंशन मिलती है (शुरुआती निकासी दर ${drawPct}%)।`,
    step3Tag: "अध्याय 3 • लीगेसी और कुल लाभ",
    step3Title: "अंत में शेष लीगेसी फंड",
    step3Desc: (legacy, totalBenefit, yrs) =>
      `वर्ष ${yrs} के अंत में ${legacy} शेष रहता है — कुल मिलाकर ${totalBenefit} का संपूर्ण लाभ।`,
    addonExistingLump: "मौजूदा एकमुश्त बचत",
    addonSipStepUp: "सालाना SIP बढ़ोतरी",
    addonSwpStepUp: "महंगाई पेंशन बढ़ोतरी",
    compareWinnerBadge: "अधिक लाभ",
    compareChartTitle: "दोनों प्लान की रिटायरमेंट तुलना",
    phase1Tab: "1. फंड निर्माण",
    phase2Tab: "2. मासिक पेंशन (SWP)",
    existingLumpsumLabel: "मौजूदा रिटायरमेंट बचत (Lumpsum)",
    existingLumpsumTip: "आज निवेशित एकमुश्त राशि (केवल Lumpsum → SWP के लिए SIP को ₹0 रखें)।",
    sipAmountLabel: "मासिक SIP राशि",
    sipAmountTip: "रिटायरमेंट तक हर महीने निवेश की जाने वाली राशि।",
    sipStepUpLabel: "सालाना SIP स्टेप-अप (%)",
    sipStepUpTip: "आय बढ़ने के साथ हर साल SIP बढ़ाएं (0% = समान)।",
    sipYearsLabel: "रिटायरमेंट तक के साल",
    sipYearsTip: "मासिक पेंशन शुरू होने से पहले निवेश के कुल वर्ष।",
    sipReturnLabel: "रिटायरमेंट से पहले रिटर्न (% p.a.)",
    sipReturnTip: "वेल्थ निर्माण चरण के दौरान अनुमानित वार्षिक रिटर्न।",
    swpAmountLabel: "शुरुआती मासिक पेंशन (SWP)",
    swpAmountTip: "रिटायरमेंट के बाद हर महीने मिलने वाली पेंशन राशि।",
    swpStepUpLabel: "सालाना पेंशन बढ़ोतरी (महंगाई %)",
    swpStepUpTip: "महंगाई से बचने के लिए हर साल पेंशन बढ़ाएं (0% = समान)।",
    swpYearsLabel: "रिटायरमेंट अवधि (SWP साल)",
    swpYearsTip: "आप कितने सालों तक मासिक पेंशन चाहते हैं।",
    swpReturnLabel: "रिटायरमेंट के बाद रिटर्न (% p.a.)",
    swpReturnTip: "रिटायरमेंट चरण में हाइब्रिड फंड का अनुमानित रिटर्न।",
    resultHeader: "रिटायरमेंट फंड और पेंशन योजना",
    corpusAtSwitchTitle: "रिटायरमेंट पर फंड",
    totalWithdrawnTitle: "कुल पेंशन प्राप्त",
    finalLegacyTitle: "शेष लीगेसी फंड",
    totalPocketInvested: "कुल निवेशित पूंजी",
    depletionAlert: (yr) => `रिटायरमेंट के ${yr}वें साल में फंड समाप्त — SWP कम करें`,
    sustainableBadge: "पूरी अवधि तक सुरक्षित",
    takeawayHybrid: (lumpAmt, sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      lumpAmt > 0 && sipAmt > 0
        ? `आज ${formatINRCompact(lumpAmt)} + ${sipAmt}/माह SIP को ${sipYrs} साल चलाकर ${builtCorpus} बनाएं, फिर ${swpYrs} साल तक ${swpAmt}/माह पेंशन (कुल ${totalWithdrawn}) लें और ${finalCorpus} शेष रखें।`
        : lumpAmt > 0
        ? `आज के ${formatINRCompact(lumpAmt)} को ${sipYrs} साल बढ़ाकर ${builtCorpus} बनाएं, फिर ${swpYrs} साल तक ${swpAmt}/माह पेंशन (कुल ${totalWithdrawn}) लें और ${finalCorpus} शेष रखें।`
        : `${sipYrs} साल तक ${sipAmt}/माह SIP करके ${builtCorpus} बनाएं, फिर ${swpYrs} साल तक ${swpAmt}/माह पेंशन (कुल ${totalWithdrawn}) लें और ${finalCorpus} शेष रखें।`,
    insightBuildTitle: "निर्माण चरण गुणांक",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `आपकी ${invested} कुल पूंजी रिटायरमेंट तक ${mult}x बढ़कर ${switchCorpus} हो जाती है।`,
    insightSustainTitle: "सुरक्षित निकासी जांच",
    insightSustainBody: (ratePct, swpRet) =>
      `शुरुआती सालाना पेंशन फंड का ${ratePct}% है (अनुमानित रिटर्न ${swpRet}% — ≤6-7% सुरक्षित है)।`,
    insightTotalTitle: "कुल रिटायरमेंट लाभ",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `${totalOut} कुल पेंशन + ${legacy} शेष फंड = ${totalBenefit} कुल लाभ।`,
    chartTitle: "रिटायरमेंट यात्रा (निर्माण → पेंशन SWP)",
    chartSub: "फंड निर्माण और उसके बाद नियमित मासिक पेंशन",
    legendBalance: "फंड बैलेंस",
    legendInvested: "कुल निवेशित",
    legendWithdrawn: "कुल पेंशन निकासी",
    switchMarker: (yr) => `वर्ष ${yr}: पेंशन शुरू`,
    viewChart: "यात्रा चार्ट",
    colPhase: "चरण",
    phaseSipTag: "BUILD",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "मासिक राशि",
    colCumInvested: "कुल जमा",
    colCumWithdrawn: "कुल पेंशन",
    colEndBalance: "बैलेंस",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `हाइलाइटेड पंक्ति (वर्ष ${sipYrs}): पेंशन चरण शुरू। ध्यान दें: SWP वर्ष ${depletedYr} में फंड समाप्त होता है।`
        : `हाइलाइटेड पंक्ति (वर्ष ${sipYrs}): इस वर्ष से रिटायरमेंट और मासिक पेंशन शुरू होती है।`,
    metricSwitchCorpus: "रिटायरमेंट पर फंड",
    metricTotalWithdrawn: "कुल पेंशन प्राप्त",
    metricLegacy: "शेष लीगेसी फंड",
    metricTotalValue: "कुल लाभ (पेंशन + शेष)",
    verdictBetter: (planName, diff) =>
      `${planName} कुल संयुक्त लाभ (पेंशन + शेष फंड) में ${diff} अधिक देता है।`,
    waIntro: "*Dalal Investments* की ओर से आपकी *रिटायरमेंट और मासिक पेंशन योजना* नीचे प्रस्तुत है:",
    waPhase1Header: "1️⃣ *चरण 1 — रिटायरमेंट फंड निर्माण*",
    waExistingLump: "मौजूदा एकमुश्त बचत",
    waSip: "मासिक SIP",
    waSipStepUp: "सालाना SIP स्टेप-अप",
    waSipDuration: "रिटायरमेंट तक अवधि",
    waTotalInvested: "कुल निवेशित पूंजी",
    waCorpusBuilt: "रिटायरमेंट पर तैयार फंड",
    waPhase2Header: "2️⃣ *चरण 2 — मासिक पेंशन (SWP)*",
    waSwp: "शुरुआती मासिक पेंशन",
    waSwpStepUp: "सालाना पेंशन बढ़ोतरी",
    waSwpDuration: "पेंशन अवधि",
    waTotalWithdrawn: "कुल प्राप्त पेंशन",
    waFinalCorpus: "अंत में शेष लीगेसी फंड",
    pdfTitle: "रिटायरमेंट और मासिक पेंशन योजना (Build + SWP)",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    storyBadge: "તમારી નિવૃત્તિ સ્ટોરી",
    step1Tag: "પ્રકરણ 1 • ફંડ નિર્માણ તબક્કો",
    step1Title: "નિવૃત્તિ પર તૈયાર કુલ ફંડ",
    step1Desc: (invested, sipYrs, mult, built) =>
      `${sipYrs} કાર્ય વર્ષોમાં તમારી ${invested} કુલ મૂડી ${mult}x વધીને ${built} બને છે.`,
    step2Tag: "પ્રકરણ 2 • માસિક પેન્શન (SWP)",
    step2Title: "કુલ પ્રાપ્ત નિવૃત્તિ આવક",
    step2Desc: (swpAmt, swpStep, swpYrs, totalOut, drawPct) =>
      `${swpYrs} વર્ષ સુધી ${swpAmt}/માસ${swpStep > 0 ? ` (+${swpStep}%/વર્ષ)` : ""} ઉપાડવાથી કુલ ${totalOut} પેન્શન મળે છે (શરૂઆતનો ઉપાડ દર ${drawPct}%).`,
    step3Tag: "પ્રકરણ 3 • લીગસી અને કુલ લાભ",
    step3Title: "અંતે બાકી રહેલું લીગસી ફંડ",
    step3Desc: (legacy, totalBenefit, yrs) =>
      `વર્ષ ${yrs} ના અંતે ${legacy} બાકી રહે છે — કુલ મળીને ${totalBenefit} નો સંપૂર્ણ લાભ.`,
    addonExistingLump: "હાલની એકસાથે બચત",
    addonSipStepUp: "વાર્ષિક SIP વધારો",
    addonSwpStepUp: "મોંઘવારી પેન્શન વધારો",
    compareWinnerBadge: "વધુ લાભ",
    compareChartTitle: "બંને પ્લાનની નિવૃત્તિ સરખામણી",
    phase1Tab: "1. ફંડ નિર્માણ",
    phase2Tab: "2. માસિક પેન્શન (SWP)",
    existingLumpsumLabel: "હાલની નિવૃત્તિ બચત (Lumpsum)",
    existingLumpsumTip: "આજે રોકેલી એકસાથે રકમ (માત્ર Lumpsum → SWP માટે SIP ₹0 રાખો).",
    sipAmountLabel: "માસિક SIP રકમ",
    sipAmountTip: "નિવૃત્તિ સુધી દર મહિને રોકવામાં આવતી રકમ.",
    sipStepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    sipStepUpTip: "આવક વધવા સાથે દર વર્ષે SIP વધારો (0% = એકસરખી).",
    sipYearsLabel: "નિવૃત્તિ સુધીના વર્ષ",
    sipYearsTip: "માસિક પેન્શન શરૂ થતા પહેલા રોકાણના કુલ વર્ષ.",
    sipReturnLabel: "નિવૃત્તિ પહેલા વળતર (% p.a.)",
    sipReturnTip: "વેલ્થ નિર્માણ તબક્કા દરમિયાન અંદાજિત વાર્ષિક વળતર.",
    swpAmountLabel: "શરૂઆતનું માસિક પેન્શન (SWP)",
    swpAmountTip: "નિવૃત્તિ પછી દર મહિને મળતી પેન્શન રકમ.",
    swpStepUpLabel: "વાર્ષિક પેન્શન વધારો (મોંઘવારી %)",
    swpStepUpTip: "મોંઘવારી મુજબ દર વર્ષે પેન્શન વધારો (0% = એકસરખું).",
    swpYearsLabel: "નિવૃત્તિ સમયગાળો (SWP વર્ષ)",
    swpYearsTip: "તમે કેટલા વર્ષ સુધી માસિક પેન્શન ઈચ્છો છો.",
    swpReturnLabel: "નિવૃત્તિ પછી વળતર (% p.a.)",
    swpReturnTip: "નિવૃત્તિ તબક્કામાં હાઇબ્રિડ ફંડનું અંદાજિત વળતર.",
    resultHeader: "નિવૃત્તિ ફંડ અને પેન્શન યોજના",
    corpusAtSwitchTitle: "નિવૃત્તિ પર ફંડ",
    totalWithdrawnTitle: "કુલ પેન્શન પ્રાપ્ત",
    finalLegacyTitle: "શેષ લીગસી ફંડ",
    totalPocketInvested: "કુલ રોકાયેલી મૂડી",
    depletionAlert: (yr) => `નિવૃત્તિના ${yr}મા વર્ષે ફંડ પૂરું — SWP ઘટાડો`,
    sustainableBadge: "સમગ્ર સમયગાળા માટે સુરક્ષિત",
    takeawayHybrid: (lumpAmt, sipAmt, sipYrs, builtCorpus, swpAmt, swpYrs, totalWithdrawn, finalCorpus) =>
      lumpAmt > 0 && sipAmt > 0
        ? `આજે ${formatINRCompact(lumpAmt)} + ${sipAmt}/માસ SIP ને ${sipYrs} વર્ષ ચલાવીને ${builtCorpus} બનાવો, પછી ${swpYrs} વર્ષ સુધી ${swpAmt}/માસ પેન્શન (કુલ ${totalWithdrawn}) લો અને ${finalCorpus} બાકી રાખો.`
        : lumpAmt > 0
        ? `આજના ${formatINRCompact(lumpAmt)} ને ${sipYrs} વર્ષ વધારીને ${builtCorpus} બનાવો, પછી ${swpYrs} વર્ષ સુધી ${swpAmt}/માસ પેન્શન (કુલ ${totalWithdrawn}) લો અને ${finalCorpus} બાકી રાખો.`
        : `${sipYrs} વર્ષ સુધી ${sipAmt}/માસ SIP કરીને ${builtCorpus} બનાવો, પછી ${swpYrs} વર્ષ સુધી ${swpAmt}/માસ પેન્શન (કુલ ${totalWithdrawn}) લો અને ${finalCorpus} બાકી રાખો.`,
    insightBuildTitle: "નિર્માણ તબક્કો ગુણાંક",
    insightBuildBody: (invested, switchCorpus, mult) =>
      `તમારી ${invested} કુલ મૂડી નિવૃત્તિ સુધી ${mult}x વધીને ${switchCorpus} થાય છે.`,
    insightSustainTitle: "સુરક્ષિત ઉપાડ ચકાસણી",
    insightSustainBody: (ratePct, swpRet) =>
      `શરૂઆતનું વાર્ષિક પેન્શન ફંડના ${ratePct}% છે (અંદાજિત વળતર ${swpRet}% — ≤6-7% સુરક્ષિત).`,
    insightTotalTitle: "કુલ નિવૃત્તિ લાભ",
    insightTotalBody: (totalOut, legacy, totalBenefit) =>
      `${totalOut} કુલ પેન્શન + ${legacy} બાકી ફંડ = ${totalBenefit} કુલ મૂલ્ય.`,
    chartTitle: "નિવૃત્તિ સફર (નિર્માણ → પેન્શન SWP)",
    chartSub: "ફંડ નિર્માણ અને ત્યારબાદ નિયમિત માસિક પેન્શન",
    legendBalance: "ફંડ બેલેન્સ",
    legendInvested: "કુલ રોકાણ",
    legendWithdrawn: "કુલ પેન્શન ઉપાડ",
    switchMarker: (yr) => `વર્ષ ${yr}: પેન્શન શરૂ`,
    viewChart: "સફર ચાર્ટ",
    colPhase: "તબક્કો",
    phaseSipTag: "BUILD",
    phaseSwpTag: "SWP",
    colMonthlyFlow: "માસિક રકમ",
    colCumInvested: "કુલ જમા",
    colCumWithdrawn: "કુલ પેન્શન",
    colEndBalance: "બેલેન્સ",
    tableInsightBanner: (sipYrs, depletedYr) =>
      depletedYr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${sipYrs}): પેન્શન તબક્કો શરૂ. નોંધ: SWP વર્ષ ${depletedYr} માં ફંડ પૂરું થાય છે.`
        : `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${sipYrs}): આ વર્ષથી નિવૃત્તિ અને માસિક પેન્શન શરૂ થાય છે.`,
    metricSwitchCorpus: "નિવૃત્તિ પર ફંડ",
    metricTotalWithdrawn: "કુલ પેન્શન પ્રાપ્ત",
    metricLegacy: "શેષ લીગસી ફંડ",
    metricTotalValue: "કુલ લાભ (પેન્શન + બાકી)",
    verdictBetter: (planName, diff) =>
      `${planName} કુલ સંયુક્ત લાભ (પેન્શન + શેષ ફંડ) માં ${diff} વધુ આપે છે.`,
    waIntro: "*Dalal Investments* તરફથી તમારું *નિવૃત્તિ અને માસિક પેન્શન આયોજન* નીચે મુજબ છે:",
    waPhase1Header: "1️⃣ *તબક્કો 1 — નિવૃત્તિ ફંડ નિર્માણ*",
    waExistingLump: "હાલની એકસાથે બચત",
    waSip: "માસિક SIP",
    waSipStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    waSipDuration: "નિવૃત્તિ સુધીનો સમય",
    waTotalInvested: "કુલ રોકાયેલી મૂડી",
    waCorpusBuilt: "નિવૃત્તિ પર તૈયાર ફંડ",
    waPhase2Header: "2️⃣ *તબક્કો 2 — માસિક પેન્શન (SWP)*",
    waSwp: "શરૂઆતનું માસિક પેન્શન",
    waSwpStepUp: "વાર્ષિક પેન્શન વધારો",
    waSwpDuration: "પેન્શન સમયગાળો",
    waTotalWithdrawn: "કુલ પ્રાપ્ત પેન્શન",
    waFinalCorpus: "અંતે શેષ લીગસી ફંડ",
    pdfTitle: "નિવૃત્તિ અને માસિક પેન્શન આયોજન (Build + SWP)",
  },
};

const DEFAULT_PLAN_1 = {
  existingLumpsum: 500000,
  monthlySip: 20000,
  sipStepUpPct: 10,
  sipYears: 15,
  sipReturnPct: 12,
  monthlySwp: 75000,
  swpStepUpPct: 5,
  swpYears: 20,
  swpReturnPct: 9,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, existingLumpsum: 1500000, monthlySip: 25000 };

function evaluateRetirementPlan(plan) {
  const initLump = Math.max(0, Number(plan.existingLumpsum) || 0);
  const sipStart = Math.max(0, Number(plan.monthlySip) || 0);
  const sipStep = Number(plan.sipStepUpPct) || 0;
  const yrs1 = Math.max(1, Number(plan.sipYears) || 1);
  const rate1 = (Number(plan.sipReturnPct) || 0) / 100 / 12;

  const swpStart = Math.max(0, Number(plan.monthlySwp) || 0);
  const swpStep = Number(plan.swpStepUpPct) || 0;
  const yrs2 = Math.max(1, Number(plan.swpYears) || 1);
  const rate2 = (Number(plan.swpReturnPct) || 0) / 100 / 12;

  let corpus = initLump;
  let cumInvested = initLump;
  let cumWithdrawn = 0;
  let currentSip = sipStart;
  const schedule = [];

  for (let yr = 1; yr <= yrs1; yr++) {
    for (let m = 1; m <= 12; m++) {
      cumInvested += currentSip;
      corpus = (corpus + currentSip) * (1 + rate1);
    }
    schedule.push({
      year: yr,
      phase: "BUILD",
      monthlyFlow: Math.round(currentSip),
      cumInvested: Math.round(cumInvested),
      cumWithdrawn: 0,
      endBalance: Math.round(corpus),
    });
    currentSip *= 1 + sipStep / 100;
  }

  const corpusAtSwitch = Math.round(corpus);
  let currentSwp = swpStart;
  let depletedAtSwpYear = null;

  for (let swpYr = 1; swpYr <= yrs2; swpYr++) {
    for (let m = 1; m <= 12; m++) {
      if (corpus <= 0) {
        corpus = 0;
        continue;
      }
      corpus *= 1 + rate2;
      const actualDraw = Math.min(corpus, currentSwp);
      cumWithdrawn += actualDraw;
      corpus -= actualDraw;
      if (corpus <= 0 && depletedAtSwpYear === null) {
        depletedAtSwpYear = swpYr;
      }
    }
    schedule.push({
      year: yrs1 + swpYr,
      phase: "SWP",
      monthlyFlow: Math.round(currentSwp),
      cumInvested: Math.round(cumInvested),
      cumWithdrawn: Math.round(cumWithdrawn),
      endBalance: Math.round(corpus),
    });
    currentSwp *= 1 + swpStep / 100;
  }

  const totalInvested = Math.round(cumInvested);
  const totalWithdrawn = Math.round(cumWithdrawn);
  const finalLegacyCorpus = Math.round(corpus);
  const totalBenefit = Math.round(totalWithdrawn + finalLegacyCorpus);
  const switchMult =
    totalInvested > 0 ? (corpusAtSwitch / totalInvested).toFixed(2) : "1.00";
  const initDrawRatePct =
    corpusAtSwitch > 0 ? (((swpStart * 12) / corpusAtSwitch) * 100).toFixed(1) : "0.0";

  return {
    totalInvested,
    corpusAtSwitch,
    totalWithdrawn,
    finalLegacyCorpus,
    depletedAtSwpYear,
    schedule,
    totalBenefit,
    switchMult,
    initDrawRatePct,
  };
}

const CustomComboTooltip = ({ active, payload, t, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">
          {t.yrShort} {row.year}
        </span>
        {!isCompareMode && (
          <span className="px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-400/[0.12] text-sky-700 dark:text-sky-300 text-[10px] font-bold">
            {row.phase === "BUILD" ? t.phaseSipTag : t.phaseSwpTag}: {formatINR(row.monthlyFlow)}/mo
          </span>
        )}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {isCompareMode ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600 font-semibold">{t.plan1Label}:</span>
              <span className="font-extrabold text-indigo-600">
                {formatINRCompact(row.plan1Bal)}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-sky-600 font-semibold">{t.plan2Label}:</span>
              <span className="font-extrabold text-sky-600">
                {formatINRCompact(row.plan2Bal)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">{t.legendInvested}:</span>
              <span className="font-bold text-slate-800 dark:text-zinc-200">
                {formatINRCompact(row.cumInvested)}
              </span>
            </div>
            {row.cumWithdrawn > 0 && (
              <div className="flex justify-between gap-3">
                <span className="text-amber-600">{t.legendWithdrawn}:</span>
                <span className="font-bold text-amber-600">
                  {formatINRCompact(row.cumWithdrawn)}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">
                {t.colEndBalance}:
              </span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">
                {formatINRCompact(row.endBalance)}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const SipSwpCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [railPhase, setRailPhase] = useState("sip"); // 'sip' | 'swp'
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const [showExistingPanel, setShowExistingPanel] = useState(false);
  const [showSipStepPanel, setShowSipStepPanel] = useState(false);
  const [showSwpStepPanel, setShowSwpStepPanel] = useState(false);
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

  const result1 = useMemo(() => evaluateRetirementPlan(plan1), [plan1]);
  const result2 = useMemo(() => evaluateRetirementPlan(plan2), [plan2]);

  const result = result1;
  const activePlanObj = plan1;
  const {
    existingLumpsum,
    monthlySip,
    sipStepUpPct,
    sipYears,
    sipReturnPct,
    monthlySwp,
    swpStepUpPct,
    swpYears,
    swpReturnPct,
  } = activePlanObj;

  const withdrawnRatio =
    result.totalBenefit > 0
      ? Math.min(100, Math.round((result.totalWithdrawn / result.totalBenefit) * 100))
      : 0;
  const legacyRatio = 100 - withdrawnRatio;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.schedule.length, result2.schedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Bal: result1.schedule[idx]?.endBalance ?? null,
      plan2Bal: result2.schedule[idx]?.endBalance ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: TrendingUp,
        title: t.insightBuildTitle,
        body: t.insightBuildBody(
          formatINRCompact(result.totalInvested),
          formatINRCompact(result.corpusAtSwitch),
          result.switchMult
        ),
      },
      {
        icon: Lightbulb,
        title: t.insightSustainTitle,
        body: t.insightSustainBody(result.initDrawRatePct, swpReturnPct),
      },
      {
        icon: Wallet,
        title: t.insightTotalTitle,
        body: t.insightTotalBody(
          formatINRCompact(result.totalWithdrawn),
          formatINRCompact(result.finalLegacyCorpus),
          formatINRCompact(result.totalBenefit)
        ),
      },
    ],
    [t, result, swpReturnPct]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawayHybrid(
        existingLumpsum,
        formatINR(monthlySip),
        sipYears,
        formatINRCompact(result.corpusAtSwitch),
        formatINR(monthlySwp),
        swpYears,
        formatINRCompact(result.totalWithdrawn),
        formatINRCompact(result.finalLegacyCorpus)
      ),
    [t, existingLumpsum, monthlySip, sipYears, monthlySwp, swpYears, result]
  );

  const unifiedStoryProof = useMemo(() => {
    const totalYears = sipYears + swpYears;
    const steps = [
      {
        label: `Phase 1 Capital Put In (${sipYears} Yrs Build)`,
        detail: `${existingLumpsum > 0 ? `${formatINRCompact(existingLumpsum)} lumpsum + ` : ""}${formatINR(
          monthlySip
        )}/mo SIP${sipStepUpPct > 0 ? ` (+${sipStepUpPct}%/yr)` : ""}`,
        value: formatINR(result.totalInvested),
      },
      {
        label: `Retirement Corpus Built at Year ${sipYears} (@ ${sipReturnPct}% p.a.)`,
        detail: `Capital multiplies ${result.switchMult}x during working years`,
        value: formatINR(result.corpusAtSwitch),
      },
      {
        label: `Phase 2 Monthly Pension (${swpYears} Yrs SWP)`,
        detail: `Starts at ${formatINR(monthlySwp)}/mo (${result.initDrawRatePct}% annual draw rate)${
          swpStepUpPct > 0 ? `, rising ${swpStepUpPct}%/yr` : ""
        }`,
        value: `+${formatINR(result.totalWithdrawn)} Drawn`,
      },
      {
        label: `Remaining Legacy Corpus at Year ${totalYears} (@ ${swpReturnPct}% p.a.)`,
        detail:
          result.depletedAtSwpYear !== null
            ? `Corpus depletes in Retirement Year ${result.depletedAtSwpYear}`
            : `Corpus remains positive across all ${swpYears} retirement years`,
        value: formatINR(result.finalLegacyCorpus),
      },
      {
        label: "Combined Total Retirement Benefit (Pension + Legacy)",
        detail: `${formatINR(result.totalWithdrawn)} + ${formatINR(result.finalLegacyCorpus)}`,
        value: formatINR(result.totalBenefit),
      },
    ];

    const auditTable = {
      title: `Year-by-Year Retirement Ledger (${sipYears}Y Build + ${swpYears}Y SWP)`,
      headers: ["Year", "Phase", "Cashflow/mo", "Total In", "Total Out", "End Balance"],
      rows: result.schedule.map((r) => [
        `Yr ${r.year}`,
        r.phase,
        `${r.phase === "BUILD" ? "+" : "-"}${formatINR(r.monthlyFlow)}/mo`,
        formatINRCompact(r.cumInvested),
        r.cumWithdrawn > 0 ? formatINRCompact(r.cumWithdrawn) : "—",
        formatINRCompact(r.endBalance),
      ]),
    };

    return {
      title: `Simple Retirement Arithmetic (${sipYears}Y Build → ${swpYears}Y SWP)`,
      resultValue: formatINRCompact(result.finalLegacyCorpus),
      exactValue: `Total Benefit: ${formatINRCompact(result.totalBenefit)} (Drawn ${formatINRCompact(
        result.totalWithdrawn
      )} + Legacy ${formatINRCompact(result.finalLegacyCorpus)})`,
      rule: "Phase 1 compounds monthly SIPs + lumpsum until retirement; Phase 2 grows the remaining corpus monthly while paying out your pension.",
      steps,
      auditTable,
    };
  }, [
    existingLumpsum,
    monthlySip,
    sipStepUpPct,
    sipYears,
    sipReturnPct,
    monthlySwp,
    swpStepUpPct,
    swpYears,
    swpReturnPct,
    result,
  ]);

  const benefitDiffTop = result2.totalBenefit - result1.totalBenefit;
  const plan1SummaryTop = `${
    plan1.existingLumpsum > 0 ? `${formatINRCompact(plan1.existingLumpsum)}+` : ""
  }${formatINRCompact(plan1.monthlySip)}/m (${plan1.sipYears}y) → ${formatINRCompact(
    plan1.monthlySwp
  )}/m (${plan1.swpYears}y)`;
  const plan2SummaryTop = `${
    plan2.existingLumpsum > 0 ? `${formatINRCompact(plan2.existingLumpsum)}+` : ""
  }${formatINRCompact(plan2.monthlySip)}/m (${plan2.sipYears}y) → ${formatINRCompact(
    plan2.monthlySwp
  )}/m (${plan2.swpYears}y)`;

  useEffect(() => {
    const totalYears = sipYears + swpYears;
    const storyChapters = isCompareMode
      ? [
          {
            tag: "Plan 1 • Baseline",
            title: "Total Benefit (Out + Legacy)",
            amount: formatINRCompact(result1.totalBenefit),
            body: `${plan1SummaryTop} • Built ${formatINRCompact(result1.corpusAtSwitch)} → Legacy ${formatINRCompact(result1.finalLegacyCorpus)}`,
          },
          {
            tag: "Plan 2 • Alternative",
            title: "Total Benefit (Out + Legacy)",
            amount: formatINRCompact(result2.totalBenefit),
            body: `${plan2SummaryTop} • Built ${formatINRCompact(result2.corpusAtSwitch)} → Legacy ${formatINRCompact(result2.finalLegacyCorpus)}`,
          },
          {
            tag: "Net Advantage",
            title: benefitDiffTop >= 0 ? "Plan 2 Leads By" : "Plan 1 Leads By",
            amount: `${benefitDiffTop >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(benefitDiffTop))}`,
            body:
              benefitDiffTop === 0
                ? "Identical total retirement value across both plans."
                : `Delivers ${formatINRCompact(Math.abs(benefitDiffTop))} more combined pension + legacy.`,
          },
        ]
      : [
          {
            tag: t.step1Tag,
            title: t.step1Title,
            amount: formatINRCompact(result.corpusAtSwitch),
            body: t.step1Desc(
              formatINRCompact(result.totalInvested),
              sipYears,
              result.switchMult,
              formatINRCompact(result.corpusAtSwitch)
            ),
          },
          {
            tag: t.step2Tag,
            title: t.step2Title,
            amount: formatINRCompact(result.totalWithdrawn),
            body: t.step2Desc(
              formatINR(monthlySwp),
              swpStepUpPct,
              swpYears,
              formatINRCompact(result.totalWithdrawn),
              result.initDrawRatePct
            ),
          },
          {
            tag: t.step3Tag,
            title: t.step3Title,
            amount: formatINRCompact(result.finalLegacyCorpus),
            body: t.step3Desc(
              formatINRCompact(result.finalLegacyCorpus),
              formatINRCompact(result.totalBenefit),
              totalYears
            ),
          },
        ];

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `${t.waPhase1Header}\n` +
      (existingLumpsum > 0
        ? `• ${t.waExistingLump}: *${formatINRCompact(existingLumpsum)}*\n`
        : "") +
      (monthlySip > 0
        ? `• ${t.waSip}: *${formatINR(monthlySip)}/mo* (+${sipStepUpPct}%/yr)\n`
        : "") +
      `• ${t.waSipDuration}: *${sipYears} ${t.yearsUnit}* @ *${sipReturnPct}% p.a.*\n` +
      `• ${t.waTotalInvested}: *${formatINRCompact(result.totalInvested)}*\n` +
      `• *${t.waCorpusBuilt}: ${formatINRCompact(result.corpusAtSwitch)}*\n\n` +
      `${t.waPhase2Header}\n` +
      `• ${t.waSwp}: *${formatINR(monthlySwp)}/mo* (+${swpStepUpPct}%/yr, ${swpYears} ${t.yearsUnit} @ ${swpReturnPct}%)\n` +
      `• ${t.waTotalWithdrawn}: *${formatINRCompact(result.totalWithdrawn)}*\n` +
      `• *${t.waFinalCorpus}: ${formatINRCompact(result.finalLegacyCorpus)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const step = totalYears <= 10 ? 2 : 5;
    const milestones = result.schedule
      .filter(
        (r) =>
          r.year === 1 || r.year === sipYears || r.year % step === 0 || r.year === totalYears
      )
      .map((r) => ({
        year: `${r.year} (${r.phase})`,
        sip: `${formatINR(r.monthlyFlow)}/mo`,
        invested: formatINRCompact(r.cumInvested),
        profit:
          r.phase === "BUILD"
            ? `+${formatINRCompact(Math.max(0, r.endBalance - r.cumInvested))}`
            : `Out: ${formatINRCompact(r.cumWithdrawn)}`,
        total: formatINRCompact(r.endBalance),
      }));

    const fullTable = {
      title: `${t.viewTable} (${sipYears}Y Build + ${swpYears}Y SWP)`,
      headers: [
        t.colYear,
        t.colPhase,
        t.colMonthlyFlow,
        t.colCumInvested,
        t.colCumWithdrawn,
        t.colEndBalance,
      ],
      rows: result.schedule.map((row) => ({
        highlight: row.year === sipYears,
        cells: [
          `${t.yrShort} ${row.year}${row.year === sipYears ? " ★" : ""}`,
          row.phase,
          `${row.phase === "BUILD" ? "+" : "-"}${formatINR(row.monthlyFlow)}/mo`,
          formatINRCompact(row.cumInvested),
          row.cumWithdrawn > 0 ? formatINRCompact(row.cumWithdrawn) : "—",
          formatINRCompact(row.endBalance),
        ],
      })),
    };

    onSummaryChange({
      title: isCompareMode ? "Retirement Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${sipYears}Y Build (${
        existingLumpsum > 0 ? `${formatINRCompact(existingLumpsum)} + ` : ""
      }${formatINR(monthlySip)}/mo) → ${swpYears}Y SWP (${formatINR(monthlySwp)}/mo)`,
      takeaway: takeawaySentence,
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      whatsappText: text,
      assumptions: [
        {
          label: t.waExistingLump,
          value: existingLumpsum > 0 ? formatINRCompact(existingLumpsum) : "₹0",
        },
        {
          label: `${t.waSip} (${sipYears}y)`,
          value: `${formatINR(monthlySip)} (+${sipStepUpPct}%) @ ${sipReturnPct}%`,
        },
        {
          label: `${t.waSwp} (${swpYears}y)`,
          value: `${formatINR(monthlySwp)} (+${swpStepUpPct}%)`,
        },
        { label: "SWP Rate", value: `${swpReturnPct}% p.a.` },
      ],
      highlights: [
        {
          label: t.corpusAtSwitchTitle,
          sub: `Built at Year ${sipYears}`,
          value: formatINRCompact(result.corpusAtSwitch),
        },
        {
          label: t.totalWithdrawnTitle,
          sub: `Drawn over ${swpYears} ${t.yearsUnit}`,
          value: formatINRCompact(result.totalWithdrawn),
        },
        {
          label: t.finalLegacyTitle,
          sub: `At end of Year ${totalYears}`,
          value: formatINRCompact(result.finalLegacyCorpus),
          isHero: true,
        },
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
            data: result.schedule.map((r) => ({
              ...r,
              endBalance: r.endBalance,
              totalInvested: r.cumInvested,
            })),
            showFd: false,
            crossoverYear: sipYears,
            labels: {
              chartTitle: t.chartTitle,
              total: t.legendBalance,
              invested: t.legendInvested,
            },
          },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName,
    existingLumpsum,
    monthlySip,
    sipStepUpPct,
    sipYears,
    sipReturnPct,
    monthlySwp,
    swpStepUpPct,
    swpYears,
    swpReturnPct,
    result,
    result1,
    result2,
    isCompareMode,
    benefitDiffTop,
    plan1SummaryTop,
    plan2SummaryTop,
    twoPlanChartData,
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
    : [
        {
          label: t.legendBalance,
          textClass: "text-sky-700 dark:text-sky-300",
          dotClass: "bg-sky-600",
        },
        {
          label: t.legendInvested,
          textClass: "text-slate-600 dark:text-zinc-300",
          dotClass: "bg-slate-400",
        },
        {
          label: t.legendWithdrawn,
          textClass: "text-amber-700 dark:text-amber-300",
          dotClass: "bg-amber-500",
        },
      ];

  const plan1Summary = `${
    plan1.existingLumpsum > 0 ? `${formatINRCompact(plan1.existingLumpsum)}+` : ""
  }${formatINRCompact(plan1.monthlySip)}/m (${plan1.sipYears}y) → ${formatINRCompact(
    plan1.monthlySwp
  )}/m (${plan1.swpYears}y)`;
  const plan2Summary = `${
    plan2.existingLumpsum > 0 ? `${formatINRCompact(plan2.existingLumpsum)}+` : ""
  }${formatINRCompact(plan2.monthlySip)}/m (${plan2.sipYears}y) → ${formatINRCompact(
    plan2.monthlySwp
  )}/m (${plan2.swpYears}y)`;
  const benefitDiff = result2.totalBenefit - result1.totalBenefit;

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Growth Trajectory", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Yearly Table", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
    ...(isCompareMode ? [{ id: "compare", label: "Plan A vs Plan B", icon: Layers }] : []),
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      {/* Phase Switcher: 1. Build Corpus | 2. Monthly Pension (SWP) */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
          Phase
        </span>
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/[0.1] p-0.5 bg-slate-50 dark:bg-white/[0.03]">
          <button
            type="button"
            onClick={() => setRailPhase("sip")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
              railPhase === "sip"
                ? "bg-white dark:bg-zinc-800 text-sky-700 dark:text-sky-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            {t.phase1Tab}
          </button>
          <button
            type="button"
            onClick={() => setRailPhase("swp")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
              railPhase === "swp"
                ? "bg-white dark:bg-zinc-800 text-amber-700 dark:text-amber-300 shadow-xs"
                : "text-slate-500 dark:text-zinc-400"
            }`}
          >
            {t.phase2Tab}
          </button>
        </div>
      </div>

      {railPhase === "sip" ? (
        <div className="space-y-4">
          <CleanSlider
            id="sipswp-monthly-sip"
            label={t.sipAmountLabel}
            value={monthlySip}
            min={0}
            max={500000}
            step={1000}
            prefix="₹"
            presets={[
              { label: "₹0", value: 0 },
              { label: "₹15k", value: 15000 },
              { label: "₹25k", value: 25000 },
              { label: "₹50k", value: 50000 },
            ]}
            onChange={(val) => updatePlan1({ monthlySip: val })}
          />
          <CleanSlider
            id="sipswp-sip-years"
            label={t.sipYearsLabel}
            value={sipYears}
            min={1}
            max={30}
            step={1}
            suffix={` ${t.yearsUnit}`}
            presets={[
              { label: "10Y", value: 10 },
              { label: "15Y", value: 15 },
              { label: "20Y", value: 20 },
            ]}
            onChange={(val) => updatePlan1({ sipYears: val })}
          />
          <CleanSlider
            id="sipswp-sip-return"
            label={t.sipReturnLabel}
            value={sipReturnPct}
            min={6}
            max={20}
            step={0.5}
            suffix="% p.a."
            presets={[
              { label: "10%", value: 10 },
              { label: "12%", value: 12 },
              { label: "14%", value: 14 },
            ]}
            onChange={(val) => updatePlan1({ sipReturnPct: val })}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <CleanSlider
            id="sipswp-monthly-swp"
            label={t.swpAmountLabel}
            value={monthlySwp}
            min={5000}
            max={300000}
            step={2500}
            prefix="₹"
            presets={[
              { label: "₹50k", value: 50000 },
              { label: "₹75k", value: 75000 },
              { label: "₹1L", value: 100000 },
              { label: "₹1.5L", value: 150000 },
            ]}
            onChange={(val) => updatePlan1({ monthlySwp: val })}
          />
          <CleanSlider
            id="sipswp-swp-years"
            label={t.swpYearsLabel}
            value={swpYears}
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
            onChange={(val) => updatePlan1({ swpYears: val })}
          />
          <CleanSlider
            id="sipswp-swp-return"
            label={t.swpReturnLabel}
            value={swpReturnPct}
            min={5}
            max={15}
            step={0.5}
            suffix="% p.a."
            presets={[
              { label: "8%", value: 8 },
              { label: "9%", value: 9 },
              { label: "10%", value: 10 },
            ]}
            onChange={(val) => updatePlan1({ swpReturnPct: val })}
          />
        </div>
      )}

      {/* Optional Add-ons */}
      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Optional Assumptions"}
        </div>

        <InlineToggleRow
          label={t.addonExistingLump || "Existing Lumpsum"}
          description="Include existing retirement savings invested today"
          active={showExistingPanel || existingLumpsum > 0}
          onToggle={() => {
            const next = !(showExistingPanel || existingLumpsum > 0);
            setShowExistingPanel(next);
            updatePlan1({ existingLumpsum: next ? existingLumpsum || 500000 : 0 });
          }}
        >
          <CleanSlider
            id="sipswp-existing-lump"
            label={t.existingLumpsumLabel}
            value={existingLumpsum}
            min={0}
            max={10000000}
            step={100000}
            prefix="₹"
            presets={[
              { label: "₹10L", value: 1000000 },
              { label: "₹25L", value: 2500000 },
              { label: "₹50L", value: 5000000 },
            ]}
            onChange={(val) => updatePlan1({ existingLumpsum: val })}
          />
        </InlineToggleRow>

        {monthlySip > 0 && (
          <InlineToggleRow
            label={t.addonSipStepUp || "Yearly SIP Increase"}
            description="Step up monthly SIP annually during build years"
            active={showSipStepPanel || sipStepUpPct > 0}
            onToggle={() => {
              const next = !(showSipStepPanel || sipStepUpPct > 0);
              setShowSipStepPanel(next);
              updatePlan1({ sipStepUpPct: next ? sipStepUpPct || 10 : 0 });
            }}
          >
            <CleanSlider
              id="sipswp-sip-stepup"
              label={t.sipStepUpLabel}
              value={sipStepUpPct}
              min={0}
              max={25}
              step={1}
              suffix="% / yr"
              presets={[
                { label: "5%", value: 5 },
                { label: "10%", value: 10 },
                { label: "15%", value: 15 },
              ]}
              onChange={(val) => updatePlan1({ sipStepUpPct: val })}
            />
          </InlineToggleRow>
        )}

        <InlineToggleRow
          label={t.addonSwpStepUp || "Inflation Pension Step-Up"}
          description="Increase monthly pension yearly to counter inflation"
          active={showSwpStepPanel || swpStepUpPct > 0}
          onToggle={() => {
            const next = !(showSwpStepPanel || swpStepUpPct > 0);
            setShowSwpStepPanel(next);
            updatePlan1({ swpStepUpPct: next ? swpStepUpPct || 5 : 0 });
          }}
        >
          <CleanSlider
            id="sipswp-swp-stepup"
            label={t.swpStepUpLabel}
            value={swpStepUpPct}
            min={0}
            max={15}
            step={1}
            suffix="% / yr"
            presets={[
              { label: "5%", value: 5 },
              { label: "7%", value: 7 },
            ]}
            onChange={(val) => updatePlan1({ swpStepUpPct: val })}
          />
        </InlineToggleRow>

        <InlineToggleRow
          label="Compare with Plan B"
          description="Side-by-side comparison of two retirement strategies"
          active={isCompareMode}
          onToggle={() => {
            const next = !isCompareMode;
            setIsCompareMode(next);
            if (next) {
              updatePlan2({
                ...plan1,
                sipStepUpPct: plan1.sipStepUpPct > 0 ? plan1.sipStepUpPct + 5 : 10,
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
              id="sipswp-plan2-sip"
              label={`Plan B ${t.sipAmountLabel}`}
              value={plan2.monthlySip}
              min={0}
              max={500000}
              step={1000}
              prefix="₹"
              onChange={(val) => updatePlan2({ monthlySip: val })}
            />
            <CleanSlider
              id="sipswp-plan2-sip-years"
              label={`Plan B ${t.sipYearsLabel}`}
              value={plan2.sipYears}
              min={1}
              max={30}
              step={1}
              suffix={` ${t.yearsUnit}`}
              onChange={(val) => updatePlan2({ sipYears: val })}
            />
            <CleanSlider
              id="sipswp-plan2-swp"
              label={`Plan B ${t.swpAmountLabel}`}
              value={plan2.monthlySwp}
              min={5000}
              max={300000}
              step={2500}
              prefix="₹"
              onChange={(val) => updatePlan2({ monthlySwp: val })}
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
              <span>{sipYears}Y Build + {swpYears}Y Pension</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {formatINRCompact(result.finalLegacyCorpus)}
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
          {/* Takeaway + Recalculating Indicator */}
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
              {/* Left Pane: Remaining Legacy & Sustainability */}
              <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      {t.finalLegacyTitle || "Remaining Legacy Corpus"}
                    </span>
                    {result.depletedAtSwpYear !== null ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
                        <AlertTriangle size={11} />
                        {t.depletionAlert(result.depletedAtSwpYear)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck size={11} />
                        {t.sustainableBadge}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      {formatINRCompact(result.finalLegacyCorpus)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
                      at Yr {sipYears + swpYears}
                    </span>
                  </div>
                </div>

                {/* Proportional Bar */}
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${withdrawnRatio}%` }}
                    />
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${legacyRatio}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="text-amber-600 dark:text-amber-400">
                      Pension Drawn {withdrawnRatio}%
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Legacy {legacyRatio}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Pane: Retirement Math Ledger */}
              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.totalPocketInvested}
                  </span>
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    {formatINRCompact(result.totalInvested)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.corpusAtSwitchTitle} ({result.switchMult}x)
                  </span>
                  <span className="font-extrabold text-sky-700 dark:text-sky-300">
                    {formatINRCompact(result.corpusAtSwitch)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    + {t.totalWithdrawnTitle}
                  </span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">
                    {formatINRCompact(result.totalWithdrawn)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    = {t.metricTotalValue || "Total Value"}
                  </span>
                  <span className="font-black text-emerald-700 dark:text-emerald-300 text-sm">
                    {formatINRCompact(result.totalBenefit)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* EXPLORE DEEPER TABS */}
          <ExploreDeeperTabs
            tabs={exploreTabs}
            activeTab={activeDeepTab}
            onToggle={(id) => setActiveDeepTab((prev) => (prev === id ? null : id))}
          />

          {/* TAB 1: GROWTH TRAJECTORY */}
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
                    data={isCompareMode ? twoPlanChartData : result.schedule}
                    margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="comboBalGrad" x1="0" y1="0" x2="0" y2="1">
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
                      content={<CustomComboTooltip t={t} isCompareMode={isCompareMode} />}
                    />
                    {!isCompareMode && (
                      <ReferenceLine
                        x={sipYears}
                        stroke="#0284c7"
                        strokeDasharray="4 4"
                        label={{
                          value: t.switchMarker(sipYears),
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
                          dataKey="plan1Bal"
                          stroke="#4f46e5"
                          strokeWidth={2.2}
                          fill="#4f46e5"
                          fillOpacity={0.12}
                        />
                        <Area
                          type="monotone"
                          dataKey="plan2Bal"
                          stroke="#0284c7"
                          strokeWidth={2.5}
                          fill="url(#comboBalGrad)"
                        />
                      </>
                    ) : (
                      <>
                        <Area
                          type="monotone"
                          dataKey="endBalance"
                          stroke="#0284c7"
                          strokeWidth={2.5}
                          fill="url(#comboBalGrad)"
                        />
                        <Area
                          type="monotone"
                          dataKey="cumInvested"
                          stroke="#64748b"
                          strokeWidth={1.6}
                          fill="#64748b"
                          fillOpacity={0.06}
                        />
                        <Area
                          type="monotone"
                          dataKey="cumWithdrawn"
                          stroke="#d97706"
                          strokeWidth={2}
                          strokeDasharray="5 3"
                          fillOpacity={0}
                        />
                      </>
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* TAB 2: YEARLY TABLE (Mobile Native Cards + Desktop Table) */}
          {activeDeepTab === "table" && (
            <div className="space-y-3 pt-1">
              <div className="px-3 py-2 rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/20 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                {t.tableInsightBanner(sipYears, result.depletedAtSwpYear)}
              </div>

              {/* Mobile Native Stacked Cards (< sm) */}
              <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl bg-white dark:bg-[#0d111a] max-h-[380px] overflow-y-auto">
                {result.schedule.map((row) => {
                  const isSwitch = row.year === sipYears;
                  const isBuild = row.phase === "BUILD";
                  return (
                    <div
                      key={row.year}
                      className={`p-3 space-y-1.5 tabular-nums ${
                        isSwitch ? "bg-sky-50/70 dark:bg-sky-400/[0.06]" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {t.yrShort} {row.year} {isSwitch ? "★" : ""}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isBuild
                                ? "bg-sky-50 text-sky-700 dark:bg-sky-400/[0.12] dark:text-sky-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                            }`}
                          >
                            {row.phase}
                          </span>
                        </div>
                        <span className="text-xs font-black text-slate-900 dark:text-white">
                          {formatINRCompact(row.endBalance)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                        <span className={isBuild ? "text-sky-700 dark:text-sky-300 font-semibold" : "text-amber-600 dark:text-amber-400 font-semibold"}>
                          {isBuild ? "+" : "-"}{formatINR(row.monthlyFlow)}/mo
                        </span>
                        <span>
                          {row.cumWithdrawn > 0
                            ? `Withdrawn: ${formatINRCompact(row.cumWithdrawn)}`
                            : `Invested: ${formatINRCompact(row.cumInvested)}`}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table (>= sm) */}
              <div className="hidden sm:block max-h-[360px] overflow-y-auto border border-slate-200 dark:border-white/[0.08] rounded-xl">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                    <tr>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colPhase}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colMonthlyFlow}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colCumInvested}</th>
                      <th className="py-2 px-2.5 whitespace-nowrap">{t.colCumWithdrawn}</th>
                      <th className="py-2 px-2.5 text-right whitespace-nowrap">
                        {t.colEndBalance}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    {result.schedule.map((row) => {
                      const isSwitch = row.year === sipYears;
                      const isBuild = row.phase === "BUILD";
                      return (
                        <tr
                          key={row.year}
                          className={
                            isSwitch
                              ? "bg-sky-50/90 dark:bg-sky-400/[0.08]"
                              : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                          }
                        >
                          <td className="py-2 px-2.5 font-bold whitespace-nowrap">
                            {t.yrShort} {row.year}
                            {isSwitch ? " ★" : ""}
                          </td>
                          <td className="py-2 px-2.5 whitespace-nowrap">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                isBuild
                                  ? "bg-sky-50 text-sky-700 dark:bg-sky-400/[0.12] dark:text-sky-300"
                                  : "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                              }`}
                            >
                              {row.phase}
                            </span>
                          </td>
                          <td
                            className={`py-2 px-2.5 font-semibold whitespace-nowrap ${
                              isBuild ? "text-sky-700" : "text-amber-700"
                            }`}
                          >
                            {isBuild ? "+" : "-"}
                            {formatINR(row.monthlyFlow)}/mo
                          </td>
                          <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">
                            {formatINRCompact(row.cumInvested)}
                          </td>
                          <td className="py-2 px-2.5 text-amber-700 dark:text-amber-300 whitespace-nowrap">
                            {row.cumWithdrawn > 0 ? formatINRCompact(row.cumWithdrawn) : "—"}
                          </td>
                          <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">
                            {formatINRCompact(row.endBalance)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CLIENT TALKING POINTS */}
          {activeDeepTab === "insights" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {advisoryInsights.map((ins, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] space-y-1"
                >
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {ins.title}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {ins.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: HOW MATH WORKS */}
          {activeDeepTab === "math" && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    tag: t.step1Tag,
                    title: t.step1Title,
                    amount: formatINRCompact(result.corpusAtSwitch),
                    body: t.step1Desc(
                      formatINRCompact(result.totalInvested),
                      sipYears,
                      result.switchMult,
                      formatINRCompact(result.corpusAtSwitch)
                    ),
                  },
                  {
                    tag: t.step2Tag,
                    title: t.step2Title,
                    amount: formatINRCompact(result.totalWithdrawn),
                    body: t.step2Desc(
                      formatINR(monthlySwp),
                      swpStepUpPct,
                      swpYears,
                      formatINRCompact(result.totalWithdrawn),
                      result.initDrawRatePct
                    ),
                  },
                  {
                    tag: t.step3Tag,
                    title: t.step3Title,
                    amount: formatINRCompact(result.finalLegacyCorpus),
                    body: t.step3Desc(
                      formatINRCompact(result.finalLegacyCorpus),
                      formatINRCompact(result.totalBenefit),
                      sipYears + swpYears
                    ),
                  },
                ].map((ch) => (
                  <div
                    key={ch.tag}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                          {ch.tag}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {ch.title}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {ch.body}
                      </p>
                    </div>
                    <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums shrink-0">
                      {ch.amount}
                    </span>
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

          {/* TAB 5: PLAN A VS PLAN B */}
          {activeDeepTab === "compare" && isCompareMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 tabular-nums">
              {[
                { label: t.plan1Label || "Plan A", summary: plan1Summary, res: result1, isWinner: benefitDiff < 0 },
                { label: t.plan2Label || "Plan B", summary: plan2Summary, res: result2, isWinner: benefitDiff > 0 },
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
                    {formatINRCompact(p.res.totalBenefit)}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] space-y-1 text-[11px] text-slate-600 dark:text-zinc-300">
                    <div className="flex justify-between">
                      <span>{t.corpusAtSwitchTitle}</span>
                      <span className="font-bold">{formatINRCompact(p.res.corpusAtSwitch)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.totalWithdrawnTitle}</span>
                      <span className="font-bold">{formatINRCompact(p.res.totalWithdrawn)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.finalLegacyTitle}</span>
                      <span className="font-bold">{formatINRCompact(p.res.finalLegacyCorpus)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SEBI-COMPLIANT FOOTNOTE */}
          <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            Illustrative calculation for investor education &amp; retirement cashflow planning purposes only. Mutual Fund investments are subject to market risks; assumed returns are not guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SipSwpCalculator;