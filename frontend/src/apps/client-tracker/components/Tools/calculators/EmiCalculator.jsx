import React, { useState, useMemo, useEffect } from "react";
import {
  CreditCard,
  CheckCircle2,
  Scale,
  X,
  Lightbulb,
  TrendingUp,
  Wallet,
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
import { calculateStepUpSip, formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TwoPlanSelectorDrawer,
  TwoPlanComparisonCards,
  AdvisoryInsightsGrid,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  MobileLiveSummaryStrip,
  useFloatingHeroPill,
  AddonTogglePill,
  StoryHeaderBar,
  StoryHeroSection,
  StoryChaptersTimeline,
  CalculationProofModal,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    storyBadge: "Your Loan & Interest Story",
    step1Tag: "Chapter 1 • Loan Commitment",
    step1Title: "Monthly EMI Outflow",
    step1Desc: (loanAmt, rate, yrs, emi) =>
      `A ${loanAmt} loan at ${rate}% p.a. over ${yrs} years (${yrs * 12} months) sets your EMI at ${emi}/mo.`,
    step2Tag: "Chapter 2 • Bank Interest Cost",
    step2Title: "Total Interest Paid Over Tenure",
    step2Desc: (burdPct, totalInterest, totalPay) =>
      `Interest adds +${burdPct}% (${totalInterest}) on top of principal, taking total repayment to ${totalPay}.`,
    step3Tag: "Chapter 3 • Interest Recovery Strategy",
    step3Title: "Parallel SIP & Debt-Free Crossover",
    step3Desc: (showSip, parallelSip, sipGain, pctRec, crossYr) =>
      showSip
        ? `A parallel ${parallelSip}/mo SIP earns ${sipGain} profit (${pctRec}% interest recovered)${crossYr ? ` and overtakes your loan balance by Year ${crossYr}` : ""}.`
        : "Enable Parallel 'Interest-Free Loan' SIP in the left panel to recover bank interest with compounding.",
    compareWinnerBadge: "Lower Interest",
    compareChartTitle: "Side-by-Side Remaining Loan Balance",
    loanAmountLabel: "Loan Principal Amount",
    loanAmountTip: "Total Home, Car, or Business loan principal borrowed.",
    interestRateLabel: "Bank Interest Rate (% p.a.)",
    interestRateTip: "Annual interest rate charged by your lender.",
    tenureLabel: "Loan Tenure",
    tenureTip: "Total loan repayment horizon in years.",
    sipOffsetToggle: "Parallel 'Interest-Free Loan' SIP",
    sipPctOfEmiLabel: "Parallel SIP (% of EMI)",
    sipPctOfEmiTip: "Percentage of EMI invested monthly into an equity SIP.",
    sipReturnLabel: "Expected SIP Return (% p.a.)",
    sipReturnTip: "Long-term equity mutual fund expected return.",
    resultHeader: "Loan EMI & Interest Recovery",
    heroTitle: "Monthly Loan EMI",
    principalLabel: "Principal",
    interestLabel: "Total Interest",
    totalPayableLabel: "Total Payable",
    sipProfitLabel: "SIP Profit",
    interestRecoveredBadge: (pct) =>
      pct >= 100 ? `${pct}% Interest Recovered — Effectively Interest-Free` : `${pct}% Interest Recovered via SIP`,
    takeawaySentence: (loanAmt, rate, yrs, emi, totalInterest, showSip, parallelSip, sipGain) =>
      showSip
        ? `On a ${loanAmt} loan (@ ${rate}%, ${yrs}Y), EMI is ${emi}/mo and interest is ${totalInterest}. Running a ${parallelSip}/mo SIP earns ${sipGain} profit — recovering your bank interest!`
        : `On a ${loanAmt} loan (@ ${rate}%, ${yrs}Y), monthly EMI is ${emi}/mo, with ${totalInterest} total interest paid.`,
    insightBurdenTitle: "Interest Burden",
    insightBurdenBody: (intPct, totalPay) =>
      `Bank interest adds +${intPct}% above principal, taking total repayment to ${totalPay}.`,
    insightCrossTitle: "Early Closure Crossover",
    insightCrossBody: (crossYr, showSip) =>
      showSip && crossYr
        ? `From Year ${crossYr}, your Parallel SIP corpus exceeds the remaining loan balance — enabling debt-free closure!`
        : "Enable or raise Parallel SIP % to cross your remaining loan balance early.",
    insightNetTitle: "Net Cost After SIP",
    insightNetBody: (pctRec, netCost) =>
      `SIP gains recover ${pctRec}% of bank interest (Net interest cost: ${netCost}).`,
    chartTitle: "Loan Paydown vs. Parallel SIP",
    chartSub: "Loan balance drops to zero while parallel SIP builds net wealth",
    legendLoanBal: "Remaining Loan",
    legendSipVal: "Parallel SIP Corpus",
    crossMarker: (yr) => `Yr ${yr}: Debt-Free Point`,
    viewChart: "Paydown Chart",
    viewTable: "Amortization Schedule",
    colPrincipalPaid: "Principal",
    colInterestPaid: "Interest",
    colLoanBal: "Loan Bal.",
    colSipBal: "SIP Corpus",
    tableInsightBanner: (yr, showSip) =>
      showSip && yr
        ? `Highlighted Row (Year ${yr}): Parallel SIP corpus surpasses remaining loan balance.`
        : "Tip: Interest dominates early EMI years; principal paydown accelerates later.",
    metricEmi: "Monthly EMI",
    metricInterest: "Total Bank Interest",
    metricTotalPay: "Total Loan Payable",
    metricSipCorpus: "Parallel SIP Corpus",
    verdictBetter: (planName, intSaved) =>
      `${planName} saves ${intSaved} in total bank interest over the loan tenure.`,
    waIntro: "Here is your personalized *Loan EMI & Interest-Recovery Plan* prepared by *Dalal Investments*:",
    waLoanAmt: "Loan Principal",
    waRate: "Rate & Tenure",
    waEmi: "Monthly EMI",
    waTotalInt: "Total Bank Interest",
    waTotalPay: "Total Payable",
    waSipBlock: (sipAmt, sipRet, sipGain, sipTotal) =>
      `\n2️⃣ *'Interest-Free Loan' Parallel SIP*\n• Parallel SIP: *${sipAmt}/mo* (@ ${sipRet}%)\n• SIP Profit: *+${sipGain}* | Final Corpus: *${sipTotal}*\n`,
    waDisclaimer:
      "Disclaimer: EMI is computed on a monthly reducing balance basis. Mutual Fund investments are subject to market risks.",
    pdfTitle: "Loan EMI & Parallel SIP Interest-Recovery Plan",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    storyBadge: "आपकी लोन और ब्याज रिकवरी स्टोरी",
    step1Tag: "अध्याय 1 • लोन प्रतिबद्धता",
    step1Title: "मासिक EMI भुगतान",
    step1Desc: (loanAmt, rate, yrs, emi) =>
      `${rate}% ब्याज दर पर ${yrs} वर्षों (${yrs * 12} महीनों) के लिए ${loanAmt} लोन की EMI ${emi}/माह है।`,
    step2Tag: "अध्याय 2 • बैंक ब्याज लागत",
    step2Title: "कुल देय ब्याज",
    step2Desc: (burdPct, totalInterest, totalPay) =>
      `ब्याज मूलधन पर +${burdPct}% (${totalInterest}) जोड़ता है, जिससे कुल भुगतान ${totalPay} हो जाता है।`,
    step3Tag: "अध्याय 3 • ब्याज रिकवरी रणनीति",
    step3Title: "समानांतर SIP और कर्ज-मुक्त बिंदु",
    step3Desc: (showSip, parallelSip, sipGain, pctRec, crossYr) =>
      showSip
        ? `${parallelSip}/माह की समानांतर SIP ${sipGain} मुनाफा बनाती है (${pctRec}% ब्याज की रिकवरी)${crossYr ? ` और वर्ष ${crossYr} में शेष लोन से आगे निकल जाती है` : ""}।`
        : "बैंक ब्याज की भरपाई के लिए बाईं ओर समानांतर SIP विकल्प चालू करें।",
    compareWinnerBadge: "कम ब्याज",
    compareChartTitle: "दोनों प्लान के शेष लोन की तुलना",
    loanAmountLabel: "लोन मूल राशि (Principal)",
    loanAmountTip: "होम, कार या बिजनेस लोन की कुल मूल राशि।",
    interestRateLabel: "बैंक ब्याज दर (% p.a.)",
    interestRateTip: "बैंक द्वारा ली जाने वाली वार्षिक ब्याज दर।",
    tenureLabel: "लोन अवधि",
    tenureTip: "लोन चुकाने की कुल अवधि (वर्षों में)।",
    sipOffsetToggle: "समानांतर 'ब्याज-मुक्त लोन' SIP जोड़ें",
    sipPctOfEmiLabel: "समानांतर SIP (EMI का %)",
    sipPctOfEmiTip: "EMI के साथ हर महीने इक्विटी SIP में निवेश किया जाने वाला प्रतिशत।",
    sipReturnLabel: "अनुमानित SIP रिटर्न (% p.a.)",
    sipReturnTip: "इक्विटी म्यूचुअल फंड का अनुमानित दीर्घकालिक रिटर्न।",
    resultHeader: "लोन EMI और ब्याज रिकवरी",
    heroTitle: "मासिक लोन EMI",
    principalLabel: "मूल राशि",
    interestLabel: "कुल ब्याज",
    totalPayableLabel: "कुल भुगतान",
    sipProfitLabel: "SIP मुनाफा",
    interestRecoveredBadge: (pct) =>
      pct >= 100 ? `${pct}% ब्याज रिकवरी — प्रभावी रूप से ब्याज-मुक्त लोन` : `SIP से ${pct}% ब्याज की रिकवरी`,
    takeawaySentence: (loanAmt, rate, yrs, emi, totalInterest, showSip, parallelSip, sipGain) =>
      showSip
        ? `${loanAmt} लोन (@ ${rate}%, ${yrs}Y) की EMI ${emi}/माह है और कुल ब्याज ${totalInterest} है। ${parallelSip}/माह की समानांतर SIP से ${sipGain} मुनाफा बनता है — जिससे ब्याज की भरपाई होती है!`
        : `${loanAmt} लोन (@ ${rate}%, ${yrs}Y) की मासिक EMI ${emi}/माह है और कुल ब्याज ${totalInterest} है।`,
    insightBurdenTitle: "ब्याज का बोझ",
    insightBurdenBody: (intPct, totalPay) =>
      `ब्याज मूलधन पर +${intPct}% अतिरिक्त जोड़ता है, जिससे कुल भुगतान ${totalPay} हो जाता है।`,
    insightCrossTitle: "जल्दी लोन समाप्ति बिंदु",
    insightCrossBody: (crossYr, showSip) =>
      showSip && crossYr
        ? `वर्ष ${crossYr} से आपका SIP फंड शेष लोन बैलेंस से अधिक हो जाता है — आप कभी भी कर्ज-मुक्त हो सकते हैं!`
        : "शेष लोन से पहले आगे निकलने के लिए समानांतर SIP % जोड़ें या बढ़ाएं।",
    insightNetTitle: "SIP के बाद शुद्ध लागत",
    insightNetBody: (pctRec, netCost) =>
      `SIP लाभ से ${pctRec}% बैंक ब्याज की रिकवरी होती है (शुद्ध ब्याज लागत: ${netCost})।`,
    chartTitle: "लोन भुगतान बनाम समानांतर SIP",
    chartSub: "लोन घटकर शून्य होता है जबकि SIP बड़ा फंड तैयार करती है",
    legendLoanBal: "शेष लोन",
    legendSipVal: "समानांतर SIP फंड",
    crossMarker: (yr) => `वर्ष ${yr}: कर्ज-मुक्त बिंदु`,
    viewChart: "पेडाउन चार्ट",
    viewTable: "वार्षिक तालिका",
    colPrincipalPaid: "मूलधन",
    colInterestPaid: "ब्याज",
    colLoanBal: "शेष लोन",
    colSipBal: "SIP फंड",
    tableInsightBanner: (yr, showSip) =>
      showSip && yr
        ? `हाइलाइटेड पंक्ति (वर्ष ${yr}): समानांतर SIP फंड शेष लोन से अधिक हो जाता है।`
        : "सुझाव: शुरुआती वर्षों में ब्याज अधिक होता है; बाद में मूलधन तेजी से घटता है।",
    metricEmi: "मासिक EMI",
    metricInterest: "कुल बैंक ब्याज",
    metricTotalPay: "कुल भुगतान",
    metricSipCorpus: "समानांतर SIP फंड",
    verdictBetter: (planName, intSaved) =>
      `${planName} पूरी अवधि में ${intSaved} कुल बैंक ब्याज बचाता है।`,
    waIntro: "*Dalal Investments* की ओर से आपकी *लोन EMI और ब्याज-रिकवरी योजना* नीचे प्रस्तुत है:",
    waLoanAmt: "लोन मूल राशि",
    waRate: "ब्याज दर और अवधि",
    waEmi: "मासिक EMI",
    waTotalInt: "कुल बैंक ब्याज",
    waTotalPay: "कुल भुगतान",
    waSipBlock: (sipAmt, sipRet, sipGain, sipTotal) =>
      `\n2️⃣ *'ब्याज-मुक्त लोन' समानांतर SIP*\n• समानांतर SIP: *${sipAmt}/माह* (@ ${sipRet}%)\n• SIP लाभ: *+${sipGain}* | कुल फंड: *${sipTotal}*\n`,
    waDisclaimer: "अस्वीकरण: EMI की गणना मासिक घटते बैलेंस के आधार पर है। म्यूचुअल फंड बाजार जोखिमों के अधीन हैं।",
    pdfTitle: "लोन EMI और समानांतर SIP ब्याज-रिकवरी योजना",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    storyBadge: "તમારી લોન અને વ્યાજ રિકવરી સ્ટોરી",
    step1Tag: "પ્રકરણ 1 • લોન પ્રતિબદ્ધતા",
    step1Title: "માસિક EMI ચુકવણી",
    step1Desc: (loanAmt, rate, yrs, emi) =>
      `${rate}% વ્યાજ દરે ${yrs} વર્ષ (${yrs * 12} મહિના) માટે ${loanAmt} લોનની EMI ${emi}/માસ થાય છે.`,
    step2Tag: "પ્રકરણ 2 • બેંક વ્યાજ ખર્ચ",
    step2Title: "કુલ ભરવાપાત્ર વ્યાજ",
    step2Desc: (burdPct, totalInterest, totalPay) =>
      `વ્યાજ મૂળધન પર +${burdPct}% (${totalInterest}) ઉમેરે છે, જેથી કુલ ચુકવણી ${totalPay} થાય છે.`,
    step3Tag: "પ્રકરણ 3 • વ્યાજ રિકવરી વ્યૂહરચના",
    step3Title: "સમાંતર SIP અને દેવા-મુક્ત બિંદુ",
    step3Desc: (showSip, parallelSip, sipGain, pctRec, crossYr) =>
      showSip
        ? `${parallelSip}/માસ ની સમાંતર SIP ${sipGain} નફો બનાવે છે (${pctRec}% વ્યાજ રિકવરી)${crossYr ? ` અને વર્ષ ${crossYr} માં બાકી લોનથી આગળ નીકળી જાય છે` : ""}.`
        : "બેંક વ્યાજની ભરપાઈ માટે ડાબી બાજુ સમાંતર SIP વિકલ્પ ચાલુ કરો.",
    compareWinnerBadge: "ઓછું વ્યાજ",
    compareChartTitle: "બંને પ્લાનના બાકી લોનની સરખામણી",
    loanAmountLabel: "લોન મૂળ રકમ (Principal)",
    loanAmountTip: "હોમ, કાર અથવા બિઝનેસ લોનની કુલ મૂળ રકમ.",
    interestRateLabel: "બેંક વ્યાજ દર (% p.a.)",
    interestRateTip: "બેંક દ્વારા લેવામાં આવતો વાર્ષિક વ્યાજ દર.",
    tenureLabel: "લોન સમયગાળો",
    tenureTip: "લોન ચૂકવવાનો કુલ સમયગાળો (વર્ષમાં).",
    sipOffsetToggle: "સમાંતર 'વ્યાજ-મુક્ત લોન' SIP ઉમેરો",
    sipPctOfEmiLabel: "સમાંતર SIP (EMI ના %)",
    sipPctOfEmiTip: "EMI સાથે દર મહિને ઇક્વિટી SIP માં રોકાતી ટકાવારી.",
    sipReturnLabel: "અંદાજિત SIP વળતર (% p.a.)",
    sipReturnTip: "ઇક્વિટી મ્યુચ્યુઅલ ફંડનું અંદાજિત લાંબા ગાળાનું વળતર.",
    resultHeader: "લોન EMI અને વ્યાજ રિકવરી",
    heroTitle: "માસિક લોન EMI",
    principalLabel: "મૂળ રકમ",
    interestLabel: "કુલ વ્યાજ",
    totalPayableLabel: "કુલ ચુકવણી",
    sipProfitLabel: "SIP નફો",
    interestRecoveredBadge: (pct) =>
      pct >= 100 ? `${pct}% વ્યાજ રિકવરી — અસરકારક રીતે વ્યાજ-મુક્ત લોન` : `SIP થી ${pct}% વ્યાજની રિકવરી`,
    takeawaySentence: (loanAmt, rate, yrs, emi, totalInterest, showSip, parallelSip, sipGain) =>
      showSip
        ? `${loanAmt} લોન (@ ${rate}%, ${yrs}Y) ની EMI ${emi}/માસ છે અને કુલ વ્યાજ ${totalInterest} છે. ${parallelSip}/માસ ની સમાંતર SIP થી ${sipGain} નફો થાય છે — જે વ્યાજની ભરપાઈ કરે છે!`
        : `${loanAmt} લોન (@ ${rate}%, ${yrs}Y) ની માસિક EMI ${emi}/માસ છે અને કુલ વ્યાજ ${totalInterest} છે.`,
    insightBurdenTitle: "વ્યાજનો ભાર",
    insightBurdenBody: (intPct, totalPay) =>
      `વ્યાજ મૂળધન પર +${intPct}% વધારો કરે છે, જેથી કુલ ચુકવણી ${totalPay} થાય છે.`,
    insightCrossTitle: "વહેલી લોન પૂર્ણતા બિંદુ",
    insightCrossBody: (crossYr, showSip) =>
      showSip && crossYr
        ? `વર્ષ ${crossYr} થી તમારું SIP ફંડ બાકી લોન બેલેન્સ કરતાં વધી જાય છે — તમે ગમે ત્યારે દેવા-મુક્ત થઈ શકો!`
        : "બાકી લોનથી આગળ નીકળવા સમાંતર SIP % ઉમેરો અથવા વધારો.",
    insightNetTitle: "SIP પછી ચોખ્ખી કિંમત",
    insightNetBody: (pctRec, netCost) =>
      `SIP નફાથી ${pctRec}% બેંક વ્યાજની રિકવરી થાય છે (ચોખ્ખો વ્યાજ ખર્ચ: ${netCost}).`,
    chartTitle: "લોન ચુકવણી વિ. સમાંતર SIP",
    chartSub: "લોન ઘટીને શૂન્ય થાય છે જ્યારે SIP મોટું ફંડ બનાવે છે",
    legendLoanBal: "બાકી લોન",
    legendSipVal: "સમાંતર SIP ફંડ",
    crossMarker: (yr) => `વર્ષ ${yr}: દેવા-મુક્ત બિંદુ`,
    viewChart: "પેડાઉન ચાર્ટ",
    viewTable: "વાર્ષિક કોષ્ટક",
    colPrincipalPaid: "મૂળધન",
    colInterestPaid: "વ્યાજ",
    colLoanBal: "બાકી લોન",
    colSipBal: "SIP ફંડ",
    tableInsightBanner: (yr, showSip) =>
      showSip && yr
        ? `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): સમાંતર SIP ફંડ બાકી લોન કરતાં વધી જાય છે.`
        : "ટિપ: શરૂઆતના વર્ષોમાં વ્યાજ વધુ હોય છે; પાછળથી મૂળધન ઝડપથી ઘટે છે.",
    metricEmi: "માસિક EMI",
    metricInterest: "કુલ બેંક વ્યાજ",
    metricTotalPay: "કુલ ચુકવણી",
    metricSipCorpus: "સમાંતર SIP ફંડ",
    verdictBetter: (planName, intSaved) =>
      `${planName} સમગ્ર સમયગાળામાં ${intSaved} કુલ બેંક વ્યાજ બચાવે છે.`,
    waIntro: "*Dalal Investments* તરફથી તમારી *લોન EMI અને વ્યાજ-રિકવરી યોજના* નીચે મુજબ છે:",
    waLoanAmt: "લોન મૂળ રકમ",
    waRate: "વ્યાજ દર અને સમયગાળો",
    waEmi: "માસિક EMI",
    waTotalInt: "કુલ બેંક વ્યાજ",
    waTotalPay: "કુલ ચુકવણી",
    waSipBlock: (sipAmt, sipRet, sipGain, sipTotal) =>
      `\n2️⃣ *'વ્યાજ-મુક્ત લોન' સમાંતર SIP*\n• સમાંતર SIP: *${sipAmt}/માસ* (@ ${sipRet}%)\n• SIP નફો: *+${sipGain}* | કુલ ફંડ: *${sipTotal}*\n`,
    waDisclaimer: "સૂચના: EMI ની ગણતરી માસિક ઘટતા બેલેન્સ મુજબ છે. મ્યુચ્યુઅલ ફંડ બજારના જોખમોને આધીન છે.",
    pdfTitle: "લોન EMI અને સમાંતર SIP વ્યાજ-રિકવરી યોજના",
  },
};

const DEFAULT_PLAN_1 = {
  loanAmount: 5000000,
  interestRate: 8.75,
  tenureYears: 20,
  showSipOffset: true,
  sipPctOfEmi: 20,
  sipReturnPct: 12,
};

const DEFAULT_PLAN_2 = { ...DEFAULT_PLAN_1, tenureYears: 15, interestRate: 8.5 };

function evaluateLoanPlan(plan) {
  const P = Math.max(50000, Number(plan.loanAmount) || 500000);
  const annualR = Math.max(0.1, Number(plan.interestRate) || 8.5);
  const r = annualR / 100 / 12;
  const yrs = Math.max(1, Number(plan.tenureYears) || 1);
  const n = yrs * 12;

  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - P);

  const parallelMonthlySip = Math.round((emi * (Number(plan.sipPctOfEmi) || 0)) / 100 / 100) * 100;
  const sipSim = calculateStepUpSip({
    monthlySip: parallelMonthlySip,
    annualReturnPct: Number(plan.sipReturnPct) || 12,
    years: yrs,
    stepUpPct: 0,
  });

  const interestRecoveredPct =
    totalInterest > 0 ? Math.round((sipSim.wealthGained / totalInterest) * 100) : 100;
  const interestBurdenPct = P > 0 ? Math.round((totalInterest / P) * 100) : 0;
  const netInterestCost = Math.round(totalInterest - (plan.showSipOffset ? sipSim.wealthGained : 0));

  let remainingBal = P;
  let crossoverYear = null;
  const yearlySchedule = [];

  for (let yr = 1; yr <= yrs; yr++) {
    let yrPrincipal = 0;
    let yrInterest = 0;
    for (let m = 1; m <= 12; m++) {
      const interestForMonth = remainingBal * r;
      const principalForMonth = Math.min(remainingBal, emi - interestForMonth);
      remainingBal = Math.max(0, remainingBal - principalForMonth);
      yrPrincipal += principalForMonth;
      yrInterest += interestForMonth;
    }
    const sipRow = sipSim.yearlySchedule[yr - 1];
    const sipCorpus = sipRow ? sipRow.endBalance : 0;
    if (plan.showSipOffset && crossoverYear === null && sipCorpus >= remainingBal) {
      crossoverYear = yr;
    }

    yearlySchedule.push({
      year: yr,
      principalPaid: Math.round(yrPrincipal),
      interestPaid: Math.round(yrInterest),
      endingLoanBalance: Math.round(remainingBal),
      sipCorpus,
    });
  }

  return {
    loanAmount: Math.round(P),
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
    parallelMonthlySip,
    sipProfitGained: sipSim.wealthGained,
    sipFinalCorpus: sipSim.futureValue,
    interestRecoveredPct,
    interestBurdenPct,
    netInterestCost,
    crossoverYear,
    yearlySchedule,
  };
}

const CustomEmiTooltip = ({ active, payload, t, showSipOffset, isCompareMode }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="font-bold text-slate-900 dark:text-zinc-100 border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        {t.yrShort} {row.year}
      </div>
      <div className="space-y-1.5 tabular-nums">
        {isCompareMode ? (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-indigo-600 font-semibold">{t.plan1Label}:</span>
              <span className="font-extrabold text-indigo-600">{formatINRCompact(row.plan1Bal)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-sky-600 font-semibold">{t.plan2Label}:</span>
              <span className="font-extrabold text-sky-600">{formatINRCompact(row.plan2Bal)}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between gap-3">
              <span className="text-amber-600 font-semibold">{t.legendLoanBal}:</span>
              <span className="font-bold text-amber-600">{formatINRCompact(row.endingLoanBalance)}</span>
            </div>
            {showSipOffset && (
              <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
                <span className="text-sky-600 font-bold">{t.legendSipVal}:</span>
                <span className="font-extrabold text-sky-600">{formatINRCompact(row.sipCorpus)}</span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const EmiCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [isCompareMode, setIsCompareMode] = useState(false);
  const [activePlanSlot, setActivePlanSlot] = useState(1);
  const [plan1, setPlan1] = useState(DEFAULT_PLAN_1);
  const [plan2, setPlan2] = useState(DEFAULT_PLAN_2);
  const [showStoryMathModal, setShowStoryMathModal] = useState(false);

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const updateCurrentPlan = (patch) => {
    if (isCompareMode && activePlanSlot === 2) setPlan2((prev) => ({ ...prev, ...patch }));
    else setPlan1((prev) => ({ ...prev, ...patch }));
  };

  const result1 = useMemo(() => evaluateLoanPlan(plan1), [plan1]);
  const result2 = useMemo(() => evaluateLoanPlan(plan2), [plan2]);

  const result = isCompareMode && activePlanSlot === 2 ? result2 : result1;
  const activePlanObj = isCompareMode && activePlanSlot === 2 ? plan2 : plan1;
  const { loanAmount, interestRate, tenureYears, showSipOffset, sipPctOfEmi, sipReturnPct } = activePlanObj;

  const principalPct =
    result.totalPayable > 0 ? Math.min(100, Math.round((result.loanAmount / result.totalPayable) * 100)) : 100;
  const interestPct = 100 - principalPct;

  const twoPlanChartData = useMemo(() => {
    if (!isCompareMode) return [];
    const maxLen = Math.max(result1.yearlySchedule.length, result2.yearlySchedule.length);
    return Array.from({ length: maxLen }, (_, idx) => ({
      year: idx + 1,
      plan1Bal: result1.yearlySchedule[idx]?.endingLoanBalance ?? 0,
      plan2Bal: result2.yearlySchedule[idx]?.endingLoanBalance ?? 0,
    }));
  }, [isCompareMode, result1, result2]);

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightBurdenTitle,
        body: t.insightBurdenBody(result.interestBurdenPct, formatINRCompact(result.totalPayable)),
      },
      {
        icon: TrendingUp,
        title: t.insightCrossTitle,
        body: t.insightCrossBody(result.crossoverYear, showSipOffset),
      },
      {
        icon: Wallet,
        title: t.insightNetTitle,
        body: t.insightNetBody(
          showSipOffset ? result.interestRecoveredPct : 0,
          result.netInterestCost <= 0
            ? `+${formatINRCompact(Math.abs(result.netInterestCost))} Net Gain`
            : formatINRCompact(result.netInterestCost)
        ),
      },
    ],
    [t, result, showSipOffset]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.loanAmount),
        interestRate,
        tenureYears,
        formatINR(result.emi),
        formatINRCompact(result.totalInterest),
        showSipOffset,
        formatINR(result.parallelMonthlySip),
        formatINRCompact(result.sipProfitGained)
      ),
    [t, result, interestRate, tenureYears, showSipOffset]
  );

  const unifiedStoryProof = useMemo(() => {
    const steps = [
      {
        label: "Loan Principal Borrowed",
        detail: `${tenureYears} years (${tenureYears * 12} monthly installments) @ ${interestRate}% p.a.`,
        value: formatINR(result.loanAmount),
      },
      {
        label: "Monthly EMI (Reducing Balance)",
        detail: `Each month, interest is charged only on remaining balance; rest reduces principal`,
        value: `${formatINR(result.emi)}/mo`,
      },
      {
        label: "Total Bank Interest Over Tenure",
        detail: `(${formatINR(result.emi)} × ${tenureYears * 12} months) − ${formatINR(result.loanAmount)} principal`,
        value: formatINR(result.totalInterest),
      },
      {
        label: "Total Loan Repayment (Principal + Interest)",
        detail: `${formatINR(result.loanAmount)} + ${formatINR(result.totalInterest)}`,
        value: formatINR(result.totalPayable),
      },
      ...(showSipOffset
        ? [
            {
              label: `Parallel 'Interest-Free' SIP (${sipPctOfEmi}% of EMI @ ${sipReturnPct}% p.a.)`,
              detail: `Investing ${formatINR(result.parallelMonthlySip)}/mo builds ${formatINR(
                result.sipFinalCorpus
              )} (${formatINR(result.sipProfitGained)} profit)`,
              value: `+${formatINR(result.sipProfitGained)} Profit`,
            },
            {
              label: "Net Effective Interest After SIP Recovery",
              detail: `${formatINR(result.totalInterest)} bank interest − ${formatINR(result.sipProfitGained)} SIP profit`,
              value:
                result.netInterestCost <= 0
                  ? `+${formatINR(Math.abs(result.netInterestCost))} Net Gain`
                  : formatINR(result.netInterestCost),
            },
          ]
        : []),
    ];

    const auditTable = {
      title: `Year-by-Year Amortization${showSipOffset ? " & SIP Offset" : ""} Ledger`,
      headers: [
        "Year",
        "Principal Paid",
        "Interest Paid",
        "Ending Loan Bal.",
        ...(showSipOffset ? ["Parallel SIP"] : []),
      ],
      rows: result.yearlySchedule.map((r) => [
        `Yr ${r.year}`,
        formatINRCompact(r.principalPaid),
        formatINRCompact(r.interestPaid),
        formatINRCompact(r.endingLoanBalance),
        ...(showSipOffset ? [formatINRCompact(r.sipCorpus)] : []),
      ]),
    };

    return {
      title: `Simple Loan Arithmetic (${formatINRCompact(result.loanAmount)} @ ${interestRate}%)`,
      resultValue: `${formatINR(result.emi)}/mo`,
      exactValue: `Total Payable: ${formatINRCompact(result.totalPayable)} (Int: ${formatINRCompact(result.totalInterest)})`,
      rule: "On a reducing balance loan, early EMIs pay mostly interest and later EMIs pay mostly principal. Running a parallel SIP turns bank interest into net wealth.",
      steps,
      auditTable,
    };
  }, [result, interestRate, tenureYears, showSipOffset, sipPctOfEmi, sipReturnPct]);

  const intDiffTop = result2.totalInterest - result1.totalInterest;
  const plan1SummaryTop = `${formatINRCompact(plan1.loanAmount)} @ ${plan1.interestRate}% • ${plan1.tenureYears}y`;
  const plan2SummaryTop = `${formatINRCompact(plan2.loanAmount)} @ ${plan2.interestRate}% • ${plan2.tenureYears}y`;

  useEffect(() => {
    const storyChapters = isCompareMode
      ? [
          {
            tag: "Plan 1 • Baseline",
            title: "Monthly EMI & Total Interest",
            amount: `${formatINR(result1.emi)}/mo`,
            body: `${plan1SummaryTop} • Total Interest ${formatINRCompact(result1.totalInterest)}`,
          },
          {
            tag: "Plan 2 • Alternative",
            title: "Monthly EMI & Total Interest",
            amount: `${formatINR(result2.emi)}/mo`,
            body: `${plan2SummaryTop} • Total Interest ${formatINRCompact(result2.totalInterest)}`,
          },
          {
            tag: "Interest Savings",
            title: intDiffTop <= 0 ? "Plan 2 Saves" : "Plan 1 Saves",
            amount: formatINRCompact(Math.abs(intDiffTop)),
            body:
              intDiffTop === 0
                ? "Identical total bank interest across both loans."
                : `Saves ${formatINRCompact(Math.abs(intDiffTop))} in total bank interest over the tenure.`,
          },
        ]
      : [
          {
            tag: t.step1Tag,
            title: t.step1Title,
            amount: `${formatINR(result.emi)}/mo`,
            body: t.step1Desc(
              formatINRCompact(result.loanAmount),
              interestRate,
              tenureYears,
              formatINR(result.emi)
            ),
          },
          {
            tag: t.step2Tag,
            title: t.step2Title,
            amount: formatINRCompact(result.totalInterest),
            amountClass: "text-amber-600 dark:text-amber-400",
            body: t.step2Desc(
              result.interestBurdenPct,
              formatINRCompact(result.totalInterest),
              formatINRCompact(result.totalPayable)
            ),
          },
          {
            tag: t.step3Tag,
            title: t.step3Title,
            amount: showSipOffset
              ? `+${formatINRCompact(result.sipProfitGained)}`
              : formatINRCompact(result.totalPayable),
            body: t.step3Desc(
              showSipOffset,
              formatINR(result.parallelMonthlySip),
              formatINRCompact(result.sipProfitGained),
              result.interestRecoveredPct,
              result.crossoverYear
            ),
          },
        ];

    const sipTextBlock = showSipOffset
      ? t.waSipBlock(
          formatINR(result.parallelMonthlySip),
          sipReturnPct,
          formatINRCompact(result.sipProfitGained),
          formatINRCompact(result.sipFinalCorpus)
        )
      : "";

    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• ${t.waLoanAmt}: *${formatINRCompact(result.loanAmount)}*\n` +
      `• ${t.waRate}: *${interestRate}% p.a.* • *${tenureYears} ${t.yearsUnit}*\n` +
      `• *${t.waEmi}: ${formatINR(result.emi)}/mo*\n` +
      `• ${t.waTotalInt}: *${formatINRCompact(result.totalInterest)}* | ${t.waTotalPay}: *${formatINRCompact(result.totalPayable)}*\n` +
      sipTextBlock +
      `\n${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const step = tenureYears <= 5 ? 1 : tenureYears <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % step === 0 || r.year === tenureYears)
      .map((r) => ({
        year: r.year,
        sip: `${formatINR(result.emi)}/mo`,
        invested: formatINRCompact(r.endingLoanBalance),
        profit: showSipOffset ? formatINRCompact(r.sipCorpus) : formatINRCompact(r.interestPaid),
        total: formatINRCompact(r.endingLoanBalance),
      }));

    const fullTable = {
      title: `${t.viewTable} (${tenureYears} ${t.yearsUnit})`,
      headers: [
        t.colYear,
        t.colPrincipalPaid,
        t.colInterestPaid,
        t.colLoanBal,
        ...(showSipOffset ? [t.colSipBal] : []),
      ],
      rows: result.yearlySchedule.map((row) => ({
        highlight: showSipOffset && row.year === result.crossoverYear,
        cells: [
          `${t.yrShort} ${row.year}${showSipOffset && row.year === result.crossoverYear ? " ★" : ""}`,
          formatINRCompact(row.principalPaid),
          formatINRCompact(row.interestPaid),
          formatINRCompact(row.endingLoanBalance),
          ...(showSipOffset ? [formatINRCompact(row.sipCorpus)] : []),
        ],
      })),
    };

    onSummaryChange({
      title: isCompareMode ? "Loan Plan Comparison Illustration" : t.pdfTitle,
      subtitle: `${formatINRCompact(result.loanAmount)} @ ${interestRate}% • ${tenureYears} ${t.yearsUnit}`,
      takeaway: takeawaySentence,
      storyChapters,
      mathBreakdownSteps: unifiedStoryProof.steps,
      whatsappText: text,
      assumptions: [
        { label: t.waLoanAmt, value: formatINRCompact(result.loanAmount) },
        { label: "Rate & Tenure", value: `${interestRate}% • ${tenureYears}y` },
        { label: t.waEmi, value: `${formatINR(result.emi)}/mo` },
        { label: "Parallel SIP", value: showSipOffset ? `${formatINR(result.parallelMonthlySip)}/mo` : "Off" },
      ],
      highlights: [
        { label: t.interestLabel, sub: `${result.interestBurdenPct}% above principal`, value: formatINRCompact(result.totalInterest) },
        {
          label: showSipOffset ? t.sipProfitLabel : t.totalPayableLabel,
          sub: showSipOffset ? `${result.interestRecoveredPct}% interest recovered` : "Principal + Interest",
          value: showSipOffset ? `+${formatINRCompact(result.sipProfitGained)}` : formatINRCompact(result.totalPayable),
        },
        { label: t.heroTitle, sub: `${tenureYears * 12} monthly EMIs`, value: `${formatINR(result.emi)} / mo`, isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: isCompareMode
        ? {
            mode: "compare",
            data: twoPlanChartData.map((r) => ({
              year: r.year,
              plan1Corpus: r.plan1Bal,
              plan2Corpus: r.plan2Bal,
            })),
            showFd: false,
            crossoverYear: null,
            labels: {
              chartTitle: t.compareChartTitle,
              plan1: t.plan1Label,
              plan2: t.plan2Label,
            },
          }
        : {
            mode: "standard",
            data: result.yearlySchedule.map((r) => ({
              ...r,
              endBalance: showSipOffset ? r.sipCorpus : r.endingLoanBalance,
              totalInvested: r.endingLoanBalance,
            })),
            showFd: false,
            crossoverYear: result.crossoverYear,
            labels: {
              chartTitle: t.chartTitle,
              total: showSipOffset ? t.legendSipVal : t.legendLoanBal,
              invested: t.legendLoanBal,
            },
          },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, interestRate, tenureYears, showSipOffset, sipReturnPct, result,
    result1, result2, isCompareMode, intDiffTop, plan1SummaryTop, plan2SummaryTop,
    twoPlanChartData, advisoryInsights, takeawaySentence, unifiedStoryProof, t, onSummaryChange,
  ]);

  const chartLegends = isCompareMode
    ? [
        { label: t.plan1Label, textClass: "text-indigo-600", dotClass: "bg-indigo-600" },
        { label: t.plan2Label, textClass: "text-sky-600", dotClass: "bg-sky-600" },
      ]
    : [
        ...(showSipOffset ? [{ label: t.legendSipVal, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" }] : []),
        { label: t.legendLoanBal, textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
      ];

  const plan1Summary = `${formatINRCompact(plan1.loanAmount)} @ ${plan1.interestRate}% • ${plan1.tenureYears}y`;
  const plan2Summary = `${formatINRCompact(plan2.loanAmount)} @ ${plan2.interestRate}% • ${plan2.tenureYears}y`;
  const intDiff = result2.totalInterest - result1.totalInterest;

  const compareRows = [
    { label: t.metricEmi, v1: `${formatINR(result1.emi)}/mo`, v2: `${formatINR(result2.emi)}/mo`, diff: null },
    {
      label: t.metricInterest,
      v1: formatINRCompact(result1.totalInterest),
      v2: formatINRCompact(result2.totalInterest),
      diff: intDiff === 0 ? "—" : `${intDiff > 0 ? "+" : "-"}${formatINRCompact(Math.abs(intDiff))}`,
      diffClass: intDiff <= 0 ? "text-emerald-700 dark:text-emerald-300 font-extrabold" : "text-amber-600 font-bold",
      highlight: true,
    },
    { label: t.metricTotalPay, v1: formatINRCompact(result1.totalPayable), v2: formatINRCompact(result2.totalPayable), diff: null },
    { label: t.metricSipCorpus, v1: formatINRCompact(result1.sipFinalCorpus), v2: formatINRCompact(result2.sipFinalCorpus), diff: null },
  ];

  const renderCompareBtn = () => (
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-white/[0.08]">
      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 truncate">
        EMI: {formatINR(result.emi)}/mo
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
      <CalculationProofModal
        proof={showStoryMathModal ? unifiedStoryProof : null}
        onClose={() => setShowStoryMathModal(false)}
      />

      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        isCompareMode={isCompareMode}
        compareLeft={{ label: "Plan 1 EMI", value: `${formatINR(result1.emi)}/mo` }}
        compareRight={{ label: "Plan 2 EMI", value: `${formatINR(result2.emi)}/mo` }}
        title={`${t.heroTitle} (${tenureYears} ${t.yearsUnit})`}
        heroValue={`${formatINR(result.emi)}/mo`}
        kpis={[
          { label: t.interestLabel, value: formatINRCompact(result.totalInterest) },
          {
            label: showSipOffset ? t.sipProfitLabel : t.totalPayableLabel,
            value: showSipOffset ? `+${formatINRCompact(result.sipProfitGained)}` : formatINRCompact(result.totalPayable),
            labelClass: "text-emerald-600 dark:text-emerald-400",
            valueClass: "text-emerald-600 dark:text-emerald-400 font-extrabold",
          },
        ]}
      />

      <div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-y-5 xl:gap-x-8 items-start">
          {/* STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:sticky xl:top-24 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            {renderCompareBtn()}

            <MobileLiveSummaryStrip
              onScrollToBreakdown={scrollToHero}
              isCompareMode={isCompareMode}
              compareLeft={{ label: "Plan 1 EMI", value: `${formatINR(result1.emi)}/mo` }}
              compareRight={{ label: "Plan 2 EMI", value: `${formatINR(result2.emi)}/mo` }}
              title={`${t.heroTitle} (${tenureYears} ${t.yearsUnit})`}
              heroValue={`${formatINR(result.emi)}/mo`}
              kpis={[
                { label: t.interestLabel, value: formatINRCompact(result.totalInterest) },
                {
                  label: showSipOffset ? t.sipProfitLabel : t.totalPayableLabel,
                  value: showSipOffset ? `+${formatINRCompact(result.sipProfitGained)}` : formatINRCompact(result.totalPayable),
                  labelClass: "text-emerald-700 dark:text-emerald-400",
                  valueClass: "text-emerald-700 dark:text-emerald-400 font-bold",
                },
              ]}
            />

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
                corpus1={result1.emi}
                corpus2={result2.emi}
              />
            )}

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.loanAmountLabel}
                tooltip={t.loanAmountTip}
                value={loanAmount}
                onChange={(val) => updateCurrentPlan({ loanAmount: val })}
                min={100000}
                max={100000000}
                sliderMax={25000000}
                step={100000}
                prefix="₹"
                quickChips={[
                  { label: "₹10L", value: 1000000 },
                  { label: "₹30L", value: 3000000 },
                  { label: "₹50L", value: 5000000 },
                  { label: "₹1Cr", value: 10000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.interestRateLabel}
                tooltip={t.interestRateTip}
                value={interestRate}
                onChange={(val) => updateCurrentPlan({ interestRate: val })}
                min={6}
                max={18}
                step={0.25}
                suffix="%"
                quickChips={[
                  { label: "8.5%", value: 8.5 },
                  { label: "9.25%", value: 9.25 },
                  { label: "11%", value: 11 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.tenureLabel}
                tooltip={t.tenureTip}
                value={tenureYears}
                onChange={(val) => updateCurrentPlan({ tenureYears: val })}
                min={1}
                max={30}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "5Y", value: 5 },
                  { label: "10Y", value: 10 },
                  { label: "15Y", value: 15 },
                  { label: "20Y", value: 20 },
                ]}
              />

              {showSipOffset && (
                <>
                  <TactileSliderInput
                    compact
                    label={t.sipPctOfEmiLabel}
                    tooltip={t.sipPctOfEmiTip}
                    value={sipPctOfEmi}
                    onChange={(val) => updateCurrentPlan({ sipPctOfEmi: val })}
                    min={5}
                    max={50}
                    step={5}
                    suffix="%"
                    quickChips={[
                      { label: "10%", value: 10 },
                      { label: "15%", value: 15 },
                      { label: "20%", value: 20 },
                      { label: "25%", value: 25 },
                    ]}
                    footerNote={`Parallel SIP: ${formatINR(result.parallelMonthlySip)}/mo`}
                  />

                  <TactileSliderInput
                    compact
                    label={t.sipReturnLabel}
                    tooltip={t.sipReturnTip}
                    value={sipReturnPct}
                    onChange={(val) => updateCurrentPlan({ sipReturnPct: val })}
                    min={8}
                    max={18}
                    step={0.5}
                    suffix="%"
                    quickChips={[
                      { label: "11%", value: 11 },
                      { label: "12%", value: 12 },
                      { label: "14%", value: 14 },
                    ]}
                  />
                </>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {t.addonsLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <AddonTogglePill
                  active={showSipOffset}
                  onClick={() => updateCurrentPlan({ showSipOffset: !showSipOffset })}
                  label={t.sipOffsetToggle}
                />
              </div>
            </div>
          </aside>

          {/* STORY HERO, TIMELINE, INSIGHTS, CHART & SCHEDULE */}
          <div ref={heroAnchorRef} className="xl:col-span-7 space-y-6 min-w-0 pt-5 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 scroll-mt-4">

            <StoryHeaderBar
              badge={isCompareMode ? t.compareStoryTitle : t.storyBadge}
              rightSlot={
                showSipOffset && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    <CheckCircle2 size={12} />
                    <span>{t.interestRecoveredBadge(result.interestRecoveredPct)}</span>
                  </span>
                )
              }
            />

            {isCompareMode ? (
              <TwoPlanComparisonCards
                headline={
                  intDiff === 0
                    ? t.compareVerdictEqual
                    : intDiff < 0
                    ? t.verdictBetter(t.plan2Label, formatINRCompact(Math.abs(intDiff)))
                    : t.verdictBetter(t.plan1Label, formatINRCompact(intDiff))
                }
                subNote="Comparing total bank interest and parallel SIP wealth across both loan plans. Click any card below to edit."
                activePlanSlot={activePlanSlot}
                onSelectSlot={setActivePlanSlot}
                howMathWorksLabel={t.howMathWorksBtn}
                onShowMath={() => setShowStoryMathModal(true)}
                plans={[
                  {
                    slot: 1,
                    name: t.plan1Label,
                    summary: plan1Summary,
                    metricLabel: t.metricEmi,
                    metricValue: `${formatINR(result1.emi)}/mo`,
                    isWinner: intDiff > 0,
                    winnerBadgeText: t.compareWinnerBadge,
                    stats: [
                      { label: t.interestLabel, value: formatINRCompact(result1.totalInterest), valueClass: "text-amber-600 dark:text-amber-400" },
                      { label: t.totalPayableLabel, value: formatINRCompact(result1.totalPayable) },
                      { label: t.metricSipCorpus, value: formatINRCompact(result1.sipFinalCorpus), valueClass: "text-emerald-600 dark:text-emerald-400" },
                    ],
                  },
                  {
                    slot: 2,
                    name: t.plan2Label,
                    summary: plan2Summary,
                    metricLabel: t.metricEmi,
                    metricValue: `${formatINR(result2.emi)}/mo`,
                    isWinner: intDiff < 0,
                    winnerBadgeText: t.compareWinnerBadge,
                    stats: [
                      { label: t.interestLabel, value: formatINRCompact(result2.totalInterest), valueClass: "text-amber-600 dark:text-amber-400" },
                      { label: t.totalPayableLabel, value: formatINRCompact(result2.totalPayable) },
                      { label: t.metricSipCorpus, value: formatINRCompact(result2.sipFinalCorpus), valueClass: "text-emerald-600 dark:text-emerald-400" },
                    ],
                  },
                ]}
              />
            ) : (
              <>
                <StoryHeroSection
                  headline={takeawaySentence}
                  heroValue={`${formatINR(result.emi)}/mo`}
                  badge={{
                    icon: showSipOffset ? CheckCircle2 : CreditCard,
                    text: showSipOffset
                      ? `${result.interestRecoveredPct}% Interest Recovered`
                      : `${tenureYears * 12} Monthly EMIs`,
                    tone: showSipOffset ? "emerald" : "sky",
                  }}
                  howMathWorksLabel={t.howMathWorksBtn}
                  onShowMath={() => setShowStoryMathModal(true)}
                  breakdownStrip={
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded-lg bg-amber-50/70 dark:bg-amber-400/[0.07] border border-amber-200/70 dark:border-amber-400/20 text-xs tabular-nums">
                      <span className="text-slate-600 dark:text-zinc-300">
                        {t.principalLabel}: <strong>{formatINRCompact(result.loanAmount)}</strong>
                      </span>
                      <span className="text-amber-700 dark:text-amber-300 font-bold">
                        + {t.interestLabel}: <strong>{formatINRCompact(result.totalInterest)}</strong>
                      </span>
                      <span className="text-slate-900 dark:text-white font-extrabold">
                        = {t.totalPayableLabel}: {formatINRCompact(result.totalPayable)}
                      </span>
                    </div>
                  }
                  splitBar={{
                    leftPct: principalPct,
                    rightPct: interestPct,
                    leftLabel: t.principalLabel,
                    leftValue: formatINRCompact(result.loanAmount),
                    rightLabel: t.interestLabel,
                    rightValue: formatINRCompact(result.totalInterest),
                    rightBarClass: "bg-amber-500",
                    rightTextClass: "text-amber-700 dark:text-amber-400",
                  }}
                />

                <StoryChaptersTimeline
                  chapters={[
                    {
                      tag: t.step1Tag,
                      title: t.step1Title,
                      amount: `${formatINR(result.emi)}/mo`,
                      body: t.step1Desc(
                        formatINRCompact(result.loanAmount),
                        interestRate,
                        tenureYears,
                        formatINR(result.emi)
                      ),
                    },
                    {
                      tag: t.step2Tag,
                      title: t.step2Title,
                      amount: formatINRCompact(result.totalInterest),
                      amountClass: "text-amber-600 dark:text-amber-400",
                      body: t.step2Desc(
                        result.interestBurdenPct,
                        formatINRCompact(result.totalInterest),
                        formatINRCompact(result.totalPayable)
                      ),
                    },
                    {
                      tag: t.step3Tag,
                      title: t.step3Title,
                      amount: showSipOffset
                        ? `+${formatINRCompact(result.sipProfitGained)}`
                        : formatINRCompact(result.totalPayable),
                      body: t.step3Desc(
                        showSipOffset,
                        formatINR(result.parallelMonthlySip),
                        formatINRCompact(result.sipProfitGained),
                        result.interestRecoveredPct,
                        result.crossoverYear
                      ),
                    },
                  ]}
                />
              </>
            )}

            <AdvisoryInsightsGrid insights={advisoryInsights} />

            <ScheduleViewerCard
              chartTitle={isCompareMode ? t.compareChartTitle : t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={isCompareMode ? t.compareChartSub : t.chartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[210px] sm:h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={isCompareMode ? twoPlanChartData : result.yearlySchedule}
                      margin={{ top: 22, right: 8, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="emiSipGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis dataKey="year" tickFormatter={(v) => `${t.yrShort} ${v}`} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} minTickGap={24} interval="preserveStartEnd" />
                      <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={54} tickCount={5} />
                      <Tooltip cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }} content={<CustomEmiTooltip t={t} showSipOffset={showSipOffset} isCompareMode={isCompareMode} />} />
                      {!isCompareMode && showSipOffset && result.crossoverYear && (
                        <ReferenceLine
                          x={result.crossoverYear}
                          stroke="#0284c7"
                          strokeDasharray="4 4"
                          label={{ value: t.crossMarker(result.crossoverYear), position: "top", fill: "#0284c7", fontSize: 10, fontWeight: 700 }}
                        />
                      )}
                      {isCompareMode ? (
                        <>
                          <Area type="monotone" dataKey="plan1Bal" stroke="#4f46e5" strokeWidth={2.2} fill="#4f46e5" fillOpacity={0.12} />
                          <Area type="monotone" dataKey="plan2Bal" stroke="#0284c7" strokeWidth={2.5} fill="url(#emiSipGrad)" />
                        </>
                      ) : (
                        <>
                          <Area type="monotone" dataKey="endingLoanBalance" stroke="#d97706" strokeWidth={2.2} fill="#d97706" fillOpacity={0.08} />
                          {showSipOffset && (
                            <Area type="monotone" dataKey="sipCorpus" stroke="#0284c7" strokeWidth={2.5} fill="url(#emiSipGrad)" />
                          )}
                        </>
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.crossoverYear, showSipOffset)}
                  </div>
                  <table className="w-full text-left border-collapse text-[11px] sm:text-xs tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colPrincipalPaid}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colInterestPaid}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colLoanBal}</th>
                        {showSipOffset && <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colSipBal}</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isCross = showSipOffset && row.year === result.crossoverYear;
                        return (
                          <tr key={row.year} className={isCross ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap dark:text-zinc-100">{t.yrShort} {row.year}{isCross ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.principalPaid)}</td>
                            <td className="py-2 px-2.5 text-amber-600 whitespace-nowrap">{formatINRCompact(row.interestPaid)}</td>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{formatINRCompact(row.endingLoanBalance)}</td>
                            {showSipOffset && (
                              <td className="py-2 px-2.5 text-right font-extrabold text-sky-700 dark:text-sky-300 whitespace-nowrap">{formatINRCompact(row.sipCorpus)}</td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmiCalculator;
