import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  Wallet,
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
    addonHra: "HRA / Home Loan (24b)",
    addonNps: "NPS 80CCD(1B)",
    storyBadge: "FY 2026–27 Tax Story",
    storyHeadline: (winner) => `By choosing ${winner}, your annual tax savings are`,
    storyHeadlineEqual: "Both regimes result in identical annual tax of",
    heroTitle: "Annual Tax Savings",
    recommendedBadge: (winner) => `${winner} Optimal`,
    equalBadge: "Equal Tax in Both Regimes",
    newRegimeTitle: "New Tax Regime (Default)",
    newRegimeSub: "Tax-free up to ₹12L (₹12.75L salaried)",
    oldRegimeTitle: "Old Tax Regime",
    oldRegimeSub: "With 80C, 80D, HRA & NPS deductions",
    taxableIncomeLabel: "Taxable Income",
    totalTaxLabel: "Total Tax (incl. 4% Cess)",
    step1Tag: "Chapter 1 • New Regime (Default)",
    step1Title: "Simpler slabs with minimal paperwork",
    step1Desc: (stdDed, taxable, newTax, effPct) =>
      `After ${stdDed} standard deduction, taxable income is ${taxable} — total tax with 4% cess is ${newTax} (${effPct}% effective rate).`,
    step2Tag: "Chapter 2 • Old Regime (With Deductions)",
    step2Title: "Claiming your exemptions & investments",
    step2Desc: (stdDed, chap6, taxable, oldTax) =>
      `With ${stdDed} std. deduction plus ${chap6} under 80C/80D/HRA/NPS, taxable income drops to ${taxable} — total tax is ${oldTax}.`,
    step3Tag: "Chapter 3 • Optimal Take-Home",
    step3Title: "Final recommendation & monthly in-hand",
    step3DescWin: (winner, savings, monthlyNet, effPct) =>
      `${winner} is optimal, saving ${savings}/yr and leaving ${monthlyNet}/mo post-tax take-home (${effPct}% effective tax).`,
    step3DescTie: (tax, monthlyNet, effPct) =>
      `Both regimes cost ${tax}/yr, leaving ${monthlyNet}/mo post-tax take-home (${effPct}% effective tax).`,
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
    addonHra: "HRA / होम लोन (24b)",
    addonNps: "NPS 80CCD(1B)",
    storyBadge: "वित्त वर्ष 2026–27 टैक्स कहानी",
    storyHeadline: (winner) => `${winner} चुनने पर आपकी सालाना टैक्स बचत`,
    storyHeadlineEqual: "दोनों टैक्स व्यवस्थाओं में देय सालाना टैक्स समान है",
    heroTitle: "सालाना टैक्स बचत",
    recommendedBadge: (winner) => `${winner} बेहतर`,
    equalBadge: "दोनों में समान टैक्स",
    newRegimeTitle: "नई टैक्स व्यवस्था (Default)",
    newRegimeSub: "₹12L तक टैक्स-फ्री (सैलरी पर ₹12.75L)",
    oldRegimeTitle: "पुरानी टैक्स व्यवस्था",
    oldRegimeSub: "80C, 80D, HRA और NPS छूट सहित",
    taxableIncomeLabel: "कर योग्य आय",
    totalTaxLabel: "कुल टैक्स (4% सेस सहित)",
    step1Tag: "अध्याय 1 • नई व्यवस्था (Default)",
    step1Title: "बिना कागजी झंझट के सरल टैक्स स्लैब",
    step1Desc: (stdDed, taxable, newTax, effPct) =>
      `${stdDed} स्टैंडर्ड डिडक्शन के बाद कर योग्य आय ${taxable} है — 4% सेस सहित कुल टैक्स ${newTax} (${effPct}% प्रभावी दर)।`,
    step2Tag: "अध्याय 2 • पुरानी व्यवस्था (छूट सहित)",
    step2Title: "निवेश और टैक्स छूट का लाभ",
    step2Desc: (stdDed, chap6, taxable, oldTax) =>
      `${stdDed} स्टैंडर्ड डिडक्शन और 80C/80D/HRA/NPS में ${chap6} छूट के बाद कर योग्य आय ${taxable} होती है — कुल टैक्स ${oldTax}।`,
    step3Tag: "अध्याय 3 • बेहतर विकल्प और इन-हैंड",
    step3Title: "अंतिम सुझाव और मासिक शुद्ध आय",
    step3DescWin: (winner, savings, monthlyNet, effPct) =>
      `${winner} सबसे बेहतर है, जिससे सालाना ${savings} बचते हैं और हाथ में ${monthlyNet}/माह आते हैं (${effPct}% प्रभावी टैक्स)।`,
    step3DescTie: (tax, monthlyNet, effPct) =>
      `दोनों व्यवस्थाओं में टैक्स ${tax}/वर्ष है, जिससे हाथ में ${monthlyNet}/माह आते हैं (${effPct}% प्रभावी टैक्स)।`,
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
    addonHra: "HRA / હોમ લોન (24b)",
    addonNps: "NPS 80CCD(1B)",
    storyBadge: "નાણાકીય વર્ષ 2026–27 ટેક્સ વાર્તા",
    storyHeadline: (winner) => `${winner} પસંદ કરવાથી તમારી વાર્ષિક ટેક્સ બચત`,
    storyHeadlineEqual: "બંને ટેક્સ વ્યવસ્થામાં ભરવાપાત્ર વાર્ષિક ટેક્સ સમાન છે",
    heroTitle: "વાર્ષિક ટેક્સ બચત",
    recommendedBadge: (winner) => `${winner} શ્રેષ્ઠ`,
    equalBadge: "બંનેમાં સમાન ટેક્સ",
    newRegimeTitle: "નવી ટેક્સ વ્યવસ્થા (Default)",
    newRegimeSub: "₹12L સુધી ટેક્સ-ફ્રી (પગારદાર ₹12.75L)",
    oldRegimeTitle: "જૂની ટેક્સ વ્યવસ્થા",
    oldRegimeSub: "80C, 80D, HRA અને NPS છૂટ સહિત",
    taxableIncomeLabel: "કરપાત્ર આવક",
    totalTaxLabel: "કુલ ટેક્સ (4% સેસ સહિત)",
    step1Tag: "પ્રકરણ 1 • નવી વ્યવસ્થા (Default)",
    step1Title: "કાગળિયા વગરના સરળ ટેક્સ સ્લેબ",
    step1Desc: (stdDed, taxable, newTax, effPct) =>
      `${stdDed} સ્ટાન્ડર્ડ ડિડક્શન પછી કરપાત્ર આવક ${taxable} છે — 4% સેસ સહિત કુલ ટેક્સ ${newTax} (${effPct}% અસરકારક દર).`,
    step2Tag: "પ્રકરણ 2 • જૂની વ્યવસ્થા (છૂટ સહિત)",
    step2Title: "રોકાણ અને ટેક્સ છૂટનો લાભ",
    step2Desc: (stdDed, chap6, taxable, oldTax) =>
      `${stdDed} સ્ટાન્ડર્ડ ડિડક્શન અને 80C/80D/HRA/NPS માં ${chap6} છૂટ પછી કરપાત્ર આવક ${taxable} રહે છે — કુલ ટેક્સ ${oldTax}.`,
    step3Tag: "પ્રકરણ 3 • શ્રેષ્ઠ પસંદગી અને ઇન-હેન્ડ",
    step3Title: "અંતિમ ભલામણ અને માસિક ચોખ્ખી આવક",
    step3DescWin: (winner, savings, monthlyNet, effPct) =>
      `${winner} શ્રેષ્ઠ છે, જેનાથી વાર્ષિક ${savings} બચે છે અને હાથમાં ${monthlyNet}/માસ આવે છે (${effPct}% અસરકારક ટેક્સ).`,
    step3DescTie: (tax, monthlyNet, effPct) =>
      `બંને વ્યવસ્થામાં ટેક્સ ${tax}/વર્ષ છે, જેથી હાથમાં ${monthlyNet}/માસ આવે છે (${effPct}% અસરકારક ટેક્સ).`,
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
  const [showHraPanel, setShowHraPanel] = useState(false);
  const [showNpsPanel, setShowNpsPanel] = useState(false);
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

  const storyChapters = useMemo(
    () => [
      {
        tag: t.step1Tag,
        title: t.step1Title,
        amount: formatINR(result.newTotalTax),
        body: t.step1Desc(
          formatINRCompact(result.newStdDed),
          formatINRCompact(result.newTaxable),
          formatINR(result.newTotalTax),
          result.newEffectivePct
        ),
        dotClass: "bg-sky-500",
        tagClass: "text-sky-600 dark:text-sky-400",
        amountClass: "text-sky-600 dark:text-sky-400",
      },
      {
        tag: t.step2Tag,
        title: t.step2Title,
        amount: formatINR(result.oldTotalTax),
        body: t.step2Desc(
          formatINRCompact(result.oldStdDed),
          formatINRCompact(result.totalOldDeductions),
          formatINRCompact(result.oldTaxable),
          formatINR(result.oldTotalTax)
        ),
        dotClass: "bg-indigo-500",
        tagClass: "text-indigo-600 dark:text-indigo-400",
        amountClass: "text-indigo-600 dark:text-indigo-400",
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount: `${formatINR(result.monthlyTakeHome)}/mo`,
        body:
          result.netSavings > 0
            ? t.step3DescWin(
                result.winner,
                formatINR(result.netSavings),
                formatINR(result.monthlyTakeHome),
                result.optimalEffPct
              )
            : t.step3DescTie(
                formatINR(result.optimalTax),
                formatINR(result.monthlyTakeHome),
                result.optimalEffPct
              ),
        dotClass: "bg-emerald-500",
        tagClass: "text-emerald-600 dark:text-emerald-400",
        amountClass: "text-emerald-600 dark:text-emerald-400",
      },
    ],
    [t, result]
  );

  const unifiedStoryProof = useMemo(() => {
    const steps = [
      {
        label: t.newRegimeTitle,
        detail: `${formatINRCompact(result.gross)} gross − ${formatINRCompact(result.newStdDed)} std ded = ${formatINRCompact(result.newTaxable)} taxable`,
        value: formatINR(result.newTotalTax),
      },
      {
        label: t.oldRegimeTitle,
        detail: `${formatINRCompact(result.gross)} gross − ${formatINRCompact(result.oldStdDed)} std ded − ${formatINRCompact(result.totalOldDeductions)} (80C/D/HRA/NPS) = ${formatINRCompact(result.oldTaxable)} taxable`,
        value: formatINR(result.oldTotalTax),
      },
      {
        label: result.netSavings > 0 ? t.recommendedBadge(result.winner) : t.equalBadge,
        detail: `Optimal effective tax ${result.optimalEffPct}% • Net take-home ${formatINR(result.monthlyTakeHome)}/mo`,
        value: result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr saved` : formatINR(result.optimalTax),
      },
    ];

    return {
      title: t.storyBadge,
      resultValue: result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr` : formatINR(result.optimalTax),
      exactValue: `Post-tax take-home: ${formatINR(result.monthlyTakeHome)}/mo (${result.optimalEffPct}% effective tax)`,
      rule: `FY 2026–27 Slabs + 4% Cess • ${taxpayerType === "salaried" ? "Salaried (₹75k New / ₹50k Old Std Ded.)" : "Business / Non-Salaried"}`,
      steps,
      auditTable: {
        title: t.viewTable,
        headers: [t.colMetric, t.colNew, t.colOld],
        rows: [
          [t.rowGross, formatINR(result.gross), formatINR(result.gross)],
          [t.rowStdDed, `-${formatINR(result.newStdDed)}`, `-${formatINR(result.oldStdDed)}`],
          [t.rowChapter6, "₹0 (N/A)", `-${formatINR(result.totalOldDeductions)}`],
          [t.rowTaxable, formatINR(result.newTaxable), formatINR(result.oldTaxable)],
          [t.rowBaseTax, formatINR(result.newBaseTax), formatINR(result.oldBaseTax)],
          [t.rowCess, formatINR(result.newCess), formatINR(result.oldCess)],
          [t.rowFinalTax, formatINR(result.newTotalTax), formatINR(result.oldTotalTax)],
        ],
      },
    };
  }, [t, taxpayerType, result]);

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
      storyChapters: storyChapters.map(({ tag, title, amount, body }) => ({ tag, title, amount, body })),
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote:
        result.netSavings > 0
          ? `${result.winner} reduces annual tax by ${formatINR(result.netSavings)} (${result.optimalEffPct}% effective rate), delivering ${formatINR(result.monthlyTakeHome)}/mo take-home.`
          : `Both regimes produce equal tax of ${formatINR(result.optimalTax)}/yr (${result.optimalEffPct}% effective rate).`,
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      milestones: [],
      disclaimer: t.waDisclaimer,
    });
  }, [clientName, taxpayerType, result, advisoryInsights, takeawaySentence, storyChapters, unifiedStoryProof, t, onSummaryChange]);

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Regime Comparison", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Tax Computation Table", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <div>
          <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
            {t.taxpayerTypeLabel}
          </label>
          <CustomDropdown
            value={taxpayerType}
            options={TAXPAYER_OPTIONS}
            onChange={(val) => {
              setTaxpayerType(val);
              triggerRecalc();
            }}
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 block mb-1 truncate">
            {t.ageGroupLabel}
          </label>
          <CustomDropdown
            value={ageGroup}
            options={AGE_OPTIONS}
            onChange={(val) => {
              setAgeGroup(val);
              triggerRecalc();
            }}
          />
        </div>
      </div>

      <CleanSlider
        id="tax-gross-income"
        label={t.incomeLabel}
        value={grossIncome}
        min={300000}
        max={5000000}
        step={25000}
        prefix="₹"
        presets={[
          { label: "₹12.75L", value: 1275000 },
          { label: "₹15L", value: 1500000 },
          { label: "₹20L", value: 2000000 },
          { label: "₹30L", value: 3000000 },
          { label: "₹50L", value: 5000000 },
        ]}
        onChange={(val) => {
          setGrossIncome(val);
          triggerRecalc();
        }}
      />

      <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] space-y-4">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
          {t.deductionsHeader}
        </div>

        <CleanSlider
          id="tax-sec80c"
          label={t.sec80cLabel}
          value={sec80C}
          min={0}
          max={150000}
          step={10000}
          prefix="₹"
          presets={[
            { label: "₹0", value: 0 },
            { label: "₹75k", value: 75000 },
            { label: "₹1.5L", value: 150000 },
          ]}
          onChange={(val) => {
            setSec80C(val);
            triggerRecalc();
          }}
        />

        <CleanSlider
          id="tax-sec80d"
          label={t.sec80dLabel}
          value={sec80D}
          min={0}
          max={100000}
          step={5000}
          prefix="₹"
          presets={[
            { label: "₹0", value: 0 },
            { label: "₹25k", value: 25000 },
            { label: "₹50k", value: 50000 },
            { label: "₹75k", value: 75000 },
          ]}
          onChange={(val) => {
            setSec80D(val);
            triggerRecalc();
          }}
        />
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Additional Old Regime Deductions"}
        </div>

        <InlineToggleRow
          label={t.addonHra || "HRA / Home Loan (24b)"}
          description="Annual HRA exemption & self-occupied home loan interest"
          active={showHraPanel || hraAndHomeLoan > 0}
          onToggle={() => {
            if (showHraPanel || hraAndHomeLoan > 0) {
              setShowHraPanel(false);
              setHraAndHomeLoan(0);
            } else {
              setShowHraPanel(true);
              if (hraAndHomeLoan === 0) setHraAndHomeLoan(150000);
            }
            triggerRecalc();
          }}
        >
          <CleanSlider
            id="tax-hra-home"
            label={t.hraHomeLabel}
            value={hraAndHomeLoan}
            min={0}
            max={600000}
            step={10000}
            prefix="₹"
            presets={[
              { label: "₹1.5L", value: 150000 },
              { label: "₹2L", value: 200000 },
              { label: "₹3.5L", value: 350000 },
            ]}
            onChange={(val) => {
              setHraAndHomeLoan(val);
              triggerRecalc();
            }}
          />
        </InlineToggleRow>

        <InlineToggleRow
          label={t.addonNps || "NPS 80CCD(1B)"}
          description="Extra up to ₹50,000 deduction exclusive to Old Regime"
          active={showNpsPanel || nps80CCD > 0}
          onToggle={() => {
            if (showNpsPanel || nps80CCD > 0) {
              setShowNpsPanel(false);
              setNps80CCD(0);
            } else {
              setShowNpsPanel(true);
              if (nps80CCD === 0) setNps80CCD(50000);
            }
            triggerRecalc();
          }}
        >
          <CleanSlider
            id="tax-nps"
            label={t.nps80ccdLabel}
            value={nps80CCD}
            min={0}
            max={50000}
            step={5000}
            prefix="₹"
            presets={[
              { label: "₹25k", value: 25000 },
              { label: "₹50k", value: 50000 },
            ]}
            onChange={(val) => {
              setNps80CCD(val);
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
              <span>{result.netSavings > 0 ? t.recommendedBadge(result.winner) : t.equalBadge}</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr saved` : formatINR(result.optimalTax)}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {formatINR(result.monthlyTakeHome)}/mo net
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
                      {result.netSavings > 0 ? t.heroTitle : "Annual Tax Payable"}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 size={11} />
                      {result.netSavings > 0 ? t.recommendedBadge(result.winner) : t.equalBadge}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                      {result.netSavings > 0 ? `${formatINR(result.netSavings)}/yr` : formatINR(result.optimalTax)}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
                      ({result.optimalEffPct}% eff. tax)
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                    Estimated Monthly Take-Home: {formatINR(result.monthlyTakeHome)}/mo
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${takeHomePct}%` }}
                    />
                    <div
                      className="bg-amber-500 h-full transition-all duration-300"
                      style={{ width: `${taxSharePct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Net Income {takeHomePct}%
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">
                      Optimal Tax {taxSharePct}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.newRegimeTitle}</span>
                  <span className={`font-extrabold ${result.winner === "New Regime" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-700 dark:text-zinc-200"}`}>
                    {formatINR(result.newTotalTax)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.oldRegimeTitle}</span>
                  <span className={`font-extrabold ${result.winner === "Old Regime" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-700 dark:text-zinc-200"}`}>
                    {formatINR(result.oldTotalTax)}
                  </span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">Optimal Annual Tax</span>
                  <span className="font-black text-sky-700 dark:text-sky-300 text-sm">{formatINR(result.optimalTax)}</span>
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
                    <Bar dataKey="tax" name={t.totalTaxLabel} radius={[6, 6, 0, 0]} barSize={54}>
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
                {t.tableInsightBanner(result.winner, result.netSavings)}
              </div>
              <div className="border border-slate-200 dark:border-white/[0.08] rounded-xl overflow-hidden">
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

          <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            Illustrative calculation for investor education purposes only based on FY 2026–27 Indian Income Tax slabs (including 4% Health &amp; Education Cess). Consult a qualified tax professional before filing.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TaxEstimatorCalculator;
