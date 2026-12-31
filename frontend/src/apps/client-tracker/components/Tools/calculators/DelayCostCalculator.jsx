import React, { useState, useMemo, useEffect, useRef } from "react";
import { AlertTriangle, Lightbulb, TrendingUp, Wallet, Loader2, Calendar, Info } from "lucide-react";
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
    addonStepUp: "Annual SIP Step-Up",
    storyBadge: "Cost of Waiting Story",
    storyHeadlinePre: (delay) => `Waiting ${delay} ${delay === 1 ? "year" : "years"} permanently costs you`,
    storyHeadlinePost: (delay) => `After tax, waiting ${delay} ${delay === 1 ? "year" : "years"} permanently costs`,
    heroTitlePre: "Wealth Lost Due to Waiting",
    heroTitlePost: "Post-Tax Wealth Lost",
    startTodayLabel: "Start Today",
    startDelayedLabel: (d) => `Wait ${d} ${d === 1 ? "Yr" : "Yrs"}`,
    catchUpLabel: "Catch-Up SIP",
    step1Tag: "Chapter 1 • The Baseline",
    step1Title: (yrs) => `If you start today (${yrs} years)`,
    step1Desc: (sip, invested, corpus, isPost) =>
      `Starting a ${sip}/mo SIP right away builds ${corpus}${isPost ? " (post-tax)" : ""} from ${invested} invested across the full horizon.`,
    step2Tag: "Chapter 2 • The Delay",
    step2Title: (delay, remYrs) => `If you wait ${delay} ${delay === 1 ? "year" : "years"} (${remYrs} yrs left)`,
    step2Desc: (saved, corpus) =>
      `Postponing saves ${saved} in SIP installments, but cuts your final wealth down to ${corpus} because early years never compound.`,
    step3Tag: "Chapter 3 • Catch-Up Reality",
    step3Title: "Cost of delay & catch-up effort",
    step3Desc: (loss, catchUp, extraSip, dailyLoss) =>
      `You lose ${loss} permanently (~${dailyLoss}/day). Catching up later requires raising your SIP by +${extraSip}/mo to ${catchUp}/mo.`,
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
    addonStepUp: "सालाना SIP स्टेप-अप",
    storyBadge: "देरी की कीमत की कहानी",
    storyHeadlinePre: (delay) => `${delay} साल इंतजार करने की स्थायी कीमत`,
    storyHeadlinePost: (delay) => `टैक्स के बाद, ${delay} साल देरी की स्थायी कीमत`,
    heroTitlePre: "देरी के कारण हुआ नुकसान",
    heroTitlePost: "पोस्ट-टैक्स वेल्थ नुकसान",
    startTodayLabel: "आज शुरुआत",
    startDelayedLabel: (d) => `${d} साल देरी`,
    catchUpLabel: "कैच-अप SIP",
    step1Tag: "अध्याय 1 • आधार योजना",
    step1Title: (yrs) => `यदि आप आज शुरू करते हैं (${yrs} साल)`,
    step1Desc: (sip, invested, corpus, isPost) =>
      `आज ही ${sip}/माह की SIP शुरू करने से कुल ${invested} निवेश पर ${corpus}${isPost ? " (टैक्स के बाद)" : ""} बनता है।`,
    step2Tag: "अध्याय 2 • देरी का असर",
    step2Title: (delay, remYrs) => `यदि आप ${delay} साल इंतजार करते हैं (${remYrs} साल शेष)`,
    step2Desc: (saved, corpus) =>
      `देरी से केवल ${saved} का निवेश बचता है, लेकिन शुरुआती कंपाउंडिंग छूटने से फंड घटकर ${corpus} रह जाता है।`,
    step3Tag: "अध्याय 3 • बराबरी की कीमत",
    step3Title: "स्थायी नुकसान और कैच-अप SIP",
    step3Desc: (loss, catchUp, extraSip, dailyLoss) =>
      `आपको ${loss} (~${dailyLoss}/दिन) का स्थायी नुकसान होता है। बराबरी के लिए +${extraSip}/माह बढ़ाकर ${catchUp}/माह निवेश करना होगा।`,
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
    addonStepUp: "વાર્ષિક SIP સ્ટેપ-અપ",
    storyBadge: "વિલંબની કિંમતની વાર્તા",
    storyHeadlinePre: (delay) => `${delay} વર્ષ રાહ જોવાની કાયમી કિંમત`,
    storyHeadlinePost: (delay) => `ટેક્સ પછી, ${delay} વર્ષ વિલંબની કાયમી કિંમત`,
    heroTitlePre: "વિલંબને કારણે થયેલું નુકસાન",
    heroTitlePost: "પોસ્ટ-ટેક્સ વેલ્થ નુકસાન",
    startTodayLabel: "આજે શરૂઆત",
    startDelayedLabel: (d) => `${d} વર્ષ વિલંબ`,
    catchUpLabel: "કેચ-અપ SIP",
    step1Tag: "પ્રકરણ 1 • મૂળ યોજના",
    step1Title: (yrs) => `જો તમે આજે શરૂ કરો (${yrs} વર્ષ)`,
    step1Desc: (sip, invested, corpus, isPost) =>
      `આજે જ ${sip}/માસ ની SIP શરૂ કરવાથી કુલ ${invested} રોકાણ પર ${corpus}${isPost ? " (ટેક્સ પછી)" : ""} બને છે.`,
    step2Tag: "પ્રકરણ 2 • વિલંબની અસર",
    step2Title: (delay, remYrs) => `જો તમે ${delay} વર્ષ રાહ જુઓ (${remYrs} વર્ષ બાકી)`,
    step2Desc: (saved, corpus) =>
      `રાહ જોવાથી ફક્ત ${saved} નું રોકાણ બચે છે, પણ શરૂઆતના કમ્પાઉન્ડિંગ વિના ફંડ ઘટીને ${corpus} રહી જાય છે.`,
    step3Tag: "પ્રકરણ 3 • બરાબરીની કિંમત",
    step3Title: "કાયમી નુકસાન અને કેચ-અપ SIP",
    step3Desc: (loss, catchUp, extraSip, dailyLoss) =>
      `તમને ${loss} (~${dailyLoss}/દિવસ) નું કાયમી નુકસાન થાય છે. બરાબરી માટે +${extraSip}/માસ વધારીને ${catchUp}/માસ રોકવા પડશે.`,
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
  const [showStepUpPanel, setShowStepUpPanel] = useState(false);
  const [taxView, setTaxView] = useState("pre");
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
      todayInvested: todaySim.totalInvested,
      delayedInvested: delayedSim.totalInvested,
      todayPreTax: todaySim.futureValue,
      delayedPreTax: delayedSim.futureValue,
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

  const storyChapters = useMemo(
    () => [
      {
        tag: t.step1Tag,
        title: t.step1Title(totalYears),
        amount: formatINRCompact(result.todayCorpus),
        body: t.step1Desc(
          formatINR(monthlySip),
          formatINRCompact(result.todayInvested),
          formatINRCompact(result.todayCorpus),
          taxView === "post"
        ),
        dotClass: "bg-slate-900 dark:bg-zinc-100",
        tagClass: "text-slate-400 dark:text-zinc-500",
        amountClass: "text-slate-900 dark:text-zinc-100",
      },
      {
        tag: t.step2Tag,
        title: t.step2Title(result.effectiveDelay, result.remainingYrs),
        amount: formatINRCompact(result.delayedCorpus),
        body: t.step2Desc(
          formatINRCompact(result.savedPrincipal),
          formatINRCompact(result.delayedCorpus)
        ),
        dotClass: "bg-amber-500",
        tagClass: "text-amber-600 dark:text-amber-400",
        amountClass: "text-amber-600 dark:text-amber-400",
      },
      {
        tag: t.step3Tag,
        title: t.step3Title,
        amount: `-${formatINRCompact(result.costOfDelay)}`,
        body: t.step3Desc(
          formatINRCompact(result.costOfDelay),
          formatINR(result.catchUpMonthlySip),
          formatINR(result.extraSipNeeded),
          formatINR(result.dailyLoss)
        ),
        dotClass: "bg-rose-500",
        tagClass: "text-rose-600 dark:text-rose-400",
        amountClass: "text-rose-600 dark:text-rose-400",
      },
    ],
    [t, totalYears, monthlySip, result, taxView]
  );

  const unifiedStoryProof = useMemo(() => {
    const isPost = taxView === "post";
    const steps = [
      {
        label: t.startTodayLabel,
        detail: `${totalYears} ${t.yearsUnit} • ${formatINRCompact(result.todayInvested)} ${t.invested?.toLowerCase?.() || "invested"} @ ${annualReturn}%`,
        value: formatINR(result.todayCorpus),
      },
      {
        label: t.startDelayedLabel(result.effectiveDelay),
        detail: `${result.remainingYrs} ${t.yearsUnit} • ${formatINRCompact(result.delayedInvested)} ${t.invested?.toLowerCase?.() || "invested"} (saves ${formatINRCompact(result.savedPrincipal)} principal)`,
        value: `− ${formatINR(result.delayedCorpus)}`,
      },
      {
        label: isPost ? t.heroTitlePost : t.heroTitlePre,
        detail: `${t.catchUpLabel}: ${formatINR(result.catchUpMonthlySip)}/mo (+${result.pctHigher}% SIP needed)`,
        value: formatINR(result.costOfDelay),
      },
    ];

    return {
      title: t.storyBadge,
      resultValue: `-${formatINRCompact(result.costOfDelay)}`,
      exactValue: `Permanent loss: -${formatINR(result.costOfDelay)} (${formatINR(result.dailyLoss)}/day)`,
      rule: `${totalYears}Y horizon minus ${result.effectiveDelay}Y wait @ ${annualReturn}% p.a.${stepUpPct > 0 ? ` + ${stepUpPct}%/yr step-up` : ""}${isPost ? " • Post-Tax (12.5% LTCG > ₹1.25L)" : " • Pre-Tax"}`,
      steps,
      auditTable: {
        title: `${t.chartTitle} (${totalYears} ${t.yearsUnit})`,
        headers: [t.colYear, t.colTodayBal, t.colDelayedBal, t.colGap],
        rows: result.yearlySchedule.map((row) => [
          `${t.yrShort} ${row.year}`,
          formatINRCompact(row.todayBalance),
          row.delayedBalance > 0 ? formatINRCompact(row.delayedBalance) : "—",
          `-${formatINRCompact(row.wealthGap)}`,
        ]),
      },
    };
  }, [t, taxView, totalYears, annualReturn, stepUpPct, result]);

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
      storyChapters: storyChapters.map(({ tag, title, amount, body }) => ({ tag, title, amount, body })),
      mathBreakdownSteps: unifiedStoryProof.steps,
      printExtraNote: `Delaying ${result.effectiveDelay} ${t.yearsUnit} only saves ${formatINRCompact(result.savedPrincipal)} in installments, but permanently costs ${formatINRCompact(result.costOfDelay)}. Catching up requires ${formatINR(result.catchUpMonthlySip)}/mo (+${result.pctHigher}%).`,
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
    result, advisoryInsights, takeawaySentence, storyChapters, unifiedStoryProof, t, onSummaryChange,
  ]);

  const chartLegends = [
    { label: t.legendToday, textClass: "text-sky-700 dark:text-sky-300", dotClass: "bg-sky-600" },
    { label: t.legendDelayed(result.effectiveDelay), textClass: "text-amber-700 dark:text-amber-300", dotClass: "bg-amber-500" },
  ];

  const exploreTabs = [
    { id: "chart", label: t.viewChart || "Cost Trajectory", icon: TrendingUp },
    { id: "table", label: t.viewTable || "Yearly Table", icon: Calendar },
    { id: "insights", label: "Talking Points", icon: Lightbulb },
    { id: "math", label: "How Math Works", icon: Info },
  ];

  const renderInputControls = () => (
    <div className="space-y-4">
      <CleanSlider
        id="delay-monthly-sip"
        label={t.monthlyLabel}
        value={monthlySip}
        min={1000}
        max={150000}
        step={1000}
        prefix="₹"
        presets={[
          { label: "₹10k", value: 10000 },
          { label: "₹15k", value: 15000 },
          { label: "₹25k", value: 25000 },
          { label: "₹50k", value: 50000 },
        ]}
        onChange={(val) => {
          setMonthlySip(val);
          triggerRecalc();
        }}
      />

      <CleanSlider
        id="delay-years"
        label={t.delayYearsLabel}
        value={effectiveDelay}
        min={1}
        max={Math.max(1, totalYears - 1)}
        step={1}
        suffix={` ${t.yearsUnit}`}
        presets={[
          { label: "1Y", value: 1 },
          { label: "2Y", value: 2 },
          { label: "3Y", value: 3 },
          { label: "5Y", value: 5 },
        ]}
        onChange={(val) => {
          setDelayYears(Math.min(val, totalYears - 1));
          triggerRecalc();
        }}
      />

      <CleanSlider
        id="delay-total-years"
        label={t.totalYearsLabel}
        value={totalYears}
        min={5}
        max={35}
        step={1}
        suffix={` ${t.yearsUnit}`}
        presets={[
          { label: "10Y", value: 10 },
          { label: "15Y", value: 15 },
          { label: "20Y", value: 20 },
          { label: "25Y", value: 25 },
        ]}
        onChange={(val) => {
          setTotalYears(val);
          if (delayYears >= val) setDelayYears(Math.max(1, val - 1));
          triggerRecalc();
        }}
      />

      <CleanSlider
        id="delay-return"
        label={t.returnLabel}
        value={annualReturn}
        min={6}
        max={20}
        step={0.5}
        suffix="% p.a."
        presets={[
          { label: "10%", value: 10 },
          { label: "12%", value: 12 },
          { label: "14%", value: 14 },
        ]}
        onChange={(val) => {
          setAnnualReturn(val);
          triggerRecalc();
        }}
      />

      <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08]">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-zinc-500 mb-1">
          {t.addonsLabel || "Optional Assumptions"}
        </div>

        <InlineToggleRow
          label={t.addonStepUp || "Annual SIP Step-Up"}
          description="Increase SIP yearly as income grows"
          active={showStepUpPanel || stepUpPct > 0}
          onToggle={() => {
            if (showStepUpPanel || stepUpPct > 0) {
              setShowStepUpPanel(false);
              setStepUpPct(0);
            } else {
              setShowStepUpPanel(true);
              if (stepUpPct === 0) setStepUpPct(10);
            }
            triggerRecalc();
          }}
        >
          <CleanSlider
            id="delay-stepup"
            label={t.stepUpLabel}
            value={stepUpPct}
            min={0}
            max={20}
            step={1}
            suffix="% / yr"
            presets={[
              { label: "5%", value: 5 },
              { label: "10%", value: 10 },
            ]}
            onChange={(val) => {
              setStepUpPct(val);
              triggerRecalc();
            }}
          />
        </InlineToggleRow>

        <InlineToggleRow
          label="Post-Tax (LTCG 12.5%)"
          description="Factor estimated equity LTCG above ₹1.25L/yr"
          active={taxView === "post"}
          onToggle={() => {
            setTaxView(taxView === "post" ? "pre" : "post");
            triggerRecalc();
          }}
        />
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
              <span>{result.effectiveDelay}Y Delay</span>
              <span>•</span>
              <span>{totalYears}Y Horizon</span>
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">
                -{formatINRCompact(result.costOfDelay)}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                Catch-up: {formatINR(result.catchUpMonthlySip)}/mo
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
                      {taxView === "post" ? t.heroTitlePost : t.heroTitlePre}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300">
                      <AlertTriangle size={11} />
                      {result.effectiveDelay} {t.yearsUnit} delay ({result.remainingYrs} {t.yearsUnit} left)
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-rose-600 dark:text-rose-400">
                      -{formatINRCompact(result.costOfDelay)}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden flex">
                    <div
                      className="bg-slate-800 dark:bg-zinc-200 h-full transition-all duration-300"
                      style={{ width: `${delayedPct}%` }}
                    />
                    <div
                      className="bg-rose-500 h-full transition-all duration-300"
                      style={{ width: `${lostPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                    <span>{t.startDelayedLabel(result.effectiveDelay)} {delayedPct}%</span>
                    <span className="text-rose-600 dark:text-rose-400">
                      Lost {lostPct}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 p-5 sm:p-6 bg-slate-50/60 dark:bg-white/[0.015] flex flex-col justify-center space-y-2.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.startTodayLabel}</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">{formatINRCompact(result.todayCorpus)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-zinc-400">{t.startDelayedLabel(result.effectiveDelay)}</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{formatINRCompact(result.delayedCorpus)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-zinc-200">{t.catchUpLabel}</span>
                  <span className="font-black text-rose-600 dark:text-rose-400 text-sm">{formatINR(result.catchUpMonthlySip)}/mo</span>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200">{t.chartTitle}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">{t.chartSub}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                  {chartLegends.map((leg) => (
                    <span key={leg.label} className={`inline-flex items-center gap-1.5 ${leg.textClass}`}>
                      <span className={`w-2.5 h-2.5 rounded-full ${leg.dotClass}`} />
                      {leg.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="w-full h-[220px] sm:h-[260px]">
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
            </div>
          )}

          {activeDeepTab === "table" && (
            <div className="space-y-3 pt-1">
              <div className="px-3 py-2 rounded-lg bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-200/70 dark:border-sky-400/20 text-[11px] font-semibold text-sky-900 dark:text-sky-200">
                {t.tableInsightBanner(result.effectiveDelay + 1, formatINR(result.catchUpMonthlySip))}
              </div>
              <div className="sm:hidden divide-y divide-slate-200 dark:divide-white/[0.08] border border-slate-200 dark:border-white/[0.08] rounded-xl bg-white dark:bg-[#0d111a] max-h-[380px] overflow-y-auto">
                {result.yearlySchedule.map((row) => {
                  const isStart = row.year === result.effectiveDelay + 1;
                  return (
                    <div key={row.year} className={`p-3 space-y-1.5 tabular-nums ${isStart ? "bg-sky-50/70 dark:bg-sky-400/[0.06]" : ""}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">{t.yrShort} {row.year}{isStart ? " ★" : ""}</span>
                        <span className="text-xs font-black text-rose-600 dark:text-rose-400">-{formatINRCompact(row.wealthGap)} gap</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                        <span>Today: <strong className="text-sky-700 dark:text-sky-300">{formatINRCompact(row.todayBalance)}</strong></span>
                        <span>Delayed: <strong className="text-amber-600">{row.delayedBalance > 0 ? formatINRCompact(row.delayedBalance) : "—"}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="hidden sm:block max-h-[360px] overflow-y-auto border border-slate-200 dark:border-white/[0.08] rounded-xl">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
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
                          <td className="py-2 px-2.5 font-semibold text-amber-600 whitespace-nowrap">{row.delayedBalance > 0 ? formatINRCompact(row.delayedBalance) : "—"}</td>
                          <td className="py-2 px-2.5 text-right font-extrabold text-rose-600 whitespace-nowrap">-{formatINRCompact(row.wealthGap)}</td>
                        </tr>
                      );
                    })}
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
            Illustrative calculation for investor education &amp; planning purposes only. Mutual Fund investments are subject to market risks; assumed returns are not guaranteed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DelayCostCalculator;
