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
import { formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  AdvisoryInsightsGrid,
  AddonTogglePill,
  StoryHeaderBar,
  StoryHeroSection,
  StoryChaptersTimeline,
  CalculationProofModal,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  MobileLiveSummaryStrip,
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
    addonExisting: "Existing Cover & Savings",
    storyBadge: "Family Protection Story",
    storyHeadlineGap: (yrs) => `To keep your family's ${yrs}-yr lifestyle secure, add term cover of`,
    storyHeadlineCovered: "Your family's financial protection need is already covered",
    heroTitle: "Additional Term Cover Needed",
    totalNeedLabel: "Total Need",
    existingOffsetLabel: "Existing Net",
    incomeMultiplierLabel: "Income Multiple",
    coveredTitle: "Fully Protected",
    gapAlert: (gap) => `Shortfall: ${gap}`,
    step1Tag: "Chapter 1 • The Gross Requirement",
    step1Title: (yrs) => `Family protection need (${yrs} years)`,
    step1Desc: (pv, loans, goals, total) =>
      `Replacing family income needs ${pv} today, plus ${loans} for loans and ${goals} for future goals — totaling ${total}.`,
    step2Tag: "Chapter 2 • Existing Safety Net",
    step2Title: "What you already have in place",
    step2Desc: (cover, assets, offset, pct) =>
      `Your ${cover} existing term policy and ${assets} liquid savings already cover ${pct}% (${offset}) of the total requirement.`,
    step3Tag: "Chapter 3 • Recommended Action",
    step3Title: "Pure term life cover to add",
    step3DescGap: (exactGap, rec, mult) =>
      `Your exact shortfall is ${exactGap}. Rounding up, adding ${rec} of pure term cover gives ${mult}x annual income security.`,
    step3DescCovered: (offset, total) =>
      `Your existing ${offset} fully exceeds the ${total} requirement — no extra term cover is needed today.`,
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
    addonExisting: "मौजूदा बीमा और बचत",
    storyBadge: "परिवार सुरक्षा की कहानी",
    storyHeadlineGap: (yrs) => `परिवार की ${yrs} वर्षों की आय सुरक्षित रखने के लिए अतिरिक्त टर्म कवर`,
    storyHeadlineCovered: "आपके परिवार की सुरक्षा आवश्यकता पहले से 100% पूरी है",
    heroTitle: "अतिरिक्त आवश्यक टर्म कवर",
    totalNeedLabel: "कुल आवश्यकता",
    existingOffsetLabel: "मौजूदा सुरक्षा",
    incomeMultiplierLabel: "आय गुणांक",
    coveredTitle: "पूरी तरह सुरक्षित",
    gapAlert: (gap) => `कमी: ${gap}`,
    step1Tag: "अध्याय 1 • कुल आवश्यकता",
    step1Title: (yrs) => `परिवार की कुल सुरक्षा जरूरत (${yrs} साल)`,
    step1Desc: (pv, loans, goals, total) =>
      `परिवार की आय के लिए ${pv}, लोन चुकाने के लिए ${loans} और लक्ष्यों के लिए ${goals} — कुल ${total} की जरूरत है।`,
    step2Tag: "अध्याय 2 • मौजूदा सुरक्षा कवच",
    step2Title: "आपके पास पहले से मौजूद कवर और बचत",
    step2Desc: (cover, assets, offset, pct) =>
      `आपकी ${cover} टर्म पॉलिसी और ${assets} तरल बचत पहले से ही जरूरत का ${pct}% (${offset}) कवर करती है।`,
    step3Tag: "अध्याय 3 • अनुशंसित कदम",
    step3Title: "अतिरिक्त शुद्ध टर्म कवर",
    step3DescGap: (exactGap, rec, mult) =>
      `आपकी सटीक कमी ${exactGap} है। राउंड-ऑफ करके ${rec} का शुद्ध टर्म कवर लेने से सालाना आय का ${mult}x सुरक्षा मिलती है।`,
    step3DescCovered: (offset, total) =>
      `आपकी मौजूदा ${offset} की सुरक्षा ${total} की कुल जरूरत से अधिक है — अभी अतिरिक्त टर्म कवर की जरूरत नहीं है।`,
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
    addonExisting: "હાલનો વીમો અને બચત",
    storyBadge: "પરિવાર સુરક્ષાની વાર્તા",
    storyHeadlineGap: (yrs) => `પરિવારની ${yrs} વર્ષની આવક સુરક્ષિત રાખવા માટે વધારાનું ટર્મ કવર`,
    storyHeadlineCovered: "તમારા પરિવારની સુરક્ષા જરૂરિયાત પહેલેથી 100% પૂર્ણ છે",
    heroTitle: "વધારાનું જરૂરી ટર્મ કવર",
    totalNeedLabel: "કુલ જરૂરિયાત",
    existingOffsetLabel: "હાલની સુરક્ષા",
    incomeMultiplierLabel: "આવક ગુણાંક",
    coveredTitle: "સંપૂર્ણ સુરક્ષિત",
    gapAlert: (gap) => `ઘટ: ${gap}`,
    step1Tag: "પ્રકરણ 1 • કુલ જરૂરિયાત",
    step1Title: (yrs) => `પરિવારની કુલ સુરક્ષા જરૂરિયાત (${yrs} વર્ષ)`,
    step1Desc: (pv, loans, goals, total) =>
      `પરિવારની આવક માટે ${pv}, લોન ચૂકવવા માટે ${loans} અને લક્ષ્યો માટે ${goals} — કુલ ${total} ની જરૂર છે.`,
    step2Tag: "પ્રકરણ 2 • હાલનું સુરક્ષા કવચ",
    step2Title: "તમારી પાસે પહેલેથી ઉપલબ્ધ કવર અને બચત",
    step2Desc: (cover, assets, offset, pct) =>
      `તમારી ${cover} ટર્મ પોલિસી અને ${assets} લિક્વિડ બચત પહેલેથી જરૂરિયાતનો ${pct}% (${offset}) હિસ્સો કવર કરે છે.`,
    step3Tag: "પ્રકરણ 3 • ભલામણ કરેલ પગલું",
    step3Title: "વધારાનું શુદ્ધ ટર્મ કવર",
    step3DescGap: (exactGap, rec, mult) =>
      `તમારી ચોક્કસ ઘટ ${exactGap} છે. રાઉન્ડ-ઓફ કરીને ${rec} નું શુદ્ધ ટર્મ કવર લેવાથી વાર્ષિક આવકનું ${mult}x સુરક્ષા મળે છે.`,
    step3DescCovered: (offset, total) =>
      `તમારી હાલની ${offset} ની સુરક્ષા ${total} ની કુલ જરૂરિયાત કરતા વધુ છે — હાલમાં વધારાના ટર્મ કવરની જરૂર નથી.`,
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
  const [showExistingPanel, setShowExistingPanel] = useState(true);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);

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

  const storyChapters = useMemo(
    () => [
      {
        tag: t.step1Tag,
        title: t.step1Title(yearsToCover),
        amount: formatINRCompact(result.totalGrossNeed),
        body: t.step1Desc(
          formatINRCompact(result.incomeReplacementPv),
          formatINRCompact(result.loans),
          formatINRCompact(result.goals),
          formatINRCompact(result.totalGrossNeed)
        ),
        dotClass: "bg-slate-900 dark:bg-zinc-100",
        tagClass: "text-slate-400 dark:text-zinc-500",
        amountClass: "text-slate-900 dark:text-zinc-100",
      },
      {
        tag: t.step2Tag,
        title: t.step2Title,
        amount: `-${formatINRCompact(result.existingOffset)}`,
        body: t.step2Desc(
          formatINRCompact(result.cover),
          formatINRCompact(result.assets),
          formatINRCompact(result.existingOffset),
          result.coveredPct
        ),
        dotClass: "bg-emerald-500",
        tagClass: "text-emerald-600 dark:text-emerald-400",
        amountClass: "text-emerald-600 dark:text-emerald-400",
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount:
          result.recommendedNewCover > 0
            ? formatINRCompact(result.recommendedNewCover)
            : "₹0",
        body:
          result.recommendedNewCover > 0
            ? t.step3DescGap(
                formatINRCompact(result.protectionGap),
                formatINRCompact(result.recommendedNewCover),
                result.incomeMultiple
              )
            : t.step3DescCovered(
                formatINRCompact(result.existingOffset),
                formatINRCompact(result.totalGrossNeed)
              ),
        dotClass: result.recommendedNewCover > 0 ? "bg-amber-500" : "bg-sky-500",
        tagClass:
          result.recommendedNewCover > 0
            ? "text-amber-600 dark:text-amber-400"
            : "text-sky-600 dark:text-sky-400",
        amountClass:
          result.recommendedNewCover > 0
            ? "text-amber-600 dark:text-amber-400"
            : "text-emerald-600 dark:text-emerald-400",
      },
    ],
    [t, yearsToCover, result]
  );

  const unifiedStoryProof = useMemo(() => {
    const steps = [
      {
        label: t.rowIncomePv,
        detail: `${formatINRCompact(annualIncome)}/yr × ${yearsToCover} yrs (discounted @ 1.89% real rate)`,
        value: formatINR(result.incomeReplacementPv),
      },
      {
        label: t.rowLoans,
        detail: `${t.loansLabel} + ${t.futureGoalsLabel}: ${formatINRCompact(result.loans)} + ${formatINRCompact(result.goals)}`,
        value: `+ ${formatINR(result.loans + result.goals)}`,
      },
      {
        label: t.rowGrossNeed,
        detail: `${result.incomeMultiple}x annual income`,
        value: formatINR(result.totalGrossNeed),
      },
      {
        label: t.existingOffsetLabel,
        detail: `${formatINRCompact(result.cover)} cover + ${formatINRCompact(result.assets)} liquid assets`,
        value: `− ${formatINR(result.existingOffset)}`,
      },
      {
        label: t.rowNetGap,
        detail:
          result.protectionGap > 0
            ? `Exact shortfall ${formatINR(result.protectionGap)} rounded up to nearest ₹5 Lakh`
            : "Existing safety net covers 100% of need",
        value: formatINR(result.recommendedNewCover),
      },
    ];

    return {
      title: t.storyBadge,
      resultValue:
        result.recommendedNewCover > 0
          ? formatINRCompact(result.recommendedNewCover)
          : "₹0",
      exactValue:
        result.protectionGap > 0
          ? `Exact shortfall: ${formatINR(result.protectionGap)}`
          : `Surplus shield: ${formatINR(Math.max(0, result.existingOffset - result.totalGrossNeed))}`,
      rule: `HLV Real-Rate Method (8% reinvestment yield vs 6% inflation) over ${yearsToCover} ${t.yearsUnit}`,
      steps,
      auditTable: {
        title: t.viewTable,
        headers: [t.colItem, t.colAmount],
        rows: [
          [t.rowIncomePv, formatINRCompact(result.incomeReplacementPv)],
          [t.rowLoans, formatINRCompact(result.loans)],
          [t.rowGoals, formatINRCompact(result.goals)],
          [t.rowGrossNeed, formatINRCompact(result.totalGrossNeed)],
          [t.rowLessCover, `-${formatINRCompact(result.cover)}`],
          [t.rowLessAssets, `-${formatINRCompact(result.assets)}`],
          [t.rowNetGap, formatINRCompact(result.recommendedNewCover)],
        ],
      },
    };
  }, [t, annualIncome, yearsToCover, result]);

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
      storyChapters: storyChapters.map(({ tag, title, amount, body }) => ({ tag, title, amount, body })),
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote: `Gross family HLV requirement is ${formatINRCompact(result.totalGrossNeed)} (${result.incomeMultiple}x income). Existing cover & assets offset ${formatINRCompact(result.existingOffset)} (${result.coveredPct}%), leaving a recommended pure term cover of ${formatINRCompact(result.recommendedNewCover)}.`,
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, annualIncome, yearsToCover, result, advisoryInsights, takeawaySentence, storyChapters, unifiedStoryProof, t, onSummaryChange]);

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

      <div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-y-5 xl:gap-x-8 items-start">
          {/* 1. PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:sticky xl:top-24 space-y-3 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08]">
            <MobileLiveSummaryStrip
              onScrollToBreakdown={scrollToHero}
              title={t.heroTitle}
              heroValue={formatINRCompact(result.recommendedNewCover)}
              kpis={[
                { label: t.totalNeedLabel, value: formatINRCompact(result.totalGrossNeed) },
                {
                  label: t.existingOffsetLabel,
                  value: formatINRCompact(result.existingOffset),
                  labelClass: "text-emerald-700 dark:text-emerald-400",
                  valueClass: "text-emerald-700 dark:text-emerald-400 font-bold",
                },
              ]}
            />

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
            </div>

            {/* Progressive disclosure add-ons */}
            <div className="pt-2 space-y-2.5 border-t border-slate-200/80 dark:border-white/[0.08]">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {t.addonsLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <AddonTogglePill
                  active={showExistingPanel || result.existingOffset > 0}
                  onClick={() => {
                    if (showExistingPanel || result.existingOffset > 0) {
                      setShowExistingPanel(false);
                      setExistingCover(0);
                      setExistingAssets(0);
                    } else {
                      setShowExistingPanel(true);
                      if (existingCover === 0 && existingAssets === 0) {
                        setExistingCover(2500000);
                        setExistingAssets(1000000);
                      }
                    }
                  }}
                  label={t.addonExisting}
                />
              </div>

              {(showExistingPanel || result.existingOffset > 0) && (
                <div className="divide-y divide-slate-200/60 dark:divide-white/[0.05] pt-1 border-t border-slate-200/60 dark:border-white/[0.05]">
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
              )}
            </div>
          </aside>

          {/* 2. CLIENT STORY & INSIGHTS STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 space-y-6 pt-5 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 min-w-0 scroll-mt-4">
            <StoryHeaderBar
              badge={t.storyBadge}
              rightSlot={
                result.recommendedNewCover > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-200/80 dark:border-amber-500/25 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                    <AlertTriangle size={12} />
                    <span>{t.gapAlert(formatINRCompact(result.recommendedNewCover))}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/80 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 size={12} />
                    <span>{t.coveredTitle}</span>
                  </span>
                )
              }
            />

            <StoryHeroSection
              headline={
                result.recommendedNewCover > 0
                  ? t.storyHeadlineGap(yearsToCover)
                  : t.storyHeadlineCovered
              }
              heroValue={
                result.recommendedNewCover > 0
                  ? formatINRCompact(result.recommendedNewCover)
                  : "₹0"
              }
              badge={{
                icon: Shield,
                tone: result.recommendedNewCover > 0 ? "amber" : "emerald",
                text: `${result.incomeMultiple}x annual income need • ${result.coveredPct}% covered`,
              }}
              howMathWorksLabel={t.howMathWorksBtn}
              onShowMath={() => setShowStoryMathModal(true)}
              breakdownStrip={
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-slate-800 dark:bg-zinc-300" />
                    <span className="text-slate-500 dark:text-zinc-400">{t.totalNeedLabel}:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {formatINRCompact(result.totalGrossNeed)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-slate-500 dark:text-zinc-400">{t.existingOffsetLabel}:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {formatINRCompact(result.existingOffset)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    <span className="text-slate-500 dark:text-zinc-400">{t.incomeMultiplierLabel}:</span>
                    <span className="font-extrabold text-sky-600 dark:text-sky-400">
                      {result.incomeMultiple}x
                    </span>
                  </div>
                </div>
              }
              splitBar={{
                leftPct: result.coveredPct,
                rightPct: gapPct,
                leftLabel: t.existingOffsetLabel,
                leftValue: formatINRCompact(result.existingOffset),
                rightLabel: t.heroTitle,
                rightValue: formatINRCompact(result.recommendedNewCover),
                leftBarClass: "bg-emerald-500 dark:bg-emerald-400",
                rightBarClass: "bg-amber-500 dark:bg-amber-400",
                rightTextClass: "text-amber-600 dark:text-amber-400",
              }}
            />

            <StoryChaptersTimeline chapters={storyChapters} />

            <AdvisoryInsightsGrid insights={advisoryInsights} />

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
          </div>
        </div>
      </div>

      {showStoryMathModal && (
        <CalculationProofModal
          proof={unifiedStoryProof}
          onClose={() => setShowStoryMathModal(false)}
        />
      )}
    </div>
  );
};

export default InsuranceCalculator;
