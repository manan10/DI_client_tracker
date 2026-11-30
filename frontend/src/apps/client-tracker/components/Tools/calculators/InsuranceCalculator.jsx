import React, { useState, useMemo, useEffect } from "react";
import {
  Shield,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  AdvisoryInsightsGrid,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    annualIncomeLabel: "Annual Income / Expenses",
    annualIncomeTip: "Yearly income your family relies on to sustain their lifestyle.",
    yearsToCoverLabel: "Income Protection Horizon",
    yearsToCoverTip: "Typically years remaining until your planned retirement age.",
    loansLabel: "Outstanding Loans & Debt",
    loansTip: "Total Home, Car, or Business loans that must be cleared.",
    futureGoalsLabel: "Future Family Goals",
    futureGoalsTip: "Lumpsum needed for children's education or marriage.",
    existingCoverLabel: "Existing Term Life Cover",
    existingCoverTip: "Current pure term policy sum assured (excluding small endowment plans).",
    existingAssetsLabel: "Existing Liquid Savings",
    existingAssetsTip: "Mutual funds, FDs, or PF available to support the family.",
    resultHeader: "Human Life Value & Protection Gap",
    heroTitle: "Additional Term Cover Needed",
    totalNeedLabel: "Total Need",
    existingOffsetLabel: "Existing Net",
    incomeMultiplierLabel: "Income Multiple",
    coveredTitle: "Fully Protected",
    gapAlert: (gap) => `Shortfall: ${gap}`,
    takeawaySentence: (totalNeed, existingTotal, gap, yrs) =>
      gap !== "₹0"
        ? `To protect ${yrs} yrs of income, clear loans, and fund goals, your family needs ${totalNeed}. With ${existingTotal} in existing cover/assets, add ${gap} pure Term Cover.`
        : `Your total family protection need of ${totalNeed} is 100% covered by your existing insurance and savings of ${existingTotal}.`,
    insightIncomeTitle: "Income Replacement Weight",
    insightIncomeBody: (pvPct, pvVal) =>
      `Income replacement accounts for ${pvPct}% (${pvVal}) of total HLV protection needed.`,
    insightDebtTitle: "Debt & Goal Shield",
    insightDebtBody: (debtGoals) =>
      `${debtGoals} is required immediately to clear liabilities and lock in children's milestones.`,
    insightBenchTitle: "Coverage Adequacy",
    insightBenchBody: (coveredPct, mult) =>
      `Existing cover meets ${coveredPct}% of total need (${mult}x annual income vs. 15x–20x ideal).`,
    chartTitle: "Protection Need vs. Safety Net",
    chartSub: "Total family requirement, existing cover, and net shortfall",
    viewChart: "Protection Chart",
    viewTable: "HLV Breakdown Ledger",
    colItem: "Protection Component",
    colAmount: "Amount",
    rowIncomePv: "PV of Future Family Income (Inflation-Adj.)",
    rowLoans: "(+) Outstanding Loans & Liabilities",
    rowGoals: "(+) Future Family Goals",
    rowGrossNeed: "Total Gross Protection Required",
    rowLessCover: "(-) Existing Term Life Cover",
    rowLessAssets: "(-) Existing Liquid Savings",
    rowNetGap: "Net Additional Term Cover Recommended",
    tableInsightBanner: (mult) =>
      `Recommended Total Cover Multiple: ${mult}x annual income (real rate adjusted).`,
    waIntro:
      "Here is your personalized *Life Insurance (Human Life Value) Assessment* prepared by *Dalal Investments*:",
    waIncome: "Annual Income Protected",
    waYears: "Protection Horizon",
    waIncomePv: "Income Replacement Corpus",
    waLoans: "Outstanding Loans",
    waGoals: "Future Family Goals",
    waTotalNeed: "Total Protection Needed",
    waExisting: "Existing Cover + Assets",
    waGap: "Recommended Additional Term Cover",
    waDisclaimer:
      "Disclaimer: HLV estimate assumes 8% safe reinvestment yield and 6% inflation. Pure term insurance is recommended strictly for risk protection.",
    pdfTitle: "Life Insurance & Human Life Value (HLV) Report",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    annualIncomeLabel: "सालाना पारिवारिक आय",
    annualIncomeTip: "वह वार्षिक आय जिस पर आपका परिवार जीवनयापन के लिए निर्भर है।",
    yearsToCoverLabel: "आय सुरक्षा अवधि (साल)",
    yearsToCoverTip: "आमतौर पर रिटायरमेंट तक बचे हुए वर्ष।",
    loansLabel: "बकाया लोन और कर्ज",
    loansTip: "कुल होम, कार या बिजनेस लोन जो चुकाना जरूरी है।",
    futureGoalsLabel: "भविष्य के पारिवारिक लक्ष्य",
    futureGoalsTip: "बच्चों की उच्च शिक्षा और शादी के लिए आवश्यक एकमुश्त राशि।",
    existingCoverLabel: "मौजूदा टर्म लाइफ कवर",
    existingCoverTip: "वर्तमान शुद्ध टर्म पॉलिसी की बीमा राशि।",
    existingAssetsLabel: "मौजूदा तरल बचत और निवेश",
    existingAssetsTip: "म्यूचुअल फंड, FD या PF जो परिवार के पास उपलब्ध हैं।",
    resultHeader: "ह्यूमन लाइफ वैल्यू और सुरक्षा अंतर",
    heroTitle: "अतिरिक्त आवश्यक टर्म कवर",
    totalNeedLabel: "कुल आवश्यकता",
    existingOffsetLabel: "मौजूदा सुरक्षा",
    incomeMultiplierLabel: "आय गुणांक",
    coveredTitle: "पूरी तरह सुरक्षित",
    gapAlert: (gap) => `कमी: ${gap}`,
    takeawaySentence: (totalNeed, existingTotal, gap, yrs) =>
      gap !== "₹0"
        ? `${yrs} साल की आय सुरक्षा, लोन चुकाने और लक्ष्यों के लिए कुल ${totalNeed} कवर चाहिए। मौजूदा ${existingTotal} के बाद ${gap} का अतिरिक्त शुद्ध टर्म कवर लें।`
        : `आपके परिवार की कुल ${totalNeed} की सुरक्षा आवश्यकता मौजूदा बीमा और बचत (${existingTotal}) से 100% सुरक्षित है।`,
    insightIncomeTitle: "आय प्रतिस्थापन हिस्सा",
    insightIncomeBody: (pvPct, pvVal) =>
      `कुल HLV सुरक्षा में से ${pvPct}% (${pvVal}) हिस्सा भविष्य की पारिवारिक आय सुरक्षित रखने के लिए है।`,
    insightDebtTitle: "लोन और लक्ष्य सुरक्षा",
    insightDebtBody: (debtGoals) =>
      `तत्काल लोन चुकाने और बच्चों के लक्ष्यों को सुरक्षित करने के लिए ${debtGoals} की आवश्यकता है।`,
    insightBenchTitle: "कवरेज पर्याप्तता",
    insightBenchBody: (coveredPct, mult) =>
      `मौजूदा सुरक्षा कुल जरूरत का ${coveredPct}% पूरा करती है (${mult}x आय बनाम 15x–20x आदर्श)।`,
    chartTitle: "सुरक्षा आवश्यकता बनाम मौजूदा सुरक्षा",
    chartSub: "कुल पारिवारिक जरूरत, मौजूदा कवर और शुद्ध कमी",
    viewChart: "सुरक्षा चार्ट",
    viewTable: "HLV गणना लेजर",
    colItem: "सुरक्षा घटक",
    colAmount: "राशि",
    rowIncomePv: "भविष्य की आय का वर्तमान मूल्य (महंगाई समायोजित)",
    rowLoans: "(+) बकाया लोन और देनदारियां",
    rowGoals: "(+) भविष्य के पारिवारिक लक्ष्य",
    rowGrossNeed: "कुल आवश्यक सुरक्षा कवर",
    rowLessCover: "(-) मौजूदा टर्म लाइफ बीमा",
    rowLessAssets: "(-) मौजूदा बचत और निवेश",
    rowNetGap: "अनुशंसित अतिरिक्त टर्म कवर",
    tableInsightBanner: (mult) =>
      `कुल सुरक्षा गुणांक: सालाना आय का ${mult}x (वास्तविक दर समायोजित)।`,
    waIntro: "*Dalal Investments* की ओर से आपका *लाइफ इंश्योरेंस (HLV) आकलन* नीचे प्रस्तुत है:",
    waIncome: "सालाना आय सुरक्षा",
    waYears: "सुरक्षा अवधि",
    waIncomePv: "आय प्रतिस्थापन फंड",
    waLoans: "बकाया लोन",
    waGoals: "भविष्य के लक्ष्य",
    waTotalNeed: "कुल आवश्यक सुरक्षा कवर",
    waExisting: "मौजूदा बीमा + बचत",
    waGap: "आवश्यक अतिरिक्त टर्म कवर",
    waDisclaimer: "अस्वीकरण: HLV गणना 8% सुरक्षित रिटर्न और 6% महंगाई पर आधारित है। शुद्ध टर्म बीमा केवल परिवार सुरक्षा के लिए अनुशंसित है।",
    pdfTitle: "लाइफ इंश्योरेंस और ह्यूमन लाइफ वैल्यू (HLV) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    annualIncomeLabel: "વાર્ષિક પારિવારિક આવક",
    annualIncomeTip: "તે વાર્ષિક આવક જેના પર તમારો પરિવાર જીવનનિર્વાહ માટે નિર્ભર છે.",
    yearsToCoverLabel: "આવક સુરક્ષા સમયગાળો",
    yearsToCoverTip: "સામાન્ય રીતે નિવૃત્તિ સુધી બાકી રહેલા વર્ષ.",
    loansLabel: "બાકી લોન અને દેવું",
    loansTip: "કુલ હોમ, કાર અથવા બિઝનેસ લોન જે ચૂકવવી જરૂરી છે.",
    futureGoalsLabel: "ભવિષ્યના પારિવારિક લક્ષ્યો",
    futureGoalsTip: "બાળકોના ઉચ્ચ શિક્ષણ અને લગ્ન માટે જરૂરી એકસાથે રકમ.",
    existingCoverLabel: "હાલનું ટર્મ લાઇફ કવર",
    existingCoverTip: "વર્તમાન શુદ્ધ ટર્મ પોલિસીની વીમા રકમ.",
    existingAssetsLabel: "હાલની લિક્વિડ બચત અને રોકાણ",
    existingAssetsTip: "મ્યુચ્યુઅલ ફંડ, FD અથવા PF જે પરિવાર માટે ઉપલબ્ધ છે.",
    resultHeader: "હ્યુમન લાઇફ વેલ્યુ અને સુરક્ષા ઘટ",
    heroTitle: "વધારાનું જરૂરી ટર્મ કવર",
    totalNeedLabel: "કુલ જરૂરિયાત",
    existingOffsetLabel: "હાલની સુરક્ષા",
    incomeMultiplierLabel: "આવક ગુણાંક",
    coveredTitle: "સંપૂર્ણ સુરક્ષિત",
    gapAlert: (gap) => `ઘટ: ${gap}`,
    takeawaySentence: (totalNeed, existingTotal, gap, yrs) =>
      gap !== "₹0"
        ? `${yrs} વર્ષની આવક સુરક્ષા, લોન ચૂકવવા અને લક્ષ્યો માટે કુલ ${totalNeed} કવર જોઈએ. હાલની ${existingTotal} પછી ${gap} નું વધારાનું શુદ્ધ ટર્મ કવર લો.`
        : `તમારા પરિવારની કુલ ${totalNeed} ની સુરક્ષા જરૂરિયાત હાલના વીમા અને બચત (${existingTotal}) થી 100% સુરક્ષિત છે.`,
    insightIncomeTitle: "આવક રિપ્લેસમેન્ટ હિસ્સો",
    insightIncomeBody: (pvPct, pvVal) =>
      `કુલ HLV સુરક્ષામાંથી ${pvPct}% (${pvVal}) હિસ્સો ભવિષ્યની પારિવારિક આવક સુરક્ષિત રાખવા માટે છે.`,
    insightDebtTitle: "લોન અને લક્ષ્ય સુરક્ષા",
    insightDebtBody: (debtGoals) =>
      `તાત્કાલિક લોન ચૂકવવા અને બાળકોના લક્ષ્યો સુરક્ષિત કરવા ${debtGoals} ની જરૂર છે.`,
    insightBenchTitle: "કવરેજ પર્યાપ્તતા",
    insightBenchBody: (coveredPct, mult) =>
      `હાલની સુરક્ષા કુલ જરૂરિયાતના ${coveredPct}% પૂરી કરે છે (${mult}x આવક વિ. 15x–20x આદર્શ).`,
    chartTitle: "સુરક્ષા જરૂરિયાત વિ. હાલની સુરક્ષા",
    chartSub: "કુલ પારિવારિક જરૂરિયાત, હાલનું કવર અને ચોખ્ખી ઘટ",
    viewChart: "સુરક્ષા ચાર્ટ",
    viewTable: "HLV ગણતરી લેજર",
    colItem: "સુરક્ષા ઘટક",
    colAmount: "રકમ",
    rowIncomePv: "ભવિષ્યની આવકનું વર્તમાન મૂલ્ય (મોંઘવારી સમાયોજિત)",
    rowLoans: "(+) બાકી લોન અને જવાબદારીઓ",
    rowGoals: "(+) ભવિષ્યના પારિવારિક લક્ષ્યો",
    rowGrossNeed: "કુલ જરૂરી સુરક્ષા કવર",
    rowLessCover: "(-) હાલનો ટર્મ લાઇફ વીમો",
    rowLessAssets: "(-) હાલની બચત અને રોકાણ",
    rowNetGap: "ભલામણ કરાયેલ વધારાનું ટર્મ કવર",
    tableInsightBanner: (mult) =>
      `કુલ સુરક્ષા ગુણાંક: વાર્ષિક આવકના ${mult}x (વાસ્તવિક દર સમાયોજિત).`,
    waIntro: "*Dalal Investments* તરફથી તમારું *લાઇફ ઇન્શ્યોરન્સ (HLV) આકલન* નીચે મુજબ છે:",
    waIncome: "વાર્ષિક આવક સુરક્ષા",
    waYears: "સુરક્ષા સમયગાળો",
    waIncomePv: "આવક રિપ્લેસમેન્ટ ફંડ",
    waLoans: "બાકી લોન",
    waGoals: "ભવિષ્યના લક્ષ્યો",
    waTotalNeed: "કુલ જરૂરી સુરક્ષા કવર",
    waExisting: "હાલનો વીમો + બચત",
    waGap: "જરૂરી વધારાનું ટર્મ કવર",
    waDisclaimer: "સૂચના: HLV ગણતરી 8% સુરક્ષિત વળતર અને 6% મોંઘવારી પર આધારિત છે. શુદ્ધ ટર્મ વીમો ફક્ત પરિવાર સુરક્ષા માટે ભલામણ કરવામાં આવે છે.",
    pdfTitle: "લાઇફ ઇન્શ્યોરન્સ અને હ્યુમન લાઇફ વેલ્યુ (HLV) રિપોર્ટ",
  },
};

const InsuranceCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [yearsToCover, setYearsToCover] = useState(20);
  const [outstandingLoans, setOutstandingLoans] = useState(3500000);
  const [futureGoals, setFutureGoals] = useState(2500000);
  const [existingCover, setExistingCover] = useState(2500000);
  const [existingAssets, setExistingAssets] = useState(1000000);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const result = useMemo(() => {
    const inc = Math.max(0, Number(annualIncome) || 0);
    const yrs = Math.max(1, Number(yearsToCover) || 1);
    const loans = Math.max(0, Number(outstandingLoans) || 0);
    const goals = Math.max(0, Number(futureGoals) || 0);
    const cover = Math.max(0, Number(existingCover) || 0);
    const assets = Math.max(0, Number(existingAssets) || 0);

    const realRate = 1.08 / 1.06 - 1;
    const incomeReplacementPv =
      realRate > 0 ? inc * ((1 - Math.pow(1 + realRate, -yrs)) / realRate) : inc * yrs;

    const totalGrossNeed = Math.round(incomeReplacementPv + loans + goals);
    const existingOffset = Math.round(cover + assets);
    const protectionGap = Math.max(0, totalGrossNeed - existingOffset);
    const recommendedNewCover = protectionGap > 0 ? Math.ceil(protectionGap / 500000) * 500000 : 0;
    const incomeMultiple = inc > 0 ? (totalGrossNeed / inc).toFixed(1) : "0.0";
    const pvPct = totalGrossNeed > 0 ? Math.round((incomeReplacementPv / totalGrossNeed) * 100) : 0;
    const coveredPct = totalGrossNeed > 0 ? Math.min(100, Math.round((existingOffset / totalGrossNeed) * 100)) : 100;

    return {
      incomeReplacementPv: Math.round(incomeReplacementPv),
      loans,
      goals,
      totalGrossNeed,
      cover,
      assets,
      existingOffset,
      protectionGap,
      recommendedNewCover,
      incomeMultiple,
      pvPct,
      coveredPct,
      chartData: [
        { name: "Total Need", amount: totalGrossNeed, fill: "#0284c7" },
        { name: "Existing Net", amount: existingOffset, fill: "#10b981" },
        { name: "Extra Cover", amount: recommendedNewCover, fill: "#d97706" },
      ],
    };
  }, [annualIncome, yearsToCover, outstandingLoans, futureGoals, existingCover, existingAssets]);

  const gapPct = 100 - result.coveredPct;

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightIncomeTitle,
        body: t.insightIncomeBody(result.pvPct, formatINRCompact(result.incomeReplacementPv)),
      },
      {
        icon: Wallet,
        title: t.insightDebtTitle,
        body: t.insightDebtBody(formatINRCompact(result.loans + result.goals)),
      },
      {
        icon: TrendingUp,
        title: t.insightBenchTitle,
        body: t.insightBenchBody(result.coveredPct, result.incomeMultiple),
      },
    ],
    [t, result]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.totalGrossNeed),
        formatINRCompact(result.existingOffset),
        formatINRCompact(result.recommendedNewCover),
        yearsToCover
      ),
    [t, result, yearsToCover]
  );

  useEffect(() => {
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• ${t.waIncome}: *${formatINRCompact(annualIncome)}/yr* (${yearsToCover} ${t.yearsUnit})\n` +
      `• ${t.waIncomePv}: *${formatINRCompact(result.incomeReplacementPv)}*\n` +
      `• ${t.waLoans}: *${formatINRCompact(result.loans)}* | ${t.waGoals}: *${formatINRCompact(result.goals)}*\n` +
      `• *${t.waTotalNeed}: ${formatINRCompact(result.totalGrossNeed)}* (${result.incomeMultiple}x)\n` +
      `• ${t.waExisting}: *${formatINRCompact(result.existingOffset)}*\n` +
      `• *${t.waGap}: ${formatINRCompact(result.recommendedNewCover)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const fullTable = {
      title: t.viewTable,
      headers: [t.colItem, t.colAmount],
      rows: [
        { cells: [t.rowIncomePv, formatINRCompact(result.incomeReplacementPv)] },
        { cells: [t.rowLoans, formatINRCompact(result.loans)] },
        { cells: [t.rowGoals, formatINRCompact(result.goals)] },
        { highlight: true, cells: [t.rowGrossNeed, formatINRCompact(result.totalGrossNeed)] },
        { cells: [t.rowLessCover, `-${formatINRCompact(result.cover)}`] },
        { cells: [t.rowLessAssets, `-${formatINRCompact(result.assets)}`] },
        { highlight: true, cells: [t.rowNetGap, formatINRCompact(result.recommendedNewCover)] },
      ],
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${result.incomeMultiple}x Income Multiple • ${yearsToCover} ${t.yearsUnit} Protection`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waIncome, value: `${formatINRCompact(annualIncome)}/yr` },
        { label: t.waYears, value: `${yearsToCover} ${t.yearsUnit}` },
        { label: t.waLoans, value: formatINRCompact(result.loans) },
        { label: t.waGoals, value: formatINRCompact(result.goals) },
      ],
      highlights: [
        { label: t.totalNeedLabel, sub: `${result.incomeMultiple}x annual income`, value: formatINRCompact(result.totalGrossNeed) },
        { label: t.existingOffsetLabel, sub: `${result.coveredPct}% of need covered`, value: formatINRCompact(result.existingOffset) },
        {
          label: t.heroTitle,
          sub: result.recommendedNewCover > 0 ? "Recommended pure Term Cover" : "Family 100% protected",
          value: result.recommendedNewCover > 0 ? formatINRCompact(result.recommendedNewCover) : "₹0",
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, annualIncome, yearsToCover, result, advisoryInsights, takeawaySentence, t, onSummaryChange]);

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        title={t.heroTitle}
        heroValue={formatINRCompact(result.recommendedNewCover)}
        kpis={[
          { label: t.totalNeedLabel, value: formatINRCompact(result.totalGrossNeed) },
          {
            label: t.existingOffsetLabel,
            value: formatINRCompact(result.existingOffset),
            labelClass: "text-emerald-600 dark:text-emerald-400",
            valueClass: "text-emerald-600 dark:text-emerald-400 font-extrabold",
          },
        ]}
      />

      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] rounded-xl p-3.5 sm:p-5 shadow-2xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] xl:bg-transparent xl:dark:bg-none xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none xl:dark:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {t.resultHeader}
              </h3>
              {result.recommendedNewCover > 0 ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                  <AlertTriangle size={12} />
                  <span>{t.gapAlert(formatINRCompact(result.recommendedNewCover))}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                  <CheckCircle2 size={12} />
                  <span>{t.coveredTitle}</span>
                </span>
              )}
            </div>

            <HeroResultBanner
              badgeIcon={Shield}
              badgeText={`${t.heroTitle} (${yearsToCover} ${t.yearsUnit})`}
              futureValue={result.recommendedNewCover}
              subtitleNote={takeawaySentence}
              kpis={[
                { label: t.totalNeedLabel, value: formatINRCompact(result.totalGrossNeed), sub: "Income + Loans + Goals" },
                { label: t.existingOffsetLabel, value: formatINRCompact(result.existingOffset), sub: `${result.coveredPct}% covered` },
                { label: t.incomeMultiplierLabel, value: `${result.incomeMultiple}x`, sub: "Annual income" },
              ]}
              splitBar={{
                leftPct: result.coveredPct,
                rightPct: gapPct,
                leftLabel: t.existingOffsetLabel,
                leftValue: formatINRCompact(result.existingOffset),
                rightLabel: t.heroTitle,
                rightValue: formatINRCompact(result.recommendedNewCover),
              }}
            />
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.annualIncomeLabel}
                tooltip={t.annualIncomeTip}
                value={annualIncome}
                onChange={setAnnualIncome}
                min={300000}
                max={20000000}
                sliderMax={5000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹6L", value: 600000 },
                  { label: "₹12L", value: 1200000 },
                  { label: "₹20L", value: 2000000 },
                  { label: "₹35L", value: 3500000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.yearsToCoverLabel}
                tooltip={t.yearsToCoverTip}
                value={yearsToCover}
                onChange={setYearsToCover}
                min={5}
                max={35}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                  { label: "25Y", value: 25 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.loansLabel}
                tooltip={t.loansTip}
                value={outstandingLoans}
                onChange={setOutstandingLoans}
                min={0}
                max={50000000}
                sliderMax={15000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹20L", value: 2000000 },
                  { label: "₹35L", value: 3500000 },
                  { label: "₹75L", value: 7500000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.futureGoalsLabel}
                tooltip={t.futureGoalsTip}
                value={futureGoals}
                onChange={setFutureGoals}
                min={0}
                max={50000000}
                sliderMax={15000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.existingCoverLabel}
                tooltip={t.existingCoverTip}
                value={existingCover}
                onChange={setExistingCover}
                min={0}
                max={50000000}
                sliderMax={20000000}
                step={250000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.existingAssetsLabel}
                tooltip={t.existingAssetsTip}
                value={existingAssets}
                onChange={setExistingAssets}
                min={0}
                max={50000000}
                sliderMax={15000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹10L", value: 1000000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
              />
            </div>
          </aside>

          {/* 3. CHART, LEDGER & INSIGHTS */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0">
            <ScheduleViewerCard
              chartTitle={t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={t.chartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              renderChart={() => (
                <div className="w-full h-[210px] sm:h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.chartData} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={56} />
                      <Tooltip formatter={(value) => formatINRCompact(value)} contentStyle={{ borderRadius: "10px", fontSize: "12px", fontWeight: 700 }} />
                      <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={48}>
                        {result.chartData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.incomeMultiple)}
                  </div>
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-3">{t.colItem}</th>
                        <th className="py-2 px-3 text-right whitespace-nowrap">{t.colAmount}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowIncomePv}</td>
                        <td className="py-2 px-3 text-right font-bold dark:text-zinc-100">{formatINRCompact(result.incomeReplacementPv)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowLoans}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINRCompact(result.loans)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowGoals}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINRCompact(result.goals)}</td>
                      </tr>
                      <tr className="bg-slate-50 dark:bg-white/[0.025] font-bold">
                        <td className="py-2 px-3 text-slate-900 dark:text-zinc-100">{t.rowGrossNeed}</td>
                        <td className="py-2 px-3 text-right text-sky-700 dark:text-sky-300">{formatINRCompact(result.totalGrossNeed)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-400">{t.rowLessCover}</td>
                        <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400 font-semibold">-{formatINRCompact(result.cover)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-400">{t.rowLessAssets}</td>
                        <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400 font-semibold">-{formatINRCompact(result.assets)}</td>
                      </tr>
                      <tr className="bg-amber-50/70 dark:bg-amber-500/15">
                        <td className="py-2.5 px-3 font-extrabold text-slate-900 dark:text-zinc-100">{t.rowNetGap}</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-amber-700 dark:text-amber-300">{formatINRCompact(result.recommendedNewCover)}</td>
                      </tr>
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

export default InsuranceCalculator;
