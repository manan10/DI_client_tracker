import React, { useState, useMemo, useEffect } from "react";
import { AlertTriangle, Lightbulb, TrendingUp, Wallet } from "lucide-react";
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
import {
  calculateStepUpSip,
  computeEquityMfPostTax,
  formatINR,
  formatINRCompact,
} from "./mathUtils";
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
    monthlyLabel: "Planned Monthly SIP",
    monthlyTip: "Monthly SIP investment you intend to start.",
    delayYearsLabel: "Delay in Starting (Years)",
    delayYearsTip: "Years postponed before starting your very first SIP installment.",
    totalYearsLabel: "Total Goal Horizon",
    totalYearsTip: "Your target timeline (e.g., retirement or child's college).",
    returnLabel: "Expected Return (% p.a.)",
    returnTip: "Diversified equity funds have averaged 11%–13% p.a. over 10+ years.",
    stepUpLabel: "Annual SIP Step-Up (%)",
    stepUpTip: "Optional yearly increase in your SIP (0% = fixed SIP).",
    resultHeader: "True Cost of Procrastination",
    heroTitlePre: "Wealth Lost Due to Waiting",
    heroTitlePost: "Post-Tax Wealth Lost",
    startTodayLabel: "Start Today",
    startDelayedLabel: (d) => `Wait ${d} ${d === 1 ? "Yr" : "Yrs"}`,
    catchUpLabel: "Catch-Up SIP",
    takeawaySentence: (sip, delay, totalYrs, todayCorpus, delayedCorpus, loss, catchUpSip, isPost) =>
      `Waiting ${delay} ${delay === 1 ? "yr" : "yrs"} on a ${sip}/mo SIP shrinks your ${totalYrs}-yr ${isPost ? "post-tax " : ""}corpus from ${todayCorpus} to ${delayedCorpus} — costing ${loss} (or requiring ${catchUpSip}/mo to catch up).`,
    insightDailyTitle: "Daily Cost of Waiting",
    insightDailyBody: (dailyLoss, delay) =>
      `Every single day of postponing across ${delay} ${delay === 1 ? "year" : "years"} costs ${dailyLoss}/day in lost future wealth.`,
    insightCatchUpTitle: "Catch-Up SIP Burden",
    insightCatchUpBody: (extraSip, pctHigher) =>
      `To match the 'Start Today' corpus later, you must invest +${extraSip}/mo extra (${pctHigher}% higher SIP).`,
    insightCompTitle: "Lost Compounding Years",
    insightCompBody: (savedPrincipal, lostCorpus) =>
      `Waiting only saves ${savedPrincipal} in SIP outflow but forfeits ${lostCorpus} in final wealth.`,
    chartTitle: "Start Today vs. Delayed Start Curve",
    chartSub: "The gap between curves represents permanent wealth lost",
    legendToday: "Start Today",
    legendDelayed: (d) => `Wait ${d} ${d === 1 ? "Yr" : "Yrs"}`,
    delayMarker: (d) => `Yr ${d}: Delayed Start`,
    viewChart: "Comparison Chart",
    colTodayBal: "Start Today",
    colDelayedBal: "Delayed Start",
    colGap: "Wealth Lost",
    tableInsightBanner: (yr, catchUp) =>
      `Highlighted Row (Year ${yr}): Delayed investor begins here — needs ${catchUp}/mo to ever catch up.`,
    waIntro: (delay) =>
      `Here is your *Cost of Delay Analysis (Waiting ${delay} ${delay === 1 ? "Year" : "Years"})* prepared by *Dalal Investments*:`,
    waSip: "Planned Monthly SIP",
    waHorizon: "Total Goal Horizon",
    waDelay: "Delay in Starting",
    waReturn: "Expected Return",
    waStartToday: "Corpus If You Start Today",
    waStartLater: "Corpus If You Wait",
    waLoss: "Permanent Wealth Lost",
    waCatchUp: "Catch-Up Monthly SIP Needed",
    pdfTitle: "Cost of Delay in Investing — Wealth Impact Report",
  },
  hi: {
    ...COMMON_TRANSLATIONS.hi,
    monthlyLabel: "नियोजित मासिक SIP",
    monthlyTip: "वह मासिक राशि जो आप निवेश करने की योजना बना रहे हैं।",
    delayYearsLabel: "शुरुआत करने में देरी (साल)",
    delayYearsTip: "पहली SIP शुरू करने से पहले आप कितने साल इंतजार करते हैं।",
    totalYearsLabel: "कुल लक्ष्य अवधि",
    totalYearsTip: "आपका कुल लक्ष्य समय (जैसे रिटायरमेंट या बच्चों की पढ़ाई)।",
    returnLabel: "अनुमानित रिटर्न (% p.a.)",
    returnTip: "10+ वर्षों में इक्विटी फंड औसतन 11%–13% p.a. रिटर्न देते हैं।",
    stepUpLabel: "सालाना SIP स्टेप-अप (%)",
    stepUpTip: "हर साल SIP में वैकल्पिक बढ़ोतरी (0% = समान)।",
    resultHeader: "इंतजार करने की असली कीमत",
    heroTitlePre: "देरी के कारण हुआ नुकसान",
    heroTitlePost: "पोस्ट-टैक्स वेल्थ नुकसान",
    startTodayLabel: "आज शुरुआत",
    startDelayedLabel: (d) => `${d} साल देरी`,
    catchUpLabel: "कैच-अप SIP",
    takeawaySentence: (sip, delay, totalYrs, todayCorpus, delayedCorpus, loss, catchUpSip, isPost) =>
      `${sip}/माह की SIP में ${delay} साल की देरी से आपका ${totalYrs} साल का ${isPost ? "पोस्ट-टैक्स " : ""}फंड ${todayCorpus} से घटकर ${delayedCorpus} रह जाता है — यानी ${loss} का नुकसान (या बराबरी के लिए ${catchUpSip}/माह की जरूरत)।`,
    insightDailyTitle: "हर दिन देरी की लागत",
    insightDailyBody: (dailyLoss, delay) =>
      `${delay} साल की देरी के दौरान हर एक दिन टालने की कीमत ${dailyLoss}/दिन भविष्य की वेल्थ है।`,
    insightCatchUpTitle: "कैच-अप SIP का बोझ",
    insightCatchUpBody: (extraSip, pctHigher) =>
      `आज शुरू करने वाले फंड की बराबरी के लिए आपको +${extraSip}/माह अतिरिक्त (${pctHigher}% अधिक SIP) निवेश करना होगा।`,
    insightCompTitle: "कंपाउंडिंग वर्षों का नुकसान",
    insightCompBody: (savedPrincipal, lostCorpus) =>
      `देरी करने से केवल ${savedPrincipal} का शुरुआती निवेश बचता है, लेकिन ${lostCorpus} का अंतिम फंड खो जाता है।`,
    chartTitle: "आज शुरुआत बनाम देरी से शुरुआत ग्राफ",
    chartSub: "दोनों रेखाओं के बीच का अंतर देरी से हुआ स्थायी नुकसान है",
    legendToday: "आज शुरुआत करें",
    legendDelayed: (d) => `${d} साल बाद शुरू करें`,
    delayMarker: (d) => `वर्ष ${d}: देरी से शुरुआत`,
    viewChart: "तुलना चार्ट",
    colTodayBal: "आज शुरू करने पर",
    colDelayedBal: "देरी से शुरू करने पर",
    colGap: "वेल्थ नुकसान",
    tableInsightBanner: (yr, catchUp) =>
      `हाइलाइटेड पंक्ति (वर्ष ${yr}): देरी से निवेश यहाँ शुरू होता है — बराबरी के लिए ${catchUp}/माह जरूरी।`,
    waIntro: (delay) =>
      `*Dalal Investments* की ओर से *निवेश में देरी की लागत (${delay} साल इंतजार)* का विश्लेषण नीचे प्रस्तुत है:`,
    waSip: "नियोजित मासिक SIP",
    waHorizon: "कुल लक्ष्य समय",
    waDelay: "शुरुआत में देरी",
    waReturn: "अनुमानित रिटर्न",
    waStartToday: "आज शुरू करने पर फंड",
    waStartLater: "देरी से शुरू करने पर फंड",
    waLoss: "देरी के कारण स्थायी नुकसान",
    waCatchUp: "बराबरी के लिए कैच-अप SIP",
    pdfTitle: "निवेश में देरी की लागत (Cost of Delay) रिपोर्ट",
  },
  gu: {
    ...COMMON_TRANSLATIONS.gu,
    monthlyLabel: "આયોજિત માસિક SIP",
    monthlyTip: "તમે દર મહિને જે રકમ રોકવાનું વિચારી રહ્યા છો.",
    delayYearsLabel: "શરૂઆત કરવામાં વિલંબ (વર્ષ)",
    delayYearsTip: "પ્રથમ SIP શરૂ કરતા પહેલા તમે કેટલા વર્ષ રાહ જુઓ છો.",
    totalYearsLabel: "કુલ લક્ષ્ય સમયગાળો",
    totalYearsTip: "તમારો કુલ લક્ષ્ય સમય (જેમ કે નિવૃત્તિ કે બાળકોનું શિક્ષણ).",
    returnLabel: "અંદાજિત વળતર (% p.a.)",
    returnTip: "10+ વર્ષમાં ઇક્વિટી ફંડ્સ સરેરાશ 11%–13% p.a. વળતર આપે છે.",
    stepUpLabel: "વાર્ષિક SIP સ્ટેપ-અપ (%)",
    stepUpTip: "દર વર્ષે SIP માં વૈકલ્પિક વધારો (0% = એકસરખી).",
    resultHeader: "રાહ જોવાની અસલી કિંમત",
    heroTitlePre: "વિલંબને કારણે થયેલું નુકસાન",
    heroTitlePost: "પોસ્ટ-ટેક્સ વેલ્થ નુકસાન",
    startTodayLabel: "આજે શરૂઆત",
    startDelayedLabel: (d) => `${d} વર્ષ વિલંબ`,
    catchUpLabel: "કેચ-અપ SIP",
    takeawaySentence: (sip, delay, totalYrs, todayCorpus, delayedCorpus, loss, catchUpSip, isPost) =>
      `${sip}/માસ ની SIP માં ${delay} વર્ષના વિલંબથી તમારું ${totalYrs} વર્ષનું ${isPost ? "પોસ્ટ-ટેક્સ " : ""}ફંડ ${todayCorpus} થી ઘટીને ${delayedCorpus} રહે છે — એટલે ${loss} નું નુકસાન (અથવા બરાબરી માટે ${catchUpSip}/માસ ની જરૂર).`,
    insightDailyTitle: "દરરોજના વિલંબની કિંમત",
    insightDailyBody: (dailyLoss, delay) =>
      `${delay} વર્ષના વિલંબ દરમિયાન દર એક દિવસ પાછળ ઠેલવાની કિંમત ${dailyLoss}/દિવસ ભવિષ્યની વેલ્થ છે.`,
    insightCatchUpTitle: "કેચ-અપ SIP નો ભાર",
    insightCatchUpBody: (extraSip, pctHigher) =>
      `આજે શરૂ કરતા ફંડની બરાબરી કરવા તમારે +${extraSip}/માસ વધારાની (${pctHigher}% વધુ SIP) રકમ રોકવી પડશે.`,
    insightCompTitle: "કમ્પાઉન્ડિંગ વર્ષોનું નુકસાન",
    insightCompBody: (savedPrincipal, lostCorpus) =>
      `વિલંબ કરવાથી ફક્ત ${savedPrincipal} નું શરૂઆતનું રોકાણ બચે છે, પરંતુ ${lostCorpus} નું અંતિમ ફંડ ખોવાય છે.`,
    chartTitle: "આજે શરૂઆત વિ. વિલંબથી શરૂઆત ગ્રાફ",
    chartSub: "બંને રેખાઓ વચ્ચેનો તફાવત વિલંબથી થતું કાયમી નુકસાન છે",
    legendToday: "આજે શરૂ કરો",
    legendDelayed: (d) => `${d} વર્ષ પછી શરૂ કરો`,
    delayMarker: (d) => `વર્ષ ${d}: વિલંબથી શરૂઆત`,
    viewChart: "સરખામણી ચાર્ટ",
    colTodayBal: "આજે શરૂ કરતા",
    colDelayedBal: "વિલંબથી શરૂ કરતા",
    colGap: "વેલ્થ નુકસાન",
    tableInsightBanner: (yr, catchUp) =>
      `હાઇલાઇટ કરેલ હરોળ (વર્ષ ${yr}): વિલંબિત રોકાણ અહીં શરૂ થાય છે — બરાબરી માટે ${catchUp}/માસ જરૂરી.`,
    waIntro: (delay) =>
      `*Dalal Investments* તરફથી *રોકાણમાં વિલંબની કિંમત (${delay} વર્ષ રાહ જોવી)* નું વિશ્લેષણ નીચે મુજબ છે:`,
    waSip: "આયોજિત માસિક SIP",
    waHorizon: "કુલ લક્ષ્ય સમય",
    waDelay: "શરૂઆતમાં વિલંબ",
    waReturn: "અંદાજિત વળતર",
    waStartToday: "આજે શરૂ કરતા ફંડ",
    waStartLater: "વિલંબથી શરૂ કરતા ફંડ",
    waLoss: "વિલંબને કારણે કાયમી નુકસાન",
    waCatchUp: "બરાબરી માટે કેચ-અપ SIP",
    pdfTitle: "રોકાણમાં વિલંબની કિંમત (Cost of Delay) રિપોર્ટ",
  },
};

const CustomDelayTooltip = ({ active, payload, t, delayYears }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="bg-white dark:bg-[#141418] border border-slate-300 dark:border-white/[0.11] rounded-xl p-2.5 sm:p-3 shadow-xl space-y-1.5 min-w-[190px] sm:min-w-[225px] font-sans text-xs z-50">
      <div className="font-bold text-slate-900 dark:text-zinc-100 border-b border-slate-200 dark:border-white/[0.08] pb-1.5">
        {t.yrShort} {row.year}
      </div>
      <div className="space-y-1.5 tabular-nums">
        <div className="flex justify-between gap-3">
          <span className="text-sky-600 font-semibold">{t.legendToday}:</span>
          <span className="font-bold text-sky-600">{formatINRCompact(row.todayBalance)}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-amber-600 font-semibold">{t.legendDelayed(delayYears)}:</span>
          <span className="font-bold text-amber-600">{formatINRCompact(row.delayedBalance)}</span>
        </div>
        <div className="flex justify-between gap-3 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
          <span className="font-bold text-rose-600">{t.colGap}:</span>
          <span className="font-extrabold text-rose-600">-{formatINRCompact(row.wealthGap)}</span>
        </div>
      </div>
    </div>
  );
};

const DelayCostCalculator = ({ clientName, lang = "en", onSummaryChange }) => {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [monthlySip, setMonthlySip] = useState(15000);
  const [totalYears, setTotalYears] = useState(20);
  const [delayYears, setDelayYears] = useState(3);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [stepUpPct, setStepUpPct] = useState(0);
  const [taxView, setTaxView] = useState("pre");

  const { heroAnchorRef, showFloatingPill, scrollToHero } = useFloatingHeroPill();
  const effectiveDelay = Math.min(Math.max(1, delayYears), Math.max(1, totalYears - 1));

  const result = useMemo(() => {
    const sip = Math.max(500, Number(monthlySip) || 15000);
    const yrs = Math.max(2, Number(totalYears) || 20);
    const delay = Math.min(Math.max(1, Number(delayYears) || 1), yrs - 1);
    const remainingYrs = yrs - delay;
    const rate = Number(annualReturn) || 12;
    const step = Number(stepUpPct) || 0;

    const todaySim = calculateStepUpSip({ monthlySip: sip, annualReturnPct: rate, years: yrs, stepUpPct: step });
    const delayedSim = calculateStepUpSip({ monthlySip: sip, annualReturnPct: rate, years: remainingYrs, stepUpPct: step });

    const todayVal = taxView === "post" ? todaySim.postTaxValue : todaySim.futureValue;
    const delayedVal = taxView === "post" ? delayedSim.postTaxValue : delayedSim.futureValue;
    const costOfDelay = Math.max(0, todayVal - delayedVal);

    let low = sip;
    let high = todaySim.futureValue * 2;
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      const test = calculateStepUpSip({ monthlySip: mid, annualReturnPct: rate, years: remainingYrs, stepUpPct: step });
      const testVal = taxView === "post" ? test.postTaxValue : test.futureValue;
      if (testVal < todayVal) low = mid;
      else high = mid;
    }
    const catchUpMonthlySip = Math.ceil(high / 100) * 100;
    const extraSipNeeded = Math.max(0, catchUpMonthlySip - sip);
    const pctHigher = sip > 0 ? Math.round((extraSipNeeded / sip) * 100) : 0;
    const dailyLoss = Math.round(costOfDelay / (delay * 365));
    const savedPrincipal = Math.max(0, todaySim.totalInvested - delayedSim.totalInvested);

    const yearlySchedule = [];
    for (let yr = 1; yr <= yrs; yr++) {
      const todayRow = todaySim.yearlySchedule[yr - 1];
      const todayRowVal =
        taxView === "post"
          ? computeEquityMfPostTax(todayRow.endBalance, todayRow.totalInvested, yr).postTaxValue
          : todayRow.endBalance;

      const delayedIdx = yr - delay - 1;
      let delayedBal = 0;
      if (delayedIdx >= 0 && delayedSim.yearlySchedule[delayedIdx]) {
        const dRow = delayedSim.yearlySchedule[delayedIdx];
        delayedBal =
          taxView === "post"
            ? computeEquityMfPostTax(dRow.endBalance, dRow.totalInvested, dRow.year).postTaxValue
            : dRow.endBalance;
      }

      yearlySchedule.push({
        year: yr,
        todayBalance: todayRowVal,
        delayedBalance: delayedBal,
        wealthGap: Math.max(0, todayRowVal - delayedBal),
      });
    }

    return {
      todayCorpus: todayVal,
      delayedCorpus: delayedVal,
      remainingYrs,
      effectiveDelay: delay,
      costOfDelay,
      catchUpMonthlySip,
      extraSipNeeded,
      pctHigher,
      dailyLoss,
      savedPrincipal,
      yearlySchedule,
    };
  }, [monthlySip, totalYears, delayYears, annualReturn, stepUpPct, taxView]);

  const delayedPct =
    result.todayCorpus > 0 ? Math.min(100, Math.round((result.delayedCorpus / result.todayCorpus) * 100)) : 0;
  const lostPct = 100 - delayedPct;

  const advisoryInsights = useMemo(
    () => [
      {
        icon: Lightbulb,
        title: t.insightDailyTitle,
        body: t.insightDailyBody(formatINR(result.dailyLoss), result.effectiveDelay),
      },
      {
        icon: TrendingUp,
        title: t.insightCatchUpTitle,
        body: t.insightCatchUpBody(formatINR(result.extraSipNeeded), result.pctHigher),
      },
      {
        icon: Wallet,
        title: t.insightCompTitle,
        body: t.insightCompBody(formatINRCompact(result.savedPrincipal), formatINRCompact(result.costOfDelay)),
      },
    ],
    [t, result]
  );

  const takeawaySentence = useMemo(
    () =>
      t.takeawaySentence(
        formatINR(monthlySip),
        result.effectiveDelay,
        totalYears,
        formatINRCompact(result.todayCorpus),
        formatINRCompact(result.delayedCorpus),
        formatINRCompact(result.costOfDelay),
        formatINR(result.catchUpMonthlySip),
        taxView === "post"
      ),
    [t, monthlySip, result, totalYears, taxView]
  );

  useEffect(() => {
    const isPost = taxView === "post";
    const text =
      `${t.waGreeting(clientName?.trim())}\n\n${t.waIntro(result.effectiveDelay)}\n\n` +
      `• ${t.waSip}: *${formatINR(monthlySip)}/mo*${stepUpPct > 0 ? ` (+${stepUpPct}%/yr)` : ""}\n` +
      `• ${t.waHorizon}: *${totalYears} ${t.yearsUnit}* | ${t.waDelay}: *${result.effectiveDelay} ${t.yearsUnit}*\n` +
      `• ${t.waReturn}: *${annualReturn}% p.a.*\n\n` +
      `📊 *Impact (${isPost ? t.taxPostLabel : t.taxPreLabel})*\n` +
      `• ${t.waStartToday} (${totalYears}y): *${formatINRCompact(result.todayCorpus)}*\n` +
      `• ${t.waStartLater} (${result.remainingYrs}y): *${formatINRCompact(result.delayedCorpus)}*\n` +
      `• *${t.waLoss}: -${formatINRCompact(result.costOfDelay)}*\n` +
      `• ${t.waCatchUp}: *${formatINR(result.catchUpMonthlySip)}/mo*\n\n` +
      `${t.waTakeawayHeader}\n${takeawaySentence}\n\n` +
      `_${t.waDisclaimer}_\n— *Dalal Investments | Private Wealth Desk*`;

    const step = totalYears <= 5 ? 1 : totalYears <= 15 ? 3 : 5;
    const milestones = result.yearlySchedule
      .filter((r) => r.year === 1 || r.year % step === 0 || r.year === totalYears)
      .map((r) => ({
        year: r.year,
        sip: `${formatINR(monthlySip)}/mo`,
        invested: formatINRCompact(r.todayBalance),
        profit: `-${formatINRCompact(r.wealthGap)}`,
        total: formatINRCompact(r.delayedBalance),
      }));

    const fullTable = {
      title: `${t.viewTable} (${isPost ? t.taxPostLabel : t.taxPreLabel})`,
      headers: [t.colYear, t.colTodayBal, t.colDelayedBal, t.colGap],
      rows: result.yearlySchedule.map((row) => ({
        highlight: row.year === result.effectiveDelay + 1,
        cells: [
          `${t.yrShort} ${row.year}${row.year === result.effectiveDelay + 1 ? " ★" : ""}`,
          formatINRCompact(row.todayBalance),
          row.delayedBalance > 0 ? formatINRCompact(row.delayedBalance) : "— (Waiting)",
          `-${formatINRCompact(row.wealthGap)}`,
        ],
      })),
    };

    onSummaryChange({
      title: t.pdfTitle,
      subtitle: `${isPost ? t.taxPostLabel : t.taxPreLabel} • Waiting ${result.effectiveDelay} ${t.yearsUnit} on ${formatINR(monthlySip)}/mo`,
      takeaway: takeawaySentence,
      whatsappText: text,
      assumptions: [
        { label: t.waSip, value: `${formatINR(monthlySip)}/mo` },
        { label: t.waHorizon, value: `${totalYears} ${t.yearsUnit}` },
        { label: t.waDelay, value: `${result.effectiveDelay} ${t.yearsUnit}` },
        { label: t.waReturn, value: `${annualReturn}% p.a.` },
      ],
      highlights: [
        { label: t.startTodayLabel, sub: `Full ${totalYears} yrs`, value: formatINRCompact(result.todayCorpus) },
        { label: t.startDelayedLabel(result.effectiveDelay), sub: `${result.remainingYrs} yrs left`, value: formatINRCompact(result.delayedCorpus) },
        { label: isPost ? t.heroTitlePost : t.heroTitlePre, sub: `Catch-up: ${formatINR(result.catchUpMonthlySip)}/mo`, value: `-${formatINRCompact(result.costOfDelay)}`, isHero: true },
      ],
      insights: advisoryInsights.map(({ title, body }) => ({ title, body })),
      fullTable,
      printChart: {
        mode: "standard",
        data: result.yearlySchedule.map((r) => ({
          ...r,
          endBalance: r.todayBalance,
          totalInvested: r.delayedBalance,
        })),
        showFd: false,
        crossoverYear: result.effectiveDelay + 1,
        labels: {
          chartTitle: t.chartTitle,
          total: t.legendToday,
          invested: t.legendDelayed(result.effectiveDelay),
        },
      },
      milestones,
      disclaimer: t.waDisclaimer,
    });
  }, [
    clientName, monthlySip, totalYears, annualReturn, stepUpPct, taxView,
    result, advisoryInsights, takeawaySentence, t, onSummaryChange,
  ]);

  const chartLegends = [
    { label: t.legendToday, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
    { label: t.legendDelayed(result.effectiveDelay), textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
  ];

  return (
    <div className="w-full font-sans">
      <FloatingLiveSummaryPill
        show={showFloatingPill}
        onClick={scrollToHero}
        title={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${result.effectiveDelay}Y)`}
        heroValue={`-${formatINRCompact(result.costOfDelay)}`}
        kpis={[
          { label: t.startTodayLabel, value: formatINRCompact(result.todayCorpus) },
          {
            label: t.catchUpLabel,
            value: `${formatINR(result.catchUpMonthlySip)}/mo`,
            labelClass: "text-amber-600 dark:text-amber-400",
            valueClass: "text-amber-600 dark:text-amber-400 font-extrabold",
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
              badgeIcon={AlertTriangle}
              badgeText={`${taxView === "post" ? t.heroTitlePost : t.heroTitlePre} (${result.effectiveDelay} ${t.yearsUnit})`}
              futureValue={result.costOfDelay}
              subtitleNote={takeawaySentence}
              kpis={[
                { label: t.startTodayLabel, value: formatINRCompact(result.todayCorpus), sub: `${totalYears}Y full` },
                { label: t.startDelayedLabel(result.effectiveDelay), value: formatINRCompact(result.delayedCorpus), sub: `${result.remainingYrs}Y left` },
                { label: t.catchUpLabel, value: `${formatINR(result.catchUpMonthlySip)}/mo`, sub: `+${result.pctHigher}% SIP` },
              ]}
              splitBar={{
                leftPct: delayedPct,
                rightPct: lostPct,
                leftLabel: t.startDelayedLabel(result.effectiveDelay),
                leftValue: formatINRCompact(result.delayedCorpus),
                rightLabel: t.colGap,
                rightValue: formatINRCompact(result.costOfDelay),
              }}
            />
          </div>

          {/* 2. STICKY PARAMETER CONTROLS RAIL */}
          <aside className="xl:col-span-5 xl:col-start-1 xl:row-start-1 xl:row-span-2 xl:sticky xl:top-24 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] xl:pt-0 xl:border-t-0 xl:pr-6 xl:border-r xl:border-slate-200 xl:dark:border-white/[0.08] space-y-2.5">
            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              <TactileSliderInput
                compact
                label={t.monthlyLabel}
                tooltip={t.monthlyTip}
                value={monthlySip}
                onChange={setMonthlySip}
                min={1000}
                max={500000}
                sliderMax={150000}
                step={1000}
                prefix="₹"
                quickChips={[
                  { label: "₹10k", value: 10000 },
                  { label: "₹15k", value: 15000 },
                  { label: "₹25k", value: 25000 },
                  { label: "₹50k", value: 50000 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.delayYearsLabel}
                tooltip={t.delayYearsTip}
                value={effectiveDelay}
                onChange={(val) => setDelayYears(Math.min(val, totalYears - 1))}
                min={1}
                max={Math.max(1, totalYears - 1)}
                step={1}
                suffix={t.yearsUnit}
                quickChips={[
                  { label: "1Y", value: 1 },
                  { label: "2Y", value: 2 },
                  { label: "3Y", value: 3 },
                  { label: "5Y", value: 5 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.totalYearsLabel}
                tooltip={t.totalYearsTip}
                value={totalYears}
                onChange={(val) => {
                  setTotalYears(val);
                  if (delayYears >= val) setDelayYears(Math.max(1, val - 1));
                }}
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
                label={t.returnLabel}
                tooltip={t.returnTip}
                value={annualReturn}
                onChange={setAnnualReturn}
                min={6}
                max={20}
                step={0.5}
                suffix="%"
                quickChips={[
                  { label: "10%", value: 10 },
                  { label: "12%", value: 12 },
                  { label: "14%", value: 14 },
                ]}
              />

              <TactileSliderInput
                compact
                label={t.stepUpLabel}
                tooltip={t.stepUpTip}
                value={stepUpPct}
                onChange={setStepUpPct}
                min={0}
                max={20}
                step={1}
                suffix="%"
                quickChips={[
                  { label: "0%", value: 0 },
                  { label: "5%", value: 5 },
                  { label: "10%", value: 10 },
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
                    <AreaChart data={result.yearlySchedule} margin={{ top: 22, right: 8, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="delayTodayGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                      <XAxis dataKey="year" tickFormatter={(v) => `${t.yrShort} ${v}`} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} minTickGap={24} interval="preserveStartEnd" />
                      <YAxis tickFormatter={(v) => formatINRCompact(v)} tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }} axisLine={false} tickLine={false} width={54} tickCount={5} />
                      <Tooltip cursor={{ stroke: "#0284c7", strokeWidth: 1.5, strokeDasharray: "4 4" }} content={<CustomDelayTooltip t={t} delayYears={result.effectiveDelay} />} />
                      <ReferenceLine
                        x={result.effectiveDelay + 1}
                        stroke="#d97706"
                        strokeDasharray="4 4"
                        label={{ value: t.delayMarker(result.effectiveDelay + 1), position: "top", fill: "#d97706", fontSize: 10, fontWeight: 700 }}
                      />
                      <Area type="monotone" dataKey="todayBalance" stroke="#0284c7" strokeWidth={2.5} fill="url(#delayTodayGrad)" />
                      <Area type="monotone" dataKey="delayedBalance" stroke="#d97706" strokeWidth={2} strokeDasharray="5 3" fillOpacity={0} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              renderTable={() => (
                <div className="space-y-0">
                  <div className="px-3 py-1.5 bg-sky-50/90 dark:bg-sky-400/[0.08] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                    {t.tableInsightBanner(result.effectiveDelay + 1, formatINR(result.catchUpMonthlySip))}
                  </div>
                  <table className="w-full text-left border-collapse text-[11px] sm:text-xs tabular-nums">
                    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#111114] border-b border-slate-300 dark:border-white/[0.08] font-extrabold text-slate-800 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colYear}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colTodayBal}</th>
                        <th className="py-2 px-2.5 whitespace-nowrap">{t.colDelayedBal}</th>
                        <th className="py-2 px-2.5 text-right whitespace-nowrap">{t.colGap}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                      {result.yearlySchedule.map((row) => {
                        const isStart = row.year === result.effectiveDelay + 1;
                        return (
                          <tr key={row.year} className={isStart ? "bg-sky-50/90 dark:bg-sky-400/[0.08]" : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"}>
                            <td className="py-2 px-2.5 font-bold whitespace-nowrap">{t.yrShort} {row.year}{isStart ? " ★" : ""}</td>
                            <td className="py-2 px-2.5 font-bold text-sky-700 dark:text-sky-300 whitespace-nowrap">{formatINRCompact(row.todayBalance)}</td>
                            <td className="py-2 px-2.5 font-semibold text-amber-600 whitespace-nowrap">
                              {row.delayedBalance > 0 ? formatINRCompact(row.delayedBalance) : "—"}
                            </td>
                            <td className="py-2 px-2.5 text-right font-extrabold text-rose-600 whitespace-nowrap">-{formatINRCompact(row.wealthGap)}</td>
                          </tr>
                        );
                      })}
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

export default DelayCostCalculator;
