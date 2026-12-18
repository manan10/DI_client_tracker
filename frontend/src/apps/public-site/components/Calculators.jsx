import React, { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import ScrambleText from "./ScrambleText";
import {
  TrendingUp,
  Wallet,
  Compass,
  Clock,
  Layers,
  ArrowDownCircle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  PhoneCall,
  RotateCcw,
  Info
} from "lucide-react";

const COPY = {
  en: {
    badge: "Illustrative Investor Education Tools • ARN-6217",
    hubTitle: "Mutual Fund & Goal Calculators",
    hubDesc:
      "Select an illustrative calculator below to explore SIP compounding, annual step-ups, goal targets, or retirement SWP cashflows using assumed rates of return.",
    groups: [
      { id: "wealth", label: "SIP & Goal Illustration" },
      { id: "cashflow", label: "Retirement & SWP Cashflow" }
    ],
    calculators: [
      {
        id: "sip",
        group: "wealth",
        shortTag: "SIP",
        name: "SIP & Step-Up Calculator",
        shortDesc: "Monthly SIP with optional annual step-up",
        subtitle:
          "Illustrate how regular monthly SIPs and an annual step-up percentage compound over your chosen investment horizon.",
        icon: TrendingUp
      },
      {
        id: "lumpsum",
        group: "wealth",
        shortTag: "LUMPSUM",
        name: "Lumpsum Compounding",
        shortDesc: "One-time investment growth illustration",
        subtitle:
          "Explore how a one-time mutual fund allocation compounds over time at an assumed annual rate of return.",
        icon: Wallet
      },
      {
        id: "goal",
        group: "wealth",
        shortTag: "GOAL",
        name: "Life Goal SIP Planner",
        shortDesc: "Monthly SIP needed for a future goal",
        subtitle:
          "Estimate the illustrative monthly SIP needed for children's education, marriage, or a milestone—adjusted for assumed inflation.",
        icon: Compass
      },
      {
        id: "delay",
        group: "wealth",
        shortTag: "DELAY",
        name: "Cost of Delay",
        shortDesc: "Starting today vs. waiting a few years",
        subtitle:
          "Compare the illustrative difference between starting a monthly SIP today versus postponing by 1 to 5 years.",
        icon: Clock
      },
      {
        id: "sip-swp",
        group: "cashflow",
        shortTag: "BUILD+SWP",
        name: "Retirement Build + SWP",
        shortDesc: "Accumulate via SIP, then draw monthly SWP",
        subtitle:
          "Model a two-stage journey: building a retirement corpus through monthly SIPs and drawing regular monthly SWP cashflows.",
        icon: Layers
      },
      {
        id: "swp",
        group: "cashflow",
        shortTag: "SWP",
        name: "SWP Cashflow Illustrator",
        shortDesc: "Monthly withdrawals from an existing corpus",
        subtitle:
          "Illustrate monthly Systematic Withdrawal Plan (SWP) payouts and remaining corpus over your chosen withdrawal period.",
        icon: ArrowDownCircle
      }
    ],
    backToAllBtn: "All Calculators",
    resetKeyLabel: "AC / Reset",
    lcdModeTag: "ILLUSTRATIVE CALCULATOR • ASSUMED RATES*",
    assumedNote:
      "*Figures shown are purely hypothetical arithmetic illustrations based on assumed rates of return for investor education only. They do not represent actual scheme performance, assured returns, or guarantees. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    discussBtn: "Discuss With Udaybhai",
    whatsappBtn: "Share on WhatsApp",
    labels: {
      monthlySip: "Monthly SIP Amount",
      annualStepUp: "Annual SIP Step-Up",
      lumpsumAmount: "One-Time Amount",
      years: "Investment Period",
      assumedReturn: "Assumed Return (p.a.)*",
      targetGoalToday: "Goal Cost Today",
      inflationRate: "Assumed Inflation*",
      delayYears: "Delay Start By",
      swpMonthly: "Monthly SWP Draw",
      swpYears: "Withdrawal Period",
      swpReturn: "Assumed SWP Return*",
      investedAmount: "Your Principal Invested",
      investedSub: "Total cash contributed by you",
      illustrativeGain: "Illustrative Compounding Gain*",
      gainSub: "Estimated growth at assumed rate*",
      illustrativeCorpus: "Illustrative Maturity Value*",
      futureGoalCost: "Inflation-Adjusted Cost*",
      futureGoalSub: "Estimated goal cost in future rupees*",
      todayGoalSub: "Cost if purchased today",
      requiredSip: "Illustrative Monthly SIP*",
      startTodayCorpus: "Starting Today*",
      startTodaySub: "Full investment runway",
      delayedCorpus: "Starting After Delay*",
      delayedSub: "Shorter compounding window",
      costOfDelayVal: "Illustrative Cost of Waiting*",
      accumulatedCorpus: "Retirement Corpus Built*",
      totalWithdrawn: "Total SWP Withdrawn",
      withdrawnSub: "Cumulative monthly payouts",
      closingBalance: "Illustrative Closing Balance*",
      closingSub: "Estimated corpus left after SWP*"
    }
  },
  hi: {
    badge: "निवेशक शिक्षा कैलकुलेटर • ARN-6217",
    hubTitle: "म्यूचुअल फंड और लक्ष्य कैलकुलेटर",
    hubDesc:
      "अनुमानित रिटर्न दरों के आधार पर SIP कंपाउंडिंग, वार्षिक स्टेप-अप, लक्ष्य राशि या रिटायरमेंट SWP कैशफ्लो को समझने के लिए नीचे एक कैलकुलेटर चुनें।",
    groups: [
      { id: "wealth", label: "SIP और लक्ष्य चित्रण" },
      { id: "cashflow", label: "रिटायरमेंट और SWP कैशफ्लो" }
    ],
    calculators: [
      {
        id: "sip",
        group: "wealth",
        shortTag: "SIP",
        name: "SIP और स्टेप-अप कैलकुलेटर",
        shortDesc: "वार्षिक स्टेप-अप के साथ मासिक SIP",
        subtitle:
          "देखें कि नियमित मासिक SIP और वार्षिक स्टेप-अप प्रतिशत आपकी चुनी हुई अवधि में कैसे बढ़ता है।",
        icon: TrendingUp
      },
      {
        id: "lumpsum",
        group: "wealth",
        shortTag: "LUMPSUM",
        name: "लम्पसम कंपाउंडिंग",
        shortDesc: "एकमुश्त निवेश वृद्धि चित्रण",
        subtitle:
          "अनुमानित वार्षिक रिटर्न दर पर एकमुश्त म्यूचुअल फंड निवेश की संभावित वृद्धि देखें।",
        icon: Wallet
      },
      {
        id: "goal",
        group: "wealth",
        shortTag: "GOAL",
        name: "लक्ष्य SIP कैलकुलेटर",
        shortDesc: "भविष्य के लक्ष्य के लिए आवश्यक मासिक SIP",
        subtitle:
          "बच्चों की शिक्षा या विवाह के लिए महंगाई-समायोजित लक्ष्य हेतु अनुमानित मासिक SIP जानें।",
        icon: Compass
      },
      {
        id: "delay",
        group: "wealth",
        shortTag: "DELAY",
        name: "देरी की लागत (Cost of Delay)",
        shortDesc: "आज शुरू करना बनाम कुछ वर्ष इंतजार करना",
        subtitle:
          "आज मासिक SIP शुरू करने बनाम 1 से 5 वर्ष की देरी करने के बीच के अंतर को समझें।",
        icon: Clock
      },
      {
        id: "sip-swp",
        group: "cashflow",
        shortTag: "BUILD+SWP",
        name: "रिटायरमेंट निर्माण + SWP",
        shortDesc: "SIP से कोष बनाएं, फिर मासिक SWP लें",
        subtitle:
          "दो-चरणीय यात्रा: मासिक SIP द्वारा रिटायरमेंट कोष बनाना और उसके बाद नियमित मासिक SWP निकासी।",
        icon: Layers
      },
      {
        id: "swp",
        group: "cashflow",
        shortTag: "SWP",
        name: "SWP कैशफ्लो कैलकुलेटर",
        shortDesc: "मौजूदा कोष से मासिक निकासी",
        subtitle:
          "अपनी चुनी हुई अवधि में मासिक सिस्टमैटिक विड्रॉल प्लान (SWP) निकासी और शेष राशि का उदाहरण देखें।",
        icon: ArrowDownCircle
      }
    ],
    backToAllBtn: "सभी कैलकुलेटर",
    resetKeyLabel: "AC / रीसेट",
    lcdModeTag: "उदाहरणात्मक कैलकुलेटर • अनुमानित दरें*",
    assumedNote:
      "*दिखाए गए आंकड़े केवल निवेशक शिक्षा के लिए अनुमानित रिटर्न दरों पर आधारित काल्पनिक गणितीय चित्रण हैं। ये वास्तविक योजना प्रदर्शन या सुनिश्चित रिटर्न की गारंटी नहीं हैं। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें।",
    discussBtn: "उदयभाई से चर्चा करें",
    whatsappBtn: "WhatsApp पर भेजें",
    labels: {
      monthlySip: "मासिक SIP राशि",
      annualStepUp: "वार्षिक स्टेप-अप",
      lumpsumAmount: "एकमुश्त राशि",
      years: "निवेश अवधि",
      assumedReturn: "अनुमानित रिटर्न*",
      targetGoalToday: "आज लक्ष्य लागत",
      inflationRate: "अनुमानित महंगाई*",
      delayYears: "देरी (वर्ष)",
      swpMonthly: "मासिक SWP निकासी",
      swpYears: "निकासी अवधि",
      swpReturn: "SWP अनुमानित रिटर्न*",
      investedAmount: "आपकी कुल निवेशित पूंजी",
      investedSub: "आपके द्वारा जमा की गई कुल राशि",
      illustrativeGain: "उदाहरणात्मक लाभ*",
      gainSub: "अनुमानित दर पर संभावित वृद्धि*",
      illustrativeCorpus: "कुल उदाहरणात्मक मूल्य*",
      futureGoalCost: "भविष्य लक्ष्य लागत*",
      futureGoalSub: "महंगाई जोड़ने के बाद अनुमानित लागत*",
      todayGoalSub: "आज की कीमत के अनुसार",
      requiredSip: "आवश्यक मासिक SIP*",
      startTodayCorpus: "आज शुरू करने पर*",
      startTodaySub: "पूरी अवधि का लाभ",
      delayedCorpus: "देरी से शुरू करने पर*",
      delayedSub: "कम समय मिलने के कारण",
      costOfDelayVal: "देरी का उदाहरणात्मक अंतर*",
      accumulatedCorpus: "रिटायरमेंट पर संभावित कोष*",
      totalWithdrawn: "कुल SWP निकासी",
      withdrawnSub: "कुल मासिक निकासी राशि",
      closingBalance: "उदाहरणात्मक शेष राशि*",
      closingSub: "SWP के बाद बची अनुमानित राशि*"
    }
  },
  gu: {
    badge: "રોકાણકાર શિક્ષણ કેલ્ક્યુલેટર • ARN-6217",
    hubTitle: "મ્યુચ્યુઅલ ફંડ અને ધ્યેય કેલ્ક્યુલેટર",
    hubDesc:
      "અંદાજિત વળતર દરો પર આધારિત SIP કમ્પાઉન્ડિંગ, વાર્ષિક સ્ટેપ-અપ, ધ્યેય રકમ અથવા રિટાયરમેન્ટ SWP કેશફ્લો સમજવા માટે નીચેનું કેલ્ક્યુલેટર પસંદ કરો.",
    groups: [
      { id: "wealth", label: "SIP અને ધ્યેય ચિત્રણ" },
      { id: "cashflow", label: "નિવૃત્તિ અને SWP કેશફ્લો" }
    ],
    calculators: [
      {
        id: "sip",
        group: "wealth",
        shortTag: "SIP",
        name: "SIP અને સ્ટેપ-અપ કેલ્ક્યુલેટર",
        shortDesc: "વાર્ષિક સ્ટેપ-અપ સાથે માસિક SIP",
        subtitle:
          "નિયમિત માસિક SIP અને વાર્ષિક સ્ટેપ-અપ ટકાવારી તમારી પસંદ કરેલી અવધિમાં કેવી રીતે વધે છે તે જુઓ.",
        icon: TrendingUp
      },
      {
        id: "lumpsum",
        group: "wealth",
        shortTag: "LUMPSUM",
        name: "લમ્પસમ કમ્પાઉન્ડિંગ",
        shortDesc: "એકસામટા રોકાણ વૃદ્ધિનું ચિત્રણ",
        subtitle:
          "અંદાજિત વાર્ષિક વળતર દરે એકસામટા મ્યુચ્યુઅલ ફંડ રોકાણની સંભવિત વૃદ્ધિ જુઓ.",
        icon: Wallet
      },
      {
        id: "goal",
        group: "wealth",
        shortTag: "GOAL",
        name: "ધ્યેય SIP કેલ્ક્યુલેટર",
        shortDesc: "ભવિષ્યના ધ્યેય માટે જરૂરી માસિક SIP",
        subtitle:
          "બાળકોના શિક્ષણ અથવા લગ્ન માટે મોંઘવારી-સમાયોજિત ધ્યેય હેતુ અંદાજિત માસિક SIP જાણો.",
        icon: Compass
      },
      {
        id: "delay",
        group: "wealth",
        shortTag: "DELAY",
        name: "વિલંબની કિંમત (Cost of Delay)",
        shortDesc: "આજે શરૂ કરવું વિરુદ્ધ થોડા વર્ષ રાહ જોવી",
        subtitle:
          "આજે માસિક SIP શરૂ કરવા વિરુદ્ધ 1 થી 5 વર્ષનો વિલંબ કરવા વચ્ચેનો તફાવત સમજો.",
        icon: Clock
      },
      {
        id: "sip-swp",
        group: "cashflow",
        shortTag: "BUILD+SWP",
        name: "રિટાયરમેન્ટ નિર્માણ + SWP",
        shortDesc: "SIP થી ભંડોળ બનાવો, પછી માસિક SWP લો",
        subtitle:
          "બે-તબક્કાની સફર: માસિક SIP દ્વારા નિવૃત્તિ ભંડોળ બનાવવું અને ત્યારબાદ નિયમિત માસિક SWP ઉપાડ.",
        icon: Layers
      },
      {
        id: "swp",
        group: "cashflow",
        shortTag: "SWP",
        name: "SWP કેશફ્લો કેલ્ક્યુલેટર",
        shortDesc: "વર્તમાન ભંડોળમાંથી માસિક ઉપાડ",
        subtitle:
          "તમારી પસંદ કરેલી અવધિમાં માસિક સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) ઉપાડ અને બાકી રહેલી રકમ જુઓ.",
        icon: ArrowDownCircle
      }
    ],
    backToAllBtn: "બધા કેલ્ક્યુલેટર",
    resetKeyLabel: "AC / રીસેટ",
    lcdModeTag: "ઉદાહરણાત્મક કેલ્ક્યુલેટર • અંદાજિત દરો*",
    assumedNote:
      "*દર્શાવેલ આંકડા માત્ર રોકાણકાર શિક્ષણ માટે અંદાજિત વળતર દરો પર આધારિત કાલ્પનિક ગાણિતિક ચિત્રણ છે. તે વાસ્તવિક સ્કીમ પ્રદર્શન કે ખાતરીપૂર્વકના વળતર નથી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો.",
    discussBtn: "ઉદયભાઈ સાથે ચર્ચા કરો",
    whatsappBtn: "WhatsApp પર શેર કરો",
    labels: {
      monthlySip: "માસિક SIP રકમ",
      annualStepUp: "વાર્ષિક સ્ટેપ-અપ",
      lumpsumAmount: "એકસામટી રકમ",
      years: "રોકાણ અવધિ",
      assumedReturn: "અંદાજિત વળતર*",
      targetGoalToday: "આજનો ધ્યેય ખર્ચ",
      inflationRate: "અંદાજિત મોંઘવારી*",
      delayYears: "વિલંબ (વર્ષ)",
      swpMonthly: "માસિક SWP ઉપાડ",
      swpYears: "ઉપાડ અવધિ",
      swpReturn: "SWP અંદાજિત વળતર*",
      investedAmount: "તમારી કુલ રોકાણ કરેલ મૂડી",
      investedSub: "તમારા દ્વારા જમા કરાયેલ કુલ રકમ",
      illustrativeGain: "ઉદાહરણાત્મક લાભ*",
      gainSub: "અંદાજિત દરે સંભવિત વૃદ્ધિ*",
      illustrativeCorpus: "કુલ ઉદાહરણાત્મક મૂલ્ય*",
      futureGoalCost: "ભવિષ્ય ધ્યેય ખર્ચ*",
      futureGoalSub: "મોંઘવારી ઉમેર્યા પછી અંદાજિત ખર્ચ*",
      todayGoalSub: "આજની કિંમત મુજબ",
      requiredSip: "જરૂરી માસિક SIP*",
      startTodayCorpus: "આજે શરૂ કરવા પર*",
      startTodaySub: "સંપૂર્ણ સમયગાળાનો લાભ",
      delayedCorpus: "વિલંબથી શરૂ કરવા પર*",
      delayedSub: "ઓછો સમય મળવાને કારણે",
      costOfDelayVal: "વિલંબનો ઉદાહરણાત્મક તફાવત*",
      accumulatedCorpus: "નિવૃત્તિ પર સંભવિત ભંડોળ*",
      totalWithdrawn: "કુલ SWP ઉપાડ",
      withdrawnSub: "કુલ માસિક ઉપાડ રકમ",
      closingBalance: "ઉદાહરણાત્મક બાકી રકમ*",
      closingSub: "SWP પછી બચેલી અંદાજિત રકમ*"
    }
  }
};

const formatINR = (amount) => {
  const num = Math.round(Number(amount) || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  }
  return `${sign}₹${abs.toLocaleString("en-IN")}`;
};

const formatExactINR = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};

/**
 * Converts an Indian Rupee figure into readable words (e.g., "50 Lakh 46 Thousand Rupees")
 */
const formatIndianWords = (amount, lang = "en") => {
  const num = Math.round(Math.abs(Number(amount) || 0));
  if (num === 0) {
    return lang === "hi" ? "शून्य रुपये" : lang === "gu" ? "શૂન્ય રૂપિયા" : "Zero Rupees";
  }

  const crores = Math.floor(num / 10000000);
  const lakhs = Math.floor((num % 10000000) / 100000);
  const thousands = Math.floor((num % 100000) / 1000);
  const hundreds = num % 1000;

  const parts = [];
  if (lang === "hi") {
    if (crores > 0) parts.push(`${crores} करोड़`);
    if (lakhs > 0) parts.push(`${lakhs} लाख`);
    if (thousands > 0) parts.push(`${thousands} हजार`);
    if (crores === 0 && lakhs === 0 && hundreds > 0) parts.push(`${hundreds}`);
    return `लगभग ${parts.join(" ")} रुपये`;
  }

  if (lang === "gu") {
    if (crores > 0) parts.push(`${crores} કરોડ`);
    if (lakhs > 0) parts.push(`${lakhs} લાખ`);
    if (thousands > 0) parts.push(`${thousands} હજાર`);
    if (crores === 0 && lakhs === 0 && hundreds > 0) parts.push(`${hundreds}`);
    return `આશરે ${parts.join(" ")} રૂપિયા`;
  }

  if (crores > 0) parts.push(`${crores} Crore`);
  if (lakhs > 0) parts.push(`${lakhs} Lakh`);
  if (thousands > 0) parts.push(`${thousands} Thousand`);
  if (crores === 0 && lakhs === 0 && hundreds > 0) parts.push(`${hundreds}`);
  return `Approx. ${parts.join(" ")} Rupees`;
};

const simulateSip = (monthlySip, years, annualRate, stepUpPct = 0) => {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 100 / 12;
  let currentSip = monthlySip;
  let invested = 0;
  let corpus = 0;

  for (let m = 1; m <= months; m++) {
    if (m > 1 && (m - 1) % 12 === 0 && stepUpPct > 0) {
      currentSip = currentSip * (1 + stepUpPct / 100);
    }
    invested += currentSip;
    corpus = (corpus + currentSip) * (1 + r);
  }
  return { invested, corpus, gain: Math.max(0, corpus - invested) };
};

const simulateSwp = (initialCorpus, monthlyWithdrawal, years, annualRate) => {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 100 / 12;
  let balance = initialCorpus;
  let totalWithdrawn = 0;

  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + r);
    const draw = Math.min(balance, monthlyWithdrawal);
    balance -= draw;
    totalWithdrawn += draw;
    if (balance <= 0) {
      balance = 0;
      break;
    }
  }
  return { totalWithdrawn, closingBalance: balance };
};

/**
 * Tactile Calculator Control: Direct numeric box + quick preset keycaps + range slider
 */
const CalculatorControl = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
  prefix = "",
  suffix = "",
  presets = []
}) => {
  const handleInputChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    if (raw === "") {
      onChange(min);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onChange(Math.min(max, Math.max(0, parsed)));
    }
  };

  const handleBlur = () => {
    if (value < min) onChange(min);
    if (value > max) onChange(max);
  };

  return (
    <div className="p-3 sm:p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200/95 dark:border-white/10 space-y-2 sm:space-y-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-none">
      <div className="flex items-center justify-between gap-2">
        <label className="font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300">
          {label}
        </label>

        {/* Tactile Numeric Key Display */}
        <div className="inline-flex items-center rounded-lg bg-white dark:bg-[#14171F] border border-slate-300 dark:border-white/15 focus-within:border-emerald-700 dark:focus-within:border-amber-400 px-2.5 py-1 shadow-2xs">
          {prefix && (
            <span className="font-mono text-xs font-bold text-slate-400 dark:text-zinc-500 mr-1 select-none">
              {prefix}
            </span>
          )}
          <input
            type="text"
            inputMode="decimal"
            value={value}
            onChange={handleInputChange}
            onBlur={handleBlur}
            aria-label={label}
            className="w-20 sm:w-22 text-right font-mono text-xs sm:text-sm font-bold text-slate-950 dark:text-amber-300 bg-transparent outline-none"
          />
          {suffix && (
            <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-zinc-400 ml-1 select-none">
              {suffix}
            </span>
          )}
        </div>
      </div>

      {/* Range Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-700 dark:accent-amber-400 cursor-pointer"
      />

      {/* Keycap Preset Buttons */}
      {presets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {presets.map((p) => {
            const active = value === p.val;
            return (
              <button
                key={p.val}
                type="button"
                onClick={() => onChange(p.val)}
                className={`px-2 py-0.5 rounded font-mono text-[11px] font-semibold transition-all cursor-pointer border ${
                  active
                    ? "bg-[#0B1120] text-white border-[#0B1120] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400 shadow-2xs"
                    : "bg-white dark:bg-[#14171F] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-white/10 hover:border-slate-400 shadow-[0_1px_0_rgba(15,23,42,0.06)]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const NumberOdometer = ({ value, className = "" }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const chars = String(value).split("");
  return (
    <span className={`inline-flex items-baseline overflow-hidden ${className}`} aria-label={String(value)}>
      {chars.map((char, idx) => {
        const num = Number(char);
        if (Number.isNaN(num) || char === " ") {
          return <span key={idx}>{char}</span>;
        }
        return (
          <span
            key={idx}
            className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]"
          >
            <span
              className="flex flex-col transition-transform duration-650 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: mounted ? `translateY(-${num * 10}%)` : "translateY(0%)" }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span key={n} className="block h-[1.15em] leading-[1.15em]">
                  {n}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

const Calculators = ({ lang = "en" }) => {
  const t = COPY[lang] || COPY.en;
  const topRef = useRef(null);

  const [activeCalcId, setActiveCalcId] = useState(null);
  const [calcTransitioning, setCalcTransitioning] = useState(false);
  const [resetPulsing, setResetPulsing] = useState(false);

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#09090B]";

  const switchCalcSmooth = (nextId, scrollTop = false) => {
    setCalcTransitioning(true);
    setTimeout(() => {
      setActiveCalcId(nextId);
      setCalcTransitioning(false);
      if (scrollTop && topRef.current) {
        topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 120);
  };

  // Inputs
  const [monthlySip, setMonthlySip] = useState(10000);
  const [stepUpPct, setStepUpPct] = useState(10);
  const [lumpsum, setLumpsum] = useState(500000);
  const [years, setYears] = useState(15);
  const [assumedReturn, setAssumedReturn] = useState(12);

  // Goal planner inputs
  const [goalToday, setGoalToday] = useState(2500000);
  const [inflationPct, setInflationPct] = useState(6);

  // Delay cost inputs
  const [delayYears, setDelayYears] = useState(3);

  // SWP inputs
  const [swpCorpus, setSwpCorpus] = useState(5000000);
  const [swpMonthly, setSwpMonthly] = useState(30000);
  const [swpYears, setSwpYears] = useState(20);
  const [swpReturn, setSwpReturn] = useState(8);

  const handleOpenCalculator = (id) => {
    switchCalcSmooth(id, true);
  };

  const handleResetDefaults = () => {
    setMonthlySip(10000);
    setStepUpPct(10);
    setLumpsum(500000);
    setYears(15);
    setAssumedReturn(12);
    setGoalToday(2500000);
    setInflationPct(6);
    setDelayYears(3);
    setSwpCorpus(5000000);
    setSwpMonthly(30000);
    setSwpYears(20);
    setSwpReturn(8);
    setResetPulsing(true);
    setTimeout(() => setResetPulsing(false), 400);
  };

  const activeCalcObj = useMemo(
    () => t.calculators.find((c) => c.id === activeCalcId) || null,
    [t.calculators, activeCalcId]
  );

  const computed = useMemo(() => {
    if (!activeCalcId) return null;

    if (activeCalcId === "sip") {
      const res = simulateSip(monthlySip, years, assumedReturn, stepUpPct);
      const investedPct =
        res.corpus > 0 ? Math.round((res.invested / res.corpus) * 100) : 50;

      const meaning =
        lang === "hi"
          ? `${formatExactINR(monthlySip)}/माह की SIP (${stepUpPct}% वार्षिक वृद्धि के साथ) ${years} वर्षों तक ${assumedReturn}%* अनुमानित रिटर्न पर कुल ${formatINR(res.corpus)} का कोष दर्शाती है—जिसमें ${formatINR(res.invested)} आपकी जमा पूंजी और ${formatINR(res.gain)} अनुमानित वृद्धि है।`
          : lang === "gu"
            ? `${formatExactINR(monthlySip)}/માસની SIP (${stepUpPct}% વાર્ષિક વધારા સાથે) ${years} વર્ષ સુધી ${assumedReturn}%* અંદાજિત વળતરે કુલ ${formatINR(res.corpus)} નું ભંડોળ દર્શાવે છે—જેમાં ${formatINR(res.invested)} તમારી મૂડી અને ${formatINR(res.gain)} અંદાજિત વૃદ્ધિ છે.`
            : `Investing ${formatExactINR(monthlySip)}/month with a ${stepUpPct}% annual step-up for ${years} years at an assumed ${assumedReturn}%* return illustrates a maturity value of ${formatINR(res.corpus)}—comprising ${formatINR(res.invested)} of your principal and ${formatINR(res.gain)} in illustrative compounding gain.`;

      return {
        heroLabel: t.labels.illustrativeCorpus,
        heroValue: formatINR(res.corpus),
        heroWords: formatIndianWords(res.corpus, lang),
        meaning,
        bar: {
          leftLabel: t.labels.investedAmount,
          leftPct: investedPct,
          rightLabel: t.labels.illustrativeGain,
          rightPct: Math.max(0, 100 - investedPct)
        },
        metrics: [
          {
            label: t.labels.investedAmount,
            value: formatINR(res.invested),
            sub: t.labels.investedSub
          },
          {
            label: t.labels.illustrativeGain,
            value: formatINR(res.gain),
            sub: t.labels.gainSub,
            accent: "emerald"
          }
        ],
        summaryText: `SIP & Step-Up Illustration: ${formatExactINR(
          monthlySip
        )}/mo with ${stepUpPct}% annual step-up for ${years} yrs @ ${assumedReturn}%* assumed return → Illustrative Value: ${formatINR(
          res.corpus
        )} (Invested: ${formatINR(res.invested)}).`
      };
    }

    if (activeCalcId === "lumpsum") {
      const corpus = lumpsum * Math.pow(1 + assumedReturn / 100, years);
      const gain = Math.max(0, corpus - lumpsum);
      const investedPct =
        corpus > 0 ? Math.round((lumpsum / corpus) * 100) : 50;

      const meaning =
        lang === "hi"
          ? `${formatINR(lumpsum)} का एकमुश्त निवेश ${years} वर्षों में ${assumedReturn}%* अनुमानित वार्षिक दर से बढ़कर ${formatINR(corpus)} दर्शाता है (जिसमें ${formatINR(gain)} अनुमानित वृद्धि शामिल है)।`
          : lang === "gu"
            ? `${formatINR(lumpsum)} નું એકસામટું રોકાણ ${years} વર્ષમાં ${assumedReturn}%* અંદાજિત વાર્ષિક દરે વધીને ${formatINR(corpus)} દર્શાવે છે (જેમાં ${formatINR(gain)} અંદાજિત વૃદ્ધિ સામેલ છે).`
            : `A one-time investment of ${formatINR(lumpsum)} compounding for ${years} years at an assumed ${assumedReturn}%* annual return illustrates a value of ${formatINR(corpus)} (${formatINR(gain)} illustrative gain over your original principal).`;

      return {
        heroLabel: t.labels.illustrativeCorpus,
        heroValue: formatINR(corpus),
        heroWords: formatIndianWords(corpus, lang),
        meaning,
        bar: {
          leftLabel: t.labels.investedAmount,
          leftPct: investedPct,
          rightLabel: t.labels.illustrativeGain,
          rightPct: Math.max(0, 100 - investedPct)
        },
        metrics: [
          {
            label: t.labels.investedAmount,
            value: formatINR(lumpsum),
            sub: t.labels.investedSub
          },
          {
            label: t.labels.illustrativeGain,
            value: formatINR(gain),
            sub: t.labels.gainSub,
            accent: "emerald"
          }
        ],
        summaryText: `Lumpsum Illustration: ${formatExactINR(
          lumpsum
        )} invested for ${years} yrs @ ${assumedReturn}%* assumed return → Illustrative Value: ${formatINR(
          corpus
        )}.`
      };
    }

    if (activeCalcId === "goal") {
      const futureGoal = goalToday * Math.pow(1 + inflationPct / 100, years);
      const r = assumedReturn / 100 / 12;
      const n = Math.max(1, years * 12);
      const factor = r > 0 ? ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : n;
      const reqSip = futureGoal / factor;
      const todayPct =
        futureGoal > 0 ? Math.round((goalToday / futureGoal) * 100) : 60;

      const meaning =
        lang === "hi"
          ? `आज के ${formatINR(goalToday)} के लक्ष्य की लागत ${inflationPct}%* अनुमानित महंगाई के साथ ${years} वर्षों में लगभग ${formatINR(futureGoal)} हो सकती है—जिसे पूरा करने के लिए ${assumedReturn}%* अनुमानित रिटर्न पर ${formatExactINR(reqSip)}/माह की SIP आवश्यक दर्शाई गई है।`
          : lang === "gu"
            ? `આજના ${formatINR(goalToday)} ના ધ્યેયનો ખર્ચ ${inflationPct}%* અંદાજિત મોંઘવારી સાથે ${years} વર્ષમાં આશરે ${formatINR(futureGoal)} થઈ શકે છે—જે પૂર્ણ કરવા ${assumedReturn}%* અંદાજિત વળતરે ${formatExactINR(reqSip)}/માસની SIP જરૂરી દર્શાવે છે.`
            : `A goal costing ${formatINR(goalToday)} today grows to an estimated ${formatINR(futureGoal)} in ${years} years at ${inflationPct}%* assumed inflation—requiring an illustrative monthly SIP of ${formatExactINR(reqSip)} at an assumed ${assumedReturn}%* return.`;

      return {
        heroLabel: t.labels.requiredSip,
        heroValue: `${formatExactINR(reqSip)}/mo`,
        heroWords: formatIndianWords(reqSip, lang),
        meaning,
        bar: {
          leftLabel: t.labels.targetGoalToday,
          leftPct: todayPct,
          rightLabel: t.labels.inflationRate,
          rightPct: Math.max(0, 100 - todayPct)
        },
        metrics: [
          {
            label: t.labels.targetGoalToday,
            value: formatINR(goalToday),
            sub: t.labels.todayGoalSub
          },
          {
            label: t.labels.futureGoalCost,
            value: formatINR(futureGoal),
            sub: t.labels.futureGoalSub,
            accent: "emerald"
          }
        ],
        summaryText: `Goal SIP Illustration: Today's goal of ${formatINR(
          goalToday
        )} in ${years} yrs (@ ${inflationPct}%* inflation = ${formatINR(
          futureGoal
        )}) requires an illustrative SIP of ${formatExactINR(
          reqSip
        )}/mo (@ ${assumedReturn}%* assumed return).`
      };
    }

    if (activeCalcId === "delay") {
      const nowRes = simulateSip(monthlySip, years, assumedReturn, 0);
      const delayedYears = Math.max(1, years - delayYears);
      const lateRes = simulateSip(monthlySip, delayedYears, assumedReturn, 0);
      const diff = Math.max(0, nowRes.corpus - lateRes.corpus);
      const latePct =
        nowRes.corpus > 0
          ? Math.round((lateRes.corpus / nowRes.corpus) * 100)
          : 70;

      const meaning =
        lang === "hi"
          ? `${formatExactINR(monthlySip)}/माह की SIP आज शुरू करने पर ${years} वर्षों में ${formatINR(nowRes.corpus)} बन सकते हैं, जबकि ${delayYears} वर्ष की देरी करने पर ${formatINR(lateRes.corpus)} ही बनते हैं—यानी देरी का अनुमानित अंतर ${formatINR(diff)} है।`
          : lang === "gu"
            ? `${formatExactINR(monthlySip)}/માસની SIP આજે શરૂ કરવાથી ${years} વર્ષમાં ${formatINR(nowRes.corpus)} બની શકે છે, જ્યારે ${delayYears} વર્ષ મોડું કરવાથી ${formatINR(lateRes.corpus)} જ બને છે—એટલે કે વિલંબનો અંદાજિત તફાવત ${formatINR(diff)} છે.`
            : `Starting a ${formatExactINR(monthlySip)}/month SIP today over ${years} years illustrates ${formatINR(nowRes.corpus)}, whereas waiting ${delayYears} year${delayYears > 1 ? "s" : ""} reduces the compounding window to ${delayedYears} years (${formatINR(lateRes.corpus)})—an illustrative difference of ${formatINR(diff)}.`;

      return {
        heroLabel: t.labels.costOfDelayVal,
        heroValue: formatINR(diff),
        heroWords: formatIndianWords(diff, lang),
        meaning,
        bar: {
          leftLabel: t.labels.delayedCorpus,
          leftPct: latePct,
          rightLabel: t.labels.costOfDelayVal,
          rightPct: Math.max(0, 100 - latePct)
        },
        metrics: [
          {
            label: t.labels.startTodayCorpus,
            value: formatINR(nowRes.corpus),
            sub: t.labels.startTodaySub,
            accent: "emerald"
          },
          {
            label: t.labels.delayedCorpus,
            value: formatINR(lateRes.corpus),
            sub: t.labels.delayedSub
          }
        ],
        summaryText: `Cost of Delay Illustration: ${formatExactINR(
          monthlySip
        )}/mo SIP over ${years} yrs @ ${assumedReturn}%* assumed return → Starting today: ${formatINR(
          nowRes.corpus
        )} vs. delaying ${delayYears} yrs: ${formatINR(
          lateRes.corpus
        )} (Illustrative difference: ${formatINR(diff)}).`
      };
    }

    if (activeCalcId === "sip-swp") {
      const buildRes = simulateSip(monthlySip, years, assumedReturn, 0);
      const drawRes = simulateSwp(
        buildRes.corpus,
        swpMonthly,
        swpYears,
        swpReturn
      );
      const totalPool = drawRes.totalWithdrawn + drawRes.closingBalance;
      const drawnPct =
        totalPool > 0
          ? Math.round((drawRes.totalWithdrawn / totalPool) * 100)
          : 50;

      const meaning =
        lang === "hi"
          ? `पहले ${years} वर्षों तक ${formatExactINR(monthlySip)}/माह SIP (${assumedReturn}%* अनुमानित) से ${formatINR(buildRes.corpus)} का कोष बनता है, जिससे अगले ${swpYears} वर्षों तक ${formatExactINR(swpMonthly)}/माह निकालने के बाद भी ${formatINR(drawRes.closingBalance)} शेष रह सकते हैं।`
          : lang === "gu"
            ? `પહેલા ${years} વર્ષ સુધી ${formatExactINR(monthlySip)}/માસ SIP (${assumedReturn}%* અંદાજિત) થી ${formatINR(buildRes.corpus)} નું ભંડોળ બને છે, જેમાંથી પછીના ${swpYears} વર્ષ સુધી ${formatExactINR(swpMonthly)}/માસ ઉપાડ્યા પછી પણ ${formatINR(drawRes.closingBalance)} બાકી રહી શકે છે.`
            : `Building a corpus for ${years} years via ${formatExactINR(monthlySip)}/month SIP (@ ${assumedReturn}%* assumed) illustrates ${formatINR(buildRes.corpus)} at retirement, supporting ${formatExactINR(swpMonthly)}/month SWP payouts for ${swpYears} years with ${formatINR(drawRes.closingBalance)} remaining.`;

      return {
        heroLabel: t.labels.accumulatedCorpus,
        heroValue: formatINR(buildRes.corpus),
        heroWords: formatIndianWords(buildRes.corpus, lang),
        meaning,
        bar: {
          leftLabel: t.labels.totalWithdrawn,
          leftPct: drawnPct,
          rightLabel: t.labels.closingBalance,
          rightPct: Math.max(0, 100 - drawnPct)
        },
        metrics: [
          {
            label: t.labels.totalWithdrawn,
            value: formatINR(drawRes.totalWithdrawn),
            sub: t.labels.withdrawnSub,
            accent: "emerald"
          },
          {
            label: t.labels.closingBalance,
            value: formatINR(drawRes.closingBalance),
            sub: t.labels.closingSub
          }
        ],
        summaryText: `Retirement Build + SWP Illustration: ${formatExactINR(
          monthlySip
        )}/mo SIP for ${years} yrs (@ ${assumedReturn}%* assumed) builds ${formatINR(
          buildRes.corpus
        )}, followed by ${formatExactINR(
          swpMonthly
        )}/mo SWP for ${swpYears} yrs (@ ${swpReturn}%* assumed) → Closing balance: ${formatINR(
          drawRes.closingBalance
        )}.`
      };
    }

    // "swp"
    const swpRes = simulateSwp(swpCorpus, swpMonthly, swpYears, swpReturn);
    const totalPool = swpRes.totalWithdrawn + swpRes.closingBalance;
    const drawnPct =
      totalPool > 0
        ? Math.round((swpRes.totalWithdrawn / totalPool) * 100)
        : 50;

    const meaning =
      lang === "hi"
        ? `${formatINR(swpCorpus)} के कोष से ${swpYears} वर्षों तक हर महीने ${formatExactINR(swpMonthly)} निकालने पर आप कुल ${formatINR(swpRes.totalWithdrawn)} प्राप्त करते हैं, और ${swpReturn}%* अनुमानित रिटर्न पर अंत में ${formatINR(swpRes.closingBalance)} शेष रहते हैं।`
        : lang === "gu"
          ? `${formatINR(swpCorpus)} ના ભંડોળમાંથી ${swpYears} વર્ષ સુધી દર મહિને ${formatExactINR(swpMonthly)} ઉપાડવાથી તમે કુલ ${formatINR(swpRes.totalWithdrawn)} મેળવો છો, અને ${swpReturn}%* અંદાજિત વળતરે અંતે ${formatINR(swpRes.closingBalance)} બાકી રહે છે.`
          : `Drawing ${formatExactINR(swpMonthly)}/month from a ${formatINR(swpCorpus)} corpus over ${swpYears} years provides ${formatINR(swpRes.totalWithdrawn)} in cumulative cashflows while leaving an illustrative closing balance of ${formatINR(swpRes.closingBalance)} at an assumed ${swpReturn}%* return.`;

    return {
      heroLabel: t.labels.totalWithdrawn,
      heroValue: formatINR(swpRes.totalWithdrawn),
      heroWords: formatIndianWords(swpRes.totalWithdrawn, lang),
      meaning,
      bar: {
        leftLabel: t.labels.totalWithdrawn,
        leftPct: drawnPct,
        rightLabel: t.labels.closingBalance,
        rightPct: Math.max(0, 100 - drawnPct)
      },
      metrics: [
        {
          label: t.labels.lumpsumAmount,
          value: formatINR(swpCorpus),
          sub: t.labels.investedSub
        },
        {
          label: t.labels.closingBalance,
          value: formatINR(swpRes.closingBalance),
          sub: t.labels.closingSub,
          accent: "emerald"
        }
      ],
      summaryText: `SWP Cashflow Illustration: ${formatINR(
        swpCorpus
      )} corpus with ${formatExactINR(
        swpMonthly
      )}/mo SWP for ${swpYears} yrs @ ${swpReturn}%* assumed return → Total drawn: ${formatINR(
        swpRes.totalWithdrawn
      )}, Illustrative closing balance: ${formatINR(swpRes.closingBalance)}.`
    };
  }, [
    activeCalcId,
    monthlySip,
    stepUpPct,
    lumpsum,
    years,
    assumedReturn,
    goalToday,
    inflationPct,
    delayYears,
    swpCorpus,
    swpMonthly,
    swpYears,
    swpReturn,
    t.labels,
    lang
  ]);

  const whatsappShareUrl = useMemo(() => {
    if (!computed) return "#";
    const msg = [
      `Hello Udaybhai, I tried the ${activeCalcObj?.name} on Dalal Investments:`,
      ``,
      computed.summaryText,
      ``,
      `_(Hypothetical illustration based on assumed returns for educational purposes only.)_`,
      `I would like to discuss suitable mutual fund options for my goals.`
    ].join("\n");
    return `https://wa.me/919898065499?text=${encodeURIComponent(msg)}`;
  }, [computed, activeCalcObj]);

  return (
    <div
      ref={topRef}
      className={`scroll-mt-20 transition-all duration-200 ease-out ${
        calcTransitioning ? "opacity-0 blur-[3px] scale-[0.99]" : "opacity-100 blur-0 scale-100"
      }`}
    >
      {/* =================================================================== */}
      {/* VIEW 1: CALCULATOR DIRECTORY LIST                                   */}
      {/* =================================================================== */}
      {!activeCalcObj ? (
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 font-sans text-[11px] font-semibold tracking-wide text-emerald-800 dark:text-emerald-300 mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
            <span>
              <ScrambleText text={t.badge} lang={lang} />
            </span>
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100 leading-snug">
            <ScrambleText text={t.hubTitle} lang={lang} />
          </h2>

          <p className="mt-3.5 font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed max-w-prose">
            <ScrambleText text={t.hubDesc} lang={lang} />
          </p>

          <div className="mt-8 sm:mt-10 space-y-9">
            {t.groups.map((grp) => {
              const items = t.calculators.filter((c) => c.group === grp.id);
              return (
                <div key={grp.id}>
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-3.5">
                    {grp.label}
                  </span>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                    {items.map((calc) => {
                      const Icon = calc.icon;
                      return (
                        <button
                          key={calc.id}
                          type="button"
                          onClick={() => handleOpenCalculator(calc.id)}
                          className={`group text-left p-3.5 sm:p-5 rounded-2xl sm:rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-amber-400/50 active:scale-[0.98] transition-all cursor-pointer flex flex-col justify-between gap-3 sm:gap-4 ${focusRingClass}`}
                        >
                          <div className="flex items-start justify-between gap-2 sm:gap-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#FAF9F6] dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-emerald-800 dark:text-amber-300 group-hover:bg-[#0B1120] group-hover:text-white dark:group-hover:bg-amber-400 dark:group-hover:text-slate-950 transition-colors shrink-0">
                              <Icon size={16} />
                            </div>
                            <ArrowRight
                              size={14}
                              className="text-slate-400 group-hover:text-slate-950 dark:group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all mt-1"
                            />
                          </div>

                          <div>
                            <h3 className="font-serif text-[15px] sm:text-xl text-slate-950 dark:text-white leading-snug">
                              {calc.name}
                            </h3>
                            <p className="mt-1 font-sans text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 leading-relaxed line-clamp-2 sm:line-clamp-none">
                              {calc.shortDesc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* VIEW 2: HARDWARE-INSPIRED FINANCIAL CALCULATOR INSTRUMENT         */
        /* ================================================================= */
        <div>
          {/* Top Breadcrumb + Quick Mode Switcher Keys */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <button
              type="button"
              onClick={() => switchCalcSmooth(null, false)}
              className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer rounded-md ${focusRingClass}`}
            >
              <ArrowLeft size={14} />
              <span>{t.backToAllBtn}</span>
            </button>

            {/* Quick Calculator Keycaps */}
            <div className="flex flex-wrap items-center gap-1.5">
              {t.calculators.map((c) => {
                const active = c.id === activeCalcId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => c.id !== activeCalcId && switchCalcSmooth(c.id, false)}
                    className={`px-2.5 py-1 rounded-md font-mono text-[10.5px] font-bold tracking-wider active:scale-95 transition-all cursor-pointer border ${
                      active
                        ? "bg-[#0B1120] text-amber-300 border-[#0B1120] dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400"
                        : "bg-white dark:bg-[#111318] text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-white/10 hover:border-slate-400"
                    } ${focusRingClass}`}
                  >
                    {c.shortTag}
                  </button>
                );
              })}
            </div>
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-slate-100 leading-snug">
            <ScrambleText text={activeCalcObj.name} lang={lang} />
          </h2>
          <p className="mt-1.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
            <ScrambleText text={activeCalcObj.subtitle} lang={lang} />
          </p>

          {/* CALCULATOR CHASSIS */}
          <div className="mt-6 rounded-2xl bg-[#F3F1EC] dark:bg-[#13161E] border-2 border-slate-300/90 dark:border-white/15 p-3 sm:p-5 shadow-sm space-y-4">
            {/* Calculator Top Bezel Bar */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-slate-500 dark:text-zinc-400">
                  {t.lcdModeTag}
                </span>
              </div>

              <button
                type="button"
                onClick={handleResetDefaults}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-[#1B1F2A] border border-slate-300 dark:border-white/15 text-slate-700 dark:text-zinc-300 hover:border-rose-400 hover:text-rose-700 dark:hover:text-rose-400 font-mono text-[10.5px] font-bold uppercase tracking-wider shadow-[0_1px_0_rgba(15,23,42,0.08)] active:scale-95 transition-all cursor-pointer ${
                  resetPulsing ? "animate-pulse-confirm" : ""
                } ${focusRingClass}`}
              >
                <RotateCcw size={11} />
                <span>{t.resetKeyLabel}</span>
              </button>
            </div>

            {/* RECESSED LCD DIGITAL DISPLAY SCREEN (Number Odometer) */}
            {computed && (
              <div className="rounded-xl bg-[#0D171A] dark:bg-[#080D10] border-2 border-slate-700/80 dark:border-white/10 p-4 sm:p-6 text-white shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)] space-y-3.5 sm:space-y-4">
                {/* Primary Digital Number + Indian Words Readout */}
                <div className="pb-4 border-b border-white/10">
                  <span className="font-mono text-[10.5px] font-bold uppercase tracking-widest text-amber-400 block">
                    {computed.heroLabel}
                  </span>
                  <p className="font-mono text-3xl sm:text-4xl font-bold text-emerald-300 mt-1 tracking-tight">
                    <NumberOdometer value={computed.heroValue} />
                  </p>
                  <p className="font-sans text-xs font-medium text-emerald-200/80 mt-1">
                    {computed.heroWords}
                  </p>
                </div>

                {/* Plain-Language Meaning Sentence */}
                <p className="font-sans text-xs sm:text-[13px] text-slate-200 leading-relaxed bg-white/[0.04] border border-white/10 rounded-lg p-3.5">
                  {computed.meaning}
                </p>

                {/* Visual Ratio Bar */}
                {computed.bar && (
                  <div className="space-y-1.5">
                    <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden flex">
                      <div
                        className="h-full bg-slate-400 transition-all duration-300"
                        style={{ width: `${computed.bar.leftPct}%` }}
                      />
                      <div
                        className="h-full bg-emerald-400 transition-all duration-300"
                        style={{ width: `${computed.bar.rightPct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between font-sans text-[11px] text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        {computed.bar.leftLabel} ({computed.bar.leftPct}%)
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        {computed.bar.rightLabel} ({computed.bar.rightPct}%)
                      </span>
                    </div>
                  </div>
                )}

                {/* Secondary Breakdown Tiles With Number Odometer */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-2 border-t border-white/10">
                  {computed.metrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-white/[0.03] border border-white/10"
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                        {m.label}
                      </span>
                      <span
                        className={`font-mono text-lg sm:text-xl font-bold mt-0.5 block ${
                          m.accent === "emerald"
                            ? "text-emerald-300"
                            : "text-white"
                        }`}
                      >
                        <NumberOdometer value={m.value} />
                      </span>
                      {m.sub && (
                        <span className="font-sans text-[11px] text-slate-400 block mt-0.5">
                          {m.sub}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* KEYPAD / SLIDER INPUT MATRIX */}
            <div className="rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 p-3.5 sm:p-6 space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
                {activeCalcId === "sip" && (
                  <>
                    <CalculatorControl
                      label={t.labels.monthlySip}
                      value={monthlySip}
                      min={1000}
                      max={100000}
                      step={1000}
                      prefix="₹"
                      onChange={setMonthlySip}
                      presets={[
                        { label: "₹5K", val: 5000 },
                        { label: "₹10K", val: 10000 },
                        { label: "₹25K", val: 25000 },
                        { label: "₹50K", val: 50000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.annualStepUp}
                      value={stepUpPct}
                      min={0}
                      max={25}
                      step={1}
                      suffix="%"
                      onChange={setStepUpPct}
                      presets={[
                        { label: "0%", val: 0 },
                        { label: "5%", val: 5 },
                        { label: "10%", val: 10 },
                        { label: "15%", val: 15 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.years}
                      value={years}
                      min={1}
                      max={35}
                      step={1}
                      suffix="Yrs"
                      onChange={setYears}
                      presets={[
                        { label: "5Y", val: 5 },
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.assumedReturn}
                      value={assumedReturn}
                      min={4}
                      max={15}
                      step={0.5}
                      suffix="%"
                      onChange={setAssumedReturn}
                      presets={[
                        { label: "8%", val: 8 },
                        { label: "10%", val: 10 },
                        { label: "12%", val: 12 },
                        { label: "14%", val: 14 }
                      ]}
                    />
                  </>
                )}

                {activeCalcId === "lumpsum" && (
                  <>
                    <CalculatorControl
                      label={t.labels.lumpsumAmount}
                      value={lumpsum}
                      min={25000}
                      max={10000000}
                      step={25000}
                      prefix="₹"
                      onChange={setLumpsum}
                      presets={[
                        { label: "₹1L", val: 100000 },
                        { label: "₹5L", val: 500000 },
                        { label: "₹10L", val: 1000000 },
                        { label: "₹25L", val: 2500000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.years}
                      value={years}
                      min={1}
                      max={35}
                      step={1}
                      suffix="Yrs"
                      onChange={setYears}
                      presets={[
                        { label: "5Y", val: 5 },
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 }
                      ]}
                    />
                    <div className="sm:col-span-2">
                      <CalculatorControl
                        label={t.labels.assumedReturn}
                        value={assumedReturn}
                        min={4}
                        max={15}
                        step={0.5}
                        suffix="%"
                        onChange={setAssumedReturn}
                        presets={[
                          { label: "8%", val: 8 },
                          { label: "10%", val: 10 },
                          { label: "12%", val: 12 },
                          { label: "14%", val: 14 }
                        ]}
                      />
                    </div>
                  </>
                )}

                {activeCalcId === "goal" && (
                  <>
                    <CalculatorControl
                      label={t.labels.targetGoalToday}
                      value={goalToday}
                      min={200000}
                      max={20000000}
                      step={100000}
                      prefix="₹"
                      onChange={setGoalToday}
                      presets={[
                        { label: "₹15L", val: 1500000 },
                        { label: "₹25L", val: 2500000 },
                        { label: "₹50L", val: 5000000 },
                        { label: "₹1Cr", val: 10000000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.years}
                      value={years}
                      min={2}
                      max={30}
                      step={1}
                      suffix="Yrs"
                      onChange={setYears}
                      presets={[
                        { label: "5Y", val: 5 },
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.inflationRate}
                      value={inflationPct}
                      min={3}
                      max={10}
                      step={0.5}
                      suffix="%"
                      onChange={setInflationPct}
                      presets={[
                        { label: "5%", val: 5 },
                        { label: "6%", val: 6 },
                        { label: "7%", val: 7 },
                        { label: "8%", val: 8 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.assumedReturn}
                      value={assumedReturn}
                      min={6}
                      max={15}
                      step={0.5}
                      suffix="%"
                      onChange={setAssumedReturn}
                      presets={[
                        { label: "9%", val: 9 },
                        { label: "11%", val: 11 },
                        { label: "12%", val: 12 },
                        { label: "14%", val: 14 }
                      ]}
                    />
                  </>
                )}

                {activeCalcId === "delay" && (
                  <>
                    <CalculatorControl
                      label={t.labels.monthlySip}
                      value={monthlySip}
                      min={1000}
                      max={100000}
                      step={1000}
                      prefix="₹"
                      onChange={setMonthlySip}
                      presets={[
                        { label: "₹5K", val: 5000 },
                        { label: "₹10K", val: 10000 },
                        { label: "₹25K", val: 25000 },
                        { label: "₹50K", val: 50000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.years}
                      value={years}
                      min={5}
                      max={35}
                      step={1}
                      suffix="Yrs"
                      onChange={(val) => {
                        setYears(val);
                        if (delayYears >= val)
                          setDelayYears(Math.max(1, val - 1));
                      }}
                      presets={[
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 },
                        { label: "25Y", val: 25 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.delayYears}
                      value={delayYears}
                      min={1}
                      max={Math.min(10, Math.max(1, years - 1))}
                      step={1}
                      suffix="Yrs"
                      onChange={setDelayYears}
                      presets={[
                        { label: "1Y", val: 1 },
                        { label: "2Y", val: 2 },
                        { label: "3Y", val: 3 },
                        { label: "5Y", val: 5 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.assumedReturn}
                      value={assumedReturn}
                      min={4}
                      max={15}
                      step={0.5}
                      suffix="%"
                      onChange={setAssumedReturn}
                      presets={[
                        { label: "10%", val: 10 },
                        { label: "12%", val: 12 },
                        { label: "14%", val: 14 }
                      ]}
                    />
                  </>
                )}

                {activeCalcId === "sip-swp" && (
                  <>
                    <CalculatorControl
                      label={t.labels.monthlySip}
                      value={monthlySip}
                      min={2000}
                      max={100000}
                      step={1000}
                      prefix="₹"
                      onChange={setMonthlySip}
                      presets={[
                        { label: "₹10K", val: 10000 },
                        { label: "₹25K", val: 25000 },
                        { label: "₹50K", val: 50000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.years}
                      value={years}
                      min={5}
                      max={30}
                      step={1}
                      suffix="Yrs"
                      onChange={setYears}
                      presets={[
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.assumedReturn}
                      value={assumedReturn}
                      min={6}
                      max={15}
                      step={0.5}
                      suffix="%"
                      onChange={setAssumedReturn}
                      presets={[
                        { label: "10%", val: 10 },
                        { label: "12%", val: 12 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpMonthly}
                      value={swpMonthly}
                      min={5000}
                      max={250000}
                      step={2500}
                      prefix="₹"
                      onChange={setSwpMonthly}
                      presets={[
                        { label: "₹20K", val: 20000 },
                        { label: "₹35K", val: 35000 },
                        { label: "₹50K", val: 50000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpYears}
                      value={swpYears}
                      min={5}
                      max={30}
                      step={1}
                      suffix="Yrs"
                      onChange={setSwpYears}
                      presets={[
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 },
                        { label: "25Y", val: 25 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpReturn}
                      value={swpReturn}
                      min={5}
                      max={12}
                      step={0.5}
                      suffix="%"
                      onChange={setSwpReturn}
                      presets={[
                        { label: "7%", val: 7 },
                        { label: "8%", val: 8 },
                        { label: "9%", val: 9 }
                      ]}
                    />
                  </>
                )}

                {activeCalcId === "swp" && (
                  <>
                    <CalculatorControl
                      label={t.labels.lumpsumAmount}
                      value={swpCorpus}
                      min={500000}
                      max={50000000}
                      step={250000}
                      prefix="₹"
                      onChange={setSwpCorpus}
                      presets={[
                        { label: "₹25L", val: 2500000 },
                        { label: "₹50L", val: 5000000 },
                        { label: "₹1Cr", val: 10000000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpMonthly}
                      value={swpMonthly}
                      min={5000}
                      max={300000}
                      step={2500}
                      prefix="₹"
                      onChange={setSwpMonthly}
                      presets={[
                        { label: "₹20K", val: 20000 },
                        { label: "₹35K", val: 35000 },
                        { label: "₹60K", val: 60000 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpYears}
                      value={swpYears}
                      min={5}
                      max={35}
                      step={1}
                      suffix="Yrs"
                      onChange={setSwpYears}
                      presets={[
                        { label: "10Y", val: 10 },
                        { label: "15Y", val: 15 },
                        { label: "20Y", val: 20 }
                      ]}
                    />
                    <CalculatorControl
                      label={t.labels.swpReturn}
                      value={swpReturn}
                      min={5}
                      max={12}
                      step={0.5}
                      suffix="%"
                      onChange={setSwpReturn}
                      presets={[
                        { label: "7%", val: 7 },
                        { label: "8%", val: 8 },
                        { label: "9%", val: 9 }
                      ]}
                    />
                  </>
                )}
              </div>

              {/* Mandatory SEBI Illustrative Disclaimer */}
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200/80 dark:border-white/10 flex items-start gap-2.5">
                <Info
                  size={14}
                  className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                />
                <p className="font-sans text-[11px] text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {t.assumedNote}
                </p>
              </div>

              {/* Equal-Height Single-Line Action Buttons */}
              {computed && (
                <div className="flex flex-wrap items-center gap-2.5 sm:grid sm:grid-cols-2 sm:gap-3">
                  <Link
                    to="/contact"
                    state={{
                      topic:
                        activeCalcId === "swp" || activeCalcId === "sip-swp"
                          ? "retirement-swp"
                          : "new-sip",
                      notes: computed.summaryText
                    }}
                    className="h-11 sm:h-12 px-4 sm:px-5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <CalendarCheck size={14} className="shrink-0" />
                    <span>{t.discussBtn}</span>
                    <ArrowRight size={14} className="shrink-0" />
                  </Link>

                  <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 sm:h-12 px-4 sm:px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <PhoneCall size={14} className="shrink-0" />
                    <span>{t.whatsappBtn}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calculators;