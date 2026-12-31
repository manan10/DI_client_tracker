import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Landmark,
  Lightbulb,
  TrendingUp,
  HelpCircle,
  Wallet,
  Loader2,
  Calendar,
  Info,
  Layers,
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
    storyBadge: "Tax & Harvesting Story",
    storyHeadline: (assetName, status) => `On this ${assetName} (${status}) sale, estimated tax is`,
    compareWinnerBadge: "Lower Tax",
    heroTitle: "Estimated Tax Payable",
    grossGainLabel: "Gross Gain",
    exemptGainLabel: "LTCG Exempt",
    netProceedsLabel: "Net In-Hand",
    taxableGainLabel: "Taxable Gain",
    stcgLabel: "Short-Term (STCG)",
    ltcgLabel: "Long-Term (LTCG)",
    step1Tag: "Chapter 1 • The Profit",
    step1Title: "Total capital gain earned",
    step1Desc: (cost, sale, gain, status) =>
      `Selling for ${sale} against your ${cost} purchase cost generates a ${gain} profit (${status}).`,
    step2Tag: "Chapter 2 • Exemption & Rate",
    step2Title: (rateStr) => `Tax calculation (${rateStr})`,
    step2Desc: (exempt, taxable, tax) =>
      exempt !== "₹0"
        ? `₹1.25L annual LTCG exemption shields ${exempt}, leaving ${taxable} taxable — total tax comes to ${tax}.`
        : `Entire ${taxable} gain is taxable under current rules, resulting in ${tax} estimated tax.`,
    step3Tag: "Chapter 3 • Take-Home Proceeds",
    step3Title: "Net post-tax amount in-hand",
    step3Desc: (sale, tax, net, effPct) =>
      `After deducting ${tax} tax (${effPct}% of gain), you keep ${net} net in-hand from the ${sale} redemption.`,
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
    storyBadge: "टैक्स और हार्वेस्टिंग की कहानी",
    storyHeadline: (assetName, status) => `इस ${assetName} (${status}) बिक्री पर अनुमानित टैक्स`,
    compareWinnerBadge: "कम टैक्स",
    heroTitle: "अनुमानित देय टैक्स",
    grossGainLabel: "सकल लाभ",
    exemptGainLabel: "कर-मुक्त छूट",
    netProceedsLabel: "शुद्ध इन-हैंड",
    taxableGainLabel: "कर योग्य लाभ",
    stcgLabel: "शॉर्ट-टर्म (STCG)",
    ltcgLabel: "लॉन्ग-टर्म (LTCG)",
    step1Tag: "अध्याय 1 • कुल मुनाफा",
    step1Title: "अर्जित कुल कैपिटल गेन",
    step1Desc: (cost, sale, gain, status) =>
      `${cost} की खरीद लागत पर ${sale} में बिक्री से ${gain} का लाभ (${status}) हुआ।`,
    step2Tag: "अध्याय 2 • छूट और टैक्स दर",
    step2Title: (rateStr) => `टैक्स की गणना (${rateStr})`,
    step2Desc: (exempt, taxable, tax) =>
      exempt !== "₹0"
        ? `₹1.25L सालाना LTCG छूट से ${exempt} कर-मुक्त है; शेष ${taxable} पर कुल टैक्स ${tax} बनता है।`
        : `नियमों के अनुसार पूरे ${taxable} लाभ पर कर लगेगा, जिससे अनुमानित टैक्स ${tax} होगा।`,
    step3Tag: "अध्याय 3 • शुद्ध प्राप्ति",
    step3Title: "टैक्स के बाद हाथ में आने वाली राशि",
    step3Desc: (sale, tax, net, effPct) =>
      `${sale} की निकासी में से ${tax} टैक्स (मुनाफे का ${effPct}%) कटने के बाद आपको शुद्ध ${net} मिलेंगे।`,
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
    storyBadge: "ટેક્સ અને હાર્વેસ્ટીંગની વાર્તા",
    storyHeadline: (assetName, status) => `આ ${assetName} (${status}) વેચાણ પર અંદાજિત ટેક્સ`,
    compareWinnerBadge: "ઓછો ટેક્સ",
    heroTitle: "અંદાજિત ભરવાપાત્ર ટેક્સ",
    grossGainLabel: "કુલ નફો",
    exemptGainLabel: "ટેક્સ-ફ્રી મુક્તિ",
    netProceedsLabel: "ચોખ્ખું ઇન-હેન્ડ",
    taxableGainLabel: "કરપાત્ર નફો",
    stcgLabel: "શોર્ટ-ટર્મ (STCG)",
    ltcgLabel: "લોંગ-ટર્મ (LTCG)",
    step1Tag: "પ્રકરણ 1 • કુલ નફો",
    step1Title: "મેળવેલ કુલ કેપિટલ ગેઇન",
    step1Desc: (cost, sale, gain, status) =>
      `${cost} ની ખરીદ પડતર સામે ${sale} માં વેચાણથી ${gain} નો નફો (${status}) થયો.`,
    step2Tag: "પ્રકરણ 2 • છૂટ અને ટેક્સ દર",
    step2Title: (rateStr) => `ટેક્સની ગણતરી (${rateStr})`,
    step2Desc: (exempt, taxable, tax) =>
      exempt !== "₹0"
        ? `₹1.25L વાર્ષિક LTCG છૂટથી ${exempt} કર-મુક્ત છે; બાકી ${taxable} પર કુલ ટેક્સ ${tax} થાય છે.`
        : `નિયમો મુજબ સમગ્ર ${taxable} નફા પર ટેક્સ લાગશે, જેથી અંદાજિત ટેક્સ ${tax} થશે.`,
    step3Tag: "પ્રકરણ 3 • ચોખ્ખી પ્રાપ્તિ",
    step3Title: "ટેક્સ પછી હાથમાં આવતી રકમ",
    step3Desc: (sale, tax, net, effPct) =>
      `${sale} ના ઉપાડમાંથી ${tax} ટેક્સ (નફાના ${effPct}%) કપાયા બાદ તમને ચોખ્ખા ${net} મળશે.`,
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
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [showAssetTip, setShowAssetTip] = useState(false);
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

  const result1 = useMemo(() => evaluateCapitalGainsPlan(plan1, t), [plan1, t]);
  const result2 = useMemo(() => evaluateCapitalGainsPlan(plan2, t), [plan2, t]);

  const result = result1;
  const { assetClass, purchaseCost, saleValue, holdingYears, taxSlab } = plan1;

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

  const plan1Summary = `${plan1.assetClass === "equity" ? "Equity" : "Debt"} • ${plan1.holdingYears}y → Tax ${formatINRCompact(result1.finalTax)}`;
  const plan2Summary = `${plan2.assetClass === "equity" ? "Equity" : "Debt"} • ${plan2.holdingYears}y → Tax ${formatINRCompact(result2.finalTax)}`;
  const taxDiff = result2.finalTax - result1.finalTax;

  const storyChapters = useMemo(() => {
    const assetLabel = assetClass === "equity" ? "Equity" : "Debt";
    return [
      {
        tag: t.step1Tag,
        title: `${t.step1Title} (${assetLabel})`,
        amount: `+${formatINRCompact(result.grossGain)}`,
        body: t.step1Desc(
          formatINRCompact(result.cost),
          formatINRCompact(result.sale),
          formatINRCompact(result.grossGain),
          result.classification
        ),
        dotClass: "bg-slate-900 dark:bg-zinc-100",
        tagClass: "text-slate-400 dark:text-zinc-500",
        amountClass: "text-slate-900 dark:text-zinc-100",
      },
      {
        tag: t.step2Tag,
        title: t.step2Title(result.taxRateStr),
        amount: formatINR(result.finalTax),
        body: t.step2Desc(
          formatINR(result.exemptGain),
          formatINR(result.taxableGain),
          formatINR(result.finalTax)
        ),
        dotClass: "bg-amber-500",
        tagClass: "text-amber-600 dark:text-amber-400",
        amountClass: "text-amber-600 dark:text-amber-400",
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount: formatINRCompact(result.netProceeds),
        body: t.step3Desc(
          formatINRCompact(result.sale),
          formatINR(result.finalTax),
          formatINRCompact(result.netProceeds),
          result.effGainPct
        ),
        dotClass: "bg-emerald-500",
        tagClass: "text-emerald-600 dark:text-emerald-400",
        amountClass: "text-emerald-600 dark:text-emerald-400",
      },
    ];
  }, [t, assetClass, result]);

  const unifiedStoryProof = useMemo(() => {
    if (isCompareMode) {
      const lowerPlanName = taxDiff <= 0 ? t.plan2Label : t.plan1Label;
      const savedTax = Math.abs(taxDiff);
      return {
        title: t.compareStoryTitle,
        resultValue: savedTax > 0 ? formatINRCompact(savedTax) : "Tie",
        exactValue:
          savedTax > 0
            ? `${lowerPlanName} saves ${formatINR(savedTax)} in capital gains tax`
            : "Both redemption scenarios have identical tax liability",
        rule: `${t.plan1Label}: ${result1.taxRateStr} vs ${t.plan2Label}: ${result2.taxRateStr}`,
        steps: [
          {
            label: `${t.plan1Label} (${plan1.holdingYears} ${t.yearsUnit})`,
            detail: `${result1.classification} • Gain ${formatINR(result1.grossGain)} → Net ${formatINR(result1.netProceeds)}`,
            value: `Tax ${formatINR(result1.finalTax)}`,
          },
          {
            label: `${t.plan2Label} (${plan2.holdingYears} ${t.yearsUnit})`,
            detail: `${result2.classification} • Gain ${formatINR(result2.grossGain)} → Net ${formatINR(result2.netProceeds)}`,
            value: `Tax ${formatINR(result2.finalTax)}`,
          },
          {
            label: "Tax Difference",
            detail: savedTax > 0 ? `${lowerPlanName} leaves higher net proceeds` : "Equal tax burden",
            value: savedTax > 0 ? `${formatINR(savedTax)} saved` : "₹0",
          },
        ],
        auditTable: {
          title: t.compareStoryTitle,
          headers: [t.colComponent, t.plan1Label, t.plan2Label],
          rows: [
            [t.rowCost, formatINR(result1.cost), formatINR(result2.cost)],
            [t.grossGainLabel, `+${formatINR(result1.grossGain)}`, `+${formatINR(result2.grossGain)}`],
            [t.exemptGainLabel, formatINR(result1.exemptGain), formatINR(result2.exemptGain)],
            [t.heroTitle, formatINR(result1.finalTax), formatINR(result2.finalTax)],
            [t.netProceedsLabel, formatINR(result1.netProceeds), formatINR(result2.netProceeds)],
          ],
        },
      };
    }

    const steps = [
      {
        label: t.grossGainLabel,
        detail: `${formatINR(result.sale)} sale − ${formatINR(result.cost)} cost`,
        value: `+ ${formatINR(result.grossGain)}`,
      },
      ...(result.exemptGain > 0
        ? [
            {
              label: t.exemptGainLabel,
              detail: "Annual ₹1.25L equity LTCG exemption applied",
              value: `− ${formatINR(result.exemptGain)}`,
            },
          ]
        : []),
      {
        label: `${t.heroTitle} (${result.taxRateStr})`,
        detail: `${formatINR(result.taxableGain)} taxable gain (${result.effGainPct}% effective tax on profit)`,
        value: formatINR(result.finalTax),
      },
      {
        label: t.rowNetProceeds,
        detail: `${netSharePct}% of sale value retained post-tax`,
        value: formatINR(result.netProceeds),
      },
    ];

    return {
      title: t.storyBadge,
      resultValue: formatINR(result.finalTax),
      exactValue: `Net Post-Tax Proceeds: ${formatINR(result.netProceeds)}`,
      rule: `${result.classification} • ${result.taxRateStr} • Holding ${holdingYears} ${t.yearsUnit}`,
      steps,
      auditTable: {
        title: `${t.viewTable} (${result.taxRateStr})`,
        headers: [t.colComponent, t.colValue],
        rows: [
          [t.rowCost, formatINR(result.cost)],
          [t.rowSale, formatINR(result.sale)],
          [t.grossGainLabel, `+${formatINR(result.grossGain)}`],
          ...(result.exemptGain > 0 ? [[t.exemptGainLabel, `-${formatINR(result.exemptGain)}`]] : []),
          [t.taxableGainLabel, formatINR(result.taxableGain)],
          [t.heroTitle, formatINR(result.finalTax)],
          [t.rowNetProceeds, formatINR(result.netProceeds)],
        ],
      },
    };
  }, [isCompareMode, taxDiff, result1, result2, plan1, plan2, result, holdingYears, netSharePct, t]);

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
      storyChapters: storyChapters.map(({ tag, title, amount, body }) => ({ tag, title, amount, body })),
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote: isCompareMode
        ? taxDiff === 0
          ? t.compareVerdictEqual
          : t.verdictTaxBetter(taxDiff < 0 ? t.plan2Label : t.plan1Label, formatINRCompact(Math.abs(taxDiff)))
        : `Sale of ${formatINRCompact(result.sale)} yields ${formatINRCompact(result.grossGain)} gain (${result.taxRateStr}). Net post-tax proceeds: ${formatINRCompact(result.netProceeds)}.`,
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, assetClass, holdingYears, result, advisoryInsights, takeawaySentence, storyChapters, unifiedStoryProof, isCompareMode, taxDiff, t, onSummaryChange]);

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Tax Breakdown Chart", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Tax Ledger", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
    ...(isCompareMode ? [{ id: "compare", label: "Plan A vs Plan B", icon: Layers }] : []),
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      <div className="pb-3 border-b border-slate-200 dark:border-white/[0.08] space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-zinc-200">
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
          <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300">
            {result.classification} ({result.taxRateStr})
          </span>
        </div>
        {showAssetTip && (
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">
            {t.assetTypeTip}
          </p>
        )}
        <CustomDropdown
          value={assetClass}
          options={ASSET_TYPES}
          onChange={(val) => updatePlan1({ assetClass: val })}
        />
      </div>

      <CleanSlider
        id="cg-buy-price"
        label={t.buyPriceLabel}
        value={purchaseCost}
        min={10000}
        max={10000000}
        step={25000}
        prefix="₹"
        presets={[
          { label: "₹1L", value: 100000 },
          { label: "₹5L", value: 500000 },
          { label: "₹10L", value: 1000000 },
          { label: "₹25L", value: 2500000 },
        ]}
        onChange={(val) => updatePlan1({ purchaseCost: val })}
      />

      <CleanSlider
        id="cg-sell-price"
        label={t.sellPriceLabel}
        value={saleValue}
        min={10000}
        max={15000000}
        step={25000}
        prefix="₹"
        presets={[
          { label: "₹5L", value: 500000 },
          { label: "₹8.5L", value: 850000 },
          { label: "₹15L", value: 1500000 },
          { label: "₹40L", value: 4000000 },
        ]}
        onChange={(val) => updatePlan1({ saleValue: val })}
      />

      <CleanSlider
        id="cg-holding-years"
        label={t.holdingYearsLabel}
        value={holdingYears}
        min={0.2}
        max={15}
        step={0.2}
        suffix={` ${t.yearsUnit}`}
        presets={[
          { label: "6M", value: 0.5 },
          { label: "1.5Y", value: 1.5 },
          { label: "3Y", value: 3 },
          { label: "5Y", value: 5 },
        ]}
        onChange={(val) => updatePlan1({ holdingYears: val })}
      />

      {assetClass === "debt" && (
        <div className="pt-2 space-y-1.5">
          <label className="text-xs font-bold text-slate-700 dark:text-zinc-200 block">
            {t.taxSlabLabel}
          </label>
          <CustomDropdown
            value={taxSlab}
            options={DEBT_SLAB_OPTIONS}
            onChange={(val) => updatePlan1({ taxSlab: val })}
          />
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">{t.taxSlabTip}</p>
        </div>
      )}

      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Optional Comparisons"}
        </div>

        <InlineToggleRow
          label="Compare with Plan B"
          description="Compare holding period (STCG vs LTCG) or asset class"
          active={isCompareMode}
          onToggle={() => {
            const next = !isCompareMode;
            setIsCompareMode(next);
            if (next) {
              updatePlan2({
                ...plan1,
                holdingYears: plan1.holdingYears <= 1 ? 2 : 0.8,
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
              Plan B Holding Period
            </div>
            <CleanSlider
              id="cg-plan2-holding"
              label={`Plan B ${t.holdingYearsLabel}`}
              value={plan2.holdingYears}
              min={0.2}
              max={15}
              step={0.2}
              suffix={` ${t.yearsUnit}`}
              onChange={(val) => updatePlan2({ holdingYears: val })}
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
              <span>{result.classification}</span>
              <span>•</span>
              <span>{result.taxRateStr}</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {formatINR(result.finalTax)}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Net: {formatINRCompact(result.netProceeds)}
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
                      {t.heroTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300">
                      <Landmark size={11} />
                      {result.taxRateStr} • {result.effGainPct}% tax on gain
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      {formatINR(result.finalTax)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${netSharePct}%` }}
                    />
                    <div
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${taxSharePct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Net Proceeds {netSharePct}%
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">
                      Tax {taxSharePct}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.grossGainLabel}</span>
                  <span className="font-bold text-slate-900 dark:text-white">+{formatINRCompact(result.grossGain)}</span>
                </div>
                {result.exemptGain > 0 && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 dark:text-zinc-400">- {t.exemptGainLabel}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">-{formatINRCompact(result.exemptGain)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.taxableGainLabel}</span>
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{formatINRCompact(result.taxableGain)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{t.netProceedsLabel}</span>
                  <span className="font-black text-sky-700 dark:text-sky-300 text-sm">{formatINRCompact(result.netProceeds)}</span>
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
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200">{t.chartTitle}</h4>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">{t.chartSub}</p>
              </div>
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
            </div>
          )}

          {activeDeepTab === "table" && (
            <div className="space-y-3 pt-1">
              <div className="px-3 py-2 rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/20 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                {t.tableInsightBanner(result.taxRateStr, result.classification)}
              </div>
              <div className="border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden">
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
                {storyChapters.map((ch) => (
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

          {activeDeepTab === "compare" && isCompareMode && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 tabular-nums">
              {[
                { label: t.plan1Label || "Plan A", summary: plan1Summary, res: result1, isWinner: taxDiff > 0 },
                { label: t.plan2Label || "Plan B", summary: plan2Summary, res: result2, isWinner: taxDiff < 0 },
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
                        {t.compareWinnerBadge || "Lower Tax"}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{p.summary}</p>
                  <div className="text-lg font-black text-slate-900 dark:text-white">
                    {formatINR(p.res.finalTax)}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] space-y-1 text-[11px] text-slate-600 dark:text-zinc-300">
                    <div className="flex justify-between">
                      <span>{t.grossGainLabel}</span>
                      <span className="font-bold">+{formatINRCompact(p.res.grossGain)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t.netProceedsLabel}</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatINRCompact(p.res.netProceeds)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            Illustrative calculation for investor education purposes only based on prevailing Indian capital gains tax slabs (including 4% cess). Consult a qualified tax professional for filing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CapitalGainsCalculator;
