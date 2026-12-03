import React, { useState, useMemo, useEffect } from "react";
import {
  Wallet,
  Zap,
  Scale,
  X,
  Target,
  Lightbulb,
  TrendingUp,
  Receipt,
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
  TAX_SLAB_OPTIONS,
  SegmentedTabs,
  TaxTreatmentSwitch,
  TwoPlanSelectorDrawer,
  TwoPlanComparisonCards,
  AdvisoryInsightsGrid,
  FdBenchmarkCards,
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
    storyBadge: "Your Wealth Story",
    storyHeadline: (principal, yrs, total) =>
      `Investing ${principal} once for ${yrs} years builds ${total}.`,
    storyHeadlineGoal: (target, yrs, principal) =>
      `To build ${target} in ${yrs} years, invest ${principal} today.`,
    step1Tag: "Chapter 1 • Initial Capital",
    step1Title: "What You Invest Today",
    step1Desc: (principal, yrs) =>
      `A single one-time investment of ${principal} left untouched to compound uninterrupted for ${yrs} years.`,
    step2Tag: "Chapter 2 • Uninterrupted Compounding",
    step2Title: "What Time & Growth Build",
    step2Desc: (doubleYr, finalYrGain) =>
      doubleYr
        ? `Your money doubles (2x) by Year ${doubleYr} and earns ${finalYrGain}/yr in passive gains during your final year!`
        : `Every year's gain stays invested to earn returns on itself — generating ${finalYrGain}/yr by maturity.`,
    step3Tag: "Chapter 3 • Real-World Value",
    step3Title: "Your Final Wealth & Today's Buying Power",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `After paying ${taxPaid} in tax, your ` : "Your "}capital multiplies ${mult}x. Adjusted for ${inf}% annual inflation, it buys what ${realVal} buys today.`,
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} builds ${extraCorpus} more final wealth (${extraProfit} more profit for ${extraInvested} difference in capital).`,
    compareChartTitle: "Side-by-Side Wealth Trajectory",
    addonFd: "Compare vs. Bank FD",

    calcByLumpsum: "By Lumpsum",
    calcByGoal: "By Target Goal",
    targetGoalLabel: "Target Maturity Goal",
    targetGoalTip: "Desired final corpus you want your one-time investment to reach.",
    goalSeekHeroBadge: "Required One-Time Investment",
    goalSeekSubNote: (target, yrs, ret) =>
      `Invested today at ${ret}% p.a. to reach ${target} in ${yrs} years.`,
    principalLabel: "One-Time Investment",
    principalTip: "Total lumpsum capital deployed upfront today.",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Diversified equity funds have averaged 11%–13% p.a. over 10+ years.",
    yearsLabel: "Investment Horizon",
    yearsTip: "Uninterrupted compounding accelerates sharply in later years.",
    heroTitlePre: "Projected Maturity Value",
    heroTitlePost: "Net Post-Tax Maturity Value",
    investedLabel: "Capital Invested",
    profitLabelPre: "Wealth Gain",
    profitLabelPost: "Net Gain",
    multiplierLabel: "Multiple",
    takeawaySentence: (principal, profit, total, yrs, mult, isPostTax) =>
      `Over ${yrs} years, a one-time investment of ${principal} generates ${profit} in ${
        isPostTax ? "post-tax " : ""
      }compounding gains — growing your capital ${mult}x to ${total}.`,
    insightDoubleTitle: "Rule of 72 Doubling",
    insightDoubleBody: (rate, doubleYr, yrsToDouble) =>
      doubleYr
        ? `At ${rate}% p.a., your capital doubles every ${yrsToDouble} yrs (reaches 2x by Year ${doubleYr}).`
        : `At ${rate}% p.a., capital doubles every ${yrsToDouble} yrs. Extend horizon to unlock full doubling.`,
    insightTaxTitle: "Tax-Efficiency Edge",
    insightTaxBody: (edge, slab, taxPaid) =>
      `12.5% LTCG (₹1.25L exempt) beats ${slab}% annual FD tax by +${edge} (Est. MF tax: ${taxPaid}).`,
    insightRealTitle: "Purchasing Power",
    insightRealBody: (realVal, inf) =>
      `At ${inf}% inflation, this corpus equals ${realVal} in today's lifestyle value.`,
    growthChartTitle: "Lumpsum Growth Trajectory",
    growthChartSub: "Synced with your tax & benchmark settings",
    doublingMarkerLabel: (yr) => `Yr ${yr}: 2x Capital`,
    legendPrincipal: "Initial Capital",
    legendMf: "MF Value",
    legendFd: "Bank FD (Post-Tax)",
    colPrincipal: "Invested",
    colAnnualGain: "Annual Gain",
    colProfit: "Total Gain",
    colMultiple: "Multiple",
    colMfTotal: "MF Value",
    tableInsightBanner: (yr) =>
      yr
        ? `Highlighted Row (Year ${yr}): Your investment doubles (2x initial capital) from this year onward.`
        : "Tip: Uninterrupted compounding accelerates in the second half of your horizon.",
    waIntro: () =>
      "Here is your personalized *Lumpsum Wealth Illustration* prepared by *Dalal Investments*:",
    waPrincipal: "One-Time Investment",
    waDuration: "Investment Horizon",
    waReturn: "Expected Return Rate",
    waOutcomeHeader: "2️⃣ *Projected Wealth Outcome*",
    waInvested: "Initial Capital Invested",
    waProfit: "Wealth Gain (Pre-Tax)",
    waTotal: "Pre-Tax Maturity Value",
    waPostTaxTotal: "Post-Tax Maturity Value (12.5% LTCG)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *Bank FD vs. Mutual Fund (Pre-Tax & Post-Tax)*\n` +
      `• Bank FD (${fdRate}%): Pre-Tax *${fdPre}* | Post-Tax (${slab}% slab): *${fdPost}*\n` +
      `• Mutual Fund: Post-Tax (12.5% LTCG): *${mfPost}*\n` +
      `• *Net Post-Tax Advantage with MF: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• Purchasing Power in Today's Terms (at ${inf}% inflation): *${realVal}*\n`,
    pdfTitle: "Lumpsum Investment Wealth Illustration",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    storyBadge: "आपकी वेल्थ स्टोरी",
    storyHeadline: (principal, yrs, total) =>
      `आज ${principal} एक बार निवेश करने से ${yrs} वर्षों में ${total} तैयार होते हैं।`,
    storyHeadlineGoal: (target, yrs, principal) =>
      `${yrs} वर्षों में ${target} बनाने के लिए आज ${principal} निवेश करें।`,
    step1Tag: "अध्याय 1 • शुरुआती पूंजी",
    step1Title: "आपने आज कितना निवेश किया",
    step1Desc: (principal, yrs) =>
      `${principal} का एकमुश्त निवेश जिसे बिना किसी रुकावट के ${yrs} वर्षों तक बढ़ने दिया गया।`,
    step2Tag: "अध्याय 2 • कंपाउंडिंग का जादू",
    step2Title: "समय और ग्रोथ ने कितना कमाया",
    step2Desc: (doubleYr, finalYrGain) =>
      doubleYr
        ? `आपकी पूंजी वर्ष ${doubleYr} में दोगुनी (2x) हो जाती है और अंतिम वर्ष में फंड अकेले ${finalYrGain}/वर्ष कमाता है!`
        : `हर साल का मुनाफा आगे बढ़ता रहता है — अंतिम वर्ष में आपका फंड ${finalYrGain}/वर्ष कमाता है।`,
    step3Tag: "अध्याय 3 • वास्तविक मूल्य",
    step3Title: "कुल वेल्थ और आज की क्रय शक्ति",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `${taxPaid} टैक्स चुकाने के बाद आपका ` : "आपका "}पैसा ${mult} गुना बढ़ा। ${inf}% महंगाई के बाद यह आज के ${realVal} के बराबर है।`,
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} में ${extraInvested} के निवेश अंतर के साथ ${extraCorpus} अधिक अंतिम वेल्थ (${extraProfit} अधिक मुनाफा) बनती है।`,
    compareChartTitle: "दोनों प्लान की ग्रोथ तुलना",
    addonFd: "बैंक FD से तुलना",

    calcByLumpsum: "एकमुश्त राशि से",
    calcByGoal: "लक्ष्य राशि से",
    targetGoalLabel: "लक्ष्य मैच्योरिटी राशि",
    targetGoalTip: "अवधि के अंत में आप कितना कुल फंड बनाना चाहते हैं।",
    goalSeekHeroBadge: "आवश्यक एकमुश्त निवेश",
    goalSeekSubNote: (target, yrs, ret) =>
      `${yrs} वर्षों में ${ret}% p.a. पर ${target} पाने के लिए आज आवश्यक निवेश।`,
    principalLabel: "एकमुश्त निवेश राशि",
    principalTip: "आज एक साथ निवेश की जाने वाली कुल पूंजी।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    yearsLabel: "निवेश की अवधि",
    yearsTip: "लंबे समय में बिना रुकावट कंपाउंडिंग तेजी से बढ़ती है।",
    heroTitlePre: "अनुमानित मैच्योरिटी वैल्यू",
    heroTitlePost: "टैक्स के बाद शुद्ध मैच्योरिटी वैल्यू",
    investedLabel: "निवेशित पूंजी",
    profitLabelPre: "वेल्थ लाभ",
    profitLabelPost: "शुद्ध लाभ",
    multiplierLabel: "मल्टीप्लायर",
    takeawaySentence: (principal, profit, total, yrs, mult, isPostTax) =>
      `${yrs} वर्षों में ${principal} का एकमुश्त निवेश ${
        isPostTax ? "टैक्स के बाद " : ""
      }${profit} का कंपाउंडिंग लाभ देता है — जिससे आपकी पूंजी ${mult} गुना बढ़कर ${total} हो जाती है।`,
    insightDoubleTitle: "रूल ऑफ 72 (पैसा दोगुना)",
    insightDoubleBody: (rate, doubleYr, yrsToDouble) =>
      doubleYr
        ? `${rate}% p.a. पर आपकी पूंजी हर ${yrsToDouble} साल में दोगुनी होती है (वर्ष ${doubleYr} में 2x)।`
        : `${rate}% p.a. पर पूंजी हर ${yrsToDouble} साल में दोगुनी होती है। दोगुना लाभ के लिए अवधि बढ़ाएं।`,
    insightTaxTitle: "टैक्स बचत बढ़त",
    insightTaxBody: (edge, slab, taxPaid) =>
      `12.5% LTCG (₹1.25L छूट) ${slab}% FD टैक्स के मुकाबले +${edge} अधिक लाभ देता है (अनुमानित टैक्स: ${taxPaid})।`,
    insightRealTitle: "आज की क्रय शक्ति",
    insightRealBody: (realVal, inf) =>
      `${inf}% महंगाई के बाद यह फंड आज के ${realVal} के बराबर है।`,
    growthChartTitle: "एकमुश्त निवेश ग्रोथ चार्ट",
    growthChartSub: "टैक्स और बेंचमार्क सेटिंग्स के साथ लाइव प्रोजेक्शन",
    doublingMarkerLabel: (yr) => `वर्ष ${yr}: 2x पूंजी`,
    legendPrincipal: "मूल पूंजी",
    legendMf: "MF फंड वैल्यू",
    legendFd: "बैंक FD (Post-Tax)",
    colPrincipal: "निवेशित",
    colAnnualGain: "सालाना लाभ",
    colProfit: "कुल लाभ",
    colMultiple: "गुना",
    colMfTotal: "MF वैल्यू",
    tableInsightBanner: (yr) =>
      yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): इस वर्ष से आपका निवेश मूल पूंजी का दोगुना (2x) हो जाता है।`
        : "सुझाव: अवधि के दूसरे भाग में कंपाउंडिंग लाभ तेजी से बढ़ता है।",
    waIntro: () =>
      "*Dalal Investments* की ओर से आपकी *एकमुश्त (Lumpsum) निवेश योजना* नीचे प्रस्तुत है:",
    waPrincipal: "एकमुश्त निवेश राशि",
    waDuration: "निवेश की अवधि",
    waReturn: "अनुमानित सालाना रिटर्न",
    waOutcomeHeader: "2️⃣ *अनुमानित वेल्थ परिणाम*",
    waInvested: "कुल निवेशित पूंजी",
    waProfit: "वेल्थ लाभ (Pre-Tax)",
    waTotal: "प्रि-टैक्स मैच्योरिटी वैल्यू",
    waPostTaxTotal: "पोस्ट-टैक्स मैच्योरिटी वैल्यू (12.5% LTCG)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *बैंक FD बनाम म्यूचुअल फंड (Pre-Tax और Post-Tax)*\n` +
      `• बैंक FD (${fdRate}%): प्रि-टैक्स *${fdPre}* | पोस्ट-टैक्स (${slab}% स्लैब): *${fdPost}*\n` +
      `• म्यूचुअल फंड: पोस्ट-टैक्स (12.5% LTCG): *${mfPost}*\n` +
      `• *MF के साथ शुद्ध पोस्ट-टैक्स लाभ: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• आज की क्रय शक्ति के अनुसार (${inf}% महंगाई पर): *${realVal}*\n`,
    pdfTitle: "एकमुश्त (Lumpsum) निवेश रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    storyBadge: "તમારી વેલ્થ સ્ટોરી",
    storyHeadline: (principal, yrs, total) =>
      `આજે ${principal} એકસાથે રોકાણ કરવાથી ${yrs} વર્ષમાં ${total} તૈયાર થાય છે.`,
    storyHeadlineGoal: (target, yrs, principal) =>
      `${yrs} વર્ષમાં ${target} બનાવવા માટે આજે ${principal} રોકાણ કરો.`,
    step1Tag: "પ્રકરણ 1 • શરૂઆતની મૂડી",
    step1Title: "તમે આજે કેટલું રોકાણ કર્યું",
    step1Desc: (principal, yrs) =>
      `${principal} નું એકસાથે રોકાણ જેને કોઈપણ અવરોધ વિના ${yrs} વર્ષ સુધી વધવા દેવામાં આવ્યું.`,
    step2Tag: "પ્રકરણ 2 • કમ્પાઉન્ડિંગનો જાદુ",
    step2Title: "સમય અને વૃદ્ધિએ કેટલું કમાયું",
    step2Desc: (doubleYr, finalYrGain) =>
      doubleYr
        ? `તમારી મૂડી વર્ષ ${doubleYr} માં બમણી (2x) થાય છે અને અંતિમ વર્ષમાં ફંડ એકલું ${finalYrGain}/વર્ષ કમાય છે!`
        : `દર વર્ષનો નફો આગળ વધતો રહે છે — અંતિમ વર્ષમાં તમારું ફંડ ${finalYrGain}/વર્ષ કમાય છે.`,
    step3Tag: "પ્રકરણ 3 • વાસ્તવિક મૂલ્ય",
    step3Title: "કુલ વેલ્થ અને આજની ખરીદશક્તિ",
    step3Desc: (mult, realVal, inf, isPost, taxPaid) =>
      `${isPost ? `${taxPaid} ટેક્સ ચૂકવ્યા પછી તમારા ` : "તમારા "}પૈસા ${mult} ગણા વધ્યા. ${inf}% મોંઘવારી પછી તે આજના ${realVal} ની બરાબર છે.`,
    compareWinnerHeadline: (winnerName, extraCorpus, extraInvested, extraProfit) =>
      `${winnerName} માં ${extraInvested} ના રોકાણ તફાવત સાથે ${extraCorpus} વધુ અંતિમ વેલ્થ (${extraProfit} વધુ નફો) બને છે.`,
    compareChartTitle: "બંને પ્લાનની ગ્રોથ સરખામણી",
    addonFd: "બેંક FD સાથે સરખામણી",

    calcByLumpsum: "એકસાથે રકમ થી",
    calcByGoal: "લક્ષ્ય રકમ થી",
    targetGoalLabel: "લક્ષ્ય મેચ્યોરિટી રકમ",
    targetGoalTip: "સમયગાળાના અંતે તમે કેટલું કુલ ફંડ બનાવવા માંગો છો.",
    goalSeekHeroBadge: "જરૂરી એકસાથે રોકાણ",
    goalSeekSubNote: (target, yrs, ret) =>
      `${yrs} વર્ષમાં ${ret}% p.a. પર ${target} મેળવવા આજે જરૂરી રોકાણ.`,
    principalLabel: "એકસાથે રોકાણ રકમ",
    principalTip: "આજે એકસાથે રોકવામાં આવતી કુલ મૂડી.",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    yearsLabel: "રોકાણનો સમયગાળો",
    yearsTip: "લાંબા ગાળે સતત કમ્પાઉન્ડિંગ ઝડપથી વધે છે.",
    heroTitlePre: "અંદાજિત મેચ્યોરિટી મૂલ્ય",
    heroTitlePost: "ટેક્સ પછી ચોખ્ખું મેચ્યોરિટી મૂલ્ય",
    investedLabel: "રોકાયેલી મૂડી",
    profitLabelPre: "વેલ્થ નફો",
    profitLabelPost: "ચોખ્ખો નફો",
    multiplierLabel: "મલ્ટિપ્લાયર",
    takeawaySentence: (principal, profit, total, yrs, mult, isPostTax) =>
      `${yrs} વર્ષમાં ${principal} નું એકસાથે રોકાણ ${
        isPostTax ? "ટેક્સ પછી " : ""
      }${profit} નો કમ્પાઉન્ડિંગ નફો આપે છે — જેનાથી તમારી મૂડી ${mult} ગણી વધીને ${total} થાય છે.`,
    insightDoubleTitle: "રૂલ ઓફ 72 (બમણું)",
    insightDoubleBody: (rate, doubleYr, yrsToDouble) =>
      doubleYr
        ? `${rate}% p.a. પર તમારી મૂડી દર ${yrsToDouble} વર્ષે બમણી થાય છે (વર્ષ ${doubleYr} માં 2x).`
        : `${rate}% p.a. પર મૂડી દર ${yrsToDouble} વર્ષે બમણી થાય છે. પૂર્ણ બમણા માટે સમયગાળો વધારો.`,
    insightTaxTitle: "ટેક્સ-બચત ફાયદો",
    insightTaxBody: (edge, slab, taxPaid) =>
      `12.5% LTCG (₹1.25L મુક્તિ) ${slab}% FD ટેક્સ કરતાં +${edge} વધુ ફાયદો આપે છે (અંદાજિત ટેક્સ: ${taxPaid}).`,
    insightRealTitle: "આજની ખરીદશક્તિ",
    insightRealBody: (realVal, inf) =>
      `${inf}% મોંઘવારી પછી આ ફંડ આજના ${realVal} ની બરાબર છે.`,
    growthChartTitle: "એકસાથે રોકાણ ગ્રોથ ચાર્ટ",
    growthChartSub: "ટેક્સ અને બેન્ચમાર્ક સેટિંગ્સ સાથે લાઇવ પ્રોજેક્શન",
    doublingMarkerLabel: (yr) => `વર્ષ ${yr}: 2x મૂડી`,
    legendPrincipal: "મૂળ મૂડી",
    legendMf: "MF ફંડ મૂલ્ય",
    legendFd: "બેંક FD (Post-Tax)",
    colPrincipal: "રોકાણ",
    colAnnualGain: "વાર્ષિક નફો",
    colProfit: "કુલ નફો",
    colMultiple: "ગણો",
    colMfTotal: "MF મૂલ્ય",
    tableInsightBanner: (yr) =>
      yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): આ વર્ષથી તમારું રોકાણ મૂળ મૂડીથી બમણું (2x) થાય છે.`
        : "ટિપ: સમયગાળાના બીજા ભાગમાં કમ્પાઉન્ડિંગ નફો ઝડપથી વધે છે.",
    waIntro: () =>
      "*Dalal Investments* તરફથી તમારું *એકસાથે (Lumpsum) રોકાણ આયોજન* નીચે મુજબ છે:",
    waPrincipal: "એકસાથે રોકાણ રકમ",
    waDuration: "રોકાણનો સમયગાળો",
    waReturn: "અંદાજિત વાર્ષિક વળતર",
    waOutcomeHeader: "2️⃣ *અંદાજિત વેલ્થ પરિણામ*",
    waInvested: "કુલ રોકાયેલી મૂડી",
    waProfit: "વેલ્થ નફો (Pre-Tax)",
    waTotal: "પ્રિ-ટેક્સ મેચ્યોરિટી મૂલ્ય",
    waPostTaxTotal: "પોસ્ટ-ટેક્સ મેચ્યોરિટી મૂલ્ય (12.5% LTCG)",
    waFdBlock: (fdRate, slab, fdPre, fdPost, mfPost, edgePost) =>
      `\n3️⃣ *બેંક FD વિ. મ્યુચ્યુઅલ ફંડ (Pre-Tax અને Post-Tax)*\n` +
      `• બેંક FD (${fdRate}%): પ્રિ-ટેક્સ *${fdPre}* | પોસ્ટ-ટેક્સ (${slab}% સ્લેબ): *${fdPost}*\n` +
      `• મ્યુચ્યુઅલ ફંડ: પોસ્ટ-ટેક્સ (12.5% LTCG): *${mfPost}*\n` +
      `• *MF સાથે ચોખ્ખો પોસ્ટ-ટેક્સ ફાયદો: +${edgePost}*\n`,
    waRealLine: (inf, realVal) =>
      `• આજની ખરીદશક્તિ મુજબ (${inf}% મોંઘવારી પર): *${realVal}*\n`,
    pdfTitle: "એકસાથે (Lumpsum) રોકાણ રિપોર્ટ",
  },
};

const DEFAULT_PLAN_1 = {
  principal: 500000,
  annualReturn: 12,
  years: 10,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, principal: 1000000, years: 15 };

function evaluateLumpsumPlan(plan, { fdRate, taxSlab, inflationRate, taxView }) {
  const cap = Math.max(0, Number(plan.principal) || 0);
  const rate = Number(plan.annualReturn) || 0;
  const yrs = Math.max(1, Number(plan.years) || 1);

  const fdPreRate = (Number(fdRate) || 0) / 100;
  const fdPostRate = fdPreRate * (1 - (Number(taxSlab) || 0) / 100);

  let prevVal = cap;
  let doublingYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    const mfGross = Math.round(cap * Math.pow(1 + rate / 100, yr));
    const annualGain = Math.round(mfGross - prevVal);
    prevVal = mfGross;

    const taxInfo = computeEquityMfPostTax(mfGross, cap, yr);
    const displayEnd = taxView === "post" ? taxInfo.postTaxValue : mfGross;
    const displayGain = taxView === "post" ? taxInfo.postTaxGain : Math.max(0, mfGross - cap);

    if (doublingYear === null && displayEnd >= cap * 2 && cap > 0) {
      doublingYear = yr;
    }

    yearlySchedule.push({
      year: yr,
      principal: Math.round(cap),
      annualGain,
      wealthGained: Math.round(Math.max(0, mfGross - cap)),
      endBalance: mfGross,
      displayEnd,
      displayGain,
      displayMultiple: cap > 0 ? Number((displayEnd / cap).toFixed(2)) : 1,
      fdPreTax: Math.round(cap * Math.pow(1 + fdPreRate, yr)),
      fdPostTax: Math.round(cap * Math.pow(1 + fdPostRate, yr)),
    });
  }

  const finalRow = yearlySchedule[yearlySchedule.length - 1];
  const finalTax = computeEquityMfPostTax(finalRow.endBalance, cap, yrs);
  const inflationFactor = Math.pow(1 + (Number(inflationRate) || 0) / 100, yrs);

  const activeCorpus = taxView === "post" ? finalTax.postTaxValue : finalRow.endBalance;
  const activeProfit = taxView === "post" ? finalTax.postTaxGain : finalRow.wealthGained;

  return {
    totalInvested: Math.round(cap),
    futureValue: finalRow.endBalance,
    wealthGained: finalRow.wealthGained,
    postTaxValue: finalTax.postTaxValue,
    postTaxGain: finalTax.postTaxGain,
    mfTaxAmount: finalTax.taxAmount,
    activeCorpus,
    activeProfit,
    multiplier: cap > 0 ? (activeCorpus / cap).toFixed(2) : "1.00",
    doublingYear,
    finalYearAnnualGain: Math.max(0, finalRow.annualGain || 0),
    fdPreTaxValue: finalRow.fdPreTax,
    fdFutureValue: finalRow.fdPostTax,
    sipOverFdPreEdge: Math.round(finalRow.endBalance - finalRow.fdPreTax),
    sipOverFdEdge: Math.round(finalTax.postTaxValue - finalRow.fdPostTax),
    inflationAdjustedValue: Math.round(activeCorpus / inflationFactor),
    fdRealPostTaxValue: Math.round(finalRow.fdPostTax / inflationFactor),
    yearlySchedule,
  };
}

const CustomLumpsumTooltip = ({ active, payload, t, showComparison, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[180px] sm:min-w-[220px] max-w-[260px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
        {!isCompareMode && (
          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
            {row.displayMultiple}x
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
              <span className="text-slate-500">{t.legendPrincipal}:</span>
              <span className="font-bold text-slate-800 dark:text-zinc-200">{formatINRCompact(row.principal)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
              <span className="font-bold text-slate-900 dark:text-zinc-100">{t.legendMf}:</span>
              <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.displayEnd)}</span>
            </div>
            {showComparison && (
              <div className="flex justify-between gap-3">
                <span className="text-amber-600">{t.legendFd}:</span>
                <span className="font-bold text-amber-600">{formatINRCompact(row.fdPostTax)}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const LumpsumCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [entryMode, setEntryMode] = useState("lumpsum"); // 'lumpsum' | 'goal'
  const [targetGoal, setTargetGoal] = useState(5000000);

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const [taxView, setTaxView] = useState("pre");
  const [showComparison, setShowComparison] = useState(false);
  const [fdRate, setFdRate] = useState(7);
  const [taxSlab, setTaxSlab] = useState(30);
  const [inflationRate, setInflationRate] = useState(6);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const currentPlan = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const requiredPrincipal = useMemo(() => {
    if (entryMode !== "goal") return plan1.principal;
    const rate = Number(plan1.annualReturn) || 12;
    const yrs = Math.max(1, Number(plan1.years) || 10);
    const raw = (Number(targetGoal) || 500000) / Math.pow(1 + rate / 100, yrs);
    return Math.max(1000, Math.ceil(raw / 1000) * 1000);
  }, [entryMode, targetGoal, plan1.annualReturn, plan1.years, plan1.principal]);

  const effectivePlan1 = useMemo(
    () => (entryMode === "goal" ? { ...plan1, principal: requiredPrincipal } : plan1),
    [entryMode, requiredPrincipal, plan1]
  );

  const result1 = useMemo(
    () => evaluateLumpsumPlan(effectivePlan1, { fdRate, taxSlab, inflationRate, taxView }),
    [effectivePlan1, fdRate, taxSlab, inflationRate, taxView]
  );
  const result2 = useMemo(
    () => evaluateLumpsumPlan(plan2, { fdRate, taxSlab, inflationRate, taxView }),
    [plan2, fdRate, taxSlab, inflationRate, taxView]
  );

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : effectivePlan1;
  const { principal, annualReturn, years } = activePlanObj;

  const principalRatio =
    result.activeCorpus > 0
      ? Math.min(100, Math.round((result.totalInvested / result.activeCorpus) * 100))
      : 0;
  const profitRatio = 100 - principalRatio;

  const unifiedStoryProof = useMemo(() => {
    const isPost = taxView === "post";
    const grossGain = result.wealthGained;
    const exemptLimit = 125000;
    const taxableGain = years > 1 ? Math.max(0, grossGain - exemptLimit) : grossGain;
    const taxPaid = result.mfTaxAmount;
    const infMultiplier = Math.pow(1 + (Number(inflationRate) || 0) / 100, years);

    const auditTable = {
      title: "Year-by-Year Addition Ledger (Opening + Profit = Closing)",
      headers: ["Year", "Opening", "+ Profit Earned", "= Closing"],
      rows: result.yearlySchedule.map((row, idx, arr) => {
        const opening = idx === 0 ? row.principal : arr[idx - 1].endBalance;
        return [
          `Yr ${row.year}`,
          formatINRCompact(opening),
          `+${formatINRCompact(row.annualGain)}`,
          formatINRCompact(row.endBalance),
        ];
      }),
    };

    const steps = [
      {
        label: "One-Time Capital Invested Today",
        detail: "Deployed upfront on Day 1",
        value: formatINR(result.totalInvested),
      },
      {
        label: `Uninterrupted Compounding (@ ${annualReturn}% p.a. for ${years} yrs)`,
        detail: `${formatINR(result.totalInvested)} × (1 + ${annualReturn}%)^${years} = ${formatINR(result.futureValue)}`,
        value: `+${formatINR(grossGain)} Profit`,
      },
      {
        label: years > 1 ? "Tax Deduction (12.5% LTCG above ₹1.25 Lakh)" : "Tax Deduction (20% Short-Term Tax)",
        detail:
          years > 1
            ? `${formatINR(grossGain)} Profit − ₹1,25,000 Exempt = ${formatINR(taxableGain)} Taxable × 12.5%`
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
        detail: `Prices rise ${infMultiplier.toFixed(2)}x over ${years} yrs (${formatINR(result.activeCorpus)} ÷ ${infMultiplier.toFixed(2)})`,
        value: formatINR(result.inflationAdjustedValue),
      },
      ...(showComparison
        ? [
            {
              label: `Bank FD Comparison (@ ${fdRate}% p.a., ${taxSlab}% Tax Slab)`,
              detail: `FD gives ${formatINR(result.fdFutureValue)} after tax vs. Mutual Fund ${formatINR(result.postTaxValue)}`,
              value: `${result.sipOverFdEdge >= 0 ? "+" : "-"}${formatINR(Math.abs(result.sipOverFdEdge))} MF Advantage`,
            },
          ]
        : []),
    ];

    return {
      title:
        entryMode === "goal"
          ? `Simple Arithmetic Breakdown (${formatINRCompact(targetGoal)} Goal)`
          : `Simple Arithmetic Breakdown (${years}-Year Lumpsum)`,
      resultValue: isPost ? formatINRCompact(result.postTaxValue) : formatINRCompact(result.futureValue),
      exactValue: isPost
        ? `Net Post-Tax: ${formatINR(result.postTaxValue)} (Tax: ${formatINR(taxPaid)})`
        : `Pre-Tax: ${formatINR(result.futureValue)} (After Tax: ${formatINR(result.postTaxValue)})`,
      rule: "No black-box formulas: every year's closing value is simply Opening Balance + That Year's Compounded Gain. Inspect every year below.",
      steps,
      auditTable,
    };
  }, [annualReturn, years, taxView, result, entryMode, targetGoal, inflationRate, showComparison, fdRate, taxSlab]);

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.yearlySchedule.length, result2.yearlySchedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Corpus: result1.yearlySchedule[idx]?.displayEnd ?? null,
      plan2Corpus: result2.yearlySchedule[idx]?.displayEnd ?? null,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(() => {
    const yrsToDouble = annualReturn > 0 ? (72 / annualReturn).toFixed(1) : "—";
    return [
      {
        icon: Lightbulb,
        title: t.insightDoubleTitle,
        body: t.insightDoubleBody(annualReturn, result.doublingYear, yrsToDouble),
      },
      {
        icon: TrendingUp,
        title: t.insightTaxTitle,
        body: t.insightTaxBody(
          formatINRCompact(result.sipOverFdEdge),
          taxSlab,
          formatINRCompact(result.mfTaxAmount)
        ),
      },
      {
        icon: Wallet,
        title: t.insightRealTitle,
        body: t.insightRealBody(formatINRCompact(result.inflationAdjustedValue), inflationRate),
      },
    ];
  }, [t, annualReturn, result, taxSlab, inflationRate]);

  const storyHeadlineText =
    entryMode === "goal"
      ? t.storyHeadlineGoal(formatINRCompact(targetGoal), years, formatINRCompact(principal))
      : t.storyHeadline(formatINRCompact(principal), years, formatINRCompact(result.activeCorpus));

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
    if (isCompareMode && entryMode === "lumpsum") return twoPlanHeadline;
    return storyHeadlineText;
  }, [isCompareMode, entryMode, twoPlanHeadline, storyHeadlineText]);

  const plan1Summary = `${formatINRCompact(effectivePlan1.principal)} • ${effectivePlan1.annualReturn}% • ${effectivePlan1.years}y`;
  const plan2Summary = `${formatINRCompact(plan2.principal)} • ${plan2.annualReturn}% • ${plan2.years}y`;

  useEffect(() => {
    const isPost = taxView === "post";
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
        `• *Plan 1:* ${formatINRCompact(effectivePlan1.principal)} (${effectivePlan1.annualReturn}%, ${effectivePlan1.years}y) → *${formatINRCompact(result1.activeCorpus)}*\n` +
        `• *Plan 2:* ${formatINRCompact(plan2.principal)} (${plan2.annualReturn}%, ${plan2.years}y) → *${formatINRCompact(result2.activeCorpus)}*\n`
      : "";

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro()}\n\n` +
      `• ${t.waPrincipal}: *${formatINR(principal)}*\n` +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}*\n` +
      `• ${t.waReturn}: *${annualReturn}% p.a.*\n\n` +
      `${t.waOutcomeHeader}\n` +
      `• ${t.waInvested}: *${formatINRCompact(result.totalInvested)}* (${principalRatio}%)\n` +
      `• ${t.waProfit}: *+${formatINRCompact(result.wealthGained)}*\n` +
      `• *${t.waTotal}: ${formatINRCompact(result.futureValue)}*\n` +
      `• *${t.waPostTaxTotal}: ${formatINRCompact(result.postTaxValue)}* (${result.multiplier}x)\n` +
      `${twoPlanBlock}${extraCompareText}\n${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const storyChapters =
      isCompareMode && entryMode === "lumpsum"
        ? [
            {
              tag: "Plan 1 • Baseline",
              title: "Projected Corpus",
              amount: formatINRCompact(result1.activeCorpus),
              body: `${plan1Summary} • Invested ${formatINRCompact(result1.totalInvested)} (${result1.multiplier}x)`,
            },
            {
              tag: "Plan 2 • Alternative",
              title: "Projected Corpus",
              amount: formatINRCompact(result2.activeCorpus),
              body: `${plan2Summary} • Invested ${formatINRCompact(result2.totalInvested)} (${result2.multiplier}x)`,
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
              body: t.step1Desc(formatINRCompact(result.totalInvested), years),
            },
            {
              tag: t.step2Tag,
              title: t.step2Title,
              amount: `+${formatINRCompact(result.activeProfit)}`,
              body: t.step2Desc(result.doublingYear, formatINRCompact(result.finalYearAnnualGain)),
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

    const milestoneStep = years <= 5 ? 1 : years <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % milestoneStep === 0 || r.year === years)
      .map((r) => ({
        year: r.year,
        sip: "One-Time",
        invested: formatINRCompact(r.principal),
        profit: `+${formatINRCompact(r.displayGain)}`,
        total: formatINRCompact(r.displayEnd),
      }));

    const fullTable =
      isCompareMode && entryMode === "lumpsum"
        ? {
            title: "Side-by-Side Lumpsum Plan Comparison",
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
            ],
          }
        : {
            title: "Year-by-Year Addition Ledger (Opening + Profit = Closing)",
            headers: [t.colYear, "Opening", "+ Profit Earned", "Total Gain", "= Closing"],
            rows: result.yearlySchedule.map((row, idx, arr) => {
              const opening = idx === 0 ? row.principal : arr[idx - 1].displayEnd;
              return {
                highlight: row.year === result.doublingYear,
                cells: [
                  `${t.yrShort} ${row.year}${row.year === result.doublingYear ? " ★" : ""}`,
                  formatINRCompact(opening),
                  `+${formatINRCompact(row.annualGain)}`,
                  `+${formatINRCompact(row.displayGain)}`,
                  formatINRCompact(row.displayEnd),
                ],
              };
            }),
          };

    const taxBridgeSummary = [
      `Pre-Tax: ${formatINRCompact(result.futureValue)}`,
      years > 1
        ? `12.5% LTCG Tax (above ₹1.25L): -${formatINR(result.mfTaxAmount)}`
        : `20% STCG Tax: -${formatINR(result.mfTaxAmount)}`,
      `Net In-Hand: ${formatINRCompact(result.postTaxValue)}`,
      `Today's Value (@ ${inflationRate}% inf.): ${formatINRCompact(result.inflationAdjustedValue)}`,
    ].join("   •   ");

    const printExtraNote = showComparison
      ? `Bank FD (@ ${fdRate}%, ${taxSlab}% tax slab): ${formatINRCompact(result.fdFutureValue)} post-tax vs. Mutual Fund ${formatINRCompact(
          result.postTaxValue
        )} (${result.sipOverFdEdge >= 0 ? "+" : "-"}${formatINRCompact(Math.abs(result.sipOverFdEdge))} MF Advantage).`
      : "";

    onSummaryChange({
      title: isCompareMode && entryMode === "lumpsum" ? "Lumpsum Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${years} ${t.yearsUnit} @ ${annualReturn}% p.a.`,
      takeaway: takeawaySentence,
      storyChapters,
      taxBridgeSummary,
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote,
      whatsappText: text,
      assumptions:
        isCompareMode && entryMode === "lumpsum"
          ? [
              { label: "Plan 1 Capital", value: `${formatINRCompact(effectivePlan1.principal)} (${effectivePlan1.years}y)` },
              { label: "Plan 2 Capital", value: `${formatINRCompact(plan2.principal)} (${plan2.years}y)` },
              { label: "Return Rates", value: `${effectivePlan1.annualReturn}% vs ${plan2.annualReturn}%` },
              { label: "Tax Mode", value: isPost ? "Post-Tax (LTCG)" : "Pre-Tax" },
            ]
          : [
              { label: t.waPrincipal, value: formatINRCompact(principal) },
              { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
              { label: t.waReturn, value: `${annualReturn}% p.a.` },
              { label: "Benchmark", value: showComparison ? `FD ${fdRate}% (${taxSlab}% Slab)` : `${isPost ? "Post-Tax" : "Gross"} MF` },
            ],
      highlights: [
        { label: t.investedLabel, sub: `${principalRatio}% of corpus`, value: formatINRCompact(result.totalInvested) },
        { label: isPost ? t.profitLabelPost : t.profitLabelPre, sub: `${profitRatio}% compounding gain`, value: `+${formatINRCompact(result.activeProfit)}` },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `${result.multiplier}x capital multiple`, value: formatINRCompact(result.activeCorpus), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart:
        isCompareMode && entryMode === "lumpsum"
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
              mode: "standard",
              data: result.yearlySchedule.map((r) => ({
                ...r,
                endBalance: r.displayEnd,
                totalInvested: r.principal,
              })),
              showFd: showComparison,
              crossoverYear: result.doublingYear,
              labels: {
                chartTitle: t.growthChartTitle,
                total: t.legendMf,
                invested: t.legendPrincipal,
                fd: t.legendFd,
              },
            },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, principal, annualReturn, years, taxView, showComparison, entryMode,
    fdRate, taxSlab, inflationRate, result, result1, result2, effectivePlan1,
    plan2, plan1Summary, plan2Summary, corpusDiff, investedDiff, profitDiff,
    twoPlanChartData, isCompareMode, principalRatio, profitRatio, advisoryInsights,
    takeawaySentence, unifiedStoryProof, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode && entryMode === "lumpsum"
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendMf, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendPrincipal, textClass: "text-slate-600 dark:text-zinc-300", dotClass: "bg-slate-400" },
        ...(showComparison ? [{ label: t.legendFd, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" }] : []),
      ];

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
          { value: "lumpsum", label: t.calcByLumpsum },
          { value: "goal", label: t.calcByGoal, icon: Target },
        ]}
      />

      {entryMode === "lumpsum" && (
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

      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode && entryMode === "lumpsum"}
        compareLeft={{ label: "Plan 1", value: formatINRCompact(result1.activeCorpus) }}
        compareRight={{ label: "Plan 2", value: formatINRCompact(result2.activeCorpus) }}
        title={`${entryMode === "goal" ? t.goalSeekHeroBadge : taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
        heroValue={entryMode === "goal" ? formatINRCompact(principal) : formatINRCompact(result.activeCorpus)}
        kpis={[
          { label: t.investedLabel, value: formatINRCompact(result.totalInvested) },
          {
            label: `${taxView === "post" ? t.profitLabelPost : t.profitLabelPre} (${result.multiplier}x)`,
            value: `+${formatINRCompact(result.activeProfit)}`,
            labelClass: "text-emerald-600 dark:text-emerald-400",
            valueClass: "text-emerald-600 dark:text-emerald-400 font-extrabold",
          },
        ]}
      />

      <div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-y-5 xl:gap-x-8 items-start">
          {/* STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:sticky xl:top-24 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            {renderModeSwitcher()}

            <MobileLiveSummaryStrip
              onScrollToBreakdown={scrollToHero}
              isCompareMode={isCompareMode && entryMode === "lumpsum"}
              compareLeft={{ label: "Plan 1", value: formatINRCompact(result1.activeCorpus) }}
              compareRight={{ label: "Plan 2", value: formatINRCompact(result2.activeCorpus) }}
              title={`${entryMode === "goal" ? t.goalSeekHeroBadge : taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
              heroValue={entryMode === "goal" ? formatINRCompact(principal) : formatINRCompact(result.activeCorpus)}
              badgeText={`${result.multiplier}x`}
              kpis={[
                { label: t.investedLabel, value: formatINRCompact(result.totalInvested) },
                {
                  label: "",
                  value: `+${formatINRCompact(result.activeProfit)}`,
                  valueClass: "text-emerald-700 dark:text-emerald-400 font-bold",
                },
              ]}
            />

            {isCompareMode && entryMode === "lumpsum" && (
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
                  min={100000}
                  max={200000000}
                  sliderMax={50000000}
                  step={100000}
                  prefix="₹"
                  quickChips={[
                    { label: "₹25L", value: 2500000 },
                    { label: "₹50L", value: 5000000 },
                    { label: "₹1Cr", value: 10000000 },
                    { label: "₹2Cr", value: 20000000 },
                  ]}
                />
              ) : (
                <TactileSliderInput
                  compact
                  label={t.principalLabel}
                  tooltip={t.principalTip}
                  value={currentPlan.principal}
                  onChange={(val) => updateCurrentPlan({ principal: val })}
                  min={10000}
                  max={50000000}
                  sliderMax={10000000}
                  step={25000}
                  prefix="₹"
                  quickChips={[
                    { label: "₹1L", value: 100000 },
                    { label: "₹5L", value: 500000 },
                    { label: "₹10L", value: 1000000 },
                    { label: "₹25L", value: 2500000 },
                    { label: "₹50L", value: 5000000 },
                  ]}
                />
              )}

              <TactileSliderInput
                compact
                label={t.returnLabel}
                tooltip={t.returnTip}
                value={annualReturn}
                onChange={(val) => updateCurrentPlan({ annualReturn: val })}
                min={6}
                max={22}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "8%", value: 8 },
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "15%", value: 15 },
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
                  { label: "3Y", value: 3 },
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                ]}
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {t.addonsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <AddonTogglePill
                  active={showComparison}
                  onClick={() => setShowComparison((prev) => !prev)}
                  label={t.addonFd}
                />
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

          {/* STORY HERO, TIMELINE, INSIGHTS, CHART & BENCHMARK */}
          <div ref={heroAnchorRef} className="xl:col-span-7 space-y-6 min-w-0 pt-5 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 scroll-mt-4">

            <StoryHeaderBar
              badge={isCompareMode && entryMode === "lumpsum" ? t.compareStoryTitle : t.storyBadge}
              rightSlot={<TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />}
            />

            {isCompareMode && entryMode === "lumpsum" ? (
              <TwoPlanComparisonCards
                headline={twoPlanHeadline}
                subNote={
                  taxView === "post"
                    ? `Showing Net In-Hand wealth after deducting LTCG tax (Plan 1 Tax: ${formatINRCompact(result1.mfTaxAmount)} | Plan 2 Tax: ${formatINRCompact(result2.mfTaxAmount)}).`
                    : "Showing pre-tax maturity figures across both plans. Click any plan card below to edit its sliders."
                }
                activePlanSlot={activePlanSlot}
                onSelectSlot={setActivePlanSlot}
                howMathWorksLabel={t.howMathWorksBtn}
                onShowMath={() => setShowStoryMathModal(true)}
                plans={[
                  {
                    slot: 1,
                    name: t.plan1Label,
                    summary: plan1Summary,
                    metricLabel: taxView === "post" ? t.heroTitlePost : t.heroTitlePre,
                    metricValue: formatINRCompact(result1.activeCorpus),
                    metricBadge: `(${result1.multiplier}x)`,
                    subNote:
                      taxView === "post"
                        ? `Pre-Tax ${formatINRCompact(result1.futureValue)} − Tax ${formatINRCompact(result1.mfTaxAmount)}`
                        : null,
                    isWinner: corpusDiff < 0,
                    winnerBadgeText: "Higher Wealth",
                    stats: [
                      { label: t.investedLabel, value: formatINRCompact(result1.totalInvested) },
                      {
                        label: taxView === "post" ? t.profitLabelPost : t.profitLabelPre,
                        value: `+${formatINRCompact(result1.activeProfit)}`,
                        valueClass: "text-emerald-600 dark:text-emerald-400",
                      },
                      { label: "Today's Value", value: formatINRCompact(result1.inflationAdjustedValue) },
                    ],
                  },
                  {
                    slot: 2,
                    name: t.plan2Label,
                    summary: plan2Summary,
                    metricLabel: taxView === "post" ? t.heroTitlePost : t.heroTitlePre,
                    metricValue: formatINRCompact(result2.activeCorpus),
                    metricBadge: `(${result2.multiplier}x)`,
                    subNote:
                      taxView === "post"
                        ? `Pre-Tax ${formatINRCompact(result2.futureValue)} − Tax ${formatINRCompact(result2.mfTaxAmount)}`
                        : null,
                    isWinner: corpusDiff > 0,
                    winnerBadgeText: "Higher Wealth",
                    stats: [
                      { label: t.investedLabel, value: formatINRCompact(result2.totalInvested) },
                      {
                        label: taxView === "post" ? t.profitLabelPost : t.profitLabelPre,
                        value: `+${formatINRCompact(result2.activeProfit)}`,
                        valueClass: "text-emerald-600 dark:text-emerald-400",
                      },
                      { label: "Today's Value", value: formatINRCompact(result2.inflationAdjustedValue) },
                    ],
                  },
                ]}
              />
            ) : (
              <>
                <StoryHeroSection
                  headline={storyHeadlineText}
                  heroValue={
                    entryMode === "goal"
                      ? formatINRCompact(principal)
                      : formatINRCompact(result.activeCorpus)
                  }
                  badge={{ icon: Zap, text: `${result.multiplier}x growth`, tone: "emerald" }}
                  howMathWorksLabel={t.howMathWorksBtn}
                  onShowMath={() => setShowStoryMathModal(true)}
                  breakdownStrip={
                    taxView === "post" && (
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
                    )
                  }
                  splitBar={{
                    leftPct: principalRatio,
                    rightPct: profitRatio,
                    leftLabel: t.investedLabel,
                    leftValue: formatINRCompact(result.totalInvested),
                    rightLabel: taxView === "post" ? t.profitLabelPost : t.profitLabelPre,
                    rightValue: `+${formatINRCompact(result.activeProfit)}`,
                  }}
                />

                <StoryChaptersTimeline
                  chapters={[
                    {
                      tag: t.step1Tag,
                      title: t.step1Title,
                      amount: formatINRCompact(result.totalInvested),
                      body: t.step1Desc(formatINRCompact(result.totalInvested), years),
                    },
                    {
                      tag: t.step2Tag,
                      title: t.step2Title,
                      amount: `+${formatINRCompact(result.activeProfit)}`,
                      body: t.step2Desc(result.doublingYear, formatINRCompact(result.finalYearAnnualGain)),
                    },
                    {
                      tag: t.step3Tag,
                      title: t.step3Title,
                      amount: formatINRCompact(result.activeCorpus),
                      body: t.step3Desc(
                        result.multiplier,
                        formatINRCompact(result.inflationAdjustedValue),
                        inflationRate,
                        taxView === "post",
                        formatINRCompact(result.mfTaxAmount)
                      ),
                    },
                  ]}
                />
              </>
            )}

            <AdvisoryInsightsGrid insights={advisoryInsights} />

            <ScheduleViewerCard
              chartTitle={isCompareMode && entryMode === "lumpsum" ? t.compareChartTitle : t.growthChartTitle}
              tableTitle={t.viewTable}
              subtitle={isCompareMode && entryMode === "lumpsum" ? t.compareChartSub : t.growthChartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[215px] sm:h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={isCompareMode && entryMode === "lumpsum" ? twoPlanChartData : result.yearlySchedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="lumpMfGrad" x1="0" y1="0" x2="0" y2="1">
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
                        content={<CustomLumpsumTooltip t={t} showComparison={showComparison} isCompareMode={isCompareMode && entryMode === "lumpsum"} />}
                      />
                      {!(isCompareMode && entryMode === "lumpsum") && result.doublingYear && (
                        <ReferenceLine
                          x={result.doublingYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.doublingMarkerLabel(result.doublingYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode && entryMode === "lumpsum" ? (
                        <>
                          <Area type="monotone" dataKey="plan1Corpus" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Corpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#lumpMfGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="displayEnd" stroke="#0284c7" strokeWidth={2.5} fill="url(#lumpMfGrad)" />
                          <Area type="monotone" dataKey="principal" stroke="#64748b" strokeWidth={1.6} fill="#64748b" fillOpacity={0.06} />
                        </>
                      )}
                      {showComparison && !(isCompareMode && entryMode === "lumpsum") && (
                        <Area type="monotone" dataKey="fdPostTax" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" fillOpacity={0} />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.doublingYear)}
                  </div>

                  {/* Mobile (< sm): Compact 4-column ledger */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colPrincipal}</th>
                        <th className="py-2 px-1.5">{t.colProfit}</th>
                        <th className="py-2 px-2 text-right">{t.colMfTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDouble = row.year === result.doublingYear;
                        return (
                          <tr key={row.year} className={isDouble ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : ""}>
                            <td className="py-2 px-2 font-bold text-slate-900 dark:text-zinc-100">
                              {t.yrShort} {row.year}{isDouble ? " ★" : ""}
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300 font-medium">
                              {formatINRCompact(row.principal)}
                            </td>
                            <td className="py-2 px-1.5">
                              <span className="font-semibold text-emerald-600 block">+{formatINRCompact(row.displayGain)}</span>
                              <span className="text-[10px] text-sky-700 dark:text-sky-300 block">+{formatINRCompact(row.annualGain)}/yr</span>
                            </td>
                            <td className="py-2 px-2 text-right">
                              <span className="font-extrabold text-slate-900 dark:text-zinc-100 block">{formatINRCompact(row.displayEnd)}</span>
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">{row.displayMultiple}x</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {/* Desktop (>= sm): Full detailed ledger */}
                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colPrincipal}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colAnnualGain}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colProfit}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colMultiple}</th>
                        {showComparison && <th className="py-2 px-2.5 whitespace-nowrap">{t.legendFd}</th>}
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colMfTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDouble = row.year === result.doublingYear;
                        return (
                          <tr key={row.year} className={isDouble ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isDouble ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.principal)}</td>
                            <td className="py-2 px-2.5 font-semibold text-sky-700 whitespace-nowrap">+{formatINRCompact(row.annualGain)}</td>
                            <td className="py-2 px-2.5 font-semibold text-emerald-600 whitespace-nowrap">+{formatINRCompact(row.displayGain)}</td>
                            <td className="py-2 px-2.5 font-bold text-amber-700 whitespace-nowrap">{row.displayMultiple}x</td>
                            {showComparison && (
                              <td className="py-2 px-2.5 font-semibold text-amber-600 whitespace-nowrap">{formatINRCompact(row.fdPostTax)}</td>
                            )}
                            <td className="py-2 px-2.5 text-right font-extrabold whitespace-nowrap">{formatINRCompact(row.displayEnd)}</td>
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
                productLabel="Mutual Fund"
                shortLabel="MF"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LumpsumCalculator;
