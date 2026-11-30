import React, { useState, useMemo, useEffect } from "react";
import { Repeat, Lightbulb, TrendingUp, Wallet } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { computeEquityMfPostTax, formatINR, formatINRCompact } from "./mathUtils";
import { TactileSliderInput } from "./CalculatorControls";
import {
  COMMON_TRANSLATIONS,
  TaxTreatmentSwitch,
  AdvisoryInsightsGrid,
  HeroResultBanner,
  ScheduleViewerCard,
  FloatingLiveSummaryPill,
  useFloatingHeroPill,
} from "./CalculatorShared";

const TRANSLATIONS = {
  en: {
    ...COMMON_TRANSLATIONS.en,
    lumpsumLabel: "Initial Lumpsum (Source Fund)",
    lumpsumTip: "Upfront capital parked in a low-volatility Liquid/Debt scheme.",
    transferLabel: "Starting Monthly Transfer (STP)",
    transferTip: "Initial monthly transfer amount shifted into Target Equity.",
    stepUpLabel: "Annual STP Step-Up (%)",
    stepUpTip: "Yearly percentage increase in monthly transfer (0% = Regular STP).",
    stepUpLiveHint: (start, end, yrs, extra) =>
      `Scales ${start} → ${end}/mo by Yr ${yrs} (+${extra} extra equity)`,
    stepUpZeroHint: "Constant monthly transfer (0% step-up)",
    tenureLabel: "STP Duration",
    tenureTip: "Time horizon over which capital transfers into equity.",
    sourceReturnLabel: "Source Return (% p.a.)",
    sourceReturnTip: "Conservative annual return on the Liquid/Debt source fund.",
    targetReturnLabel: "Target Equity Return (% p.a.)",
    targetReturnTip: "Expected annual return on the Target Equity mutual fund.",
    resultHeader: "Regular vs. Step-Up STP Comparison",
    heroTitlePre: "Step-Up STP Equity Value",
    heroTitlePost: "Post-Tax Step-Up Equity Value",
    regularShortLabel: "Regular STP",
    extraShortLabel: "Step-Up Edge",
    finalSipLabel: "Final Monthly STP",
    takeawaySentence: (regularVal, stepUpVal, extra, stepUpPct, yrs, isPost) =>
      extra !== "₹0"
        ? `Stepping up your monthly STP by ${stepUpPct}%/yr over ${yrs} years builds ${stepUpVal}${isPost ? " (post-tax)" : ""} in equity — outperforming fixed STP (${regularVal}) by +${extra}.`
        : `At 0% step-up, both Regular and Step-Up STP yield the same target equity value of ${regularVal}.`,
    insightPaceTitle: "Escalation Pace",
    insightPaceBody: (start, end, yrs, pct) =>
      pct > 0
        ? `Monthly equity transfer scales from ${start}/mo to ${end}/mo by Year ${yrs}.`
        : "Currently 0% step-up. A 10% step-up deploys cash faster during early market dips.",
    insightEdgeTitle: "Step-Up Advantage",
    insightEdgeBody: (extra, boostPct) =>
      `Step-Up STP delivers +${extra} (${boostPct}% higher) equity value vs. a flat regular STP.`,
    insightDeployTitle: "Capital Shifted",
    insightDeployBody: (shifted, lumpsum) =>
      `${shifted} of your ${lumpsum} source capital systematically deployed into equity.`,
    chartTitle: "Regular STP vs. Step-Up STP Growth",
    chartSub: "Target equity accumulation between fixed and growing transfers",
    legendRegular: "Regular STP (0%)",
    legendStepUp: "Step-Up STP",
    viewChart: "Comparison Chart",
    colRegStp: "Regular STP",
    colStepStp: "Step-Up STP",
    colRegBal: "Regular Equity",
    colStepBal: "Step-Up Equity",
    colEdge: "Step-Up Edge",
    tableInsightBanner: (extra, pct) =>
      pct > 0
        ? `Step-Up Advantage: +${extra} additional equity wealth created with ${pct}% annual escalation.`
        : "Tip: Increase Annual STP Step-Up above 0% to compare escalating vs. fixed transfers.",
    waIntro:
      "Here is your personalized *Step-Up STP vs. Regular STP Comparison* prepared by *Dalal Investments*:",
    waLumpsum: "Initial Lumpsum Parked",
    waRegTransfer: "Regular Monthly Transfer",
    waStepUpPct: "Annual Step-Up Rate",
    waDuration: "Transfer Horizon",
    waRegVal: "Regular STP Final Value",
    waStepVal: "Step-Up STP Final Value",
    waExtraGain: "Extra Wealth with Step-Up",
    pdfTitle: "Regular STP vs. Step-Up STP Comparison Report",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    lumpsumLabel: "शुरुआती एकमुश्त राशि (Source)",
    lumpsumTip: "लिक्विड/डेट फंड में जमा शुरुआती पूंजी।",
    transferLabel: "शुरुआती मासिक ट्रांसफर (STP)",
    transferTip: "इक्विटी फंड में जाने वाली शुरुआती मासिक राशि।",
    stepUpLabel: "सालाना STP स्टेप-अप (%)",
    stepUpTip: "हर साल ट्रांसफर राशि में प्रतिशत वृद्धि (0% = रेगुलर STP)।",
    stepUpLiveHint: (start, end, yrs, extra) =>
      `वर्ष ${yrs} तक ${start} → ${end}/माह (+${extra} अतिरिक्त इक्विटी)`,
    stepUpZeroHint: "समान मासिक ट्रांसफर (0% बढ़ोतरी)",
    tenureLabel: "STP अवधि",
    tenureTip: "कितने वर्षों तक पूंजी इक्विटी में शिफ्ट होगी।",
    sourceReturnLabel: "सोर्स रिटर्न (% p.a.)",
    sourceReturnTip: "लिक्विड/डेट फंड पर अपेक्षित रिटर्न।",
    targetReturnLabel: "टारगेट इक्विटी रिटर्न (% p.a.)",
    targetReturnTip: "इक्विटी म्यूचुअल फंड पर अनुमानित रिटर्न।",
    resultHeader: "रेगुलर बनाम स्टेप-अप STP तुलना",
    heroTitlePre: "स्टेप-अप STP इक्विटी वैल्यू",
    heroTitlePost: "पोस्ट-टैक्स स्टेप-अप इक्विटी",
    regularShortLabel: "रेगुलर STP",
    extraShortLabel: "स्टेप-अप बढ़त",
    finalSipLabel: "अंतिम मासिक STP",
    takeawaySentence: (regularVal, stepUpVal, extra, stepUpPct, yrs, isPost) =>
      extra !== "₹0"
        ? `${yrs} साल तक हर साल ${stepUpPct}% STP बढ़ाकर आप ${stepUpVal}${isPost ? " (पोस्ट-टैक्स)" : ""} इक्विटी बनाते हैं — जो फिक्स STP (${regularVal}) से +${extra} अधिक है।`
        : `0% स्टेप-अप पर रेगुलर और स्टेप-अप STP दोनों की वैल्यू ${regularVal} है।`,
    insightPaceTitle: "ट्रांसफर बढ़ोतरी गति",
    insightPaceBody: (start, end, yrs, pct) =>
      pct > 0
        ? `मासिक इक्विटी ट्रांसफर वर्ष ${yrs} तक ${start}/माह से बढ़कर ${end}/माह हो जाता है।`
        : "अभी 0% स्टेप-अप है। 10% बढ़ोतरी से बाजार में तेजी से निवेश होता है।",
    insightEdgeTitle: "स्टेप-अप का लाभ",
    insightEdgeBody: (extra, boostPct) =>
      `स्टेप-अप STP सामान्य फिक्स STP से +${extra} (${boostPct}% अधिक) इक्विटी फंड बनाता है।`,
    insightDeployTitle: "शिफ्ट की गई पूंजी",
    insightDeployBody: (shifted, lumpsum) =>
      `आपकी ${lumpsum} पूंजी में से ${shifted} क्रमबद्ध रूप से इक्विटी में निवेश हो गया।`,
    chartTitle: "रेगुलर STP बनाम स्टेप-अप STP ग्रोथ",
    chartSub: "निश्चित और बढ़ती ट्रांसफर राशि के बीच इक्विटी संचय की तुलना",
    legendRegular: "रेगुलर STP (0%)",
    legendStepUp: "स्टेप-अप STP",
    viewChart: "तुलना चार्ट",
    colRegStp: "रेगुलर STP",
    colStepStp: "स्टेप-अप STP",
    colRegBal: "रेगुलर इक्विटी",
    colStepBal: "स्टेप-अप इक्विटी",
    colEdge: "अतिरिक्त लाभ",
    tableInsightBanner: (extra, pct) =>
      pct > 0
        ? `स्टेप-अप बढ़त: ${pct}% वार्षिक बढ़ोतरी से +${extra} अतिरिक्त इक्विटी वेल्थ बनी।`
        : "सुझाव: तुलना देखने के लिए सालाना स्टेप-अप को 0% से ऊपर चुनें।",
    waIntro: "*Dalal Investments* की ओर से आपकी *स्टेप-अप STP बनाम रेगुलर STP तुलना* नीचे प्रस्तुत है:",
    waLumpsum: "शुरुआती एकमुश्त राशि",
    waRegTransfer: "रेगुलर मासिक ट्रांसफर",
    waStepUpPct: "वार्षिक बढ़ोतरी दर",
    waDuration: "ट्रांसफर अवधि",
    waRegVal: "रेगुलर STP अंतिम वैल्यू",
    waStepVal: "स्टेप-अप STP अंतिम वैल्यू",
    waExtraGain: "स्टेप-अप से अतिरिक्त लाभ",
    pdfTitle: "रेगुलर STP बनाम स्टेप-अप STP तुलना रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    lumpsumLabel: "શરૂઆતની એકસાથે રકમ (Source)",
    lumpsumTip: "લિક્વિડ/ડેટ ફંડમાં જમા શરૂઆતની મૂડી.",
    transferLabel: "શરૂઆતનું માસિક ટ્રાન્સફર (STP)",
    transferTip: "ઇક્વિટી ફંડમાં જતી શરૂઆતની માસિક રકમ.",
    stepUpLabel: "વાર્ષિક STP સ્ટેપ-અપ (%)",
    stepUpTip: "દર વર્ષે ટ્રાન્સફર રકમમાં ટકાવારી વધારો (0% = રેગ્યુલર STP).",
    stepUpLiveHint: (start, end, yrs, extra) =>
      `વર્ષ ${yrs} સુધીમાં ${start} → ${end}/માસ (+${extra} વધારાની ઇક્વિટી)`,
    stepUpZeroHint: "એકસરખું માસિક ટ્રાન્સફર (0% વધારો)",
    tenureLabel: "STP સમયગાળો",
    tenureTip: "કેટલા વર્ષ સુધી મૂડી ઇક્વિટીમાં શિફ્ટ થશે.",
    sourceReturnLabel: "સોર્સ વળતર (% p.a.)",
    sourceReturnTip: "લિક્વિડ/ડેટ ફંડ પર અપેક્ષિત વળતર.",
    targetReturnLabel: "ટાર્ગેટ ઇક્વિટી વળતર (% p.a.)",
    targetReturnTip: "ઇક્વિટી મ્યુચ્યુઅલ ફંડ પર અંદાજિત વળતર.",
    resultHeader: "રેગ્યુલર વિ. સ્ટેપ-અપ STP સરખામણી",
    heroTitlePre: "સ્ટેપ-અપ STP ઇક્વિટી મૂલ્ય",
    heroTitlePost: "પોસ્ટ-ટેક્સ સ્ટેપ-અપ ઇક્વિટી",
    regularShortLabel: "રેગ્યુલર STP",
    extraShortLabel: "સ્ટેપ-અપ ફાયદો",
    finalSipLabel: "અંતિમ માસિક STP",
    takeawaySentence: (regularVal, stepUpVal, extra, stepUpPct, yrs, isPost) =>
      extra !== "₹0"
        ? `${yrs} વર્ષ સુધી દર વર્ષે ${stepUpPct}% STP વધારીને તમે ${stepUpVal}${isPost ? " (પોસ્ટ-ટેક્સ)" : ""} ઇક્વિટી બનાવો છો — જે ફિક્સ STP (${regularVal}) કરતાં +${extra} વધુ છે.`
        : `0% સ્ટેપ-અપ પર રેગ્યુલર અને સ્ટેપ-અપ STP બંનેનું મૂલ્ય ${regularVal} છે.`,
    insightPaceTitle: "ટ્રાન્સફર વધારાની ગતિ",
    insightPaceBody: (start, end, yrs, pct) =>
      pct > 0
        ? `માસિક ઇક્વિટી ટ્રાન્સફર વર્ષ ${yrs} સુધીમાં ${start}/માસ થી વધીને ${end}/માસ થાય છે.`
        : "હાલમાં 0% સ્ટેપ-અપ છે. 10% વધારો ઝડપથી ઇક્વિટી ફાળવે છે.",
    insightEdgeTitle: "સ્ટેપ-અપ નો ફાયદો",
    insightEdgeBody: (extra, boostPct) =>
      `સ્ટેપ-અપ STP સામાન્ય ફિક્સ STP કરતાં +${extra} (${boostPct}% વધુ) ઇક્વિટી મૂલ્ય આપે છે.`,
    insightDeployTitle: "શિફ્ટ કરેલી મૂડી",
    insightDeployBody: (shifted, lumpsum) =>
      `તમારી ${lumpsum} મૂડીમાંથી ${shifted} ક્રમશઃ ઇક્વિટીમાં રોકાઈ ગઈ.`,
    chartTitle: "રેગ્યુલર STP વિ. સ્ટેપ-અપ STP ગ્રોથ",
    chartSub: "નિશ્ચિત અને વધતી ટ્રાન્સફર રકમ વચ્ચે ઇક્વિટી સંચયની સરખામણી",
    legendRegular: "રેગ્યુલર STP (0%)",
    legendStepUp: "સ્ટેપ-અપ STP",
    viewChart: "સરખામણી ચાર્ટ",
    colRegStp: "રેગ્યુલર STP",
    colStepStp: "સ્ટેપ-અપ STP",
    colRegBal: "રેગ્યુલર ઇક્વિટી",
    colStepBal: "સ્ટેપ-અપ ઇક્વિટી",
    colEdge: "વધારાનો ફાયદો",
    tableInsightBanner: (extra, pct) =>
      pct > 0
        ? `સ્ટેપ-અપ ફાયદો: ${pct}% વાર્ષિક વધારાથી +${extra} વધારાની ઇક્વિટી વેલ્થ બની.`
        : "ટિપ: સરખામણી જોવા વાર્ષિક સ્ટેપ-અપ 0% થી વધુ પસંદ કરો.",
    waIntro: "*Dalal Investments* તરફથી તમારી *સ્ટેપ-અપ STP વિ. રેગ્યુલર STP સરખામણી* નીચે મુજબ છે:",
    waLumpsum: "શરૂઆતની એકસાથે રકમ",
    waRegTransfer: "રેગ્યુલર માસિક ટ્રાન્સફર",
    waStepUpPct: "વાર્ષિક વધારા દર",
    waDuration: "ટ્રાન્સફર સમયગાળો",
    waRegVal: "રેગ્યુલર STP અંતિમ મૂલ્ય",
    waStepVal: "સ્ટેપ-અપ STP અંતિમ મૂલ્ય",
    waExtraGain: "સ્ટેપ-અપથી વધારાનો ફાયદો",
    pdfTitle: "રેગ્યુલર STP વિ. સ્ટેપ-અપ STP સરખામણી રિપોર્ટ",
  },
};

const CustomStepUpStpTooltip = ({ active, payload, t }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        <span className="font-bold text-slate-900 dark:text-zinc-100">{t.yrShort} {row.year}</span>
        <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
          {formatINR(row.stepUpStpMonthly)}/mo
        </span>
      </div>
      <div className="space-y-1.5 tabular-nums">
        <div className="flex justify-between gap-3">
          <span className="text-slate-500 dark:text-zinc-400">{t.legendRegular}:</span>
          <span className="font-bold text-slate-700 dark:text-zinc-300">{formatINRCompact(row.displayRegular)}</span>
        </div>
        <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
          <span className="font-bold text-sky-600 dark:text-sky-400">{t.legendStepUp}:</span>
          <span className="font-extrabold text-sky-600 dark:text-sky-400">{formatINRCompact(row.displayStepUp)}</span>
        </div>
      </div>
    </div>
  );
};

const StepUpStpCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [initialLumpsum, setInitialLumpsum] = useState(1500000);
  const [monthlyTransfer, setMonthlyTransfer] = useState(30000);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [years, setYears] = useState(4);
  const [sourceReturn, setSourceReturn] = useState(6.5);
  const [targetReturn, setTargetReturn] = useState(12);
  const [taxView, setTaxView] = useState("pre");

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();

  const result = useMemo(() => {
    const startCap = Math.max(0, Number(initialLumpsum) || 0);
    const startStp = Math.max(0, Number(monthlyTransfer) || 0);
    const step = Number(stepUpPct) || 0;
    const yrs = Math.max(1, Number(years) || 1);
    const rSource = (Number(sourceReturn) || 0) / 100 / 12;
    const rTarget = (Number(targetReturn) || 0) / 100 / 12;

    let srcReg = startCap;
    let tgtReg = 0;
    let regTransferred = 0;

    let srcStep = startCap;
    let tgtStep = 0;
    let stepTransferred = 0;
    let curStepStp = startStp;
    const yearlySchedule = [];

    for (let yr = 1; yr <= yrs; yr++) {
      for (let m = 1; m <= 12; m++) {
        srcReg *= 1 + rSource;
        const drawReg = Math.min(srcReg, startStp);
        srcReg -= drawReg;
        regTransferred += drawReg;
        tgtReg = (tgtReg + drawReg) * (1 + rTarget);

        srcStep *= 1 + rSource;
        const drawStep = Math.min(srcStep, curStepStp);
        srcStep -= drawStep;
        stepTransferred += drawStep;
        tgtStep = (tgtStep + drawStep) * (1 + rTarget);
      }

      const regGross = Math.round(tgtReg);
      const stepGross = Math.round(tgtStep);
      const regTax = computeEquityMfPostTax(regGross, regTransferred, yr);
      const stepTax = computeEquityMfPostTax(stepGross, stepTransferred, yr);
      const displayRegular = taxView === "post" ? regTax.postTaxValue : regGross;
      const displayStepUp = taxView === "post" ? stepTax.postTaxValue : stepGross;

      yearlySchedule.push({
        year: yr,
        regularStpMonthly: startStp,
        stepUpStpMonthly: Math.round(curStepStp),
        regularEquity: regGross,
        stepUpEquity: stepGross,
        displayRegular,
        displayStepUp,
        edge: Math.max(0, displayStepUp - displayRegular),
      });

      curStepStp *= 1 + step / 100;
    }

    const finalRow = yearlySchedule[yearlySchedule.length - 1];
    const regularFinal = finalRow.displayRegular;
    const stepUpFinal = finalRow.displayStepUp;
    const extraWealth = Math.max(0, stepUpFinal - regularFinal);
    const boostPct = regularFinal > 0 ? ((extraWealth / regularFinal) * 100).toFixed(1) : "0.0";
    const finalMonthlyStp = Math.round(startStp * Math.pow(1 + step / 100, Math.max(0, yrs - 1)));

    return {
      initialLumpsum: Math.round(startCap),
      regularFinal,
      stepUpFinal,
      extraWealth,
      boostPct,
      finalMonthlyStp,
      totalShifted: Math.round(stepTransferred),
      yearlySchedule,
    };
  }, [initialLumpsum, monthlyTransfer, stepUpPct, years, sourceReturn, targetReturn, taxView]);

  const regularSharePct =
    result.stepUpFinal > 0 ? Math.min(100, Math.round((result.regularFinal / result.stepUpFinal) * 100)) : 100;
  const edgeSharePct = 100 - regularSharePct;

  const advisoryInsights = useMemo(
    () => [
      {
        icon: TrendingUp,
        title: t.insightPaceTitle,
        body: t.insightPaceBody(formatINR(monthlyTransfer), formatINR(result.finalMonthlyStp), years, stepUpPct),
      },
      {
        icon: Lightbulb,
        title: t.insightEdgeTitle,
        body: t.insightEdgeBody(formatINRCompact(result.extraWealth), result.boostPct),
      },
      {
        icon: Wallet,
        title: t.insightDeployTitle,
        body: t.insightDeployBody(formatINRCompact(result.totalShifted), formatINRCompact(result.initialLumpsum)),
      },
    ],
    [t, monthlyTransfer, result, years, stepUpPct]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINRCompact(result.regularFinal),
        formatINRCompact(result.stepUpFinal),
        formatINRCompact(result.extraWealth),
        stepUpPct,
        years,
        taxView === "post"
      ),
    [t, result, stepUpPct, years, taxView]
  );

  useEffect(() => {
    const isPost = taxView === "post";
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro}\n\n` +
      `• ${t.waLumpsum}: *${formatINRCompact(result.initialLumpsum)}*\n` +
      `• ${t.waRegTransfer}: *${formatINR(monthlyTransfer)}/mo* (+${stepUpPct}%/yr)\n` +
      `• ${t.waDuration}: *${years} ${t.yearsUnit}*\n\n` +
      `📊 *Projected Outcome (${isPost ? t.taxPostLabel : t.taxPreLabel})*\n` +
      `• ${t.waRegVal}: *${formatINRCompact(result.regularFinal)}*\n` +
      `• ${t.waStepVal}: *${formatINRCompact(result.stepUpFinal)}*\n` +
      `• *${t.waExtraGain}: +${formatINRCompact(result.extraWealth)}*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const milestones = result.yearlySchedule.map((r) => ({
      year: r.year,
      sip: `${formatINR(r.stepUpStpMonthly)}/mo`,
      invested: formatINRCompact(r.displayRegular),
      profit: `+${formatINRCompact(r.edge)}`,
      total: formatINRCompact(r.displayStepUp),
    }));

    const fullTable = {
      title: `${t.viewTable} (${isPost ? t.taxPostLabel : t.taxPreLabel})`,
      headers: [t.colYear, t.colRegStp, t.colStepStp, t.colRegBal, t.colStepBal, t.colEdge],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === years,
        cells: [
          `${t.yrShort} ${row.year}`,
          `${formatINR(row.regularStpMonthly)}/mo`,
          `${formatINR(row.stepUpStpMonthly)}/mo`,
          formatINRCompact(row.displayRegular),
          formatINRCompact(row.displayStepUp),
          `+${formatINRCompact(row.edge)}`,
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • ${stepUpPct}%/yr Step-Up over ${years} ${t.yearsUnit}`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waLumpsum, value: formatINRCompact(result.initialLumpsum) },
        { label: t.waRegTransfer, value: `${formatINR(monthlyTransfer)}/mo` },
        { label: t.waStepUpPct, value: `${stepUpPct}% / yr` },
        { label: t.waDuration, value: `${years} ${t.yearsUnit}` },
      ],
      highlights: [
        { label: t.regularShortLabel, sub: "Fixed monthly transfer (0%)", value: formatINRCompact(result.regularFinal) },
        { label: t.extraShortLabel, sub: `+${result.boostPct}% higher equity`, value: `+${formatINRCompact(result.extraWealth)}` },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `${formatINR(monthlyTransfer)} → ${formatINR(result.finalMonthlyStp)}/mo`, value: formatINRCompact(result.stepUpFinal), isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: "standard",
        data: result.yearlySchedule.map((r) => ({
          ...r,
          endBalance: r.displayStepUp,
          totalInvested: r.displayRegular,
        })),
        showFd: false,
        labels: {
          chartTitle: t.chartTitle,
          total: t.legendStepUp,
          invested: t.legendRegular,
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlyTransfer, stepUpPct, years, taxView, result,
    advisoryInsights, takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = [
    { label: t.legendStepUp, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
    { label: t.legendRegular, textClass: "text-slate-600 dark:text-slate-300", dotClass: "bg-slate-400" },
  ];

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        title={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
        heroValue={formatINRCompact(result.stepUpFinal)}
        kpis={[
          { label: t.regularShortLabel, value: formatINRCompact(result.regularFinal) },
          {
            label: t.extraShortLabel,
            value: `+${formatINRCompact(result.extraWealth)}`,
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
              <TaxTreatmentSwitch t={t} taxView={taxView} setTaxView={setTaxView} />
            </div>

            <HeroResultBanner
              badgeIcon={Repeat}
              badgeText={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${years} ${t.yearsUnit})`}
              futureValue={result.stepUpFinal}
              subtitleNote={takeawaySentence}
              kpis={[
                { label: t.regularShortLabel, value: formatINRCompact(result.regularFinal), sub: "0% fixed transfer" },
                { label: t.extraShortLabel, value: `+${formatINRCompact(result.extraWealth)}`, sub: `+${result.boostPct}% edge` },
                { label: t.finalSipLabel, value: `${formatINR(result.finalMonthlyStp)}/mo`, sub: `From ${formatINR(monthlyTransfer)}` },
              ]}
              splitBar={{
                leftPct: regularSharePct,
                rightPct: edgeSharePct,
                leftLabel: t.regularShortLabel,
                leftValue: formatINRCompact(result.regularFinal),
                rightLabel: t.extraShortLabel,
                rightValue: `+${formatINRCompact(result.extraWealth)}`,
              }}
            />
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.lumpsumLabel}
                tooltip={t.lumpsumTip}
                value={initialLumpsum}
                onChange={setInitialLumpsum}
                min={100000}
                max={50000000}
                sliderMax={10000000}
                step={50000}
                prefix="₹"
                quickChips={[
                  { label: "₹10L", value: 1000000 },
                  { label: "₹15L", value: 1500000 },
                  { label: "₹25L", value: 2500000 },
                  { label: "₹50L", value: 5000000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.transferLabel}
                tooltip={t.transferTip}
                value={monthlyTransfer}
                onChange={setMonthlyTransfer}
                min={5000}
                max={500000}
                sliderMax={150000}
                step={2500}
                prefix="₹"
                quickChips={[
                  { label: "₹20k", value: 20000 },
                  { label: "₹30k", value: 30000 },
                  { label: "₹50k", value: 50000 },
                  { label: "₹1L", value: 100000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.stepUpLabel}
                tooltip={t.stepUpTip}
                value={stepUpPct}
                onChange={setStepUpPct}
                min={0}
                max={25}
                step={1}
                suffix="%"
                quickChips={[
                  { label: "0%", value: 0 },
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
                  { label: "15%", value: 15 },
                ]}
                footerNote={
                  stepUpPct > 0
                    ? t.stepUpLiveHint(formatINR(monthlyTransfer), formatINR(result.finalMonthlyStp), years, formatINRCompact(result.extraWealth))
                    : t.stepUpZeroHint
                }
              />

              <TactileSliderInput
                compact
                label={t.tenureLabel}
                tooltip={t.tenureTip}
                value={years}
                onChange={setYears}
                min={1}
                max={15}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "3Y", value: 3 },
                  { label: "4Y", value: 4 },
                  { label: "5Y", value: 5 },
                  { label: "7Y", value: 7 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.sourceReturnLabel}
                tooltip={t.sourceReturnTip}
                value={sourceReturn}
                onChange={setSourceReturn}
                min={4}
                max={9}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "6%", value: 6 },
                  { label: "6.5%", value: 6.5 },
                  { label: "7.5%", value: 7.5 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.targetReturnLabel}
                tooltip={t.targetReturnTip}
                value={targetReturn}
                onChange={setTargetReturn}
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
            </div>
          </aside>

          {/* 3. CHART, TABLE & INSIGHTS */}
          <div className="xl:col-span-7 xl:col-start-6 xl:row-start-2 space-y-5 min-w-0 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0">
            <ScheduleViewerCard
              chartTitle={t.chartTitle}
              tableTitle={t.viewTable}
              subtitle={t.chartSub}
              viewChartLabel={t.viewChart}
              viewTableLabel={t.viewTable}
              legends={chartLegends}
              renderChart={() => (
                <div className="w-full h-[210px] sm:h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.yearlySchedule} margin={{ top: 18, right: 8, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="stepUpEquityGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis dataKey="year" tickFormatter={(v) => `${t.yrShort} ${v}`} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={54} tickCount={5} />
                      <Tooltip cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }} content={<CustomStepUpStpTooltip t={t} />} />
                      <Area type="monotone" dataKey="displayStepUp" stroke="#0284c7" strokeWidth={2.5} fill="url(#stepUpEquityGrad)" />
                      <Area type="monotone" dataKey="displayRegular" stroke="#64748b" strokeWidth={1.8} strokeDasharray="5 3" fill="#64748b" fillOpacity={0.05} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(formatINRCompact(result.extraWealth), stepUpPct)}
                  </div>

                  {/* Mobile (< sm) */}
                  <table className="sm:hidden w-full text-left border-collapse text-[11px] tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2">{t.colYear}</th>
                        <th className="py-2 px-1.5">{t.colRegBal}</th>
                        <th className="py-2 px-1.5">{t.colEdge}</th>
                        <th className="py-2 px-2 text-right">{t.colStepBal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2 px-2">
                            <span className="font-bold text-slate-900 dark:text-zinc-100 block">{t.yrShort} {row.year}</span>
                            <span className="text-[10px] text-slate-500 dark:text-zinc-400 block">{formatINRCompact(row.stepUpStpMonthly)}/mo</span>
                          </td>
                          <td className="py-2 px-1.5 text-slate-600 dark:text-zinc-300">{formatINRCompact(row.displayRegular)}</td>
                          <td className="py-2 px-1.5 font-semibold text-emerald-600 dark:text-emerald-400">+{formatINRCompact(row.edge)}</td>
                          <td className="py-2 px-2 text-right font-extrabold text-sky-700 dark:text-sky-300">{formatINRCompact(row.displayStepUp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Desktop (>= sm) */}
                  <table className="hidden sm:table w-full text-left border-collapse text-xs tabular-nums">
                    <thead className="sticky top-0 z-20 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colRegStp}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colStepStp}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colRegBal}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colEdge}</th>
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colStepBal}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => (
                        <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-white/[0.04]">
                          <td className="py-2 px-2.5 font-bold whitespace-nowrap dark:text-zinc-100">{t.yrShort} {row.year}</td>
                          <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINR(row.regularStpMonthly)}/mo</td>
                          <td className="py-2 px-2.5 font-semibold text-sky-700 dark:text-sky-300 whitespace-nowrap">{formatINR(row.stepUpStpMonthly)}/mo</td>
                          <td className="py-2 px-2.5 text-slate-600 dark:text-zinc-400 whitespace-nowrap">{formatINRCompact(row.displayRegular)}</td>
                          <td className="py-2 px-2.5 font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">+{formatINRCompact(row.edge)}</td>
                          <td className="py-2 px-2.5 text-right font-extrabold text-sky-700 dark:text-sky-300 whitespace-nowrap">{formatINRCompact(row.displayStepUp)}</td>
                        </tr>
                      ))}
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

export default StepUpStpCalculator;
