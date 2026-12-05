import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calculator,
  ShieldCheck,
  ArrowRight,
  CalendarCheck,
  BookOpen,
  PhoneCall,
  CheckCircle2
} from "lucide-react";
import PublicNavbar from "../components/Shared/PublicNavbar";
import PublicFooter from "../components/Shared/PublicFooter";
import SeoHead from "../../../shared/components/SeoHead";

const COPY = {
  en: {
    eyebrow: "Interactive Investor Desk • AMFI ARN-6217",
    headlineStart: "Financial Calculators & ",
    headlineItalic: "Risk Profiler",
    subheadline:
      "Illustrate long-term SIP compounding, retirement SWP cashflows, or explore your risk tolerance—designed to bring clarity before you invest.",
    tabs: [
      { id: "calculators", label: "Wealth Calculators" },
      { id: "risk-profiler", label: "Self-Serve Risk Profiler" }
    ],
    calculators: {
      status: "In Final Preparation • Launching Soon",
      title: "SIP, Step-Up & Retirement SWP Planners",
      desc: "We are finalizing interactive, rupee-denominated illustration tools tailored for Indian families and NRIs—built without clutter or exaggerated return assumptions.",
      featuresLabel: "What You Will Be Able to Model",
      features: [
        {
          num: "I",
          title: "Monthly SIP & Annual Step-Up",
          desc: "See how increasing your monthly SIP by 5%–15% each year alongside salary or business growth impacts long-term corpus creation."
        },
        {
          num: "II",
          title: "Retirement SWP Cashflow",
          desc: "Test sustainable monthly withdrawal rates from a retirement corpus over 15 to 30 years while accounting for inflation."
        },
        {
          num: "III",
          title: "Goal Corpus & Cost of Delay",
          desc: "Estimate target amounts for children's higher education or marriage and compare starting today versus waiting three years."
        }
      ]
    },
    riskProfiler: {
      status: "In Final Preparation • Launching Soon",
      title: "Multilingual Investor Risk Suitability Profiler",
      desc: "A thoughtful 8-question assessment in English, हिंदी, and ગુજરાતી to help you understand your investment horizon, volatility comfort, and illustrative asset allocation.",
      featuresLabel: "What the Assessment Covers",
      features: [
        {
          num: "I",
          title: "Horizon & Liquidity Needs",
          desc: "Maps your upcoming family milestones and emergency reserve buffer before considering equity exposure."
        },
        {
          num: "II",
          title: "Volatility Comfort Check",
          desc: "Gauges how you react to temporary 15%–25% market corrections so your portfolio never pushes you into panic exits."
        },
        {
          num: "III",
          title: "Illustrative Asset Mix",
          desc: "Categorizes your profile from Conservative to Growth-Oriented and lets you share your summary directly with Udaybhai."
        }
      ]
    },
    sidebarEyebrow: "Need Answers Today?",
    sidebarTitle: "Plan With Personal Guidance",
    sidebarDesc:
      "You do not need to wait for the online tools to launch. Schedule a complimentary 15-minute call with Uday Ashokbhai Dalal to run through your exact numbers together.",
    sidebarBullets: [
      "Goal-based SIP & Step-Up planning",
      "Existing mutual fund folio review",
      "Retirement SWP & NRI/HUF support"
    ],
    primaryCta: "Book a 15-Min Checkup",
    whatsappCta: "Message on WhatsApp",
    guidesCta: "Read Investor Guides",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate advisory fee, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "इंटरैक्टिव निवेशक डेस्क • AMFI ARN-6217",
    headlineStart: "फाइनेंशियल कैलकुलेटर और ",
    headlineItalic: "रिस्क प्रोफाइलर",
    subheadline:
      "दीर्घकालिक SIP कंपाउंडिंग, रिटायरमेंट SWP कैशफ्लो या अपनी जोखिम क्षमता को समझें—निवेश से पहले स्पष्टता लाने के लिए तैयार।",
    tabs: [
      { id: "calculators", label: "वेल्थ कैलकुलेटर" },
      { id: "risk-profiler", label: "रिस्क प्रोफाइलर" }
    ],
    calculators: {
      status: "अंतिम चरण में • शीघ्र आ रहा है",
      title: "SIP, स्टेप-अप और रिटायरमेंट SWP प्लानर",
      desc: "हम भारतीय परिवारों और NRIs के लिए सरल और व्यावहारिक इंटरैक्टिव कैलकुलेटर तैयार कर रहे हैं—बिना किसी भ्रामक रिटर्न दावों के।",
      featuresLabel: "आप क्या गणना कर सकेंगे",
      features: [
        {
          num: "I",
          title: "मासिक SIP और वार्षिक स्टेप-अप",
          desc: "देखें कि आय बढ़ने के साथ हर साल SIP में 5%–15% की वृद्धि आपके दीर्घकालिक कोष पर क्या प्रभाव डालती है।"
        },
        {
          num: "II",
          title: "रिटायरमेंट SWP कैशफ्लो",
          desc: "महंगाई को ध्यान में रखते हुए 15 से 30 वर्षों तक रिटायरमेंट पूंजी से नियमित मासिक निकासी का आकलन करें।"
        },
        {
          num: "III",
          title: "लक्ष्य कोष और देरी की लागत",
          desc: "बच्चों की उच्च शिक्षा या विवाह के लक्ष्य की गणना करें और आज शुरू करने बनाम 3 साल इंतजार करने के अंतर को समझें।"
        }
      ]
    },
    riskProfiler: {
      status: "अंतिम चरण में • शीघ्र आ रहा है",
      title: "बहुभाषी निवेशक रिस्क प्रोफाइलर",
      desc: "English, हिंदी और ગુજરાતી में 8 सरल प्रश्नों का मूल्यांकन जो आपकी निवेश अवधि, बाजार उतार-चढ़ाव की सहनशीलता और संभावित एसेट एलोकेशन को समझने में मदद करता है।",
      featuresLabel: "मूल्यांकन में क्या शामिल है",
      features: [
        {
          num: "I",
          title: "निवेश अवधि और तरलता",
          desc: "इक्विटी निवेश से पहले आपके आगामी पारिवारिक लक्ष्यों और आपातकालीन निधि का आकलन।"
        },
        {
          num: "II",
          title: "बाजार उतार-चढ़ाव की समझ",
          desc: "बाजार में 15%–25% की अस्थायी गिरावट के प्रति आपकी सहजता को समझना ताकि घबराहट में गलत निर्णय न हों।"
        },
        {
          num: "III",
          title: "उदाहरणात्मक एसेट मिक्स",
          desc: "आपकी प्रोफाइल को कंजर्वेटिव से ग्रोथ-ओरिएंटेड तक वर्गीकृत करता है और उदयभाई के साथ साझा करने की सुविधा देता है।"
        }
      ]
    },
    sidebarEyebrow: "आज ही चर्चा करना चाहते हैं?",
    sidebarTitle: "व्यक्तिगत मार्गदर्शन के साथ योजना बनाएं",
    sidebarDesc:
      "ऑनलाइन टूल्स के लॉन्च होने तक प्रतीक्षा करने की आवश्यकता नहीं है। अपने लक्ष्यों पर चर्चा करने के लिए उदय अशोकभाई दलाल के साथ 15-मिनट की निःशुल्क कॉल बुक करें।",
    sidebarBullets: [
      "लक्ष्य-आधारित SIP और स्टेप-अप प्लानिंग",
      "मौजूदा म्यूचुअल फंड फोलियो की समीक्षा",
      "रिटायरमेंट SWP और NRI/HUF सहायता"
    ],
    primaryCta: "15-मिनट चेकअप बुक करें",
    whatsappCta: "WhatsApp पर संदेश भेजें",
    guidesCta: "निवेशक लेख पढ़ें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। पिछला प्रदर्शन भविष्य के रिटर्न की गारंटी नहीं है। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और AMC से कमीशन प्राप्त करता है।"
  },
  gu: {
    eyebrow: "ઇન્ટરેક્ટિવ ઇન્વેસ્ટર ડેસ્ક • AMFI ARN-6217",
    headlineStart: "ફાઇનાન્સિયલ કેલ્ક્યુલેટર અને ",
    headlineItalic: "રિસ્ક પ્રોફાઇલર",
    subheadline:
      "લાંબા ગાળાના SIP કમ્પાઉન્ડિંગ, નિવૃત્તિ SWP કેશફ્લો અથવા તમારી જોખમ ક્ષમતાને સમજો—રોકાણ કરતા પહેલા સ્પષ્ટતા લાવવા માટે તૈયાર.",
    tabs: [
      { id: "calculators", label: "વેલ્થ કેલ્ક્યુલેટર" },
      { id: "risk-profiler", label: "રિસ્ક પ્રોફાઇલર" }
    ],
    calculators: {
      status: "અંતિમ તબક્કામાં • ટૂંક સમયમાં આવી રહ્યું છે",
      title: "SIP, સ્ટેપ-અપ અને રિટાયરમેન્ટ SWP પ્લાનર",
      desc: "અમે ભારતીય પરિવારો અને NRIs માટે સરળ અને વ્યવહારુ ઇન્ટરેક્ટિવ કેલ્ક્યુલેટર તૈયાર કરી રહ્યા છીએ—કોઈપણ અતિશયોક્તિપૂર્ણ વળતરના દાવા વગર.",
      featuresLabel: "તમે શું ગણતરી કરી શકશો",
      features: [
        {
          num: "I",
          title: "માસિક SIP અને વાર્ષિક સ્ટેપ-અપ",
          desc: "જુઓ કે આવક વધવાની સાથે દર વર્ષે SIP માં 5%–15% નો વધારો તમારા લાંબા ગાળાના ભંડોળ પર કેવી અસર કરે છે."
        },
        {
          num: "II",
          title: "રિટાયરમેન્ટ SWP કેશફ્લો",
          desc: "મોંઘવારીને ધ્યાનમાં રાખીને 15 થી 30 વર્ષ સુધી નિવૃત્તિ ભંડોળમાંથી નિયમિત માસિક ઉપાડનું મૂલ્યાંકન કરો."
        },
        {
          num: "III",
          title: "ધ્યેય ભંડોળ અને વિલંબની કિંમત",
          desc: "બાળકોના ઉચ્ચ શિક્ષણ અથવા લગ્નના ધ્યેયની ગણતરી કરો અને આજે શરૂ કરવા વિરુદ્ધ 3 વર્ષ રાહ જોવાના તફાવતને સમજો."
        }
      ]
    },
    riskProfiler: {
      status: "અંતિમ તબક્કામાં • ટૂંક સમયમાં આવી રહ્યું છે",
      title: "બહુભાષી રોકાણકાર રિસ્ક પ્રોફાઇલર",
      desc: "English, हिंदी અને ગુજરાતીમાં 8 સરળ પ્રશ્નોનું મૂલ્યાંકન જે તમારી રોકાણ અવધિ, બજારની વધઘટની સહનશક્તિ અને સંભવિત એસેટ એલોકેશનને સમજવામાં મદદ કરે છે.",
      featuresLabel: "મૂલ્યાંકનમાં શું સામેલ છે",
      features: [
        {
          num: "I",
          title: "રોકાણ અવધિ અને લિક્વિડિટી",
          desc: "ઇક્વિટી રોકાણ પહેલાં તમારા આગામી પારિવારિક ધ્યેયો અને ઇમરજન્સી ફંડનું મૂલ્યાંકન."
        },
        {
          num: "II",
          title: "બજારની વધઘટની સમજ",
          desc: "બજારમાં 15%–25% ના અસ્થાયી ઘટાડા પ્રત્યે તમારી સહજતાને સમજવી જેથી ગભરાટમાં ખોટા નિર્ણયો ન લેવાય."
        },
        {
          num: "III",
          title: "ઉદાહરણાત્મક એસેટ મિક્સ",
          desc: "તમારી પ્રોફાઇલને કન્ઝર્વેટિવથી ગ્રોથ-ઓરિએન્ટેડ સુધી વર્ગીકૃત કરે છે અને ઉદયભાઈ સાથે શેર કરવાની સુવિધા આપે છે."
        }
      ]
    },
    sidebarEyebrow: "આજે જ ચર્ચા કરવા માંગો છો?",
    sidebarTitle: "વ્યક્તિગત માર્ગદર્શન સાથે આયોજન કરો",
    sidebarDesc:
      "ઓનલાઈન ટૂલ્સ લોન્ચ થાય ત્યાં સુધી રાહ જોવાની જરૂર નથી. તમારા ધ્યેયો પર ચર્ચા કરવા માટે ઉદય અશોકભાઈ દલાલ સાથે 15-મિનિટનો વિનામૂલ્યે કોલ બુક કરો.",
    sidebarBullets: [
      "ધ્યેય-આધારિત SIP અને સ્ટેપ-અપ પ્લાનિંગ",
      "વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયોની સમીક્ષા",
      "રિટાયરમેન્ટ SWP અને NRI/HUF સહાય"
    ],
    primaryCta: "15-મિનિટ ચેકઅપ બુક કરો",
    whatsappCta: "WhatsApp પર મેસેજ મોકલો",
    guidesCta: "રોકાણકાર લેખો વાંચો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. ભૂતકાળનું પ્રદર્શન ભવિષ્યના વળતરની ખાતરી નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે."
  }
};

const PublicTools = () => {
  const [lang, setLang] = useState("en");
  const [activeTab, setActiveTab] = useState("calculators");
  const t = COPY[lang] || COPY.en;
  const activeContent =
    activeTab === "calculators" ? t.calculators : t.riskProfiler;

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited the Dalal Investments Tools page and would like to discuss financial goal planning."
  )}`;

  return (
    <div className="mayfair-tools min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-hidden transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-tools {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-tools .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-tools .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>

      <PublicNavbar lang={lang} setLang={setLang} />

      <main className="flex-1 w-full">
        {/* ================================================================= */}
        {/* 1. CLEAN EDITORIAL MASTHEAD & TAB STRIP                           */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-0 sm:pt-16">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="h-[1.5px] w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300">
                {t.eyebrow}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] text-slate-950 dark:text-slate-100 leading-[1.12] max-w-4xl">
              {t.headlineStart}
              <span className="italic font-normal text-emerald-800 dark:text-emerald-400">
                {t.headlineItalic}
              </span>
            </h1>

            <p className="mt-4 font-sans text-sm sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
              {t.subheadline}
            </p>

            {/* Flush Editorial Tab Bar */}
            <div className="mt-8 sm:mt-10 flex items-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar">
              {t.tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                const Icon =
                  tab.id === "calculators" ? Calculator : ShieldCheck;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3.5 inline-flex items-center gap-2 font-sans text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                      isSelected
                        ? "border-slate-950 dark:border-amber-400 font-bold text-slate-950 dark:text-white"
                        : "border-transparent font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    <Icon
                      size={15}
                      className={
                        isSelected
                          ? "text-emerald-800 dark:text-amber-400"
                          : "text-slate-400"
                      }
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. EDITORIAL COMING SOON PREVIEW & GUIDED PLANNING STAGE          */}
        {/* ================================================================= */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            {/* LEFT 7 COLUMNS: MODULE PREVIEW & CAPABILITY ROADMAP */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 font-sans text-[11px] font-semibold tracking-wide text-amber-800 dark:text-amber-300 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shrink-0" />
                <span>{activeContent.status}</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100 leading-snug">
                {activeContent.title}
              </h2>

              <p className="mt-3.5 font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                {activeContent.desc}
              </p>

              {/* Planned Capabilities Ledger */}
              <div className="mt-8 sm:mt-10">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-4">
                  {activeContent.featuresLabel}
                </span>

                <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
                  {activeContent.features.map((feat) => (
                    <div
                      key={feat.num}
                      className="py-5 flex items-start gap-4"
                    >
                      <span className="font-serif text-sm font-semibold text-amber-700 dark:text-amber-400 mt-1 shrink-0 w-5">
                        {feat.num}.
                      </span>
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl text-slate-950 dark:text-white leading-snug">
                          {feat.title}
                        </h3>
                        <p className="mt-1.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: IMMEDIATE PERSONAL ASSISTANCE CARD */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 space-y-5">
                <div>
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-2">
                    {t.sidebarEyebrow}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-white leading-snug">
                    {t.sidebarTitle}
                  </h3>
                  <p className="mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {t.sidebarDesc}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-2.5 font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300">
                  {t.sidebarBullets.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <CheckCircle2
                        size={15}
                        className="text-emerald-700 dark:text-emerald-400 shrink-0"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-col gap-2.5">
                  <Link
                    to="/consult"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <CalendarCheck size={16} />
                    <span>{t.primaryCta}</span>
                    <ArrowRight size={14} />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <PhoneCall size={14} className="text-emerald-600" />
                    <span>{t.whatsappCta}</span>
                  </a>

                  <Link
                    to="/blogs"
                    className="mt-1 inline-flex items-center justify-center gap-1.5 py-1.5 font-sans text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    <BookOpen size={13} />
                    <span>{t.guidesCta}</span>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* SEBI / AMFI COMPLIANCE FOOTER                                     */}
      {/* ================================================================= */}
      <PublicFooter disclaimer={t.disclaimer} />

      <SeoHead
        title="Financial Calculators & Risk Profiler | Dalal Investment (ARN-6217)"
        description={t.subheadline}
        canonicalUrl={`${window.location.origin}/investor-tools`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Financial Calculators & Risk Profiler | Dalal Investment",
          description: t.subheadline,
          url: `${window.location.origin}/investor-tools`,
          inLanguage: lang,
          publisher: {
            "@type": "FinancialService",
            name: "Dalal Investment (ARN-6217)"
          }
        }}
      />
    </div>
  );
};

export default PublicTools;