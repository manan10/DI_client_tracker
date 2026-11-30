import React, { useState, useMemo, useEffect } from "react";
import {
  Landmark,
  Lightbulb,
  Scale,
  X,
  TrendingUp,
  HelpCircle,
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
import { TactileSliderInput, CustomDropdown } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TwoPlanSelectorDrawer,
  TwoPlanScorecard,
  AdvisoryInsightsGrid,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const ASSET_TYPES = [
  { value: "equity", label: "Equity Mutual Funds / Stocks" },
  { value: "debt", label: "Debt Mutual Funds / Non-Equity" },
];

const DEBT_SLAB_OPTIONS = [
  { value: 10, label: "10% Slab" },
  { value: 20, label: "20% Slab" },
  { value: 30, label: "30% Slab" },
];

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    assetTypeLabel: "Asset Class",
    assetTypeTip: "Equity LTCG (>1 yr) is taxed at 12.5% above ₹1.25L; Debt gains follow your slab rate.",
    buyPriceLabel: "Purchase Cost",
    buyPriceTip: "Original capital deployed into the mutual fund or stock.",
    sellPriceLabel: "Sale / Current Value",
    sellPriceTip: "Expected or actual redemption proceeds before tax.",
    holdingYearsLabel: "Holding Period",
    holdingYearsTip: "Equity gains > 1 year qualify for 12.5% LTCG + ₹1.25L annual exemption.",
    taxSlabTip: "Applicable income tax slab for Debt / Non-Equity mutual fund gains.",
    resultHeader: "Tax Liability & Harvesting Analysis",
    heroTitle: "Estimated Tax Payable",
    grossGainLabel: "Gross Gain",
    exemptGainLabel: "LTCG Exempt",
    netProceedsLabel: "Net In-Hand",
    taxableGainLabel: "Taxable Gain",
    stcgLabel: "Short-Term (STCG)",
    ltcgLabel: "Long-Term (LTCG)",
    takeawaySentence: (asset, gain, tax, status, rate, netInHand) =>
      `Your ${asset} redemption yields ${gain} gain (${status}). After exemptions at ${rate}, estimated tax is ${tax}, leaving ${netInHand} net in-hand.`,
    insightHarvestTitle: "₹1.25L Tax Harvesting",
    insightHarvestBody: (isEquity, exemptUsed, headroom) =>
      isEquity
        ? headroom > 0
          ? `You still have ${headroom} of unused ₹1.25L tax-free annual equity LTCG exemption this FY.`
          : `Full ₹1.25L annual LTCG exemption (${exemptUsed}) utilized. Consider staggering balance across two FYs.`
        : "Debt funds are taxed at slab rate with no ₹1.25L exemption; consider Equity/Arbitrage for tax alpha.",
    insightHoldingTitle: "Holding Period Strategy",
    insightHoldingBody: (isEquity, isLtcg, savingsIfWait) =>
      isEquity
        ? !isLtcg && savingsIfWait > 0
          ? `Holding past 12 months shifts 20% STCG to 12.5% LTCG + ₹1.25L exemption — saving ${savingsIfWait} in tax.`
          : "Qualifies for preferential 12.5% LTCG rate instead of 20% STCG."
        : "Non-equity / debt gains are taxed at your marginal income slab rate.",
    insightEffectiveTitle: "Effective Tax Drag",
    insightEffectiveBody: (effGainPct, netInHand) =>
      `Effective tax on profit is ${effGainPct}%, delivering ${netInHand} post-tax redemption value.`,
    chartTitle: "Capital Gains Breakdown",
    chartSub: "Purchase cost, gross gain, tax payable, and net proceeds",
    viewChart: "Tax Breakdown Chart",
    viewTable: "Capital Gains Ledger",
    colComponent: "Component",
    colValue: "Amount",
    rowCost: "Total Purchase Cost",
    rowSale: "Sale / Redemption Value",
    rowNetProceeds: "Net Post-Tax Proceeds",
    tableInsightBanner: (rateStr, classification) =>
      `Tax Classification: ${classification} • Applicable Rate: ${rateStr}`,
    verdictTaxBetter: (planName, taxSaved) =>
      `${planName} saves ${taxSaved} in capital gains tax on your redemption.`,
    waIntro:
      "Here is your *Capital Gains & Tax Harvesting Assessment* prepared by *Dalal Investments*:",
    waAsset: "Asset Class",
    waInvested: "Purchase Cost",
    waSale: "Sale Value",
    waGain: "Gross Capital Gain",
    waTaxPayable: "Estimated Tax Payable",
    waDisclaimer:
      "Disclaimer: Computed per prevailing Indian tax rules (Equity LTCG 12.5% above ₹1.25L, STCG 20%). Verify with your CA before filing.",
    pdfTitle: "Capital Gains & Tax Harvesting Report",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    assetTypeLabel: "एसेट क्लास",
    assetTypeTip: "इक्विटी LTCG (>1 वर्ष) पर ₹1.25L के बाद 12.5% टैक्स लगता है; डेट पर स्लैब दर लागू होती है।",
    buyPriceLabel: "खरीद लागत (निवेश)",
    buyPriceTip: "स्कीम में लगाई गई मूल पूंजी।",
    sellPriceLabel: "बिक्री / वर्तमान मूल्य",
    sellPriceTip: "टैक्स से पहले संभावित या वास्तविक रिडेम्पशन राशि।",
    holdingYearsLabel: "होल्डिंग अवधि",
    holdingYearsTip: "1 साल से अधिक होल्ड करने पर 12.5% LTCG और ₹1.25L सालाना छूट मिलती है।",
    taxSlabTip: "डेट / नॉन-इक्विटी फंड लाभ के लिए लागू टैक्स स्लैब दर।",
    resultHeader: "टैक्स देयता और हार्वेस्टिंग विश्लेषण",
    heroTitle: "अनुमानित देय टैक्स",
    grossGainLabel: "सकल लाभ",
    exemptGainLabel: "कर-मुक्त छूट",
    netProceedsLabel: "शुद्ध इन-हैंड",
    taxableGainLabel: "कर योग्य लाभ",
    stcgLabel: "शॉर्ट-टर्म (STCG)",
    ltcgLabel: "लॉन्ग-टर्म (LTCG)",
    takeawaySentence: (asset, gain, tax, status, rate, netInHand) =>
      `आपके ${asset} रिडेम्पशन पर ${gain} का लाभ (${status}) हुआ है। ${rate} पर अनुमानित टैक्स ${tax} है, और आपको शुद्ध ${netInHand} प्राप्त होंगे।`,
    insightHarvestTitle: "₹1.25L टैक्स हार्वेस्टिंग",
    insightHarvestBody: (isEquity, exemptUsed, headroom) =>
      isEquity
        ? headroom > 0
          ? `इस वित्त वर्ष में अभी भी ${headroom} की टैक्स-फ्री ₹1.25L LTCG छूट उपलब्ध है।`
          : `पूरा ₹1.25L LTCG छूट (${exemptUsed}) उपयोग हो चुका है। शेष निकासी अगले वर्ष में बांटें।`
        : "डेट फंड्स पर स्लैब दर से टैक्स लगता है; टैक्स बचत के लिए आर्बिट्राज/इक्विटी पर विचार करें।",
    insightHoldingTitle: "होल्डिंग अवधि रणनीति",
    insightHoldingBody: (isEquity, isLtcg, savingsIfWait) =>
      isEquity
        ? !isLtcg && savingsIfWait > 0
          ? `12 महीने पूरे होने तक रुकने से 20% STCG की जगह 12.5% LTCG लागू होगा — ${savingsIfWait} टैक्स बचेगा।`
          : "आपको 20% STCG के बजाय 12.5% LTCG दर का लाभ मिल रहा है।"
        : "डेट फंड लाभ आपके इनकम टैक्स स्लैब के अनुसार कर योग्य हैं।",
    insightEffectiveTitle: "प्रभावी टैक्स दर",
    insightEffectiveBody: (effGainPct, netInHand) =>
      `कुल मुनाफे पर प्रभावी टैक्स ${effGainPct}% है, जिससे ${netInHand} शुद्ध राशि मिलती है।`,
    chartTitle: "कैपिटल गेंस विवरण",
    chartSub: "खरीद लागत, सकल लाभ, देय टैक्स और शुद्ध राशि",
    viewChart: "टैक्स चार्ट",
    viewTable: "कैपिटल गेंस लेजर",
    colComponent: "घटक",
    colValue: "राशि",
    rowCost: "कुल खरीद लागत",
    rowSale: "बिक्री / वर्तमान मूल्य",
    rowNetProceeds: "शुद्ध पोस्ट-टैक्स राशि",
    tableInsightBanner: (rateStr, classification) =>
      `टैक्स श्रेणी: ${classification} • लागू दर: ${rateStr}`,
    verdictTaxBetter: (planName, taxSaved) =>
      `${planName} आपके रिडेम्पशन पर ${taxSaved} टैक्स बचाता है।`,
    waIntro: "*Dalal Investments* की ओर से आपका *कैपिटल गेंस और टैक्स आकलन* नीचे प्रस्तुत है:",
    waAsset: "एसेट क्लास",
    waInvested: "खरीद लागत",
    waSale: "बिक्री मूल्य",
    waGain: "सकल कैपिटल गेन",
    waTaxPayable: "अनुमानित देय टैक्स",
    waDisclaimer: "अस्वीकरण: गणना प्रचलित भारतीय टैक्स नियमों के आधार पर है। कृपया अपने CA से जांच करवा लें।",
    pdfTitle: "कैपिटल गेंस और टैक्स रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    assetTypeLabel: "એસેટ ક્લાસ",
    assetTypeTip: "ઇક્વિટી LTCG (>1 વર્ષ) પર ₹1.25L પછી 12.5% ટેક્સ લાગે છે; ડેબ્ટ પર સ્લેબ દર લાગુ પડે છે.",
    buyPriceLabel: "ખરીદ પડતર (રોકાણ)",
    buyPriceTip: "સ્કીમમાં રોકાયેલી મૂળ મૂડી.",
    sellPriceLabel: "વેચાણ / વર્તમાન મૂલ્ય",
    sellPriceTip: "ટેક્સ પહેલાની અપેક્ષિત અથવા વાસ્તવિક રિડેમ્પશન રકમ.",
    holdingYearsLabel: "હોલ્ડિંગ સમયગાળો",
    holdingYearsTip: "1 વર્ષથી વધુ હોલ્ડ કરવાથી 12.5% LTCG અને ₹1.25L વાર્ષિક છૂટ મળે છે.",
    taxSlabTip: "ડેબ્ટ / નોન-ઇક્વિટી ફંડ નફા માટે લાગુ ટેક્સ સ્લેબ દર.",
    resultHeader: "ટેક્સ જવાબદારી અને હાર્વેસ્ટીંગ વિશ્લેષણ",
    heroTitle: "અંદાજિત ભરવાપાત્ર ટેક્સ",
    grossGainLabel: "કુલ નફો",
    exemptGainLabel: "ટેક્સ-ફ્રી મુક્તિ",
    netProceedsLabel: "ચોખ્ખું ઇન-હેન્ડ",
    taxableGainLabel: "કરપાત્ર નફો",
    stcgLabel: "શોર્ટ-ટર્મ (STCG)",
    ltcgLabel: "લોંગ-ટર્મ (LTCG)",
    takeawaySentence: (asset, gain, tax, status, rate, netInHand) =>
      `તમારા ${asset} રિડેમ્પશન પર ${gain} નો નફો (${status}) થયો છે. ${rate} મુજબ અંદાજિત ટેક્સ ${tax} છે, અને તમને ચોખ્ખા ${netInHand} મળશે.`,
    insightHarvestTitle: "₹1.25L ટેક્સ હાર્વેસ્ટીંગ",
    insightHarvestBody: (isEquity, exemptUsed, headroom) =>
      isEquity
        ? headroom > 0
          ? `આ નાણાકીય વર્ષમાં હજી ${headroom} ની ટેક્સ-ફ્રી ₹1.25L LTCG છૂટ ઉપલબ્ધ છે.`
          : `પૂરી ₹1.25L LTCG છૂટ (${exemptUsed}) વપરાઈ ગઈ છે. બાકી ઉપાડ બે વર્ષમાં વહેંચો.`
        : "ડેબ્ટ ફંડ્સ પર સ્લેબ દરથી ટેક્સ લાગે છે; ટેક્સ બચત માટે આર્બિટ્રાજ/ઇક્વિટી વિચારો.",
    insightHoldingTitle: "હોલ્ડિંગ સમયગાળાની વ્યૂહરચના",
    insightHoldingBody: (isEquity, isLtcg, savingsIfWait) =>
      isEquity
        ? !isLtcg && savingsIfWait > 0
          ? `12 મહિના પૂરા થતા સુધી રાહ જોવાથી 20% STCG ને બદલે 12.5% LTCG લાગશે — ${savingsIfWait} ટેક્સ બચશે.`
          : "તમને 20% STCG ને બદલે 12.5% LTCG દરનો ફાયદો મળી રહ્યો છે."
        : "ડેબ્ટ ફંડ નફો તમારા ઇન્કમ ટેક્સ સ્લેબ મુજબ કરપાત્ર છે.",
    insightEffectiveTitle: "અસરકારક ટેક્સ દર",
    insightEffectiveBody: (effGainPct, netInHand) =>
      `કુલ નફા પર અસરકારક ટેક્સ ${effGainPct}% છે, જેથી ${netInHand} ચોખ્ખી રકમ મળે છે.`,
    chartTitle: "કેપિટલ ગેન્સ વિગત",
    chartSub: "ખરીદ પડતર, કુલ નફો, ભરવાપાત્ર ટેક્સ અને ચોખ્ખી રકમ",
    viewChart: "ટેક્સ ચાર્ટ",
    viewTable: "કેપિટલ ગેન્સ લેજર",
    colComponent: "ઘટક",
    colValue: "રકમ",
    rowCost: "કુલ ખરીદ પડતર",
    rowSale: "વેચાણ / વર્તમાન મૂલ્ય",
    rowNetProceeds: "ચોખ્ખી પોસ્ટ-ટેક્સ રકમ",
    tableInsightBanner: (rateStr, classification) =>
      `ટેક્સ વર્ગીકરણ: ${classification} • લાગુ દર: ${rateStr}`,
    verdictTaxBetter: (planName, taxSaved) =>
      `${planName} તમારા રિડેમ્પશન પર ${taxSaved} ટેક્સ બચાવે છે.`,
    waIntro: "*Dalal Investments* તરફથી તમારું *કેપિટલ ગેન્સ અને ટેક્સ આકલન* નીચે મુજબ છે:",
    waAsset: "એસેટ ક્લાસ",
    waInvested: "ખરીદ પડતર",
    waSale: "વેચાણ મૂલ્ય",
    waGain: "ગ્રોસ કેપિટલ ગેઈન",
    waTaxPayable: "અંદાજિત ભરવાપાત્ર ટેક્સ",
    waDisclaimer: "સૂચના: ગણતરી પ્રચલિત ભારતીય ટેક્સ નિયમો મુજબ છે. કૃપા કરીને તમારા CA સાથે ચકાસો.",
    pdfTitle: "કેપિટલ ગેન્સ અને ટેક્સ રિપોર્ટ",
  },
};

const DEFAULT_PLAN_1 = {
  assetClass: "equity",
  purchaseCost: 500000,
  saleValue: 850000,
  holdingYears: 2,
  taxSlab: 30,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, holdingYears: 0.8 };

function evaluateCapitalGainsPlan(plan, t) {
  const cost = Math.max(0, Number(plan.purchaseCost) || 0);
  const sale = Math.max(0, Number(plan.saleValue) || 0);
  const yrs = Math.max(0.2, Number(plan.holdingYears) || 1);
  const slab = Number(plan.taxSlab) || 30;
  const isEquity = plan.assetClass === "equity";

  const grossGain = Math.max(0, sale - cost);
  const isLtcg = isEquity ? yrs > 1 : yrs > 2;
  const classification = isLtcg ? t.ltcgLabel : t.stcgLabel;

  let exemptGain = 0;
  let taxableGain = 0;
  let taxRateStr = "";
  let estimatedTax = 0;

  if (isEquity) {
    if (isLtcg) {
      exemptGain = Math.min(grossGain, 125000);
      taxableGain = Math.max(0, grossGain - 125000);
      taxRateStr = "12.5% LTCG";
      estimatedTax = taxableGain * 0.125;
    } else {
      taxableGain = grossGain;
      taxRateStr = "20% STCG";
      estimatedTax = taxableGain * 0.2;
    }
  } else {
    taxableGain = grossGain;
    taxRateStr = `${slab}% Slab`;
    estimatedTax = taxableGain * (slab / 100);
  }

  const finalTax = Math.round(estimatedTax);
  const netProceeds = Math.max(0, Math.round(sale - finalTax));
  const ltcgIfHeldTax = isEquity ? Math.round(Math.max(0, grossGain - 125000) * 0.125) : finalTax;
  const savingsIfWait = isEquity && !isLtcg ? Math.max(0, finalTax - ltcgIfHeldTax) : 0;
  const exemptionHeadroom = isEquity && isLtcg ? Math.max(0, 125000 - exemptGain) : isEquity ? 125000 : 0;
  const effGainPct = grossGain > 0 ? ((finalTax / grossGain) * 100).toFixed(1) : "0.0";

  return {
    cost,
    sale,
    grossGain: Math.round(grossGain),
    isEquity,
    isLtcg,
    classification,
    exemptGain: Math.round(exemptGain),
    taxableGain: Math.round(taxableGain),
    taxRateStr,
    finalTax,
    netProceeds,
    savingsIfWait,
    exemptionHeadroom: Math.round(exemptionHeadroom),
    effGainPct,
    chartData: [
      { name: "Cost", amount: cost, fill: "#64748b" },
      { name: "Gain", amount: Math.round(grossGain), fill: "#0284c7" },
      { name: "Tax", amount: finalTax, fill: "#d97706" },
      { name: "Net", amount: netProceeds, fill: "#10b981" },
    ],
  };
}

const CapitalGainsCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [showAssetTip, setShowAssetTip] = useState(false);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const currentPlan = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateCapitalGainsPlan(plan1, t), [plan1, t]);
  const result2 = useMemo(() => evaluateCapitalGainsPlan(plan2, t), [plan2, t]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const { assetClass, purchaseCost, saleValue, holdingYears, taxSlab } = currentPlan;

  const netSharePct =
    result.sale > 0 ? Math.min(100, Math.round((result.netProceeds / result.sale) * 100)) : 100;
  const taxSharePct = 100 - netSharePct;

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightHarvestTitle,
        body: t.insightHarvestBody(
          result.isEquity,
          formatINRCompact(result.exemptGain),
          formatINRCompact(result.exemptionHeadroom)
        ),
      },
      {
        icon: TrendingUp,
        title: t.insightHoldingTitle,
        body: t.insightHoldingBody(
          result.isEquity,
          result.isLtcg,
          formatINRCompact(result.savingsIfWait)
        ),
      },
      {
        icon: Wallet,
        title: t.insightEffectiveTitle,
        body: t.insightEffectiveBody(result.effGainPct, formatINRCompact(result.netProceeds)),
      },
    ],
    [t, result]
  );

  const takeawaySentence = useMemo(() => {
    const assetName = assetClass === "equity" ? "Equity Mutual Fund" : "Debt Mutual Fund";
    return t.takeawaySentence(
      assetName,
      formatINRCompact(result.grossGain),
      formatINR(result.finalTax),
      result.classification,
      result.taxRateStr,
      formatINRCompact(result.netProceeds)
    );
  }, [t, assetClass, result]);

  useEffect(() => {
    const assetName = assetClass === "equity" ? "Equity Mutual Fund" : "Debt Mutual Fund";
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• ${t.waAsset}: *${assetName}* (${holdingYears} ${t.yearsUnit})\n` +
      `• ${t.waInvested}: *${formatINRCompact(result.cost)}*\n` +
      `• ${t.waSale}: *${formatINRCompact(result.sale)}*\n` +
      `• ${t.waGain}: *+${formatINRCompact(result.grossGain)}* (${result.classification})\n` +
      (result.exemptGain > 0 ? `• ${t.exemptGainLabel}: *${formatINRCompact(result.exemptGain)}*\n` : "") +
      `• *${t.waTaxPayable}: ${formatINR(result.finalTax)}* (${result.taxRateStr})\n` +
      `• ${t.netProceedsLabel}: *${formatINRCompact(result.netProceeds)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const fullTable = {
      title: `${t.viewTable} (${result.taxRateStr})`,
      headers: [t.colComponent, t.colValue],
      rows: [
        { cells: [t.rowCost, formatINR(result.cost)] },
        { cells: [t.rowSale, formatINR(result.sale)] },
        { cells: [t.grossGainLabel, `+${formatINR(result.grossGain)}`] },
        ...(result.exemptGain > 0 ? [{ cells: [t.exemptGainLabel, `-${formatINR(result.exemptGain)}`] }] : []),
        { cells: [t.taxableGainLabel, formatINR(result.taxableGain)] },
        { highlight: true, cells: [`${t.heroTitle} (${result.taxRateStr})`, formatINR(result.finalTax)] },
        { cells: [t.rowNetProceeds, formatINR(result.netProceeds)] },
      ],
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${assetName} • ${result.classification} (${result.taxRateStr})`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waAsset, value: assetName },
        { label: t.waInvested, value: formatINRCompact(result.cost) },
        { label: t.waSale, value: formatINRCompact(result.sale) },
        { label: "Holding", value: `${holdingYears} Yrs (${result.classification})` },
      ],
      highlights: [
        { label: t.grossGainLabel, sub: `Effective tax drag: ${result.effGainPct}%`, value: `+${formatINRCompact(result.grossGain)}` },
        { label: t.netProceedsLabel, sub: "Post-tax redemption value", value: formatINRCompact(result.netProceeds) },
        { label: t.heroTitle, sub: result.taxRateStr, value: formatINR(result.finalTax), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, assetClass, holdingYears, result, advisoryInsights, takeawaySentence, t, onSummaryChange]);

  const plan1Summary = `${plan1.assetClass === "equity" ? "Equity" : "Debt"} • ${plan1.holdingYears}y → Tax ${formatINRCompact(result1.finalTax)}`;
  const plan2Summary = `${plan2.assetClass === "equity" ? "Equity" : "Debt"} • ${plan2.holdingYears}y → Tax ${formatINRCompact(result2.finalTax)}`;
  const taxDiff = result2.finalTax - result1.finalTax;

  const compareRows = [
    { label: t.rowCost, v1: formatINRCompact(result1.cost), v2: formatINRCompact(result2.cost), diff: null },
    { label: t.grossGainLabel, v1: `+${formatINRCompact(result1.grossGain)}`, v2: `+${formatINRCompact(result2.grossGain)}`, diff: null },
    {
      label: t.heroTitle,
      v1: `${formatINR(result1.finalTax)} (${result1.taxRateStr})`,
      v2: `${formatINR(result2.finalTax)} (${result2.taxRateStr})`,
      diff: taxDiff === 0 ? "—" : `${taxDiff > 0 ? "+" : "-"}${formatINRCompact(Math.abs(taxDiff))}`,
      diffClass: taxDiff <= 0 ? "text-emerald-700 font-extrabold" : "text-amber-600 font-bold",
      highlight: true,
    },
    { label: t.netProceedsLabel, v1: formatINRCompact(result1.netProceeds), v2: formatINRCompact(result2.netProceeds), diff: null },
  ];

  const renderCompareBtn = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 truncate">
        {result.classification} ({result.taxRateStr})
      </span>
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
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode}
        compareLeft={{ label: "Plan 1 Tax", value: formatINRCompact(result1.finalTax) }}
        compareRight={{ label: "Plan 2 Tax", value: formatINRCompact(result2.finalTax) }}
        title={`${t.heroTitle} (${result.taxRateStr})`}
        heroValue={formatINR(result.finalTax)}
        kpis={[
          { label: t.grossGainLabel, value: `+${formatINRCompact(result.grossGain)}` },
          {
            label: t.netProceedsLabel,
            value: formatINRCompact(result.netProceeds),
            labelClass: "text-sky-600 dark:text-sky-400",
            valueClass: "text-sky-600 dark:text-sky-400 font-extrabold",
          },
        ]}
      />

      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200/90 dark:border-white/[0.11] rounded-xl p-3.5 sm:p-5 shadow-2xs dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] xl:bg-transparent xl:dark:bg-none xl:dark:bg-transparent xl:border-0 xl:rounded-none xl:p-0 xl:shadow-none xl:dark:shadow-none">
        <div className="grid grid-cols-1 xl:grid-cols-12 xl:grid-rows-[auto_1fr] gap-y-4 sm:gap-y-5 xl:gap-x-7 items-start">
          {/* 1. HERO SUMMARY STAGE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 xl:col-start-6 xl:row-start-1 space-y-3 min-w-0 scroll-mt-4">
            <div className="xl:hidden">{renderCompareBtn()}</div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                {t.resultHeader}
              </h3>
              <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-400/[0.08] dark:border dark:border-sky-400/35 text-sky-700 dark:text-sky-300 text-[11px] font-bold">
                {result.classification} • {result.taxRateStr}
              </span>
            </div>

            {isCompareMode ? (
              <TwoPlanScorecard
                t={t}
                plan1Summary={plan1Summary}
                plan2Summary={plan2Summary}
                customRows={compareRows}
                verdictText={
                  taxDiff === 0
                    ? t.compareVerdictEqual
                    : taxDiff < 0
                    ? t.verdictTaxBetter(t.plan2Label, formatINRCompact(Math.abs(taxDiff)))
                    : t.verdictTaxBetter(t.plan1Label, formatINRCompact(taxDiff))
                }
              />
            ) : (
              <HeroResultBanner
                badgeIcon={Landmark}
                badgeText={`${t.heroTitle} (${result.taxRateStr})`}
                futureValue={result.finalTax}
                subtitleNote={takeawaySentence}
                kpis={[
                  { label: t.grossGainLabel, value: `+${formatINRCompact(result.grossGain)}`, sub: "Pre-tax profit" },
                  {
                    label: result.exemptGain > 0 ? t.exemptGainLabel : t.taxableGainLabel,
                    value: formatINRCompact(result.exemptGain > 0 ? result.exemptGain : result.taxableGain),
                    sub: result.exemptGain > 0 ? "Tax-free limit" : "Subject to tax",
                  },
                  { label: t.netProceedsLabel, value: formatINRCompact(result.netProceeds), sub: `${result.effGainPct}% tax on gain` },
                ]}
                splitBar={{
                  leftPct: netSharePct,
                  rightPct: taxSharePct,
                  leftLabel: t.netProceedsLabel,
                  leftValue: formatINRCompact(result.netProceeds),
                  rightLabel: t.heroTitle,
                  rightValue: formatINRCompact(result.finalTax),
                }}
              />
            )}
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="hidden xl:block">{renderCompareBtn()}</div>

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
                corpus1={result1.finalTax}
                corpus2={result2.finalTax}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-200">
                    {t.assetTypeLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAssetTip((p) => !p)}
                    aria-label={t.assetTypeTip}
                    className={`transition-colors cursor-pointer p-0.5 -m-0.5 rounded ${
                      showAssetTip ? "text-sky-600 dark:text-sky-400" : "text-slate-400 hover:text-sky-600"
                    }`}
                  >
                    <HelpCircle size={13} />
                  </button>
                </div>
                {showAssetTip && (
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug pb-0.5">
                    {t.assetTypeTip}
                  </p>
                )}
                <CustomDropdown
                  value={assetClass}
                  options={ASSET_TYPES}
                  onChange={(val) => updateCurrentPlan({ assetClass: val })}
                />
              </div>

              <TactileSliderInput
                compact
                label={t.buyPriceLabel}
                tooltip={t.buyPriceTip}
                value={purchaseCost}
                onChange={(val) => updateCurrentPlan({ purchaseCost: val })}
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
                ]}
              />

              <TactileSliderInput
                compact
                label={t.sellPriceLabel}
                tooltip={t.sellPriceTip}
                value={saleValue}
                onChange={(val) => updateCurrentPlan({ saleValue: val })}
                min={10000}
                max={100000000}
                sliderMax={15000000}
                step={25000}
                prefix="₹"
                quickChips={[
                  { label: "₹5L", value: 500000 },
                  { label: "₹8.5L", value: 850000 },
                  { label: "₹15L", value: 1500000 },
                  { label: "₹40L", value: 4000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.holdingYearsLabel}
                tooltip={t.holdingYearsTip}
                value={holdingYears}
                onChange={(val) => updateCurrentPlan({ holdingYears: val })}
                min={0.2}
                max={15}
                step={0.2}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "6M", value: 0.5 },
                  { label: "1.5Y", value: 1.5 },
                  { label: "3Y", value: 3 },
                  { label: "5Y", value: 5 },
                ]}
              />

              {assetClass === "debt" && (
                <div className="py-3 sm:py-3.5 px-0.5 space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-800 dark:text-zinc-200 block">
                    {t.taxSlabLabel}
                  </label>
                  <CustomDropdown
                    value={taxSlab}
                    options={DEBT_SLAB_OPTIONS}
                    onChange={(val) => updateCurrentPlan({ taxSlab: val })}
                  />
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{t.taxSlabTip}</p>
                </div>
              )}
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
                      <Bar dataKey="amount" radius={[6, 6, 0, 0]} barSize={44}>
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
                    {t.tableInsightBanner(result.taxRateStr, result.classification)}
                  </div>
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-3">{t.colComponent}</th>
                        <th className="py-2 px-3 text-right whitespace-nowrap">{t.colValue}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowCost}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.cost)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowSale}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.sale)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 font-bold text-slate-900 dark:text-zinc-100">{t.grossGainLabel}</td>
                        <td className="py-2 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">+{formatINR(result.grossGain)}</td>
                      </tr>
                      {result.exemptGain > 0 && (
                        <tr>
                          <td className="py-2 px-3 text-slate-600 dark:text-zinc-400">{t.exemptGainLabel}</td>
                          <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400 font-semibold">-{formatINR(result.exemptGain)}</td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.taxableGainLabel}</td>
                        <td className="py-2 px-3 text-right font-bold dark:text-zinc-100">{formatINR(result.taxableGain)}</td>
                      </tr>
                      <tr className="bg-amber-50/70 dark:bg-amber-500/15">
                        <td className="py-2.5 px-3 font-extrabold text-slate-900 dark:text-zinc-100">{t.heroTitle} ({result.taxRateStr})</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-amber-700 dark:text-amber-300">{formatINR(result.finalTax)}</td>
                      </tr>
                      <tr className="bg-sky-50/70 dark:bg-sky-400/[0.08]">
                        <td className="py-2.5 px-3 font-extrabold text-slate-900 dark:text-zinc-100">{t.rowNetProceeds}</td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-sky-700 dark:text-sky-300">{formatINR(result.netProceeds)}</td>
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

export default CapitalGainsCalculator;
