import React, { useState, useMemo, useEffect } from "react";
import {
  Landmark,
  CheckCircle2,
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
    incomeLabel: "Gross Annual Income",
    incomeTip: "Total yearly salary or business/professional income before deductions.",
    taxpayerTypeLabel: "Taxpayer Profile",
    ageGroupLabel: "Age Category",
    deductionsHeader: "Old Regime Deductions",
    sec80cLabel: "Section 80C (ELSS / PPF / EPF)",
    sec80cTip: "Maximum deduction capped at ₹1,50,000 per financial year.",
    sec80dLabel: "Section 80D (Health Insurance)",
    sec80dTip: "Up to ₹25,000 (self/family) + ₹50,000 (senior parents).",
    hraHomeLabel: "HRA / Home Loan Int. (Sec 24b)",
    hraHomeTip: "Combined annual HRA exemption & self-occupied home loan interest.",
    nps80ccdLabel: "NPS Tier-I (Sec 80CCD 1B)",
    nps80ccdTip: "Additional deduction up to ₹50,000 exclusively in Old Regime.",
    resultHeader: "FY 2026–27 Regime Comparison",
    heroTitle: "Annual Tax Savings",
    recommendedBadge: (winner) => `${winner} Optimal`,
    equalBadge: "Equal Tax in Both Regimes",
    newRegimeTitle: "New Tax Regime (Default)",
    newRegimeSub: "Tax-free up to ₹12L (₹12.75L salaried)",
    oldRegimeTitle: "Old Tax Regime",
    oldRegimeSub: "With 80C, 80D, HRA & NPS deductions",
    taxableIncomeLabel: "Taxable Income",
    totalTaxLabel: "Total Tax (incl. 4% Cess)",
    takeawaySentence: (gross, newTax, oldTax, savings, winner) =>
      savings !== "₹0"
        ? `On ${gross} income, the ${winner} lowers tax to ${winner === "New Regime" ? newTax : oldTax} — saving ${savings}/yr.`
        : `On ${gross} income, both regimes yield identical tax liability (${newTax}).`,
    insightBreakevenTitle: "Regime Verdict",
    insightBreakevenBody: (winner, newTax, oldTax, deds) =>
      winner === "New Regime"
        ? `Even with ${deds} in Old Regime deductions, New Regime (${newTax}) beats Old Regime (${oldTax}).`
        : winner === "Old Regime"
        ? `Your ${deds} in deductions make Old Regime (${oldTax}) outperform New Regime (${newTax}).`
        : "Both regimes carry identical tax liability at this income & deduction level.",
    insightHeadroomTitle: "ELSS / NPS Headroom",
    insightHeadroomBody: (rem80c, remNps) =>
      rem80c > 0 || remNps > 0
        ? `Unused Old Regime limits: ${formatINRCompact(rem80c)} in Sec 80C + ${formatINRCompact(remNps)} in NPS 80CCD(1B).`
        : "You have maxed out both ₹1.5L Sec 80C and ₹50k NPS 80CCD(1B) deduction limits.",
    insightInHandTitle: "Monthly Take-Home",
    insightInHandBody: (monthlyNet, effPct) =>
      `Optimal regime leaves ${monthlyNet}/mo post-tax take-home (${effPct}% effective tax rate).`,
    chartTitle: "New vs. Old Regime Tax",
    chartSub: "Comparison of final annual tax payable",
    viewChart: "Tax Chart",
    viewTable: "Slab & Deduction Ledger",
    colMetric: "Tax Component",
    colNew: "New Regime",
    colOld: "Old Regime",
    rowGross: "Gross Annual Income",
    rowStdDed: "Standard Deduction (Salaried)",
    rowChapter6: "80C, 80D, HRA & NPS Deductions",
    rowTaxable: "Net Taxable Income",
    rowBaseTax: "Slab Tax (Before Cess)",
    rowCess: "Health & Education Cess (4%)",
    rowFinalTax: "Final Tax Payable",
    tableInsightBanner: (winner, savings) =>
      savings > 0 ? `Optimal Choice: ${winner} saves ${formatINR(savings)} annually.` : "Both regimes yield equal tax.",
    waIntro: "Here is your *FY 2026–27 (AY 2027–28) Income Tax Comparison* prepared by *Dalal Investments*:",
    waGross: "Gross Annual Income",
    waNewTax: "New Tax Regime (Default)",
    waOldTax: "Old Tax Regime (With Deductions)",
    waSavings: "Annual Tax Savings",
    waDisclaimer:
      "Disclaimer: Computed per FY 2026–27 slabs including 4% Cess (excluding surcharge above ₹50L). Consult your CA before filing.",
    pdfTitle: "FY 2026–27 Income Tax Comparison (New vs. Old Regime)",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    incomeLabel: "सालाना कुल आय (Gross Income)",
    incomeTip: "कटौती से पहले आपकी कुल वार्षिक सैलरी या व्यावसायिक आय।",
    taxpayerTypeLabel: "करदाता श्रेणी",
    ageGroupLabel: "आयु वर्ग",
    deductionsHeader: "पुरानी टैक्स व्यवस्था छूट (Old Regime)",
    sec80cLabel: "धारा 80C (ELSS / PPF / EPF)",
    sec80cTip: "अधिकतम ₹1,50,000 प्रति वर्ष तक की छूट।",
    sec80dLabel: "धारा 80D (स्वास्थ्य बीमा)",
    sec80dTip: "स्वयं के लिए ₹25,000 + वरिष्ठ माता-पिता के लिए ₹50,000 तक।",
    hraHomeLabel: "HRA / होम लोन ब्याज (24b)",
    hraHomeTip: "वार्षिक HRA छूट और होम लोन ब्याज की कुल राशि।",
    nps80ccdLabel: "NPS निवेश (80CCD 1B)",
    nps80ccdTip: "पुरानी व्यवस्था में ₹50,000 तक अतिरिक्त छूट।",
    resultHeader: "वित्त वर्ष 2026–27 टैक्स तुलना",
    heroTitle: "सालाना टैक्स बचत",
    recommendedBadge: (winner) => `${winner} बेहतर`,
    equalBadge: "दोनों में समान टैक्स",
    newRegimeTitle: "नई टैक्स व्यवस्था (Default)",
    newRegimeSub: "₹12L तक टैक्स-फ्री (सैलरी पर ₹12.75L)",
    oldRegimeTitle: "पुरानी टैक्स व्यवस्था",
    oldRegimeSub: "80C, 80D, HRA और NPS छूट सहित",
    taxableIncomeLabel: "कर योग्य आय",
    totalTaxLabel: "कुल टैक्स (4% सेस सहित)",
    takeawaySentence: (gross, newTax, oldTax, savings, winner) =>
      savings !== "₹0"
        ? `${gross} आय पर ${winner} टैक्स घटाकर ${winner === "New Regime" ? newTax : oldTax} करती है — सालाना ${savings} की बचत।`
        : `${gross} आय पर दोनों व्यवस्थाओं में टैक्स देनदारी समान (${newTax}) है।`,
    insightBreakevenTitle: "टैक्स व्यवस्था निष्कर्ष",
    insightBreakevenBody: (winner, newTax, oldTax, deds) =>
      winner === "New Regime"
        ? `${deds} की छूट के बाद भी New Regime (${newTax}) Old Regime (${oldTax}) से बेहतर है।`
        : winner === "Old Regime"
        ? `आपकी ${deds} छूट से Old Regime (${oldTax}) में New Regime (${newTax}) से कम टैक्स बनता है।`
        : "इस आय और छूट पर दोनों व्यवस्थाओं में टैक्स बराबर है।",
    insightHeadroomTitle: "ELSS / NPS छूट क्षमता",
    insightHeadroomBody: (rem80c, remNps) =>
      rem80c > 0 || remNps > 0
        ? `बची हुई छूट सीमा: 80C में ${formatINRCompact(rem80c)} + NPS 80CCD(1B) में ${formatINRCompact(remNps)}।`
        : "आपने ₹1.5L 80C और ₹50k NPS की पूरी सीमा उपयोग कर ली है।",
    insightInHandTitle: "मासिक शुद्ध आय",
    insightInHandBody: (monthlyNet, effPct) =>
      `बेहतर व्यवस्था में टैक्स के बाद ${monthlyNet}/माह हाथ में आते हैं (प्रभावी दर: ${effPct}%)।`,
    chartTitle: "New बनाम Old Regime टैक्स",
    chartSub: "कुल देय वार्षिक टैक्स की तुलना",
    viewChart: "टैक्स चार्ट",
    viewTable: "टैक्स गणना लेजर",
    colMetric: "विवरण",
    colNew: "नई व्यवस्था",
    colOld: "पुरानी व्यवस्था",
    rowGross: "सालाना कुल आय",
    rowStdDed: "स्टैंडर्ड डिडक्शन",
    rowChapter6: "80C, 80D, HRA और NPS छूट",
    rowTaxable: "शुद्ध कर योग्य आय",
    rowBaseTax: "स्लैब टैक्स",
    rowCess: "स्वास्थ्य एवं शिक्षा सेस (4%)",
    rowFinalTax: "कुल देय टैक्स",
    tableInsightBanner: (winner, savings) =>
      savings > 0 ? `बेहतर विकल्प: ${winner} सालाना ${formatINR(savings)} बचाता है।` : "दोनों में टैक्स समान है।",
    waIntro: "*Dalal Investments* की ओर से आपकी *वित्त वर्ष 2026–27 इनकम टैक्स तुलना* नीचे प्रस्तुत है:",
    waGross: "सालाना कुल आय",
    waNewTax: "नई टैक्स व्यवस्था",
    waOldTax: "पुरानी टैक्स व्यवस्था",
    waSavings: "सालाना टैक्स बचत",
    waDisclaimer: "अस्वीकरण: गणना FY 2026–27 स्लैब और 4% सेस पर आधारित है। फाइलिंग से पहले अपने CA से जांच कराएं।",
    pdfTitle: "वित्त वर्ष 2026–27 इनकम टैक्स तुलना",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    incomeLabel: "વાર્ષિક કુલ આવક (Gross Income)",
    incomeTip: "કપાત પહેલા તમારો કુલ વાર્ષિક પગાર અથવા વ્યવસાયિક આવક.",
    taxpayerTypeLabel: "કરદાતા પ્રકાર",
    ageGroupLabel: "ઉંમર વર્ગ",
    deductionsHeader: "જૂની ટેક્સ વ્યવસ્થા છૂટ (Old Regime)",
    sec80cLabel: "કલમ 80C (ELSS / PPF / EPF)",
    sec80cTip: "મહત્તમ ₹1,50,000 પ્રતિ વર્ષ સુધીની છૂટ.",
    sec80dLabel: "કલમ 80D (હેલ્થ ઇન્શ્યોરન્સ)",
    sec80dTip: "પોતાના માટે ₹25,000 + વરિષ્ઠ માતા-પિતા માટે ₹50,000 સુધી.",
    hraHomeLabel: "HRA / હોમ લોન વ્યાજ (24b)",
    hraHomeTip: "વાર્ષિક HRA મુક્તિ અને હોમ લોન વ્યાજની કુલ રકમ.",
    nps80ccdLabel: "NPS રોકાણ (80CCD 1B)",
    nps80ccdTip: "જૂની વ્યવસ્થામાં ₹50,000 સુધી વધારાની છૂટ.",
    resultHeader: "નાણાકીય વર્ષ 2026–27 ટેક્સ સરખામણી",
    heroTitle: "વાર્ષિક ટેક્સ બચત",
    recommendedBadge: (winner) => `${winner} શ્રેષ્ઠ`,
    equalBadge: "બંનેમાં સમાન ટેક્સ",
    newRegimeTitle: "નવી ટેક્સ વ્યવસ્થા (Default)",
    newRegimeSub: "₹12L સુધી ટેક્સ-ફ્રી (પગારદાર ₹12.75L)",
    oldRegimeTitle: "જૂની ટેક્સ વ્યવસ્થા",
    oldRegimeSub: "80C, 80D, HRA અને NPS છૂટ સહિત",
    taxableIncomeLabel: "કરપાત્ર આવક",
    totalTaxLabel: "કુલ ટેક્સ (4% સેસ સહિત)",
    takeawaySentence: (gross, newTax, oldTax, savings, winner) =>
      savings !== "₹0"
        ? `${gross} આવક પર ${winner} ટેક્સ ઘટાડીને ${winner === "New Regime" ? newTax : oldTax} કરે છે — વાર્ષિક ${savings} ની બચત.`
        : `${gross} આવક પર બંને વ્યવસ્થામાં ટેક્સ જવાબદારી સમાન (${newTax}) છે.`,
    insightBreakevenTitle: "ટેક્સ વ્યવસ્થા નિર્ણય",
    insightBreakevenBody: (winner, newTax, oldTax, deds) =>
      winner === "New Regime"
        ? `${deds} ની છૂટ છતાં New Regime (${newTax}) Old Regime (${oldTax}) કરતાં શ્રેષ્ઠ છે.`
        : winner === "Old Regime"
        ? `તમારી ${deds} છૂટથી Old Regime (${oldTax}) માં New Regime (${newTax}) કરતાં ઓછો ટેક્સ આવે છે.`
        : "આ આવક અને છૂટ પર બંને વ્યવસ્થામાં ટેક્સ સમાન છે.",
    insightHeadroomTitle: "ELSS / NPS છૂટ ક્ષમતા",
    insightHeadroomBody: (rem80c, remNps) =>
      rem80c > 0 || remNps > 0
        ? `બાકી છૂટ મર્યાદા: 80C માં ${formatINRCompact(rem80c)} + NPS 80CCD(1B) માં ${formatINRCompact(remNps)}.`
        : "તમે ₹1.5L 80C અને ₹50k NPS ની સંપૂર્ણ મર્યાદા વાપરી લીધી છે.",
    insightInHandTitle: "માસિક ચોખ્ખી આવક",
    insightInHandBody: (monthlyNet, effPct) =>
      `શ્રેષ્ઠ વ્યવસ્થામાં ટેક્સ પછી ${monthlyNet}/માસ હાથમાં રહે છે (અસરકારક દર: ${effPct}%).`,
    chartTitle: "New વિ. Old Regime ટેક્સ",
    chartSub: "કુલ ભરવાપાત્ર વાર્ષિક ટેક્સની સરખામણી",
    viewChart: "ટેક્સ ચાર્ટ",
    viewTable: "ટેક્સ ગણતરી લેજર",
    colMetric: "વિગત",
    colNew: "નવી વ્યવસ્થા",
    colOld: "જૂની વ્યવસ્થા",
    rowGross: "વાર્ષિક કુલ આવક",
    rowStdDed: "સ્ટાન્ડર્ડ ડિડક્શન",
    rowChapter6: "80C, 80D, HRA અને NPS છૂટ",
    rowTaxable: "ચોખ્ખી કરપાત્ર આવક",
    rowBaseTax: "સ્લેબ ટેક્સ",
    rowCess: "હેલ્થ અને એજ્યુકેશન સેસ (4%)",
    rowFinalTax: "કુલ ભરવાપાત્ર ટેક્સ",
    tableInsightBanner: (winner, savings) =>
      savings > 0 ? `શ્રેષ્ઠ પસંદગી: ${winner} વાર્ષિક ${formatINR(savings)} બચાવે છે.` : "બંનેમાં ટેક્સ સમાન છે.",
    waIntro: "*Dalal Investments* તરફથી તમારી *નાણાકીય વર્ષ 2026–27 ઇન્કમ ટેક્સ સરખામણી* નીચે મુજબ છે:",
    waGross: "વાર્ષિક કુલ આવક",
    waNewTax: "નવી ટેક્સ વ્યવસ્થા",
    waOldTax: "જૂની ટેક્સ વ્યવસ્થા",
    waSavings: "વાર્ષિક ટેક્સ બચત",
    waDisclaimer: "સૂચના: ગણતરી FY 2026–27 સ્લેબ અને 4% સેસ મુજબ છે. ફાઇલિંગ પહેલા CA ની સલાહ લો.",
    pdfTitle: "નાણાકીય વર્ષ 2026–27 ઇન્કમ ટેક્સ સરખામણી",
  },
};

const TAXPAYER_OPTIONS = [
  { value: "salaried", label: "Salaried / Pensioner" },
  { value: "business", label: "Business / Self-Employed" },
];

const AGE_OPTIONS = [
  { value: "below60", label: "Below 60 Years" },
  { value: "senior", label: "Senior Citizen (60–79)" },
  { value: "supersenior", label: "Super Senior (80+)" },
];

const computeNewRegimeTax = (taxable) => {
  if (taxable <= 1200000) return 0;
  let tax = 0;
  if (taxable > 2400000) tax += (taxable - 2400000) * 0.3;
  if (taxable > 2000000) tax += (Math.min(taxable, 2400000) - 2000000) * 0.25;
  if (taxable > 1600000) tax += (Math.min(taxable, 2000000) - 1600000) * 0.2;
  if (taxable > 1200000) tax += (Math.min(taxable, 1600000) - 1200000) * 0.15;
  if (taxable > 800000) tax += (Math.min(taxable, 1200000) - 800000) * 0.1;
  if (taxable > 400000) tax += (Math.min(taxable, 800000) - 400000) * 0.05;
  const excessOver12L = taxable - 1200000;
  if (tax > excessOver12L) tax = excessOver12L;
  return Math.round(tax);
};

const computeOldRegimeTax = (taxable, ageGroup) => {
  const basicExempt = ageGroup === "supersenior" ? 500000 : ageGroup === "senior" ? 300000 : 250000;
  if (taxable <= 500000) return 0;
  let tax = 0;
  if (taxable > 1000000) tax += (taxable - 1000000) * 0.3;
  if (taxable > 500000) tax += (Math.min(taxable, 1000000) - 500000) * 0.2;
  if (taxable > basicExempt) tax += (Math.min(taxable, 500000) - basicExempt) * 0.05;
  return Math.round(tax);
};

const TaxEstimatorCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [grossIncome, setGrossIncome] = useState(1500000);
  const [taxpayerType, setTaxpayerType] = useState("salaried");
  const [ageGroup, setAgeGroup] = useState("below60");
  const [sec80C, setSec80C] = useState(150000);
  const [sec80D, setSec80D] = useState(25000);
  const [hraAndHomeLoan, setHraAndHomeLoan] = useState(0);
  const [nps80CCD, setNps80CCD] = useState(0);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const result = useMemo(() => {
    const gross = Math.max(0, Number(grossIncome) || 0);
    const newStdDed = taxpayerType === "salaried" ? Math.min(75000, gross) : 0;
    const newTaxable = Math.max(0, gross - newStdDed);
    const newBaseTax = computeNewRegimeTax(newTaxable);
    const newCess = Math.round(newBaseTax * 0.04);
    const newTotalTax = newBaseTax + newCess;

    const oldStdDed = taxpayerType === "salaried" ? Math.min(50000, gross) : 0;
    const capped80C = Math.min(150000, Math.max(0, Number(sec80C) || 0));
    const capped80D = Math.min(100000, Math.max(0, Number(sec80D) || 0));
    const cappedHraHome = Math.max(0, Number(hraAndHomeLoan) || 0);
    const cappedNps = Math.min(50000, Math.max(0, Number(nps80CCD) || 0));
    const totalOldDeductions = capped80C + capped80D + cappedHraHome + cappedNps;

    const oldTaxable = Math.max(0, gross - oldStdDed - totalOldDeductions);
    const oldBaseTax = computeOldRegimeTax(oldTaxable, ageGroup);
    const oldCess = Math.round(oldBaseTax * 0.04);
    const oldTotalTax = oldBaseTax + oldCess;

    const diff = oldTotalTax - newTotalTax;
    const winner = diff > 0 ? "New Regime" : diff < 0 ? "Old Regime" : "Equal";
    const netSavings = Math.abs(diff);

    const newEffectivePct = gross > 0 ? ((newTotalTax / gross) * 100).toFixed(1) : "0.0";
    const oldEffectivePct = gross > 0 ? ((oldTotalTax / gross) * 100).toFixed(1) : "0.0";
    const optimalTax = Math.min(newTotalTax, oldTotalTax);
    const optimalEffPct = gross > 0 ? ((optimalTax / gross) * 100).toFixed(1) : "0.0";
    const monthlyTakeHome = Math.round((gross - optimalTax) / 12);

    return {
      gross,
      newStdDed,
      newTaxable,
      newBaseTax,
      newCess,
      newTotalTax,
      newEffectivePct,
      oldStdDed,
      totalOldDeductions,
      oldTaxable,
      oldBaseTax,
      oldCess,
      oldTotalTax,
      oldEffectivePct,
      winner,
      netSavings,
      optimalTax,
      optimalEffPct,
      monthlyTakeHome,
      rem80c: Math.max(0, 150000 - capped80C),
      remNps: Math.max(0, 50000 - cappedNps),
      chartData: [
        { name: "New Regime", tax: newTotalTax, fill: "#0284c7" },
        { name: "Old Regime", tax: oldTotalTax, fill: "#4f46e5" },
      ],
    };
  }, [grossIncome, taxpayerType, ageGroup, sec80C, sec80D, hraAndHomeLoan, nps80CCD]);

  const takeHomePct =
    result.gross > 0 ? Math.min(100, Math.round(((result.gross - result.optimalTax) / result.gross) * 100)) : 100;
  const taxSharePct = 100 - takeHomePct;

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightBreakevenTitle,
        body: t.insightBreakevenBody(
          result.winner,
          formatINR(result.newTotalTax),
          formatINR(result.oldTotalTax),
          formatINRCompact(result.totalOldDeductions)
        ),
      },
      {
        icon: TrendingUp,
        title: t.insightHeadroomTitle,
        body: t.insightHeadroomBody(result.rem80c, result.remNps),
      },
      {
        icon: Wallet,
        title: t.insightInHandTitle,
        body: t.insightInHandBody(formatINR(result.monthlyTakeHome), result.optimalEffPct),
      },
    ],
    [t, result]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.gross),
        formatINR(result.newTotalTax),
        formatINR(result.oldTotalTax),
        formatINR(result.netSavings),
        result.winner
      ),
    [t, result]
  );

  useEffect(() => {
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• ${t.waGross}: *${formatINRCompact(result.gross)}*\n` +
      `• ${t.waNewTax}: *${formatINR(result.newTotalTax)}* (${result.newEffectivePct}%)\n` +
      `• ${t.waOldTax}: *${formatINR(result.oldTotalTax)}* (${result.oldEffectivePct}%)\n` +
      (result.netSavings > 0 ? `• *${t.waSavings} (${result.winner}): ${formatINR(result.netSavings)}/yr*\n\n` : "\n") +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const fullTable = {
      title: t.viewTable,
      headers: [t.colMetric, t.colNew, t.colOld],
      rows: [
        { cells: [t.rowGross, formatINR(result.gross), formatINR(result.gross)] },
        { cells: [t.rowStdDed, `-${formatINR(result.newStdDed)}`, `-${formatINR(result.oldStdDed)}`] },
        { cells: [t.rowChapter6, "₹0 (N/A)", `-${formatINR(result.totalOldDeductions)}`] },
        { highlight: true, cells: [t.rowTaxable, formatINR(result.newTaxable), formatINR(result.oldTaxable)] },
        { cells: [t.rowBaseTax, formatINR(result.newBaseTax), formatINR(result.oldBaseTax)] },
        { cells: [t.rowCess, formatINR(result.newCess), formatINR(result.oldCess)] },
        { highlight: true, cells: [t.rowFinalTax, formatINR(result.newTotalTax), formatINR(result.oldTotalTax)] },
      ],
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${formatINRCompact(result.gross)} Income • ${taxpayerType === "salaried" ? "Salaried" : "Business"}`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waGross, value: formatINRCompact(result.gross) },
        { label: t.taxpayerTypeLabel, value: taxpayerType === "salaried" ? "Salaried" : "Business" },
        { label: "New Std Ded.", value: formatINR(result.newStdDed) },
        { label: "Old Deductions", value: formatINR(result.totalOldDeductions + result.oldStdDed) },
      ],
      highlights: [
        { label: t.newRegimeTitle, sub: `${result.newEffectivePct}% effective`, value: formatINR(result.newTotalTax) },
        { label: t.oldRegimeTitle, sub: `${result.oldEffectivePct}% effective`, value: formatINR(result.oldTotalTax) },
        {
          label: result.netSavings > 0 ? `${t.waSavings} (${result.winner})` : t.equalBadge,
          sub: `Take-home: ${formatINR(result.monthlyTakeHome)}/mo`,
          value: result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr` : "₹0",
          isHero: true,
        },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, taxpayerType, result, advisoryInsights, takeawaySentence, t, onSummaryChange]);

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        title={result.netSavings > 0 ? `${t.recommendedBadge(result.winner)}` : t.equalBadge}
        heroValue={result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr` : formatINR(result.optimalTax)}
        kpis={[
          { label: t.colNew, value: formatINRCompact(result.newTotalTax) },
          { label: t.colOld, value: formatINRCompact(result.oldTotalTax) },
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
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                <CheckCircle2 size={12} />
                <span>{result.netSavings > 0 ? t.recommendedBadge(result.winner) : t.equalBadge}</span>
              </span>
            </div>

            <HeroResultBanner
              badgeIcon={Landmark}
              badgeText={result.netSavings > 0 ? `${t.heroTitle} (${result.winner})` : t.equalBadge}
              futureValue={result.netSavings}
              subtitleNote={takeawaySentence}
              kpis={[
                { label: t.colNew, value: formatINR(result.newTotalTax), sub: `${result.newEffectivePct}% effective` },
                { label: t.colOld, value: formatINR(result.oldTotalTax), sub: `${result.oldEffectivePct}% effective` },
                { label: "Take-Home", value: `${formatINR(result.monthlyTakeHome)}/mo`, sub: "Optimal post-tax" },
              ]}
              splitBar={{
                leftPct: takeHomePct,
                rightPct: taxSharePct,
                leftLabel: "Net Income",
                leftValue: formatINRCompact(result.gross - result.optimalTax),
                rightLabel: "Optimal Tax",
                rightValue: formatINRCompact(result.optimalTax),
              }}
            />

            {/* Editorial Hairline 2-Regime Strip */}
            <div className="grid grid-cols-2 divide-x divide-slate-200 dark:divide-white/[0.06] border-y border-slate-200 dark:border-white/[0.08] py-2.5 tabular-nums">
              <div className="pr-3 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 truncate">{t.newRegimeTitle}</span>
                  {result.winner === "New Regime" && <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-400/[0.12] text-sky-700 dark:text-sky-300">BEST</span>}
                </div>
                <div className="text-base sm:text-lg font-black text-slate-900 dark:text-zinc-100 mt-0.5">{formatINR(result.newTotalTax)}</div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">{t.taxableIncomeLabel}: {formatINRCompact(result.newTaxable)}</div>
              </div>
              <div className="pl-3 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 truncate">{t.oldRegimeTitle}</span>
                  {result.winner === "Old Regime" && <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300">BEST</span>}
                </div>
                <div className="text-base sm:text-lg font-black text-slate-900 dark:text-zinc-100 mt-0.5">{formatINR(result.oldTotalTax)}</div>
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">{t.taxableIncomeLabel}: {formatINRCompact(result.oldTaxable)}</div>
              </div>
            </div>
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="grid grid-cols-2 gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
              <div>
                <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">{t.taxpayerTypeLabel}</label>
                <CustomDropdown value={taxpayerType} options={TAXPAYER_OPTIONS} onChange={setTaxpayerType} />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">{t.ageGroupLabel}</label>
                <CustomDropdown value={ageGroup} options={AGE_OPTIONS} onChange={setAgeGroup} />
              </div>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.incomeLabel}
                tooltip={t.incomeTip}
                value={grossIncome}
                onChange={setGrossIncome}
                min={300000}
                max={10000000}
                sliderMax={5000000}
                step={25000}
                prefix="₹"
                quickChips={[
                  { label: "₹12.75L", value: 1275000 },
                  { label: "₹15L", value: 1500000 },
                  { label: "₹20L", value: 2000000 },
                  { label: "₹30L", value: 3000000 },
                  { label: "₹50L", value: 5000000 },
                ]}
              />

              <div className="pt-2.5 pb-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                  {t.deductionsHeader}
                </span>
              </div>

              <TactileSliderInput
                compact
                label={t.sec80cLabel}
                tooltip={t.sec80cTip}
                value={sec80C}
                onChange={setSec80C}
                min={0}
                max={150000}
                step={10000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹75k", value: 75000 },
                  { label: "₹1.5L", value: 150000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.sec80dLabel}
                tooltip={t.sec80dTip}
                value={sec80D}
                onChange={setSec80D}
                min={0}
                max={100000}
                step={5000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
                  { label: "₹75k", value: 75000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.hraHomeLabel}
                tooltip={t.hraHomeTip}
                value={hraAndHomeLoan}
                onChange={setHraAndHomeLoan}
                min={0}
                max={600000}
                step={10000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹1.5L", value: 150000 },
                  { label: "₹2L", value: 200000 },
                  { label: "₹3.5L", value: 350000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.nps80ccdLabel}
                tooltip={t.nps80ccdTip}
                value={nps80CCD}
                onChange={setNps80CCD}
                min={0}
                max={50000}
                step={5000}
                prefix="₹"
                quickChips={[
                  { label: "₹0", value: 0 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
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
                      <Bar dataKey="tax" name={t.totalTaxLabel} radius={[6, 6, 0, 0]} barSize={54}>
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
                    {t.tableInsightBanner(result.winner, result.netSavings)}
                  </div>
                  <table className="w-full text-left border-collapse text-[11px] sm:text-xs tabular-nums">
                    <thead className="bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-3">{t.colMetric}</th>
                        <th className="py-2 px-3 text-right text-sky-700 dark:text-sky-300 whitespace-nowrap">{t.colNew}</th>
                        <th className="py-2 px-3 text-right text-indigo-700 dark:text-indigo-300 whitespace-nowrap">{t.colOld}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowGross}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.gross)}</td>
                        <td className="py-2 px-3 text-right font-semibold dark:text-zinc-100">{formatINR(result.gross)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowStdDed}</td>
                        <td className="py-2 px-3 text-right text-sky-600 dark:text-sky-400">-{formatINR(result.newStdDed)}</td>
                        <td className="py-2 px-3 text-right text-indigo-600 dark:text-indigo-400">-{formatINR(result.oldStdDed)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowChapter6}</td>
                        <td className="py-2 px-3 text-right text-slate-400 dark:text-zinc-500">₹0 (N/A)</td>
                        <td className="py-2 px-3 text-right text-indigo-600 dark:text-indigo-400">-{formatINR(result.totalOldDeductions)}</td>
                      </tr>
                      <tr className="bg-slate-50 dark:bg-white/[0.025] font-bold">
                        <td className="py-2 px-3 text-slate-900 dark:text-zinc-100">{t.rowTaxable}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-100">{formatINR(result.newTaxable)}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-100">{formatINR(result.oldTaxable)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowBaseTax}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-200">{formatINR(result.newBaseTax)}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-200">{formatINR(result.oldBaseTax)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 px-3 text-slate-600 dark:text-zinc-300">{t.rowCess}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-200">{formatINR(result.newCess)}</td>
                        <td className="py-2 px-3 text-right dark:text-zinc-200">{formatINR(result.oldCess)}</td>
                      </tr>
                      <tr className="bg-sky-50/70 dark:bg-sky-400/[0.08] font-extrabold">
                        <td className="py-2.5 px-3 text-slate-900 dark:text-zinc-100">{t.rowFinalTax}</td>
                        <td className="py-2.5 px-3 text-right text-sky-700 dark:text-sky-300">{formatINR(result.newTotalTax)}</td>
                        <td className="py-2.5 px-3 text-right text-indigo-700 dark:text-indigo-300">{formatINR(result.oldTotalTax)}</td>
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

export default TaxEstimatorCalculator;
