import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Zap,
  ShieldCheck,
  Calculator,
  ChevronDown,
  Loader2,
  BarChart3,
  Table2,
  MessageSquareText,
  Landmark,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { computeEquityMfPostTax, formatINR, formatINRCompact } from "./mathUtils";
import { COMMON_TRANSLATIONS, CalculationProofModal } from "./CalculatorShared";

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

const CleanSlider = ({
  id,
  label,
  value,
  min,
  max,
  step,
  prefix = "",
  suffix = "",
  presets = [],
  onChange,
}) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-slate-700 dark:text-slate-200"
        >
          {label}
        </label>
        <div className="flex items-center border-b border-slate-300 dark:border-white/20 focus-within:border-sky-600 px-1 py-0.5 transition-colors">
          {prefix && (
            <span className="text-xs font-bold text-slate-400 mr-1">{prefix}</span>
          )}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!Number.isNaN(v)) onChange(Math.max(0, v));
            }}
            className="w-24 text-right text-sm font-extrabold tabular-nums text-slate-900 dark:text-white bg-transparent outline-none"
          />
          {suffix && (
            <span className="text-xs font-bold text-slate-400 ml-1">{suffix}</span>
          )}
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #0284c7 0%, #0284c7 ${pct}%, rgba(148,163,184,0.22) ${pct}%, rgba(148,163,184,0.22) 100%)`,
        }}
        className="w-full h-1 rounded-full appearance-none cursor-pointer sip-pro-range"
      />

      {presets.length > 0 && (
        <div className="flex flex-wrap gap-3 pt-0.5">
          {presets.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => onChange(p.value)}
              className={`text-[11px] font-bold transition-colors cursor-pointer ${
                value === p.value
                  ? "text-sky-600 dark:text-sky-400 underline underline-offset-4"
                  : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const InlineToggleRow = ({ label, description, active, onToggle, children }) => (
  <div className="py-3">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group"
    >
      <div className="min-w-0">
        <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 transition-colors block">
          {label}
        </span>
        {description && (
          <span className="text-[11px] text-slate-400 dark:text-slate-500 block leading-snug mt-0.5">
            {description}
          </span>
        )}
      </div>
      <div
        className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
          active ? "bg-sky-600" : "bg-slate-200 dark:bg-white/15"
        }`}
      >
        <div
          className={`w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
            active ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </div>
    </button>
    {active && children && (
      <div className="mt-3 pl-3.5 border-l-2 border-sky-500/70 space-y-3">
        {children}
      </div>
    )}
  </div>
);

const LumpsumCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [entryMode, setEntryMode] = useState("lumpsum"); // 'lumpsum' | 'goal'
  const [targetGoal, setTargetGoal] = useState(5000000);

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);

  const [showComparison, setShowComparison] = useState(false);
  const [fdRate, setFdRate] = useState(7);
  const [taxSlab, setTaxSlab] = useState(30);
  const [inflationRate, setInflationRate] = useState(6);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);
  const [activeDeepTab, setActiveDeepTab] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1280 ? "chart" : null
  );
  const [chartType, setChartType] = useState("area");
  const [mobileInputsOpen, setMobileInputsOpen] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const recalcTimerRef = useRef(null);

  const triggerRecalc = () => {
    setIsRecalculating(true);
    if (recalcTimerRef.current) clearTimeout(recalcTimerRef.current);
    recalcTimerRef.current = setTimeout(() => setIsRecalculating(false), 260);
  };

  const taxView = "pre";
  const updatePlan1 = (patch) => {
    triggerRecalc();
    setPlan1((prev) => ({ ...prev, ...patch }));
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

  const result = result1;
  const activePlanObj = effectivePlan1;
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
        title: t.insightDoubleTitle,
        body: t.insightDoubleBody(annualReturn, result.doublingYear, yrsToDouble),
      },
      {
        title: t.insightTaxTitle,
        body: t.insightTaxBody(
          formatINRCompact(result.sipOverFdEdge),
          taxSlab,
          formatINRCompact(result.mfTaxAmount)
        ),
      },
      {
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

    const activeScenarios = [
      ...(isCompareMode && entryMode === "lumpsum"
        ? [
            {
              type: "compare",
              title: "Plan A vs. Plan B Comparison",
              planA: {
                label: "Plan A",
                summary: plan1Summary,
                invested: formatINRCompact(result1.totalInvested),
                preTax: formatINRCompact(result1.futureValue),
                postTax: formatINRCompact(result1.postTaxValue),
              },
              planB: {
                label: "Plan B",
                summary: plan2Summary,
                invested: formatINRCompact(result2.totalInvested),
                preTax: formatINRCompact(result2.futureValue),
                postTax: formatINRCompact(result2.postTaxValue),
              },
              diff: formatINRCompact(Math.abs(result2.postTaxValue - result1.postTaxValue)),
              winner: result2.postTaxValue >= result1.postTaxValue ? "Plan B" : "Plan A",
            },
          ]
        : []),
      ...(showComparison
        ? [
            {
              type: "fd",
              title: `Bank FD vs. Mutual Fund (${fdRate}% FD @ ${taxSlab}% Tax Slab)`,
              fdPostTax: formatINRCompact(result.fdFutureValue),
              mfPostTax: formatINRCompact(result.postTaxValue),
              advantage: `+${formatINRCompact(result.sipOverFdEdge)}`,
            },
          ]
        : []),
    ];

    onSummaryChange({
      title: isCompareMode && entryMode === "lumpsum" ? "Lumpsum Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${years} ${t.yearsUnit} @ ${annualReturn}% p.a.${inflationRate > 0 ? ` • ${inflationRate}% Inflation-Adjusted` : ""}`,
      takeaway: takeawaySentence,
      storyChapters,
      taxBridgeSummary,
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote,
      whatsappText: text,
      assumptions: [
        { label: t.waPrincipal, value: formatINRCompact(principal) },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
        { label: t.waReturn, value: `${annualReturn}% p.a.` },
        { label: "Taxation", value: years > 1 ? "12.5% LTCG" : "20% STCG" },
      ],
      mathWaterfall: {
        intro: `Investing ${formatINRCompact(principal)} once for ${years} ${t.yearsUnit}`,
        invested: {
          label: `${t.investedLabel} (${principalRatio}%)`,
          sub: "One-time Day-1 capital",
          value: formatINRCompact(result.totalInvested),
          pct: principalRatio,
        },
        profit: {
          label: `${t.profitLabelPre} (${profitRatio}%)`,
          sub: `Assumed @ ${annualReturn}% p.a.${result.doublingYear ? ` • Doubles Yr ${result.doublingYear}` : ""}`,
          value: `+${formatINRCompact(result.wealthGained)}`,
          pct: profitRatio,
        },
        preTaxHero: {
          label: t.heroTitlePre,
          multiplier: `${result.multiplier}x`,
          value: formatINRCompact(result.futureValue),
        },
        tax: {
          label: years > 1 ? "Est. LTCG Tax (12.5%)" : "Est. STCG Tax (20%)",
          sub: years > 1 ? "₹1.25L/yr gain exempt" : "Short-term rate",
          value: `-${formatINRCompact(result.mfTaxAmount)}`,
        },
        postTax: {
          label: t.heroTitlePost,
          purchasingPower:
            inflationRate > 0
              ? `${formatINRCompact(result.inflationAdjustedValue)} in today's purchasing power (@ ${inflationRate}% inflation)`
              : "",
          value: formatINRCompact(result.postTaxValue),
        },
      },
      activeScenarios,
      highlights: [
        { label: t.investedLabel, sub: `${principalRatio}% of corpus`, value: formatINRCompact(result.totalInvested) },
        { label: t.profitLabelPre, sub: `${profitRatio}% compounding gain`, value: `+${formatINRCompact(result.wealthGained)}` },
        { label: t.heroTitlePre, sub: `${result.multiplier}x capital multiple`, value: formatINRCompact(result.futureValue), isHero: true },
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
                plan1: "Plan A",
                plan2: "Plan B",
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
      annualBarChart:
        !(isCompareMode && entryMode === "lumpsum")
          ? {
              title: "Annual Capital vs. Gain",
              turningPointYear: result.doublingYear,
              data: result.yearlySchedule.map((r) => ({
                year: r.year,
                yearInvested: r.year === 1 ? r.principal : 0,
                annualGainPositive: Math.max(0, r.annualGain),
              })),
            }
          : null,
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

  const isCompare = isCompareMode && entryMode === "lumpsum";

  const deepTabs = [
    {
      id: "chart",
      label: lang === "en" ? "Growth Trajectory" : t.growthChartTitle,
      icon: BarChart3,
    },
    { id: "table", label: "Yearly Table", icon: Table2 },
    {
      id: "talking",
      label: lang === "en" ? "Talking Points" : "Talking Points",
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
          width: 15px;
          height: 15px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #0284c7;
          box-shadow: 0 1px 3px rgba(2, 132, 199, 0.35);
          cursor: pointer;
          transition: transform 0.12s ease;
        }
        .sip-pro-range::-webkit-slider-thumb:hover {
          transform: scale(1.12);
        }
        .sip-pro-range::-moz-range-thumb {
          width: 15px;
          height: 15px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #0284c7;
          box-shadow: 0 1px 3px rgba(2, 132, 199, 0.35);
          cursor: pointer;
        }
      `}</style>

      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      {/* MOBILE (< xl): COMPACT COLLAPSIBLE INPUT SUMMARY BAR */}
      <div className="xl:hidden mb-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 block">
              {entryMode === "goal" ? t.calcByGoal : t.calcByLumpsum}
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white truncate tabular-nums">
              {entryMode === "goal"
                ? `Goal ${formatINRCompact(targetGoal)}`
                : formatINRCompact(principal)}{" "}
              · {years}Y · {annualReturn}%
              {inflationRate > 0 ? " · Inf." : ""}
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
            <div className="inline-flex gap-4 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  triggerRecalc();
                  setEntryMode("lumpsum");
                }}
                className={`pb-0.5 border-b-2 cursor-pointer ${
                  entryMode === "lumpsum"
                    ? "border-sky-600 text-sky-600"
                    : "border-transparent text-slate-400"
                }`}
              >
                {t.calcByLumpsum}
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
                    ? "border-sky-600 text-sky-600"
                    : "border-transparent text-slate-400"
                }`}
              >
                {t.calcByGoal}
              </button>
            </div>

            {entryMode === "goal" ? (
              <CleanSlider
                id="m-lump-goal"
                label={t.targetGoalLabel}
                value={targetGoal}
                min={100000}
                max={200000000}
                step={100000}
                prefix="₹"
                presets={[
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                  { label: "₹2Cr", value: 20000000 },
                ]}
                onChange={(v) => {
                  triggerRecalc();
                  setTargetGoal(v);
                }}
              />
            ) : (
              <CleanSlider
                id="m-lump-principal"
                label={t.principalLabel}
                value={plan1.principal}
                min={10000}
                max={10000000}
                step={25000}
                prefix="₹"
                presets={[
                  { label: "₹1L", value: 100000 },
                  { label: "₹5L", value: 500000 },
                  { label: "₹10L", value: 1000000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
                onChange={(v) => updatePlan1({ principal: v })}
              />
            )}

            <CleanSlider
              id="m-lump-years"
              label={t.yearsLabel}
              value={plan1.years}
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
              onChange={(v) => updatePlan1({ years: v })}
            />

            <CleanSlider
              id="m-lump-return"
              label={t.returnLabel}
              value={plan1.annualReturn}
              min={6}
              max={22}
              step={0.5}
              suffix="%"
              presets={[
                { label: "8%", value: 8 },
                { label: "10%", value: 10 },
                { label: "12%", value: 12 },
                { label: "15%", value: 15 },
              ]}
              onChange={(v) => updatePlan1({ annualReturn: v })}
            />

            <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] divide-y divide-slate-100 dark:divide-white/[0.06]">
              <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                2 · {t.addonsLabel}
              </p>

              <InlineToggleRow
                label={t.addonFd}
                description="Compare post-tax Mutual Fund vs. Bank FD"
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
                    {[0, 10, 20, 30].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          triggerRecalc();
                          setTaxSlab(s);
                        }}
                        className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                          taxSlab === s
                            ? "bg-slate-800 text-white border-slate-800"
                            : "border-slate-200 dark:border-white/10"
                        }`}
                      >
                        {s}%
                      </button>
                    ))}
                  </div>
                </div>
              </InlineToggleRow>

              {entryMode === "lumpsum" && (
                <InlineToggleRow
                  label={t.compareTwoPlansBtn}
                  description="Put a second Lumpsum plan side by side"
                  active={isCompareMode}
                  onToggle={() => {
                    const next = !isCompareMode;
                    triggerRecalc();
                    setIsCompareMode(next);
                    if (next) {
                      setPlan2({ ...plan1 });
                      setActiveDeepTab("compare");
                    } else if (activeDeepTab === "compare") {
                      setActiveDeepTab(null);
                    }
                  }}
                >
                  <div className="space-y-4">
                    <CleanSlider
                      id="m-lump-planb-cap"
                      label="Plan B Capital"
                      value={plan2.principal}
                      min={10000}
                      max={10000000}
                      step={25000}
                      prefix="₹"
                      onChange={(v) => {
                        triggerRecalc();
                        setPlan2((p) => ({ ...p, principal: v }));
                      }}
                    />
                    <CleanSlider
                      id="m-lump-planb-yrs"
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
                      id="m-lump-planb-ret"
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
                    setEntryMode("lumpsum");
                  }}
                  className={`pb-0.5 border-b-2 cursor-pointer transition-colors ${
                    entryMode === "lumpsum"
                      ? "border-sky-600 text-sky-600 dark:text-sky-400"
                      : "border-transparent text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {t.calcByLumpsum}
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

            {entryMode === "goal" ? (
              <CleanSlider
                id="lump-goal"
                label={t.targetGoalLabel}
                value={targetGoal}
                min={100000}
                max={200000000}
                step={100000}
                prefix="₹"
                presets={[
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                  { label: "₹2Cr", value: 20000000 },
                ]}
                onChange={(v) => {
                  triggerRecalc();
                  setTargetGoal(v);
                }}
              />
            ) : (
              <CleanSlider
                id="lump-principal"
                label={t.principalLabel}
                value={plan1.principal}
                min={10000}
                max={10000000}
                step={25000}
                prefix="₹"
                presets={[
                  { label: "₹1L", value: 100000 },
                  { label: "₹5L", value: 500000 },
                  { label: "₹10L", value: 1000000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
                onChange={(v) => updatePlan1({ principal: v })}
              />
            )}

            <CleanSlider
              id="lump-years"
              label={t.yearsLabel}
              value={plan1.years}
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
              onChange={(v) => updatePlan1({ years: v })}
            />

            <CleanSlider
              id="lump-return"
              label={t.returnLabel}
              value={plan1.annualReturn}
              min={6}
              max={22}
              step={0.5}
              suffix="%"
              presets={[
                { label: "8%", value: 8 },
                { label: "10%", value: 10 },
                { label: "12%", value: 12 },
                { label: "15%", value: 15 },
              ]}
              onChange={(v) => updatePlan1({ annualReturn: v })}
            />
          </div>

          <div className="pt-5 border-t border-slate-200/80 dark:border-white/[0.08] divide-y divide-slate-100 dark:divide-white/[0.06]">
            <p className="pb-2 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
              2 · {t.addonsLabel}
            </p>

            <InlineToggleRow
              label={t.addonFd}
              description="Compare post-tax Mutual Fund vs. Bank FD"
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
                  {[0, 10, 20, 30].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        triggerRecalc();
                        setTaxSlab(s);
                      }}
                      className={`px-2 py-0.5 rounded font-bold border cursor-pointer ${
                        taxSlab === s
                          ? "bg-slate-800 text-white border-slate-800"
                          : "border-slate-200 dark:border-white/10"
                      }`}
                    >
                      {s}%
                    </button>
                  ))}
                </div>
              </div>
            </InlineToggleRow>

            {entryMode === "lumpsum" && (
              <InlineToggleRow
                label={t.compareTwoPlansBtn}
                description="Put a second Lumpsum plan side by side"
                active={isCompareMode}
                onToggle={() => {
                  const next = !isCompareMode;
                  triggerRecalc();
                  setIsCompareMode(next);
                  if (next) {
                    setPlan2({ ...plan1 });
                    setActiveDeepTab("compare");
                  } else if (activeDeepTab === "compare") {
                    setActiveDeepTab("chart");
                  }
                }}
              >
                <div className="space-y-4">
                  <CleanSlider
                    id="lump-planb-cap"
                    label="Plan B Capital"
                    value={plan2.principal}
                    min={10000}
                    max={10000000}
                    step={25000}
                    prefix="₹"
                    onChange={(v) => {
                      triggerRecalc();
                      setPlan2((p) => ({ ...p, principal: v }));
                    }}
                  />
                  <CleanSlider
                    id="lump-planb-yrs"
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
                    id="lump-planb-ret"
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

        {/* RIGHT COLUMN: Wealth Projection (Split-Pane) + 3. Explore Deeper */}
        <div className="xl:col-span-7 space-y-6 min-w-0">
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-500">
                  {entryMode === "goal"
                    ? `${t.goalSeekHeroBadge} · ${years} ${t.yearsUnit}`
                    : `Wealth Projection · ${years} ${t.yearsUnit}`}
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
              {storyHeadlineText}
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
                      = {t.heroTitlePre}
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
                        style={{ width: `${principalRatio}%` }}
                      />
                      <div
                        className="h-full bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${profitRatio}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      <span>{principalRatio}% Capital</span>
                      <span className="text-emerald-700 dark:text-emerald-400">{profitRatio}% Gain</span>
                    </div>
                  </div>
                </div>

                {inflationRate > 0 && (
                  <p className="text-[11px] font-medium text-sky-700 dark:text-sky-300 mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex items-start gap-1.5 tabular-nums">
                    <ShieldCheck size={13} className="shrink-0 mt-0.5" />
                    <span>
                      {formatINRCompact(result.inflationAdjustedValue)} in today&apos;s purchasing power (@ {inflationRate}% inflation)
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
                        {t.investedLabel} ({principalRatio}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 pl-3.5">
                      One-time Day-1 capital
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
                      Assumed @ {annualReturn}% p.a.{result.doublingYear ? ` • Doubles Yr ${result.doublingYear}` : ""}
                    </p>
                  </div>
                  <strong className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                    +{formatINRCompact(result.wealthGained)}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200/80 dark:border-white/[0.08]">
                  <span className="text-xs font-extrabold uppercase tracking-[0.06em] text-slate-700 dark:text-slate-200">
                    = {t.heroTitlePre}
                  </span>
                  <strong className="text-base font-extrabold text-slate-900 dark:text-white shrink-0">
                    {formatINRCompact(result.futureValue)}
                  </strong>
                </div>

                <div className="flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-600 dark:text-slate-300 block">
                      – {years > 1 ? "Est. LTCG Tax (12.5%)" : "Est. STCG Tax (20%)"}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 block">
                      ({years > 1 ? "₹1.25L/yr gain exempt" : "Short-term equity tax"})
                    </span>
                  </div>
                  <strong className="text-sm font-bold text-rose-600 dark:text-rose-400 shrink-0">
                    {result.mfTaxAmount > 0 ? `−${formatINRCompact(result.mfTaxAmount)}` : "₹0"}
                  </strong>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-slate-200 dark:border-white/[0.1]">
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-slate-900 dark:text-white">
                    = {t.heroTitlePost}
                  </span>
                  <strong className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white shrink-0">
                    {formatINRCompact(result.postTaxValue)}
                  </strong>
                </div>
              </div>
            </div>
          </section>

          {/* 3 · EXPLORE DEEPER */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-4">
            <div className="space-y-2.5">
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                3 · Explore Deeper
              </span>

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
                          isActive ? "rotate-180 text-sky-600 dark:text-sky-400" : "text-slate-400"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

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

            {activeDeepTab === "chart" && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    {isCompare ? (
                      <>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-[2px] bg-sky-600 inline-block" />
                          Plan A
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500 inline-block" />
                          Plan B
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                          <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500 inline-block" />
                          {chartType === "bar" ? "Annual Gain" : t.legendMf}
                        </span>
                        {chartType === "area" && (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                            <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-500 inline-block" />
                            {t.legendPrincipal}
                          </span>
                        )}
                        {showComparison && chartType === "area" && (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600">
                            <span className="w-2.5 h-0.5 border-b-2 border-dashed border-amber-500 inline-block" />
                            {t.legendFd}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {!isCompare && result.doublingYear && (
                      <span className="hidden sm:inline font-bold text-emerald-600 dark:text-emerald-400">
                        {t.doublingMarkerLabel(result.doublingYear)}
                      </span>
                    )}
                    {!isCompare && (
                      <div className="inline-flex rounded-md border border-slate-200 dark:border-white/10 p-0.5 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setChartType("area")}
                          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                            chartType === "area"
                              ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white"
                              : "text-slate-400 hover:text-slate-600"
                          }`}
                        >
                          Curve
                        </button>
                        <button
                          type="button"
                          onClick={() => setChartType("bar")}
                          className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                            chartType === "bar"
                              ? "bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white"
                              : "text-slate-400 hover:text-slate-600"
                          }`}
                        >
                          Annual Bars
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === "area" || isCompare ? (
                      <AreaChart
                        data={isCompare ? twoPlanChartData : result.yearlySchedule}
                        margin={{ top: 24, right: 12, left: 6, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="lumpNewWealthGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                          </linearGradient>
                          <linearGradient id="lumpNewInvGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#64748b" stopOpacity={0.14} />
                            <stop offset="95%" stopColor="#64748b" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                        <XAxis
                          dataKey="year"
                          tickFormatter={(v) => `Y${v}`}
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => formatINRCompact(v)}
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          axisLine={false}
                          tickLine={false}
                          width={72}
                        />
                        <Tooltip
                          content={
                            <CustomLumpsumTooltip
                              t={t}
                              showComparison={showComparison}
                              isCompareMode={isCompare}
                            />
                          }
                        />
                        {!isCompare && result.doublingYear && (
                          <ReferenceLine
                            x={result.doublingYear}
                            stroke="#0284c7"
                            strokeDasharray="4 4"
                            label={{
                              value: t.doublingMarkerLabel(result.doublingYear),
                              position: "top",
                              fill: "#0284c7",
                              fontSize: 10,
                              fontWeight: 700,
                            }}
                          />
                        )}
                        {isCompare ? (
                          <>
                            <Area type="monotone" dataKey="plan1Corpus" stroke="#0284c7" strokeWidth={2} fill="url(#lumpNewInvGrad)" />
                            <Area type="monotone" dataKey="plan2Corpus" stroke="#10b981" strokeWidth={2.25} fill="url(#lumpNewWealthGrad)" />
                          </>
                        ) : (
                          <>
                            <Area type="monotone" dataKey="principal" stroke="#64748b" strokeWidth={1.75} fill="url(#lumpNewInvGrad)" />
                            <Area type="monotone" dataKey="displayEnd" stroke="#10b981" strokeWidth={2.25} fill="url(#lumpNewWealthGrad)" />
                            {showComparison && (
                              <Area type="monotone" dataKey="fdPostTax" stroke="#d97706" strokeWidth={1.75} strokeDasharray="5 4" fill="none" />
                            )}
                          </>
                        )}
                      </AreaChart>
                    ) : (
                      <BarChart
                        data={result.yearlySchedule}
                        margin={{ top: 12, right: 12, left: 6, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" vertical={false} />
                        <XAxis
                          dataKey="year"
                          tickFormatter={(v) => `Y${v}`}
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tickFormatter={(v) => formatINRCompact(v)}
                          tick={{ fontSize: 11, fill: "#94a3b8" }}
                          axisLine={false}
                          tickLine={false}
                          width={72}
                        />
                        <Tooltip
                          formatter={(val) => [`+${formatINRCompact(val)}`, "Annual Gain"]}
                          labelFormatter={(yr) => `Year ${yr}`}
                        />
                        <Bar dataKey="annualGain" fill="#10b981" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeDeepTab === "table" && (
              <div>
                {/* Mobile: Native stacked rows */}
                <div className="sm:hidden max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06] border-b border-slate-200/80 dark:border-white/[0.08]">
                  {result.yearlySchedule.map((row) => {
                    const isDouble = row.year === result.doublingYear;
                    return (
                      <div
                        key={row.year}
                        className={`py-2.5 flex items-center justify-between gap-3 tabular-nums ${
                          isDouble ? "bg-sky-50/70 dark:bg-sky-500/10 px-2 rounded" : ""
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {t.yrShort} {row.year}
                            </span>
                            {isDouble && (
                              <span className="text-[10px] font-bold text-sky-600">2x</span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {formatINRCompact(row.principal)} · {row.displayMultiple}x
                          </span>
                        </div>

                        <div className="text-right">
                          <span className="text-xs font-extrabold text-slate-900 dark:text-white block">
                            {formatINRCompact(row.displayEnd)}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-600">
                            +{formatINRCompact(row.annualGain)}/yr
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop: Full table */}
                <div className="hidden sm:block max-h-72 overflow-y-auto border-b border-slate-200/80 dark:border-white/[0.08]">
                  <table className="w-full text-left text-xs tabular-nums">
                    <thead className="sticky top-0 bg-white dark:bg-[#121620] border-b border-slate-200 dark:border-white/10 text-[10px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="py-2 pr-3">{t.colYear}</th>
                        <th className="py-2 px-3">{t.colPrincipal}</th>
                        <th className="py-2 px-3">{t.colAnnualGain}</th>
                        <th className="py-2 px-3">{t.colProfit}</th>
                        <th className="py-2 px-3">{t.colMultiple}</th>
                        {showComparison && <th className="py-2 px-3">{t.legendFd}</th>}
                        <th className="py-2 pl-3 text-right">{t.colMfTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isDouble = row.year === result.doublingYear;
                        return (
                          <tr
                            key={row.year}
                            className={isDouble ? "bg-sky-50/60 dark:bg-sky-500/10" : ""}
                          >
                            <td className="py-2 pr-3 font-bold text-slate-800 dark:text-slate-100">
                              {t.yrShort} {row.year}
                              {isDouble && (
                                <span className="ml-1.5 text-[10px] font-bold text-sky-600">2x</span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-slate-500">{formatINRCompact(row.principal)}</td>
                            <td className="py-2 px-3 font-semibold text-sky-700 dark:text-sky-300">
                              +{formatINRCompact(row.annualGain)}
                            </td>
                            <td className="py-2 px-3 font-semibold text-emerald-600">
                              +{formatINRCompact(row.displayGain)}
                            </td>
                            <td className="py-2 px-3 text-slate-500">{row.displayMultiple}x</td>
                            {showComparison && (
                              <td className="py-2 px-3 font-semibold text-amber-600">
                                {formatINRCompact(row.fdPostTax)}
                              </td>
                            )}
                            <td className="py-2 pl-3 text-right font-extrabold text-slate-900 dark:text-white">
                              {formatINRCompact(row.displayEnd)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeDeepTab === "talking" && (
              <div className="divide-y divide-slate-100 dark:divide-white/[0.06] border-b border-slate-200/80 dark:border-white/[0.08]">
                {advisoryInsights.map((ins) => (
                  <div key={ins.title} className="py-3">
                    <h4 className="text-xs font-extrabold text-sky-700 dark:text-sky-300">
                      {ins.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {ins.body}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {activeDeepTab === "fd" && showComparison && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4 tabular-nums">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Bank FD Post-Tax ({fdRate}% @ {taxSlab}% slab)
                  </span>
                  <span className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                    {formatINRCompact(result.fdFutureValue)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Mutual Fund Post-Tax
                  </span>
                  <span className="text-xl font-extrabold text-emerald-600">
                    {formatINRCompact(result.postTaxValue)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
                    Net MF Advantage
                  </span>
                  <span className="text-xl font-extrabold text-emerald-600">
                    +{formatINRCompact(result.sipOverFdEdge)}
                  </span>
                </div>
              </div>
            )}

            {activeDeepTab === "compare" && isCompare && (
              <div className="space-y-4 border-b border-slate-200/80 dark:border-white/[0.08] pb-4">
                <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                  {twoPlanHeadline}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 tabular-nums">
                  <div className="space-y-1.5 border-l-2 border-sky-600 pl-3.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600">
                      Plan A · Current
                    </span>
                    <p className="text-xs text-slate-500">{plan1Summary}</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {formatINRCompact(result1.futureValue)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Invested {formatINRCompact(result1.totalInvested)} · Net {formatINRCompact(result1.postTaxValue)}
                    </p>
                  </div>
                  <div className="space-y-1.5 border-l-2 border-emerald-500 pl-3.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
                      Plan B · Alternative
                    </span>
                    <p className="text-xs text-slate-500">{plan2Summary}</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {formatINRCompact(result2.futureValue)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Invested {formatINRCompact(result2.totalInvested)} · Net {formatINRCompact(result2.postTaxValue)}
                    </p>
                  </div>
                </div>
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

export default LumpsumCalculator;
