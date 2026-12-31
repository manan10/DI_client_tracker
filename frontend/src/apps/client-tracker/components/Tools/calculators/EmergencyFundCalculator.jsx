import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Wallet,
  HelpCircle,
  Loader2,
  Calendar,
  Info,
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
import { CustomDropdown } from "./CalculatorControls";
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
    storyBadge: "Your Safety Net Story",
    step1Tag: "Chapter 1 • Monthly Fixed Burn",
    step1Title: "Essential Household Outflow",
    step1Desc: (exp, emi, ann) =>
      `Combines ${exp}/mo living expenses + ${emi}/mo EMIs + ${ann}/mo prorated annual commitments.`,
    step2Tag: "Chapter 2 • Target Safety Buffer",
    step2Title: "Required Emergency Reserve",
    step2Desc: (burn, months, target) =>
      `Keeping ${months} months of your ${burn}/mo burn rate builds a ${target} safety shield.`,
    step3Tag: "Chapter 3 • Liquidity Runway",
    step3Title: "Current Reserves & Next Step",
    step3Desc: (liquid, currMos, shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `Your ${liquid} liquid cash covers ${currMos} months. Save ${sixMoSip}/mo in Liquid Funds to bridge the ${shortfall} gap in 6 months.`
        : `Your ${liquid} liquid cash covers ${currMos} months — 100% funded and ready for emergencies.`,
    addonAnnual: "Annual Commitments",
    monthlyExpenseLabel: "Monthly Living Expenses",
    monthlyExpenseTip: "Essential monthly costs: groceries, utilities, rent, and medical.",
    monthlyEmiLabel: "Monthly Debt EMIs",
    monthlyEmiTip: "Mandatory monthly loan installments (Home, Car, Personal loans).",
    annualCommitmentsLabel: "Annual Commitments",
    annualCommitmentsTip: "Yearly fixed outflows like insurance premiums and school fees.",
    targetBufferLabel: "Target Safety Buffer",
    targetBufferTip: "Financial planners recommend at least 6 months of fixed expenses.",
    liquidAssetsLabel: "Current Liquid Assets",
    liquidAssetsTip: "Savings accounts, sweep-in FDs, or Liquid Mutual Funds available immediately.",
    heroTitle: "Target Emergency Reserve",
    monthlyBurnLabel: "Monthly Burn",
    currentLiquidLabel: "Current Liquid",
    shortfallLabel: "Shortfall",
    surplusLabel: "Surplus",
    deficitAlert: (shortfall, months) => `${shortfall} Shortfall (${months}m cover)`,
    surplusBadge: (months) => `Strong Safety Net (${months}m cover)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      shortfall !== "₹0"
        ? `At ${burn}/mo total burn, your ${targetMonths}-month target is ${targetFund}. With ${liquid} liquid today, build ${shortfall} more in safe reserves.`
        : `At ${burn}/mo total burn, your ${targetMonths}-month target of ${targetFund} is fully covered by your ${liquid} liquid reserve.`,
    insightRunwayTitle: "Liquidity Runway",
    insightRunwayBody: (currMos, targetMos) =>
      `Your current liquid assets cover ${currMos} months of expenses vs. your ${targetMos}-month safety target.`,
    insightEmiTitle: "Fixed EMI Burden",
    insightEmiBody: (emiPct, emiAmt) =>
      emiAmt > 0
        ? `Debt EMIs represent ${emiPct}% of your monthly burn — critical to safeguard during income gaps.`
        : "Zero EMI burden gives your household strong fixed-cost flexibility.",
    insightActionTitle: "Advisor Action Plan",
    insightActionBody: (shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `Park ${sixMoSip}/mo into a Liquid/Arbitrage fund to close the ${shortfall} gap within 6 months.`
        : "Surplus exceeds target; redeploy excess cash above emergency needs into Equity/Hybrid SIPs.",
    chartTitle: "Target Reserve vs. Current Liquid Cash",
    chartSub: "Comparison of required safety buffer and accessible cash",
    viewChart: "Liquidity Chart",
    viewTable: "Cashflow Breakdown",
    colMetric: "Financial Metric",
    colAmount: "Amount",
    rowLiving: "Monthly Living Expenses",
    rowEmi: "Monthly Debt EMIs",
    rowAnnual: "Annual Commitments (Prorated / mo)",
    rowTotalBurn: "Total Monthly Burn Rate",
    rowTargetFund: "Target Emergency Corpus",
    rowCurrentLiquid: "Current Liquid Assets",
    rowNetStatus: "Net Surplus / (Shortfall)",
    tableInsightBanner: (months, target) =>
      `Current Runway: ${months} months covered • Target Buffer: ${target} months`,
    waIntro: "Here is your personalized *Emergency Fund & Cash Reserve Assessment* prepared by *Dalal Investments*:",
    waTotalBurn: "Total Monthly Burn Rate",
    waTargetMonths: "Target Safety Buffer",
    waTargetFund: "Target Emergency Corpus",
    waLiquid: "Current Liquid Assets",
    waStatus: "Net Surplus / (Shortfall)",
    waDisclaimer:
      "Disclaimer: Financial planning standards recommend 6 months of fixed expenses in Liquid Mutual Funds or sweep-in FDs before equity investing.",
    pdfTitle: "Emergency Fund & Cash Reserve Health Report",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    storyBadge: "आपकी सेफ्टी नेट स्टोरी",
    step1Tag: "अध्याय 1 • मासिक फिक्स खर्च",
    step1Title: "आवश्यक घरेलू मासिक खर्च",
    step1Desc: (exp, emi, ann) =>
      `${exp}/माह जीवनयापन खर्च + ${emi}/माह लोन EMI + ${ann}/माह वार्षिक खर्चों का हिस्सा।`,
    step2Tag: "अध्याय 2 • लक्ष्य सेफ्टी बफर",
    step2Title: "आवश्यक आपातकालीन फंड",
    step2Desc: (burn, months, target) =>
      `${burn}/माह के खर्च को ${months} महीनों के लिए सुरक्षित रखने हेतु ${target} का रिजर्व जरूरी है।`,
    step3Tag: "अध्याय 3 • लिक्विडिटी रनवे",
    step3Title: "मौजूदा कैश और अगला कदम",
    step3Desc: (liquid, currMos, shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `आपकी ${liquid} तरल नकदी ${currMos} महीने संभालती है। 6 महीनों में ${shortfall} की कमी पूरी करने हेतु लिक्विड फंड में ${sixMoSip}/माह जमा करें।`
        : `आपकी ${liquid} तरल नकदी ${currMos} महीने संभालती है — इमरजेंसी फंड 100% सुरक्षित है।`,
    addonAnnual: "वार्षिक खर्चे जोड़ें",
    monthlyExpenseLabel: "मासिक जीवनयापन खर्च",
    monthlyExpenseTip: "आवश्यक मासिक खर्च: राशन, बिजली, किराया और चिकित्सा।",
    monthlyEmiLabel: "मासिक लोन EMI",
    monthlyEmiTip: "अनिवार्य मासिक लोन किश्तें (होम, कार, पर्सनल लोन)।",
    annualCommitmentsLabel: "वार्षिक फिक्स खर्चे",
    annualCommitmentsTip: "बीमा प्रीमियम और स्कूल फीस जैसे सालाना खर्चे।",
    targetBufferLabel: "लक्ष्य सुरक्षा बफर अवधि",
    targetBufferTip: "वित्तीय सलाहकार कम से कम 6 महीने के खर्च का रिजर्व रखने की सलाह देते हैं।",
    liquidAssetsLabel: "वर्तमान तरल संपत्ति (Liquid)",
    liquidAssetsTip: "सेविंग्स अकाउंट, FD या लिक्विड म्यूचुअल फंड जो तुरंत उपलब्ध हों।",
    heroTitle: "आवश्यक आपातकालीन फंड",
    monthlyBurnLabel: "मासिक खर्च",
    currentLiquidLabel: "उपलब्ध तरल कैश",
    shortfallLabel: "कमी",
    surplusLabel: "सरप्लस",
    deficitAlert: (shortfall, months) => `${shortfall} की कमी (${months} माह कवर)`,
    surplusBadge: (months) => `मजबूत सेफ्टी नेट (${months} माह कवर)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      shortfall !== "₹0"
        ? `${burn}/माह के कुल खर्च पर ${targetMonths} महीने का लक्ष्य ${targetFund} है। मौजूदा ${liquid} के बाद, ${shortfall} और सुरक्षित रिजर्व जोड़ें।`
        : `${burn}/माह के कुल खर्च पर ${targetMonths} महीने का लक्ष्य (${targetFund}) आपकी ${liquid} तरल संपत्ति से 100% सुरक्षित है।`,
    insightRunwayTitle: "लिक्विडिटी रनवे",
    insightRunwayBody: (currMos, targetMos) =>
      `आपकी मौजूदा तरल संपत्ति ${targetMos} महीने के लक्ष्य के मुकाबले ${currMos} महीने का खर्च संभाल सकती है।`,
    insightEmiTitle: "EMI दायित्व भार",
    insightEmiBody: (emiPct, emiAmt) =>
      emiAmt > 0
        ? `आपके कुल मासिक खर्च का ${emiPct}% हिस्सा लोन EMI है — आय रुकने पर इसकी सुरक्षा सबसे जरूरी है।`
        : "शून्य EMI होने से आपके परिवार के खर्चों में मजबूत लचीलापन है।",
    insightActionTitle: "सलाहकार कार्ययोजना",
    insightActionBody: (shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `6 महीनों में ${shortfall} की कमी पूरी करने के लिए लिक्विड फंड में ${sixMoSip}/माह जमा करें।`
        : "इमरजेंसी लक्ष्य पूरा है; अतिरिक्त कैश को इक्विटी/हाइब्रिड SIP में निवेश किया जा सकता है।",
    chartTitle: "लक्ष्य रिजर्व बनाम वर्तमान तरल कैश",
    chartSub: "आवश्यक सेफ्टी बफर और उपलब्ध नकदी की तुलना",
    viewChart: "लिक्विडिटी चार्ट",
    viewTable: "कैशफ्लो विवरण",
    colMetric: "वित्तीय घटक",
    colAmount: "राशि",
    rowLiving: "मासिक जीवनयापन खर्च",
    rowEmi: "मासिक लोन EMI",
    rowAnnual: "वार्षिक खर्चे (मासिक हिस्सा)",
    rowTotalBurn: "कुल मासिक खर्च (Burn Rate)",
    rowTargetFund: "लक्ष्य आपातकालीन फंड",
    rowCurrentLiquid: "वर्तमान तरल संपत्ति",
    rowNetStatus: "शुद्ध सरप्लस / (कमी)",
    tableInsightBanner: (months, target) =>
      `वर्तमान कवर: ${months} महीने • लक्ष्य बफर: ${target} महीने`,
    waIntro: "*Dalal Investments* की ओर से आपका *इमरजेंसी फंड आकलन* नीचे प्रस्तुत है:",
    waTotalBurn: "कुल मासिक खर्च",
    waTargetMonths: "लक्ष्य सेफ्टी बफर",
    waTargetFund: "लक्ष्य इमरजेंसी फंड",
    waLiquid: "वर्तमान तरल संपत्ति",
    waStatus: "शुद्ध सरप्लस / (कमी)",
    waDisclaimer: "अस्वीकरण: इक्विटी निवेश से पहले 6 महीने के खर्च का रिजर्व लिक्विड फंड या FD में रखना अनुशंसित है।",
    pdfTitle: "इमरजेंसी फंड और कैश रिजर्व हेल्थ रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    storyBadge: "તમારી સેફ્ટી નેટ સ્ટોરી",
    step1Tag: "પ્રકરણ 1 • માસિક ફિક્સ ખર્ચ",
    step1Title: "જરૂરી ઘરેલું માસિક ખર્ચ",
    step1Desc: (exp, emi, ann) =>
      `${exp}/માસ જીવનનિર્વાહ ખર્ચ + ${emi}/માસ લોન EMI + ${ann}/માસ વાર્ષિક ખર્ચનો હિસ્સો.`,
    step2Tag: "પ્રકરણ 2 • લક્ષ્ય સેફ્ટી બફર",
    step2Title: "જરૂરી ઇમરજન્સી રિઝર્વ",
    step2Desc: (burn, months, target) =>
      `${burn}/માસ ના ખર્ચને ${months} મહિના સુધી સુરક્ષિત રાખવા ${target} નું રિઝર્વ જરૂરી છે.`,
    step3Tag: "પ્રકરણ 3 • લિક્વિડિટી રનવે",
    step3Title: "હાલની રોકડ અને આગળનું પગલું",
    step3Desc: (liquid, currMos, shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `તમારી ${liquid} લિક્વિડ રોકડ ${currMos} મહિના સંભાળે છે. 6 મહિનામાં ${shortfall} ની ઘટ પૂરી કરવા લિક્વિડ ફંડમાં ${sixMoSip}/માસ જમા કરો.`
        : `તમારી ${liquid} લિક્વિડ રોકડ ${currMos} મહિના સંભાળે છે — ઇમરજન્સી ફંડ 100% સુરક્ષિત છે.`,
    addonAnnual: "વાર્ષિક ખર્ચા ઉમેરો",
    monthlyExpenseLabel: "માસિક જીવનનિર્વાહ ખર્ચ",
    monthlyExpenseTip: "જરૂરી માસિક ખર્ચ: કિરાણા, વીજળી, ભાડું અને તબીબી.",
    monthlyEmiLabel: "માસિક લોન EMI",
    monthlyEmiTip: "ફરજિયાત માસિક લોન હપ્તાઓ (હોમ, કાર, પર્સનલ લોન).",
    annualCommitmentsLabel: "વાર્ષિક ફિક્સ ખર્ચા",
    annualCommitmentsTip: "વીમા પ્રીમિયમ અને સ્કૂલ ફી જેવા વાર્ષિક ખર્ચા.",
    targetBufferLabel: "લક્ષ્ય સુરક્ષા બફર સમયગાળો",
    targetBufferTip: "નાણાકીય સલાહકારો ઓછામાં ઓછા 6 મહિનાના ખર્ચનું રિઝર્વ રાખવાની ભલામણ કરે છે.",
    liquidAssetsLabel: "હાલની લિક્વિડ એસેટ્સ",
    liquidAssetsTip: "સેવિંગ્સ અકાઉન્ટ, FD અથવા લિક્વિડ મ્યુચ્યુઅલ ફંડ જે તુરંત ઉપલબ્ધ હોય.",
    heroTitle: "જરૂરી ઇમરજન્સી રિઝર્વ",
    monthlyBurnLabel: "માસિક ખર્ચ",
    currentLiquidLabel: "ઉપલબ્ધ લિક્વિડ કેશ",
    shortfallLabel: "ઘટ",
    surplusLabel: "સરપ્લસ",
    deficitAlert: (shortfall, months) => `${shortfall} ની ઘટ (${months} માસ કવર)`,
    surplusBadge: (months) => `મજબૂત સેફ્ટી નેટ (${months} માસ કવર)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      shortfall !== "₹0"
        ? `${burn}/માસના કુલ ખર્ચ પર ${targetMonths} મહિનાનું લક્ષ્ય ${targetFund} છે. હાલની ${liquid} પછી, ${shortfall} વધુ સુરક્ષિત રિઝર્વ ઉમેરો.`
        : `${burn}/માસના કુલ ખર્ચ પર ${targetMonths} મહિનાનું લક્ષ્ય (${targetFund}) તમારી ${liquid} લિક્વિડ એસેટ્સથી સંપૂર્ણપણે સુરક્ષિત છે.`,
    insightRunwayTitle: "લિક્વિડિટી રનવે",
    insightRunwayBody: (currMos, targetMos) =>
      `તમારી હાલની લિક્વિડ એસેટ્સ ${targetMos} મહિનાના લક્ષ્ય સામે ${currMos} મહિનાનો ખર્ચ સંભાળી શકે છે.`,
    insightEmiTitle: "ફિક્સ EMI ભારણ",
    insightEmiBody: (emiPct, emiAmt) =>
      emiAmt > 0
        ? `તમારા કુલ માસિક ખર્ચનો ${emiPct}% હિસ્સો લોન EMI છે — આવક અટકે ત્યારે તેની સુરક્ષા જરૂરી છે.`
        : "શૂન્ય EMI હોવાથી તમારા પરિવારના ખર્ચમાં મજબૂત લવચીકતા છે.",
    insightActionTitle: "સલાહકાર કાર્યયોજના",
    insightActionBody: (shortfall, sixMoSip) =>
      shortfall !== "₹0"
        ? `6 મહિનામાં ${shortfall} ની ઘટ પૂરી કરવા લિક્વિડ ફંડમાં ${sixMoSip}/માસ જમા કરો.`
        : "ઇમરજન્સી લક્ષ્ય પૂરું છે; વધારાની કેશ ઇક્વિટી/હાઇબ્રિડ SIP માં રોકી શકાય છે.",
    chartTitle: "લક્ષ્ય રિઝર્વ વિ. હાલની લિક્વિડ કેશ",
    chartSub: "જરૂરી સેફ્ટી બફર અને ઉપલબ્ધ રોકડની સરખામણી",
    viewChart: "લિક્વિડિટી ચાર્ટ",
    viewTable: "કેશફ્લો વિગત",
    colMetric: "નાણાકીય ઘટક",
    colAmount: "રકમ",
    rowLiving: "માસિક જીવનનિર્વાહ ખર્ચ",
    rowEmi: "માસિક લોન EMI",
    rowAnnual: "વાર્ષિક ખર્ચા (માસિક હિસ્સો)",
    rowTotalBurn: "કુલ માસિક બર્ન રેટ",
    rowTargetFund: "લક્ષ્ય ઇમરજન્સી ફંડ",
    rowCurrentLiquid: "હાલની લિક્વિડ એસેટ્સ",
    rowNetStatus: "ચોખ્ખો સરપ્લસ / (ઘટ)",
    tableInsightBanner: (months, target) =>
      `વર્તમાન કવર: ${months} મહિના • લક્ષ્ય બફર: ${target} મહિના`,
    waIntro: "*Dalal Investments* તરફથી તમારું *ઇમરજન્સી ફંડ આકલન* નીચે મુજબ છે:",
    waTotalBurn: "કુલ માસિક બર્ન રેટ",
    waTargetMonths: "લક્ષ્ય સેફ્ટી બફર",
    waTargetFund: "લક્ષ્ય ઇમરજન્સી ફંડ",
    waLiquid: "હાલની લિક્વિડ એસેટ્સ",
    waStatus: "ચોખ્ખો સરપ્લસ / (ઘટ)",
    waDisclaimer: "સૂચના: ઇક્વિટી રોકાણ પહેલા 6 મહિનાના ખર્ચનું રિઝર્વ લિક્વિડ ફંડ કે FD માં રાખવું ભલામણપાત્ર છે.",
    pdfTitle: "ઇમરજન્સી ફંડ અને કેશ રિઝર્વ હેલ્થ રિપોર્ટ",
  },
};

const BUFFER_OPTIONS = [
  { value: 3, label: "3 Months (Minimum)" },
  { value: 6, label: "6 Months (Recommended)" },
  { value: 12, label: "12 Months (Conservative)" },
];

const EmergencyFundCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [monthlyExpense, setMonthlyExpense] = useState(60000);
  const [monthlyEmi, setMonthlyEmi] = useState(25000);
  const [annualCommitments, setAnnualCommitments] = useState(120000);
  const [targetBufferMonths, setTargetBufferMonths] = useState(6);
  const [liquidAssets, setLiquidAssets] = useState(300000);
  const [showBufferTip, setShowBufferTip] = useState(false);
  const [showAnnualPanel, setShowAnnualPanel] = useState(false);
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

  const result = useMemo(() => {
    const exp = Math.max(0, Number(monthlyExpense) || 0);
    const emi = Math.max(0, Number(monthlyEmi) || 0);
    const ann = Math.max(0, Number(annualCommitments) || 0);
    const proratedAnnual = ann / 12;

    const totalMonthlyBurn = Math.round(exp + emi + proratedAnnual);
    const targetMonths = Number(targetBufferMonths) || 6;
    const targetEmergencyCorpus = Math.round(totalMonthlyBurn * targetMonths);
    const currentLiquid = Math.max(0, Number(liquidAssets) || 0);

    const netSurplusOrDeficit = currentLiquid - targetEmergencyCorpus;
    const shortfall = Math.max(0, targetEmergencyCorpus - currentLiquid);
    const currentBufferMonths =
      totalMonthlyBurn > 0 ? (currentLiquid / totalMonthlyBurn).toFixed(1) : "0.0";
    const emiPct = totalMonthlyBurn > 0 ? Math.round((emi / totalMonthlyBurn) * 100) : 0;
    const sixMoSip = shortfall > 0 ? Math.ceil(shortfall / 6 / 500) * 500 : 0;

    return {
      monthlyExpense: Math.round(exp),
      monthlyEmi: Math.round(emi),
      annualCommitments: Math.round(ann),
      proratedAnnual: Math.round(proratedAnnual),
      totalMonthlyBurn,
      targetMonths,
      targetEmergencyCorpus,
      currentLiquid,
      netSurplusOrDeficit,
      shortfall,
      currentBufferMonths,
      emiPct,
      sixMoSip,
      chartData: [
        { name: "Monthly Burn", amount: totalMonthlyBurn, fill: "#64748b" },
        { name: "Target Reserve", amount: targetEmergencyCorpus, fill: "#0284c7" },
        { name: "Current Liquid", amount: currentLiquid, fill: shortfall > 0 ? "#d97706" : "#10b981" },
      ],
    };
  }, [monthlyExpense, monthlyEmi, annualCommitments, targetBufferMonths, liquidAssets]);

  const fundedPct =
    result.targetEmergencyCorpus > 0
      ? Math.min(100, Math.round((result.currentLiquid / result.targetEmergencyCorpus) * 100))
      : 100;
  const gapPct = 100 - fundedPct;

  const unifiedStoryProof = useMemo(() => {
    const steps = [
      {
        label: "Monthly Living Expenses + Debt EMIs",
        detail: `${formatINR(result.monthlyExpense)}/mo living + ${formatINR(result.monthlyEmi)}/mo EMIs`,
        value: `${formatINR(result.monthlyExpense + result.monthlyEmi)}/mo`,
      },
      {
        label: "Prorated Annual Commitments",
        detail: `${formatINR(result.annualCommitments)}/yr ÷ 12 months`,
        value: `+${formatINR(result.proratedAnnual)}/mo`,
      },
      {
        label: "Total Monthly Burn Rate",
        detail: `${formatINR(result.monthlyExpense)} + ${formatINR(result.monthlyEmi)} + ${formatINR(result.proratedAnnual)}`,
        value: `${formatINR(result.totalMonthlyBurn)}/mo`,
      },
      {
        label: `Target Safety Reserve (${result.targetMonths} Months)`,
        detail: `${formatINR(result.totalMonthlyBurn)}/mo × ${result.targetMonths} months`,
        value: formatINR(result.targetEmergencyCorpus),
      },
      {
        label: result.shortfall > 0 ? "Net Shortfall to Bridge" : "Net Surplus Above Target",
        detail: `${formatINR(result.currentLiquid)} liquid − ${formatINR(result.targetEmergencyCorpus)} target`,
        value:
          result.shortfall > 0
            ? `-${formatINR(result.shortfall)}`
            : `+${formatINR(Math.abs(result.netSurplusOrDeficit))}`,
      },
    ];

    const auditTable = {
      title: "Emergency Reserve Addition Breakdown",
      headers: ["Component", "Monthly Rate", "Target Impact"],
      rows: [
        ["Living Expenses", `${formatINR(result.monthlyExpense)}/mo`, formatINRCompact(result.monthlyExpense * result.targetMonths)],
        ["Monthly Debt EMIs", `${formatINR(result.monthlyEmi)}/mo`, formatINRCompact(result.monthlyEmi * result.targetMonths)],
        ["Annual Commitments (÷12)", `${formatINR(result.proratedAnnual)}/mo`, formatINRCompact(result.proratedAnnual * result.targetMonths)],
        ["Total Required Reserve", `${formatINR(result.totalMonthlyBurn)}/mo`, formatINR(result.targetEmergencyCorpus)],
        ["Current Liquid Assets", `${result.currentBufferMonths}m runway`, formatINR(result.currentLiquid)],
      ],
    };

    return {
      title: `Simple Liquidity Arithmetic (${result.targetMonths}-Month Buffer)`,
      resultValue: formatINRCompact(result.targetEmergencyCorpus),
      exactValue:
        result.shortfall > 0
          ? `Shortfall: -${formatINR(result.shortfall)} (${result.currentBufferMonths}m covered)`
          : `Surplus: +${formatINR(Math.abs(result.netSurplusOrDeficit))} (${result.currentBufferMonths}m covered)`,
      rule: "Your target reserve is simply Total Monthly Outflow × Safety Buffer Months, compared against cash available within 24–48 hours.",
      steps,
      auditTable,
    };
  }, [result]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightRunwayTitle,
        body: t.insightRunwayBody(result.currentBufferMonths, result.targetMonths),
      },
      {
        icon: TrendingUp,
        title: t.insightEmiTitle,
        body: t.insightEmiBody(result.emiPct, result.monthlyEmi),
      },
      {
        icon: Wallet,
        title: t.insightActionTitle,
        body: t.insightActionBody(
          result.shortfall > 0 ? formatINRCompact(result.shortfall) : "₹0",
          formatINR(result.sixMoSip)
        ),
      },
    ],
    [t, result]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINR(result.totalMonthlyBurn),
        result.targetMonths,
        formatINRCompact(result.targetEmergencyCorpus),
        formatINRCompact(result.currentLiquid),
        result.shortfall > 0 ? formatINRCompact(result.shortfall) : "₹0"
      ),
    [t, result]
  );

  useEffect(() => {
    const shortfallStr = result.shortfall > 0 ? formatINRCompact(result.shortfall) : "₹0";
    const storyChapters = [
      {
        tag: t.step1Tag,
        title: t.step1Title,
        amount: `${formatINR(result.totalMonthlyBurn)}/mo`,
        body: t.step1Desc(
          formatINR(result.monthlyExpense),
          formatINR(result.monthlyEmi),
          formatINR(result.proratedAnnual)
        ),
      },
      {
        tag: t.step2Tag,
        title: t.step2Title,
        amount: formatINRCompact(result.targetEmergencyCorpus),
        body: t.step2Desc(
          formatINR(result.totalMonthlyBurn),
          result.targetMonths,
          formatINRCompact(result.targetEmergencyCorpus)
        ),
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount:
          result.shortfall > 0
            ? `-${formatINRCompact(result.shortfall)}`
            : `+${formatINRCompact(Math.abs(result.netSurplusOrDeficit))}`,
        amountClass:
          result.shortfall > 0
            ? "text-rose-600 dark:text-rose-400"
            : "text-emerald-600 dark:text-emerald-400",
        body: t.step3Desc(
          formatINRCompact(result.currentLiquid),
          result.currentBufferMonths,
          shortfallStr,
          formatINR(result.sixMoSip)
        ),
      },
    ];

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• *${t.waTotalBurn}: ${formatINR(result.totalMonthlyBurn)}/mo*\n` +
      `• ${t.waTargetMonths}: *${result.targetMonths} Months*\n` +
      `• ${t.waTargetFund}: *${formatINRCompact(result.targetEmergencyCorpus)}*\n` +
      `• ${t.waLiquid}: *${formatINRCompact(result.currentLiquid)}* (${result.currentBufferMonths}m cover)\n` +
      (result.shortfall > 0
        ? `• *⚠️ ${t.waStatus}: -${formatINRCompact(result.shortfall)} Shortfall*\n\n`
        : `• *✅ ${t.waStatus}: +${formatINRCompact(Math.abs(result.netSurplusOrDeficit))} Surplus*\n\n`) +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const fullTable = {
      title: t.viewTable,
      headers: [t.colMetric, t.colAmount],
      rows: [
        { cells: [t.rowLiving, `${formatINR(result.monthlyExpense)}/mo`] },
        { cells: [t.rowEmi, `${formatINR(result.monthlyEmi)}/mo`] },
        { cells: [t.rowAnnual, `${formatINR(result.proratedAnnual)}/mo`] },
        { highlight: true, cells: [t.rowTotalBurn, `${formatINR(result.totalMonthlyBurn)}/mo`] },
        { cells: [`${t.rowTargetFund} (${result.targetMonths}m)`, formatINR(result.targetEmergencyCorpus)] },
        { cells: [t.rowCurrentLiquid, formatINR(result.currentLiquid)] },
        {
          highlight: true,
          cells: [
            t.rowNetStatus,
            result.shortfall > 0
              ? `-${formatINR(result.shortfall)} (${t.shortfallLabel})`
              : `+${formatINR(Math.abs(result.netSurplusOrDeficit))} (${t.surplusLabel})`,
          ],
        },
      ],
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${result.targetMonths}-Month Safety Buffer • ${formatINR(result.totalMonthlyBurn)}/mo Burn`,
      takeaway: takeawaySentence,
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      whatsappText: text,
      assumptions: [
        { label: t.monthlyExpenseLabel, value: `${formatINR(result.monthlyExpense)}/mo` },
        { label: t.monthlyEmiLabel, value: `${formatINR(result.monthlyEmi)}/mo` },
        { label: "Target Buffer", value: `${result.targetMonths} Months` },
        { label: t.currentLiquidLabel, value: formatINRCompact(result.currentLiquid) },
      ],
      highlights: [
        { label: t.monthlyBurnLabel, sub: "Living + EMI + Annual", value: `${formatINR(result.totalMonthlyBurn)}/mo` },
        { label: t.currentLiquidLabel, sub: `${result.currentBufferMonths} months cover`, value: formatINRCompact(result.currentLiquid) },
        {
          label: t.heroTitle,
          sub: result.shortfall > 0 ? `Shortfall: ${formatINRCompact(result.shortfall)}` : "Fully funded safety net",
          value: formatINRCompact(result.targetEmergencyCorpus),
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, result, advisoryInsights, takeawaySentence, unifiedStoryProof, t, onSummaryChange]);

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Buffer Chart", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Breakdown Table", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      <div className="pb-3 border-b border-slate-200 dark:border-white/[0.08] space-y-1.5">
        <div className="flex items-center gap-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-zinc-200">
            {t.targetBufferLabel}
          </label>
          <button
            type="button"
            onClick={() => setShowBufferTip((p) => !p)}
            aria-label={t.targetBufferTip}
            className={`transition-colors cursor-pointer p-0.5 -m-0.5 rounded ${
              showBufferTip ? "text-sky-600 dark:text-sky-400" : "text-slate-400 hover:text-sky-600"
            }`}
          >
            <HelpCircle size={13} />
          </button>
        </div>
        {showBufferTip && (
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
            {t.targetBufferTip}
          </p>
        )}
        <CustomDropdown
          value={targetBufferMonths}
          options={BUFFER_OPTIONS}
          onChange={(val) => {
            setTargetBufferMonths(val);
            triggerRecalc();
          }}
        />
      </div>

      <CleanSlider
        id="ef-monthly-expense"
        label={t.monthlyExpenseLabel}
        value={monthlyExpense}
        min={10000}
        max={150000}
        step={2500}
        prefix="₹"
        presets={[
          { label: "₹40k", value: 40000 },
          { label: "₹60k", value: 60000 },
          { label: "₹1L", value: 100000 },
          { label: "₹1.5L", value: 150000 },
        ]}
        onChange={(val) => {
          setMonthlyExpense(val);
          triggerRecalc();
        }}
      />

      <CleanSlider
        id="ef-monthly-emi"
        label={t.monthlyEmiLabel}
        value={monthlyEmi}
        min={0}
        max={100000}
        step={1000}
        prefix="₹"
        presets={[
          { label: "₹0", value: 0 },
          { label: "₹15k", value: 15000 },
          { label: "₹25k", value: 25000 },
          { label: "₹50k", value: 50000 },
        ]}
        onChange={(val) => {
          setMonthlyEmi(val);
          triggerRecalc();
        }}
      />

      <CleanSlider
        id="ef-liquid-assets"
        label={t.liquidAssetsLabel}
        value={liquidAssets}
        min={0}
        max={3000000}
        step={25000}
        prefix="₹"
        presets={[
          { label: "₹1L", value: 100000 },
          { label: "₹3L", value: 300000 },
          { label: "₹6L", value: 600000 },
          { label: "₹15L", value: 1500000 },
        ]}
        onChange={(val) => {
          setLiquidAssets(val);
          triggerRecalc();
        }}
      />

      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Optional Assumptions"}
        </div>

        <InlineToggleRow
          label={t.addonAnnual || "Annual Commitments"}
          description="Prorate yearly insurance, school fees & taxes into monthly burn"
          active={showAnnualPanel || annualCommitments > 0}
          onToggle={() => {
            const next = !(showAnnualPanel || annualCommitments > 0);
            setShowAnnualPanel(next);
            setAnnualCommitments(next ? annualCommitments || 120000 : 0);
            triggerRecalc();
          }}
        >
          <CleanSlider
            id="ef-annual-commitments"
            label={t.annualCommitmentsLabel}
            value={annualCommitments}
            min={0}
            max={300000}
            step={10000}
            prefix="₹"
            presets={[
              { label: "₹50k", value: 50000 },
              { label: "₹1.2L", value: 120000 },
              { label: "₹2.5L", value: 250000 },
            ]}
            onChange={(val) => {
              setAnnualCommitments(val);
              triggerRecalc();
            }}
          />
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
              <span>{result.targetMonths}m Target</span>
              <span>•</span>
              <span>{result.currentBufferMonths}m Covered</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {formatINRCompact(result.targetEmergencyCorpus)}
              </span>
              <span className={`text-[11px] font-semibold ${result.shortfall > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                {result.shortfall > 0 ? `Gap: ${formatINRCompact(result.shortfall)}` : "100% Funded"}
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
              <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                      {t.heroTitle || "Target Emergency Reserve"}
                    </span>
                    {result.shortfall > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300">
                        <AlertTriangle size={11} />
                        {t.deficitAlert(formatINRCompact(result.shortfall), result.currentBufferMonths)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck size={11} />
                        {t.surplusBadge(result.currentBufferMonths)}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      {formatINRCompact(result.targetEmergencyCorpus)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
                      ({result.targetMonths} months)
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${fundedPct}%` }}
                    />
                    <div
                      className={`${result.shortfall > 0 ? "bg-amber-500" : "bg-sky-500"} h-full transition-all duration-300`}
                      style={{ width: `${gapPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Funded {fundedPct}%
                    </span>
                    <span>
                      {result.shortfall > 0 ? `Gap ${gapPct}%` : "Buffer 100% Met"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.monthlyBurnLabel}
                  </span>
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    {formatINR(result.totalMonthlyBurn)}/mo
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">
                    {t.currentLiquidLabel}
                  </span>
                  <span className="font-bold text-sky-700 dark:text-sky-300">
                    {formatINRCompact(result.currentLiquid)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">
                    {result.shortfall > 0 ? t.shortfallLabel : t.surplusLabel}
                  </span>
                  <span className={`font-black text-sm ${result.shortfall > 0 ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                    {result.shortfall > 0
                      ? `-${formatINRCompact(result.shortfall)}`
                      : `+${formatINRCompact(Math.abs(result.netSurplusOrDeficit))}`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <ExploreDeeperTabs
            tabs={exploreTabs}
            activeTab={activeDeepTab}
            onToggle={(id) => setActiveDeepTab((prev) => (prev === id ? null : id))}
          />

          {activeDeepTab === "chart" && (
            <div className="space-y-3 pt-1">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200">
                  {t.chartTitle}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {t.chartSub}
                </p>
              </div>
              <div className="w-full h-[210px] sm:h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.chartData} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b", fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={56} />
                    <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ borderRadius: "10px", fontSize: "12px", fontWeight: 700 }} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={48}>
                      {result.chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeDeepTab === "table" && (
            <div className="space-y-3 pt-1">
              <div className="px-3 py-2 rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/20 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                {t.tableInsightBanner(result.currentBufferMonths, result.targetMonths)}
              </div>
              <div className="border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead className="bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                    <tr>
                      <th className="py-2 px-3">{t.colMetric}</th>
                      <th className="py-2 px-3 text-right whitespace-nowrap">{t.colAmount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    <tr>
                      <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowLiving}</td>
                      <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.monthlyExpense)}/mo</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowEmi}</td>
                      <td className="py-2 px-3 text-right font-semibold text-amber-600 dark:text-amber-400">{formatINR(result.monthlyEmi)}/mo</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowAnnual}</td>
                      <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.proratedAnnual)}/mo</td>
                    </tr>
                    <tr className="bg-slate-50 dark:bg-white/[0.025] font-bold">
                      <td className="py-2 px-3 text-slate-900 dark:text-zinc-100">{t.rowTotalBurn}</td>
                      <td className="py-2 px-3 text-right text-sky-700 dark:text-sky-300">{formatINR(result.totalMonthlyBurn)}/mo</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowTargetFund} ({result.targetMonths}m)</td>
                      <td className="py-2 px-3 text-right font-bold dark:text-zinc-100">{formatINR(result.targetEmergencyCorpus)}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowCurrentLiquid}</td>
                      <td className="py-2 px-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(result.currentLiquid)}</td>
                    </tr>
                    <tr className={result.shortfall > 0 ? "bg-rose-50/70 dark:bg-rose-500/15" : "bg-emerald-50/70 dark:bg-emerald-500/15"}>
                      <td className="py-2.5 px-3 font-extrabold text-slate-900 dark:text-zinc-100">{t.rowNetStatus}</td>
                      <td className={`py-2.5 px-3 text-right font-extrabold ${result.shortfall > 0 ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`}>
                        {result.shortfall > 0
                          ? `-${formatINR(result.shortfall)} (${t.shortfallLabel})`
                          : `+${formatINR(Math.abs(result.netSurplusOrDeficit))} (${t.surplusLabel})`}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeDeepTab === "insights" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {advisoryInsights.map((ins, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] space-y-1">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">{ins.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">{ins.body}</p>
                </div>
              ))}
            </div>
          )}

          {activeDeepTab === "math" && (
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 gap-2.5">
                {[
                  {
                    tag: t.step1Tag,
                    title: t.step1Title,
                    amount: `${formatINR(result.totalMonthlyBurn)}/mo`,
                    body: t.step1Desc(formatINR(result.monthlyExpense), formatINR(result.monthlyEmi), formatINR(result.proratedAnnual)),
                  },
                  {
                    tag: t.step2Tag,
                    title: t.step2Title,
                    amount: formatINRCompact(result.targetEmergencyCorpus),
                    body: t.step2Desc(formatINR(result.totalMonthlyBurn), result.targetMonths, formatINRCompact(result.targetEmergencyCorpus)),
                  },
                  {
                    tag: t.step3Tag,
                    title: t.step3Title,
                    amount: result.shortfall > 0 ? `-${formatINRCompact(result.shortfall)}` : `+${formatINRCompact(Math.abs(result.netSurplusOrDeficit))}`,
                    body: t.step3Desc(
                      formatINRCompact(result.currentLiquid),
                      result.currentBufferMonths,
                      result.shortfall > 0 ? formatINRCompact(result.shortfall) : "₹0",
                      formatINR(result.sixMoSip)
                    ),
                  },
                ].map((ch) => (
                  <div key={ch.tag} className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0d111a] flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">{ch.tag}</span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{ch.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">{ch.body}</p>
                    </div>
                    <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums shrink-0">{ch.amount}</span>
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

          <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            Illustrative calculation for investor education &amp; liquidity planning purposes only. Liquid / Overnight Mutual Fund investments are subject to market risks; assumed returns are not guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmergencyFundCalculator;
