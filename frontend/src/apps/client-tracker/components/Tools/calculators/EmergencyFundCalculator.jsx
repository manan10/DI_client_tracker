import React, { useState, useMemo, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Wallet,
  HelpCircle,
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
import { TactileSliderInput, CustomDropdown } from "./CalculatorControls";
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
    resultHeader: "Emergency Fund Health & Liquidity",
    heroTitle: "Target Emergency Reserve",
    monthlyBurnLabel: "Monthly Burn",
    currentLiquidLabel: "Current Liquid",
    shortfallLabel: "Shortfall",
    surplusLabel: "Surplus",
    deficitAlert: (shortfall, months) => `${shortfall} Shortfall (${months}m cover)`,
    surplusBadge: (months) => `Strong Safety Net (${months}m cover)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      shortfall > 0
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
      shortfall > 0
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
    resultHeader: "इमरजेंसी फंड स्वास्थ्य और तरलता",
    heroTitle: "आवश्यक आपातकालीन फंड",
    monthlyBurnLabel: "मासिक खर्च",
    currentLiquidLabel: "उपलब्ध तरल कैश",
    shortfallLabel: "कमी",
    surplusLabel: "सरप्लस",
    deficitAlert: (shortfall, months) => `${shortfall} की कमी (${months} माह कवर)`,
    surplusBadge: (months) => `मजबूत सेफ्टी नेट (${months} माह कवर)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      `${burn}/माह के कुल खर्च पर ${targetMonths} महीने का लक्ष्य ${targetFund} है। मौजूदा ${liquid} के बाद, ${shortfall} और सुरक्षित रिजर्व जोड़ें।`,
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
      shortfall > 0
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
    resultHeader: "ઇમરજન્સી ફંડ સ્વાસ્થ્ય અને લિક્વિડિટી",
    heroTitle: "જરૂરી ઇમરજન્સી રિઝર્વ",
    monthlyBurnLabel: "માસિક ખર્ચ",
    currentLiquidLabel: "ઉપલબ્ધ લિક્વિડ કેશ",
    shortfallLabel: "ઘટ",
    surplusLabel: "સરપ્લસ",
    deficitAlert: (shortfall, months) => `${shortfall} ની ઘટ (${months} માસ કવર)`,
    surplusBadge: (months) => `મજબૂત સેફ્ટી નેટ (${months} માસ કવર)`,
    takeawaySentence: (burn, targetMonths, targetFund, liquid, shortfall) =>
      shortfall > 0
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
      shortfall > 0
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

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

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
        body: t.insightActionBody(formatINRCompact(result.shortfall), formatINR(result.sixMoSip)),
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
        formatINRCompact(result.shortfall)
      ),
    [t, result]
  );

  useEffect(() => {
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
  }, [clientName, result, advisoryInsights, takeawaySentence, t, onSummaryChange]);

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        title={`${t.heroTitle} (${result.targetMonths}m)`}
        heroValue={formatINRCompact(result.targetEmergencyCorpus)}
        kpis={[
          { label: t.currentLiquidLabel, value: formatINRCompact(result.currentLiquid) },
          {
            label: result.shortfall > 0 ? t.shortfallLabel : t.surplusLabel,
            value:
              result.shortfall > 0
                ? `-${formatINRCompact(result.shortfall)}`
                : `+${formatINRCompact(Math.abs(result.netSurplusOrDeficit))}`,
            labelClass: result.shortfall > 0 ? "text-rose-600" : "text-emerald-600",
            valueClass: result.shortfall > 0 ? "text-rose-600 font-extrabold" : "text-emerald-600 font-extrabold",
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
              {result.shortfall > 0 ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                  <AlertTriangle size={12} />
                  <span>{t.deficitAlert(formatINRCompact(result.shortfall), result.currentBufferMonths)}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                  <ShieldCheck size={12} />
                  <span>{t.surplusBadge(result.currentBufferMonths)}</span>
                </span>
              )}
            </div>

            <HeroResultBanner
              badgeIcon={ShieldAlert}
              badgeText={`${t.heroTitle} (${result.targetMonths} Months)`}
              futureValue={result.targetEmergencyCorpus}
              subtitleNote={takeawaySentence}
              kpis={[
                { label: t.monthlyBurnLabel, value: `${formatINR(result.totalMonthlyBurn)}/mo`, sub: `${result.emiPct}% EMI share` },
                { label: t.currentLiquidLabel, value: formatINRCompact(result.currentLiquid), sub: `${result.currentBufferMonths}m runway` },
                {
                  label: result.shortfall > 0 ? t.shortfallLabel : t.surplusLabel,
                  value:
                    result.shortfall > 0
                      ? `-${formatINRCompact(result.shortfall)}`
                      : `+${formatINRCompact(Math.abs(result.netSurplusOrDeficit))}`,
                  sub: result.shortfall > 0 ? "Gap to bridge" : "Fully funded",
                },
              ]}
              splitBar={{
                leftPct: fundedPct,
                rightPct: gapPct,
                leftLabel: t.currentLiquidLabel,
                leftValue: formatINRCompact(result.currentLiquid),
                rightLabel: result.shortfall > 0 ? t.shortfallLabel : "Buffer Met",
                rightValue: result.shortfall > 0 ? formatINRCompact(result.shortfall) : "100%",
              }}
            />
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-200">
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
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug pb-0.5">
                    {t.targetBufferTip}
                  </p>
                )}
                <CustomDropdown value={targetBufferMonths} options={BUFFER_OPTIONS} onChange={setTargetBufferMonths} />
              </div>

              <TactileSliderInput
                compact
                label={t.monthlyExpenseLabel}
                tooltip={t.monthlyExpenseTip}
                value={monthlyExpense}
                onChange={setMonthlyExpense}
                min={10000}
                max={500000}
                sliderMax={150000}
                step={2500}
                prefix="₹"
                quickChips={[
                  { label: "₹40k", value: 40000 },
                  { label: "₹60k", value: 60000 },
                  { label: "₹1L", value: 100000 },
                  { label: "₹1.5L", value: 150000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.monthlyEmiLabel}
                tooltip={t.monthlyEmiTip}
                value={monthlyEmi}
                onChange={setMonthlyEmi}
                min={0}
                max={300000}
                sliderMax={100000}
                step={1000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹15k", value: 15000 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.annualCommitmentsLabel}
                tooltip={t.annualCommitmentsTip}
                value={annualCommitments}
                onChange={setAnnualCommitments}
                min={0}
                max={1000000}
                sliderMax={300000}
                step={10000}
                prefix="₹"
                quickChips={[
                  { label: "₹50k", value: 50000 },
                  { label: "₹1.2L", value: 120000 },
                  { label: "₹2.5L", value: 250000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.liquidAssetsLabel}
                tooltip={t.liquidAssetsTip}
                value={liquidAssets}
                onChange={setLiquidAssets}
                min={0}
                max={10000000}
                sliderMax={3000000}
                step={25000}
                prefix="₹"
                quickChips={[
                  { label: "₹1L", value: 100000 },
                  { label: "₹3L", value: 300000 },
                  { label: "₹6L", value: 600000 },
                  { label: "₹15L", value: 1500000 },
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
                      <Tooltip formatter={(value) => formatINR(value)} contentStyle={{ borderRadius: "10px", fontSize: "12px", fontWeight: 700 }} />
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
                    {t.tableInsightBanner(result.currentBufferMonths, result.targetMonths)}
                  </div>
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
              )}
            />

            <AdvisoryInsightsGrid insights={advisoryInsights} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyFundCalculator;
