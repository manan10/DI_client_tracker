import React, { useState, useMemo, useEffect } from "react";
import {
  Wallet,
  Zap,
  Scale,
  X,
  Target,
  Lightbulb,
  TrendingUp,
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
  TaxTreatmentSwitch,
  TwoPlanSelectorDrawer,
  TwoPlanScorecard,
  AdvisoryInsightsGrid,
  FdBenchmarkCards,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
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
    resultHeader: "Projected Wealth & Insights",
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
    compareToggle: "Benchmark vs. Bank FD & Inflation",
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
    resultHeader: "अनुमानित वेल्थ और विश्लेषण",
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
    compareToggle: "बैंक FD और महंगाई से तुलना करें",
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
    resultHeader: "અંદાજિત વેલ્થ અને વિશ્લેષણ",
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
    compareToggle: "બેંક FD અને મોંઘવારી સાથે સરખામણી",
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
    <div className="bg-white dark:bg-[#0B1120] border border-slate-300 dark:border-white/15 rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[180px] sm:min-w-[220px] max-w-[260px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/15 pb-1.5">
        <span className="font-bold text-slate-900 dark:text-white">{t.yrShort} {row.year}</span>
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
              <span className="font-bold text-slate-800 dark:text-slate-200">{formatINRCompact(row.principal)}</span>
            </div>
            <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/15">
              <span className="font-bold text-slate-900 dark:text-white">{t.legendMf}:</span>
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

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.totalInvested),
        formatINRCompact(result.activeProfit),
        formatINRCompact(result.activeCorpus),
        years,
        result.multiplier,
        taxView === "post"
      ),
    [t, result, years, taxView]
  );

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

    const fullTable = {
      title: `${t.viewTable} — ${isPost ? t.taxPostLabel : t.taxPreLabel}`,
      headers: [
        t.colYear,
        t.colPrincipal,
        t.colAnnualGain,
        t.colProfit,
        t.colMultiple,
        t.colMfTotal,
      ],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === result.doublingYear,
        cells: [
          `${t.yrShort} ${row.year}${row.year === result.doublingYear ? " ★" : ""}`,
          formatINRCompact(row.principal),
          `+${formatINRCompact(row.annualGain)}`,
          `+${formatINRCompact(row.displayGain)}`,
          `${row.displayMultiple}x`,
          formatINRCompact(row.displayEnd),
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${years} ${t.yearsUnit} @ ${annualReturn}% p.a.`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waPrincipal, value: formatINRCompact(principal) },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
        { label: t.waReturn, value: `${annualReturn}% p.a.` },
        { label: "Benchmark", value: showComparison ? `FD ${fdRate}% (${taxSlab}% Slab)` : `${taxView === "post" ? "Post-Tax" : "Gross"} MF` },
      ],
      highlights: [
        { label: t.investedLabel, sub: `${principalRatio}% of corpus`, value: formatINRCompact(result.totalInvested) },
        { label: isPost ? t.profitLabelPost : t.profitLabelPre, sub: `${profitRatio}% compounding gain`, value: `+${formatINRCompact(result.activeProfit)}` },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `${result.multiplier}x capital multiple`, value: formatINRCompact(result.activeCorpus), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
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
    clientName, principal, annualReturn, years, taxView, showComparison,
    fdRate, taxSlab, inflationRate, result, result1, result2, effectivePlan1,
    plan2, isCompareMode, principalRatio, profitRatio, advisoryInsights,
    takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode && entryMode === "lumpsum"
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        { label: t.legendMf, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
        { label: t.legendPrincipal, textClass: "text-slate-600 dark:text-slate-300", dotClass: "bg-slate-400" },
        ...(showComparison ? [{ label: t.legendFd, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" }] : []),
      ];

  const plan1Summary = `${formatINRCompact(effectivePlan1.principal)} • ${effectivePlan1.annualReturn}% • ${effectivePlan1.years}y`;
  const plan2Summary = `${formatINRCompact(plan2.principal)} • ${plan2.annualReturn}% • ${plan2.years}y`;

  const renderModeSwitcher = () => (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-700">
      <div className="grid grid-cols-2 sm:inline-flex flex-1 sm:flex-initial items-center bg-slate-100 dark:bg-[#232B3D] p-0.5 rounded-lg sm:rounded-md border border-slate-200 dark:border-slate-600">
        <button
          type="button"
          onClick={() => setEntryMode("lumpsum")}
          className={`px-2.5 py-1.5 sm:py-1 rounded-md sm:rounded text-[11px] font-bold transition-all cursor-pointer text-center whitespace-nowrap ${
            entryMode === "lumpsum"
              ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
          }`}
        >
          {t.calcByLumpsum}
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

      {entryMode === "lumpsum" && (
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

      <div className="bg-white dark:bg-[#1B2230] border border-slate-200/90 dark:border-slate-700/80 rounded-xl p-3.5 sm:p-5 shadow-2xs xl:bg-transparent xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="xl:hidden">{renderModeSwitcher()}</div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.resultHeader}
              </h3>
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            {isCompareMode && entryMode === "lumpsum" ? (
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
                futureValue={entryMode === "goal" ? principal : result.activeCorpus}
                subtitleNote={
                  entryMode === "goal"
                    ? t.goalSeekSubNote(formatINRCompact(targetGoal), years, annualReturn)
                    : takeawaySentence
                }
                kpis={[
                  { label: t.investedLabel, value: formatINRCompact(result.totalInvested), sub: `${principalRatio}% share` },
                  { label: taxView === "post" ? t.profitLabelPost : t.profitLabelPre, value: `+${formatINRCompact(result.activeProfit)}`, sub: `${profitRatio}% share` },
                  { label: t.multiplierLabel, value: `${result.multiplier}x`, sub: "Capital growth" },
                ]}
                splitBar={{
                  leftPct: principalRatio,
                  rightPct: profitRatio,
                  leftLabel: t.investedLabel,
                  leftValue: formatINRCompact(result.totalInvested),
                  rightLabel: taxView === "post" ? t.profitLabelPost : t.profitLabelPre,
                  rightValue: `+${formatINRCompact(result.activeProfit)}`,
                }}
              />
            )}
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-slate-700/70 xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-slate-700/80 space-y-2.5">
            <div className="hidden xl:block">{renderModeSwitcher()}</div>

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

            <div className="divide-y divide-slate-200/80 dark:divide-slate-700/70">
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

          {/* 3. CHART, TABLE, INSIGHTS & BENCHMARK */}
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
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-500/15 border-b border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.doublingYear)}
                  </div>

                  {/* Mobile (< sm): Compact 4-column ledger */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#131C31] border-b border-slate-300 dark:border-white/15 font-extrabold text-slate-800 dark:text-slate-200">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colPrincipal}</th>
                        <th className="py-2 px-1.5">{t.colProfit}</th>
                        <th className="py-2 px-2 text-right">{t.colMfTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.yearlySchedule.map((row) => {
                        const isDouble = row.year === result.doublingYear;
                        return (
                          <tr key={row.year} className={isDouble ? "bg-sky-50/90 dark:bg-sky-500/15" : ""}>
                            <td className="py-2 px-2 font-bold text-slate-900 dark:text-white">
                              {t.yrShort} {row.year}{isDouble ? " ★" : ""}
                            </td>
                            <td className="py-2 px-1.5 text-slate-600 dark:text-slate-300 font-medium">
                              {formatINRCompact(row.principal)}
                            </td>
                            <td className="py-2 px-1.5">
                              <span className="font-semibold text-emerald-600 block">+{formatINRCompact(row.displayGain)}</span>
                              <span className="text-[10px] text-sky-700 dark:text-sky-300 block">+{formatINRCompact(row.annualGain)}/yr</span>
                            </td>
                            <td className="py-2 px-2 text-right">
                              <span className="font-extrabold text-slate-900 dark:text-white block">{formatINRCompact(row.displayEnd)}</span>
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 block">{row.displayMultiple}x</span>
                            </td>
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
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colPrincipal}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colAnnualGain}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colProfit}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colMultiple}</th>
                        {showComparison && <th className="py-2 px-2.5 whitespace-nowrap">{t.legendFd}</th>}
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colMfTotal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                      {result.yearlySchedule.map((row) => {
                        const isDouble = row.year === result.doublingYear;
                        return (
                          <tr key={row.year} className={isDouble ? "bg-sky-50/90 dark:bg-sky-500/15" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isDouble ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-slate-400 whitespace-nowrap">{formatINRCompact(row.principal)}</td>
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

            <AdvisoryInsightsGrid insights={advisoryInsights} />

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
