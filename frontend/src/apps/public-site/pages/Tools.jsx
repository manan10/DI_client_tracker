import React, { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Calculator,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CalendarCheck,
  BookOpen,
  PhoneCall,
  CheckCircle2,
  Check,
  RotateCcw,
  AlertTriangle,
  Printer,
  Download,
  Play,
  FileText
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Calculators from "../components/Calculators";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const OdometerNum = ({ value }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const digits = String(value).split("");
  return (
    <span className="inline-flex items-baseline overflow-hidden" aria-label={String(value)}>
      {digits.map((ch, idx) => {
        const n = Number(ch);
        if (Number.isNaN(n)) return <span key={idx}>{ch}</span>;
        return (
          <span key={idx} className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]">
            <span
              className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: mounted ? `translateY(-${n * 10}%)` : "translateY(0%)",
                transitionDelay: `${idx * 45}ms`
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                <span key={d} className="block h-[1.15em] leading-[1.15em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};
import { RISK_QUESTIONS } from "../../../shared/utils/riskProfiler/riskQuestions";
import { calculateRiskAssessment } from "../../../shared/utils/riskProfiler/riskScoringEngine";

const STORAGE_KEY = "di_public_risk_profiler_v1";

const COPY = {
  en: {
    eyebrow: "AMFI-Registered Mutual Fund Distributor • ARN-6217",
    headlineStart: "Mutual Fund Calculators & ",
    headlineItalic: "Risk Profiler",
    subheadline:
      "Illustrate long-term SIP compounding, retirement SWP cashflows, or complete our 10-point risk suitability profiler—designed to bring clarity before you invest.",
    tabs: [
      { id: "calculators", label: "SIP & SWP Calculators" },
      { id: "risk-profiler", label: "Self-Serve Risk Profiler" }
    ],
    calculators: {
      status: "In Final Preparation • Launching Soon",
      title: "SIP, Step-Up & Retirement SWP Calculators",
      desc: "We are finalizing interactive, rupee-denominated illustration tools tailored for Indian families and NRIs—built for investor education without clutter or exaggerated return assumptions.",
      featuresLabel: "What You Will Be Able to Illustrate",
      features: [
        {
          num: "I",
          title: "Monthly SIP & Annual Step-Up",
          desc: "Illustrate how increasing a monthly SIP by an assumed 5%–15% each year alongside income growth impacts long-term corpus figures."
        },
        {
          num: "II",
          title: "Retirement SWP Cashflow",
          desc: "Model illustrative monthly withdrawal rates from a retirement corpus over 15 to 30 years while accounting for assumed inflation."
        },
        {
          num: "III",
          title: "Goal Corpus & Cost of Delay",
          desc: "Estimate illustrative target amounts for children's higher education or marriage and compare starting today versus waiting three years."
        }
      ]
    },
    profiler: {
      badge: "Self-Serve Suitability Tool • ~2 Minutes",
      title: "10-Point Investor Risk Suitability Profiler",
      desc: "Before selecting Regular Plan mutual fund schemes, understanding both your financial capacity and emotional comfort with market fluctuations helps prevent premature exits.",
      introHowHeading: "How This 10-Point Assessment Works",
      introPillars: [
        {
          num: "I",
          title: "Financial Risk Capacity (60% Weight)",
          desc: "Evaluates your age bracket, investment horizon, household income stability, dependents, emergency reserves, and liquid net-worth share."
        },
        {
          num: "II",
          title: "Behavioral Risk Tolerance (40% Weight)",
          desc: "Gauges debt obligations, prior market experience, return vs. stability priorities, and how you react during a 20% market correction."
        },
        {
          num: "III",
          title: "Built-In SEBI Suitability Guardrails",
          desc: "Automatically applies protective caps if a short goal horizon (<3 years), low emergency buffer, or high concentration conflicts with high equity exposure."
        }
      ],
      savedProgressTitle: "Saved Assessment Progress Detected",
      savedProgressDesc: "You have already answered",
      savedProgressOf: "of 10 questions on this device.",
      savedCompleteDesc: "You have a completed suitability profile saved on this device.",
      startBtn: "Start Risk Assessment",
      continueBtn: "Continue Assessment",
      viewSavedBtn: "View My Suitability Report",
      startFreshBtn: "Start Fresh",
      backToInfoBtn: "Overview",
      progressLabel: "Completed",
      resetBtn: "Clear All",
      generateBtn: "Generate Suitability Report",
      incompleteToast: "Please answer all 10 questions to generate your suitability profile.",
      resultEyebrow: "Investor Suitability Assessment Report",
      generatedOn: "Generated on",
      capacityLabel: "Risk Capacity",
      toleranceLabel: "Risk Tolerance",
      compositeLabel: "Composite Score",
      guardrailTitle: "SEBI Suitability Guardrail Applied",
      allocationHeading: "Illustrative Asset Allocation Mix",
      allocationNote:
        "*This illustrative asset-allocation split is provided solely as incidental guidance for mutual fund category alignment under AMFI/SEBI best practices—it does not constitute paid financial planning or guaranteed return projections.",
      suitabilityHeading: "Mutual Fund Category Alignment",
      shareSectionTitle: "Export, Print or Share With Dalal Investments",
      shareSectionSub:
        "Save a copy for your records or share your profile with Uday Ashokbhai Dalal (ARN-6217) to discuss suitable Regular Plan schemes.",
      discussBtn: "Share With Us & Book Review",
      whatsappBtn: "Send via WhatsApp",
      printBtn: "Print / Save PDF",
      exportBtn: "Download Summary (.txt)",
      exportedToast: "Suitability summary downloaded.",
      retakeBtn: "Modify Answers",
      resetNewBtn: "Retake From Start"
    },
    sidebarEyebrow: "Need Answers Today?",
    sidebarTitle: "Explore With Personal Guidance",
    sidebarDesc:
      "Have questions about your mutual fund goals or existing folios? Schedule a complimentary 15-minute call with Uday Ashokbhai Dalal to walk through your numbers together.",
    sidebarBullets: [
      "Goal-based SIP & Step-Up investing",
      "Existing mutual fund folio review",
      "Retirement SWP & NRI/HUF support"
    ],
    primaryCta: "Book a 15-Min Portfolio Review",
    whatsappCta: "Message on WhatsApp",
    guidesCta: "Read Investor Guides",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All numbers, percentage examples, risk-profile asset splits, and calculations referenced on this page are purely hypothetical and arithmetic illustrations based on assumed parameters for investor education only—they do not represent actual scheme figures or guaranteed outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217",
    headlineStart: "म्यूचुअल फंड कैलकुलेटर और ",
    headlineItalic: "रिस्क प्रोफाइलर",
    subheadline:
      "दीर्घकालिक SIP कंपाउंडिंग, रिटायरमेंट SWP कैशफ्लो या हमारे 10-बिंदु जोखिम उपयुक्तता मूल्यांकन को पूरा करें—निवेश से पहले स्पष्टता लाने के लिए तैयार।",
    tabs: [
      { id: "calculators", label: "SIP और SWP कैलकुलेटर" },
      { id: "risk-profiler", label: "रिस्क प्रोफाइलर" }
    ],
    calculators: {
      status: "अंतिम चरण में • शीघ्र आ रहा है",
      title: "SIP, स्टेप-अप और रिटायरमेंट SWP कैलकुलेटर",
      desc: "हम भारतीय परिवारों और NRIs के लिए निवेशक शिक्षा हेतु सरल और व्यावहारिक इंटरैक्टिव कैलकुलेटर तैयार कर रहे हैं—बिना किसी भ्रामक रिटर्न दावों के।",
      featuresLabel: "आप क्या उदाहरण देख सकेंगे",
      features: [
        {
          num: "I",
          title: "मासिक SIP और वार्षिक स्टेप-अप",
          desc: "उदाहरण के तौर पर देखें कि आय बढ़ने के साथ हर साल SIP में अनुमानित 5%–15% की वृद्धि दीर्घकालिक कोष पर क्या प्रभाव डालती है।"
        },
        {
          num: "II",
          title: "रिटायरमेंट SWP कैशफ्लो",
          desc: "अनुमानित महंगाई को ध्यान में रखते हुए 15 से 30 वर्षों तक रिटायरमेंट पूंजी से नियमित मासिक निकासी के उदाहरण देखें।"
        },
        {
          num: "III",
          title: "लक्ष्य कोष और देरी की लागत",
          desc: "बच्चों की उच्च शिक्षा या विवाह के अनुमानित लक्ष्य की गणना करें और आज शुरू करने बनाम 3 साल इंतजार करने के अंतर को समझें।"
        }
      ]
    },
    profiler: {
      badge: "स्व-मूल्यांकन टूल • ~2 मिनट",
      title: "10-बिंदु निवेशक जोखिम उपयुक्तता प्रोफाइलर",
      desc: "रेगुलर प्लान म्यूचुअल फंड स्कीमों का चयन करने से पहले अपनी वित्तीय क्षमता और बाजार उतार-चढ़ाव की सहनशीलता को समझना सही निर्णय लेने में मदद करता है।",
      introHowHeading: "यह 10-बिंदु मूल्यांकन कैसे काम करता है",
      introPillars: [
        {
          num: "I",
          title: "वित्तीय जोखिम क्षमता (60% भार)",
          desc: "आपकी आयु वर्ग, निवेश अवधि, आय स्थिरता, आश्रित परिवारजन, आपातकालीन निधि और तरल संपत्ति के हिस्से का आकलन करता है।"
        },
        {
          num: "II",
          title: "व्यवहारिक जोखिम सहनशीलता (40% भार)",
          desc: "ऋण देनदारियों, बाजार अनुभव, रिटर्न बनाम स्थिरता प्राथमिकता और 20% बाजार गिरावट के प्रति आपकी प्रतिक्रिया को समझता है।"
        },
        {
          num: "III",
          title: "SEBI उपयुक्तता सुरक्षा नियम",
          desc: "यदि निवेश अवधि कम (<3 वर्ष) हो या आपातकालीन कोष अपर्याप्त हो, तो सुरक्षा नियम स्वतः उपयुक्त स्तर पर सीमित करते हैं।"
        }
      ],
      savedProgressTitle: "सहेजी गई प्रगति उपलब्ध है",
      savedProgressDesc: "आपने इस डिवाइस पर पहले ही",
      savedProgressOf: "में से प्रश्नों के उत्तर दिए हैं।",
      savedCompleteDesc: "इस डिवाइस पर आपकी एक पूर्ण उपयुक्तता रिपोर्ट सहेजी गई है।",
      startBtn: "जोखिम मूल्यांकन शुरू करें",
      continueBtn: "मूल्यांकन जारी रखें",
      viewSavedBtn: "मेरी उपयुक्तता रिपोर्ट देखें",
      startFreshBtn: "नए सिरे से शुरू करें",
      backToInfoBtn: "परिचय",
      progressLabel: "पूर्ण",
      resetBtn: "रीसेट करें",
      generateBtn: "उपयुक्तता रिपोर्ट तैयार करें",
      incompleteToast: "कृपया अपनी उपयुक्तता रिपोर्ट देखने के लिए सभी 10 प्रश्नों के उत्तर दें।",
      resultEyebrow: "निवेशक उपयुक्तता मूल्यांकन रिपोर्ट",
      generatedOn: "तैयार तिथि",
      capacityLabel: "जोखिम क्षमता",
      toleranceLabel: "जोखिम सहनशीलता",
      compositeLabel: "कुल स्कोर",
      guardrailTitle: "SEBI उपयुक्तता सुरक्षा नियम लागू",
      allocationHeading: "उदाहरणात्मक एसेट एलोकेशन मिश्रण",
      allocationNote:
        "*यह उदाहरणात्मक एसेट-एलोकेशन विभाजन केवल AMFI/SEBI मानकों के तहत म्यूचुअल फंड श्रेणी चयन के प्रासंगिक मार्गदर्शन के रूप में प्रदान किया गया है—यह सशुल्क वित्तीय नियोजन या गारंटीकृत रिटर्न नहीं है।",
      suitabilityHeading: "म्यूचुअल फंड श्रेणी अनुरूपता",
      shareSectionTitle: "एक्सपोर्ट, प्रिंट या दलाल इन्वेस्टमेंट्स के साथ साझा करें",
      shareSectionSub:
        "अपने रिकॉर्ड के लिए कॉपी सहेजें या उपयुक्त रेगुलर प्लान स्कीमों पर चर्चा करने के लिए उदय अशोकभाई दलाल (ARN-6217) के साथ साझा करें।",
      discussBtn: "हमारे साथ साझा करें और समीक्षा बुक करें",
      whatsappBtn: "WhatsApp पर भेजें",
      printBtn: "प्रिंट / PDF सहेजें",
      exportBtn: "सारांश डाउनलोड करें (.txt)",
      exportedToast: "उपयुक्तता सारांश डाउनलोड हो गया है।",
      retakeBtn: "उत्तर बदलें",
      resetNewBtn: "शुरू से पुनः करें"
    },
    sidebarEyebrow: "आज ही चर्चा करना चाहते हैं?",
    sidebarTitle: "व्यक्तिगत मार्गदर्शन के साथ समझें",
    sidebarDesc:
      "अपने म्यूचुअल फंड लक्ष्यों या मौजूदा फोलियो पर चर्चा करने के लिए उदय अशोकभाई दलाल के साथ 15-मिनट की निःशुल्क कॉल बुक करें।",
    sidebarBullets: [
      "लक्ष्य-आधारित SIP और स्टेप-अप निवेश",
      "मौजूदा म्यूचुअल फंड फोलियो की समीक्षा",
      "रिटायरमेंट SWP और NRI/HUF सहायता"
    ],
    primaryCta: "15-मिनट पोर्टफोलियो समीक्षा बुक करें",
    whatsappCta: "WhatsApp पर संदेश भेजें",
    guidesCta: "निवेशक लेख पढ़ें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस पृष्ठ पर दिए गए सभी आंकड़े, प्रतिशत उदाहरण, जोखिम-प्रोफ़ाइल एसेट विभाजन और गणनाएं केवल निवेशक शिक्षा के लिए अनुमानित मापदंडों पर आधारित काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना आंकड़े या सुनिश्चित परिणाम नहीं हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    eyebrow: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217",
    headlineStart: "મ્યુચ્યુઅલ ફંડ કેલ્ક્યુલેટર અને ",
    headlineItalic: "રિસ્ક પ્રોફાઇલર",
    subheadline:
      "લાંબા ગાળાના SIP કમ્પાઉન્ડિંગ, નિવૃત્તિ SWP કેશફ્લો અથવા અમારા 10-પોઇન્ટ જોખમ યોગ્યતા મૂલ્યાંકનને પૂર્ણ કરો—રોકાણ કરતા પહેલા સ્પષ્ટતા લાવવા માટે તૈયાર.",
    tabs: [
      { id: "calculators", label: "SIP અને SWP કેલ્ક્યુલેટર" },
      { id: "risk-profiler", label: "રિસ્ક પ્રોફાઇલર" }
    ],
    calculators: {
      status: "અંતિમ તબક્કામાં • ટૂંક સમયમાં આવી રહ્યું છે",
      title: "SIP, સ્ટેપ-અપ અને રિટાયરમેન્ટ SWP કેલ્ક્યુલેટર",
      desc: "અમે ભારતીય પરિવારો અને NRIs માટે રોકાણકાર શિક્ષણ હેતુ સરળ અને વ્યવહારુ ઇન્ટરેક્ટિવ કેલ્ક્યુલેટર તૈયાર કરી રહ્યા છીએ—કોઈપણ અતિશયોક્તિપૂર્ણ વળતરના દાવા વગર.",
      featuresLabel: "તમે શું ઉદાહરણો જોઈ શકશો",
      features: [
        {
          num: "I",
          title: "માસિક SIP અને વાર્ષિક સ્ટેપ-અપ",
          desc: "ઉદાહરણ તરીકે જુઓ કે આવક વધવાની સાથે દર વર્ષે SIP માં અંદાજિત 5%–15% નો વધારો લાંબા ગાળાના ભંડોળ પર કેવી અસર કરે છે."
        },
        {
          num: "II",
          title: "રિટાયરમેન્ટ SWP કેશફ્લો",
          desc: "અંદાજિત મોંઘવારીને ધ્યાનમાં રાખીને 15 થી 30 વર્ષ સુધી નિવૃત્તિ ભંડોળમાંથી નિયમિત માસિક ઉપાડના ઉદાહરણો જુઓ."
        },
        {
          num: "III",
          title: "ધ્યેય ભંડોળ અને વિલંબની કિંમત",
          desc: "બાળકોના ઉચ્ચ શિક્ષણ અથવા લગ્નના અંદાજિત ધ્યેયની ગણતરી કરો અને આજે શરૂ કરવા વિરુદ્ધ 3 વર્ષ રાહ જોવાના તફાવતને સમજો."
        }
      ]
    },
    profiler: {
      badge: "સ્વ-મૂલ્યાંકન ટૂલ • ~2 મિનિટ",
      title: "10-પોઇન્ટ રોકાણકાર જોખમ યોગ્યતા પ્રોફાઇલર",
      desc: "રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ સ્કીમ્સ પસંદ કરતા પહેલા તમારી નાણાકીય ક્ષમતા અને બજારની વધઘટની સહનશક્તિ સમજવી યોગ્ય નિર્ણય લેવામાં મદદ કરે છે.",
      introHowHeading: "આ 10-પોઇન્ટ મૂલ્યાંકન કેવી રીતે કામ કરે છે",
      introPillars: [
        {
          num: "I",
          title: "નાણાકીય જોખમ ક્ષમતા (60% ભાર)",
          desc: "તમારું વય જૂથ, રોકાણ સમયગાળો, આવકની સ્થિરતા, આશ્રિત પરિવારજનો, કટોકટી ભંડોળ અને લિક્વિડ નેટવર્થના હિસ્સાનું મૂલ્યાંકન કરે છે."
        },
        {
          num: "II",
          title: "વર્તણૂક જોખમ સહનશીલતા (40% ભાર)",
          desc: "લોન EMI જવાબદારીઓ, બજારનો અનુભવ, વળતર વિરુદ્ધ સ્થિરતા પ્રાથમિકતા અને 20% બજાર ઘટાડા પ્રત્યે તમારી પ્રતિક્રિયા સમજે છે."
        },
        {
          num: "III",
          title: "SEBI યોગ્યતા સુરક્ષા નિયમો",
          desc: "જો રોકાણ અવધિ ટૂંકી (<3 વર્ષ) હોય અથવા કટોકટી ભંડોળ ઓછું હોય, તો સુરક્ષા નિયમો આપમેળે યોગ્ય સ્તર સુધી મર્યાદિત કરે છે."
        }
      ],
      savedProgressTitle: "સેવ કરેલ પ્રગતિ ઉપલબ્ધ છે",
      savedProgressDesc: "તમે આ ડિવાઇસ પર પહેલેથી જ",
      savedProgressOf: "માંથી પ્રશ્નોના જવાબ આપ્યા છે.",
      savedCompleteDesc: "આ ડિવાઇસ પર તમારો એક પૂર્ણ યોગ્યતા રિપોર્ટ સેવ થયેલ છે.",
      startBtn: "જોખમ મૂલ્યાંકન શરૂ કરો",
      continueBtn: "મૂલ્યાંકન ચાલુ રાખો",
      viewSavedBtn: "મારો યોગ્યતા રિપોર્ટ જુઓ",
      startFreshBtn: "નવેસરથી શરૂ કરો",
      backToInfoBtn: "પરિચય",
      progressLabel: "પૂર્ણ",
      resetBtn: "રીસેટ કરો",
      generateBtn: "યોગ્યતા રિપોર્ટ તૈયાર કરો",
      incompleteToast: "કૃપા કરીને તમારો યોગ્યતા રિપોર્ટ જોવા માટે તમામ 10 પ્રશ્નોના જવાબ આપો.",
      resultEyebrow: "રોકાણકાર યોગ્યતા મૂલ્યાંકન રિપોર્ટ",
      generatedOn: "તૈયાર તારીખ",
      capacityLabel: "જોખમ ક્ષમતા",
      toleranceLabel: "જોખમ સહનશીલતા",
      compositeLabel: "કુલ સ્કોર",
      guardrailTitle: "SEBI યોગ્યતા સુરક્ષા નિયમ લાગુ",
      allocationHeading: "ઉદાહરણાત્મક એસેટ એલોકેશન મિક્સ",
      allocationNote:
        "*આ ઉદાહરણાત્મક એસેટ-એલોકેશન વિભાજન માત્ર AMFI/SEBI ધોરણો હેઠળ મ્યુચ્યુઅલ ફંડ શ્રેણી પસંદગીના પ્રાસંગિક માર્ગદર્શન તરીકે આપવામાં આવ્યું છે—તે સશુલ્ક નાણાકીય આયોજન કે ગેરંટીકૃત વળતર નથી.",
      suitabilityHeading: "મ્યુચ્યુઅલ ફંડ શ્રેણી અનુરૂપતા",
      shareSectionTitle: "એક્સપોર્ટ, પ્રિન્ટ અથવા દલાલ ઇન્વેસ્ટમેન્ટ્સ સાથે શેર કરો",
      shareSectionSub:
        "તમારા રેકોર્ડ માટે નકલ સાચવો અથવા અનુકૂળ રેગ્યુલર પ્લાન સ્કીમ્સ પર ચર્ચા કરવા ઉદય અશોકભાઈ દલાલ (ARN-6217) સાથે શેર કરો.",
      discussBtn: "અમારી સાથે શેર કરો અને રિવ્યુ બુક કરો",
      whatsappBtn: "WhatsApp પર મોકલો",
      printBtn: "પ્રિન્ટ / PDF સેવ કરો",
      exportBtn: "સારાંશ ડાઉનલોડ કરો (.txt)",
      exportedToast: "યોગ્યતા સારાંશ ડાઉનલોડ થઈ ગયો છે.",
      retakeBtn: "જવાબો બદલો",
      resetNewBtn: "શરૂઆતથી ફરી કરો"
    },
    sidebarEyebrow: "આજે જ ચર્ચા કરવા માંગો છો?",
    sidebarTitle: "વ્યક્તિગત માર્ગદર્શન સાથે સમજો",
    sidebarDesc:
      "તમારા મ્યુચ્યુઅલ ફંડ ધ્યેયો અથવા વર્તમાન ફોલિયો પર ચર્ચા કરવા માટે ઉદય અશોકભાઈ દલાલ સાથે 15-મિનિટનો વિનામૂલ્યે કોલ બુક કરો.",
    sidebarBullets: [
      "ધ્યેય-આધારિત SIP અને સ્ટેપ-અપ રોકાણ",
      "વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયો રિવ્યુ",
      "રિટાયરમેન્ટ SWP અને NRI/HUF સહાય"
    ],
    primaryCta: "15-મિનિટ પોર્ટફોલિયો રિવ્યુ બુક કરો",
    whatsappCta: "WhatsApp પર મેસેજ મોકલો",
    guidesCta: "રોકાણકાર લેખો વાંચો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ પૃષ્ઠ પર દર્શાવેલ તમામ આંકડા, ટકાવારી ઉદાહરણો, જોખમ-પ્રોફાઇલ એસેટ વિભાજન અને ગણતરીઓ માત્ર રોકાણકાર શિક્ષણ માટે અંદાજિત માપદંડો પર આધારિત કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ આંકડા કે ખાતરીપૂર્વકના પરિણામો નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const Tools = () => {
  const [lang, setLang] = usePublicLang();
  const [activeTab, setActiveTab] = useState("calculators");
  const [tabFading, setTabFading] = useState(false);

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#09090B]";

  const handleSwitchTab = (nextTab) => {
    if (nextTab === activeTab) return;
    setTabFading(true);
    setTimeout(() => {
      setActiveTab(nextTab);
      setTabFading(false);
    }, 120);
  };

  // Restore saved answers from localStorage so users who left midway can resume
  const [answers, setAnswers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.answers === "object") {
          return parsed.answers;
        }
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  });

  // Always start on the info screen ("intro" | "quiz" | "result")
  const [profilerStep, setProfilerStep] = useState("intro");

  const stageRef = useRef(null);
  const t = COPY[lang] || COPY.en;

  // Persist answers automatically as the user progresses
  useEffect(() => {
    try {
      if (Object.keys(answers).length > 0) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            answers,
            updatedAt: new Date().toISOString()
          })
        );
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [answers]);

  const assessment = useMemo(
    () => calculateRiskAssessment(answers, lang),
    [answers, lang]
  );

  const progressPct =
    assessment.totalQuestions > 0
      ? Math.round((assessment.answeredCount / assessment.totalQuestions) * 100)
      : 0;

  const scrollToStage = () => {
    if (stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectOption = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleStartFresh = () => {
    setAnswers({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setProfilerStep("quiz");
    scrollToStage();
  };

  const handleContinueOrStart = () => {
    setProfilerStep("quiz");
    scrollToStage();
  };

  const handleGenerateProfile = () => {
    if (!assessment.isComplete) {
      toast.error(t.profiler.incompleteToast);
      return;
    }
    setProfilerStep("result");
    scrollToStage();
  };

  const generatedDate = useMemo(
    () =>
      new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }),
    []
  );

  const profileSummaryNotes = useMemo(() => {
    if (!assessment.isComplete) return "";
    const tierTitle =
      assessment.tier.title[lang] || assessment.tier.title.en;
    const allocStr = assessment.tier.allocation
      .map((a) => `${a.name.en}: ${a.value}%`)
      .join(", ");
    return `Completed Self-Serve Risk Profiler: ${tierTitle} (Composite Score: ${assessment.compositeScore}/100 | Capacity: ${assessment.capacityScore}%, Tolerance: ${assessment.toleranceScore}% | Illustrative Mix: ${allocStr}).`;
  }, [assessment, lang]);

  const profilerWhatsappUrl = useMemo(() => {
    const tierTitle =
      assessment.tier.title[lang] || assessment.tier.title.en;
    const allocLines = assessment.tier.allocation
      .map((a) => `• ${a.name[lang] || a.name.en}: ${a.value}%`)
      .join("\n");

    const msg = [
      `Hello Udaybhai, I completed the 10-Point Risk Suitability Profiler on Dalal Investments.`,
      ``,
      `*Assessed Tier:* ${tierTitle} (${assessment.compositeScore}/100)`,
      `*Risk Capacity:* ${assessment.capacityScore}% | *Risk Tolerance:* ${assessment.toleranceScore}%`,
      assessment.overrideApplied
        ? `*Guardrail Applied:* ${assessment.overrideReason}`
        : null,
      ``,
      `*Illustrative Asset Mix:*`,
      allocLines,
      ``,
      `I would like to discuss suitable Regular Plan mutual fund schemes for my goals.`
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/919898065499?text=${encodeURIComponent(msg)}`;
  }, [assessment, lang]);

  const handlePrintReport = () => {
    window.print();
  };

  const handleExportSummary = () => {
    const tierTitle =
      assessment.tier.title[lang] || assessment.tier.title.en;
    const tierSummary =
      assessment.tier.summary[lang] || assessment.tier.summary.en;
    const suitabilityNote =
      assessment.tier.suitabilityNote[lang] ||
      assessment.tier.suitabilityNote.en;

    const lines = [
      "DALAL INVESTMENTS",
      "Uday Ashokbhai Dalal • AMFI-Registered Mutual Fund Distributor (ARN-6217)",
      "S-81,82 Silicon Shoppers, Udhana Main Rd, Surat, Gujarat - 394210 | +91 98980 65499",
      "========================================================================",
      `INVESTOR RISK SUITABILITY REPORT (${generatedDate})`,
      "========================================================================",
      "",
      `Assessed Risk Tier   : ${tierTitle}`,
      `Composite Score      : ${assessment.compositeScore} / 100`,
      `Financial Capacity   : ${assessment.capacityScore}%`,
      `Behavioral Tolerance : ${assessment.toleranceScore}%`,
      assessment.overrideApplied
        ? `Suitability Guardrail: ${assessment.overrideReason}`
        : null,
      "",
      "PROFILE SUMMARY:",
      tierSummary,
      "",
      "ILLUSTRATIVE ASSET ALLOCATION MIX:",
      ...assessment.tier.allocation.map(
        (a) => `- ${a.name[lang] || a.name.en}: ${a.value}%`
      ),
      "",
      "MUTUAL FUND CATEGORY ALIGNMENT:",
      suitabilityNote,
      "",
      "------------------------------------------------------------------------",
      t.disclaimer
    ]
      .filter((l) => l !== null)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Dalal-Investments-Risk-Profile-${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(t.profiler.exportedToast);
  };

  const defaultWhatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited the Dalal Investments Tools page and would like to discuss mutual fund goals."
  )}`;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  const hasSavedPartial =
    assessment.answeredCount > 0 && !assessment.isComplete;

  return (
    <div className="mayfair-tools min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-clip transition-colors duration-300">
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

        @media print {
          body {
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .no-print {
            display: none !important;
          }
          .print-full-width {
            grid-column: span 12 / span 12 !important;
            width: 100% !important;
          }
        }
      `}</style>

      <div className="no-print">
        <Navbar lang={lang} setLang={setLang} />
      </div>

      <main className="flex-1 w-full">
        {/* ================================================================= */}
        {/* 1. CLEAN EDITORIAL MASTHEAD & TAB STRIP                           */}
        {/* ================================================================= */}
        <section className="no-print border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-0 sm:pt-12 lg:pt-16">
            <div className="flex items-center gap-2 lg:gap-2.5 mb-2.5 lg:mb-4">
              <span className="h-[1.5px] w-5 lg:w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
              <span className="font-sans text-[10.5px] lg:text-[11px] font-semibold uppercase tracking-wider lg:tracking-widest text-amber-800 dark:text-amber-300 leading-snug">
                <ScrambleText text={t.eyebrow} lang={lang} />
              </span>
            </div>

            <h1 className="font-serif text-[1.9rem] sm:text-5xl lg:text-[3.5rem] text-slate-950 dark:text-slate-100 leading-[1.12] max-w-4xl">
              <ScrambleText text={t.headlineStart} lang={lang} />
              <span>
                <ScrambleText text={t.headlineItalic} lang={lang} />
              </span>
            </h1>

            <p className="mt-3 lg:mt-4 font-sans text-[13.5px] sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-prose leading-relaxed">
              <ScrambleText text={t.subheadline} lang={lang} />
            </p>

            {/* Flush Editorial Tab Bar */}
            <div className="mt-5 sm:mt-8 lg:mt-10 flex items-center gap-5 sm:gap-8 overflow-x-auto no-scrollbar">
              {t.tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                const Icon =
                  tab.id === "calculators" ? Calculator : ShieldCheck;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSwitchTab(tab.id)}
                    className={`pb-3.5 inline-flex items-center gap-2 font-sans text-xs sm:text-sm whitespace-nowrap border-b-2 transition-colors cursor-pointer rounded-t-md ${
                      isSelected
                        ? "border-slate-950 dark:border-amber-400 font-bold text-slate-950 dark:text-white"
                        : "border-transparent font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                    } ${focusRingClass}`}
                  >
                    <Icon
                      size={15}
                      className={
                        isSelected
                          ? "text-emerald-800 dark:text-amber-400"
                          : "text-slate-400"
                      }
                    />
                    <span>
                      <ScrambleText text={tab.label} lang={lang} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. WORKSPACE STAGE (SELF-SERVE RISK PROFILER OR CALCULATOR ROADMAP)*/}
        {/* ================================================================= */}
        <section
          ref={stageRef}
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-20 scroll-mt-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-16 items-start">
            {/* LEFT 7 COLUMNS: 3-STAGE RISK PROFILER OR CALCULATOR ROADMAP */}
            <div
              className={`lg:col-span-7 print-full-width transition-all duration-200 ease-out ${
                tabFading ? "opacity-0 blur-[3px] scale-[0.99]" : "opacity-100 blur-0 scale-100"
              }`}
            >
              {activeTab === "risk-profiler" ? (
                <div>
                  {/* ------------------------------------------------------- */}
                  {/* STAGE 1: INFO / OVERVIEW SCREEN                         */}
                  {/* ------------------------------------------------------- */}
                  {profilerStep === "intro" && (
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 font-sans text-[11px] font-semibold tracking-wide text-emerald-800 dark:text-emerald-300 mb-5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                        <span>{t.profiler.badge}</span>
                      </div>

                      <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100 leading-snug">
                        {t.profiler.title}
                      </h2>

                      <p className="mt-3.5 font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                        {t.profiler.desc}
                      </p>

                      {/* Saved Midway / Completed Progress Banner */}
                      {(hasSavedPartial || assessment.isComplete) && (
                        <div className="mt-6 p-5 rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-300/80 dark:border-amber-500/30 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-sans text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                              {t.profiler.savedProgressTitle}
                            </span>
                            <span className="font-sans text-xs font-bold text-amber-800 dark:text-amber-200">
                              {assessment.answeredCount}/10 ({progressPct}%)
                            </span>
                          </div>

                          <p className="font-sans text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed">
                            {assessment.isComplete
                              ? t.profiler.savedCompleteDesc
                              : `${t.profiler.savedProgressDesc} ${assessment.answeredCount} ${t.profiler.savedProgressOf}`}
                          </p>

                          <div className="w-full h-1.5 rounded-full bg-amber-200/70 dark:bg-white/10 overflow-hidden">
                            <div
                              className="h-full bg-amber-600 dark:bg-amber-400 transition-all duration-300"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Primary Action Buttons on Info Screen */}
                      <div className="mt-5 lg:mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                        {assessment.isComplete ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setProfilerStep("result");
                                scrollToStage();
                              }}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <FileText size={16} />
                              <span>{t.profiler.viewSavedBtn}</span>
                              <ArrowRight size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={handleStartFresh}
                              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <RotateCcw size={14} />
                              <span>{t.profiler.startFreshBtn}</span>
                            </button>
                          </>
                        ) : hasSavedPartial ? (
                          <>
                            <button
                              type="button"
                              onClick={handleContinueOrStart}
                              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <Play size={15} />
                              <span>{t.profiler.continueBtn}</span>
                              <ArrowRight size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={handleStartFresh}
                              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                            >
                              <RotateCcw size={14} />
                              <span>{t.profiler.startFreshBtn}</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={handleContinueOrStart}
                            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                          >
                            <Play size={15} />
                            <span>{t.profiler.startBtn}</span>
                            <ArrowRight size={15} />
                          </button>
                        )}
                      </div>

                      {/* 3-Pillar Explanation Ledger */}
                      <div className="mt-9 sm:mt-11">
                        <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-4">
                          {t.profiler.introHowHeading}
                        </span>

                        <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
                          {t.profiler.introPillars.map((pillar) => (
                            <div
                              key={pillar.num}
                              className="py-5 flex items-start gap-4"
                            >
                              <span className="font-serif text-sm font-semibold text-amber-700 dark:text-amber-400 mt-1 shrink-0 w-5">
                                {pillar.num}.
                              </span>
                              <div>
                                <h3 className="font-serif text-lg sm:text-xl text-slate-950 dark:text-white leading-snug">
                                  {pillar.title}
                                </h3>
                                <p className="mt-1.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                                  {pillar.desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ------------------------------------------------------- */}
                  {/* STAGE 2: 10-POINT INTERACTIVE QUESTIONNAIRE             */}
                  {/* ------------------------------------------------------- */}
                  {profilerStep === "quiz" && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <button
                          type="button"
                          onClick={() => {
                            setProfilerStep("intro");
                            scrollToStage();
                          }}
                          className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <ArrowLeft size={14} />
                          <span>{t.profiler.backToInfoBtn}</span>
                        </button>

                        {assessment.answeredCount > 0 && (
                          <button
                            type="button"
                            onClick={handleStartFresh}
                            className="inline-flex items-center gap-1 font-sans text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <RotateCcw size={12} />
                            <span>{t.profiler.resetBtn}</span>
                          </button>
                        )}
                      </div>

                      <h2 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-slate-100 leading-snug">
                        {t.profiler.title}
                      </h2>

                      {/* Sticky Progress Strip (top-3 so it stays anchored even when Navbar auto-hides) */}
                      <div className="sticky top-3 z-20 mt-5 p-4 rounded-xl bg-white/95 dark:bg-[#111318]/95 backdrop-blur-md border border-slate-200 dark:border-white/10 shadow-sm">
                        <div className="flex items-center justify-between font-sans text-xs mb-2">
                          <span className="font-semibold text-slate-700 dark:text-zinc-300">
                            {assessment.answeredCount} /{" "}
                            {assessment.totalQuestions}{" "}
                            {t.profiler.progressLabel}
                          </span>
                          <span className="font-bold text-emerald-800 dark:text-amber-300">
                            {progressPct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-emerald-700 dark:bg-amber-400 transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {/* 10 Questions Ledger */}
                      <div className="mt-6 bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
                        <div className="divide-y divide-slate-200 dark:divide-white/10 px-5 sm:px-7">
                          {RISK_QUESTIONS.map((q) => {
                            const selectedVal = answers[q.id];
                            return (
                              <div key={q.id} className="py-5 sm:py-6">
                                <h3 className="font-serif text-base sm:text-lg text-slate-950 dark:text-white leading-snug mb-3.5">
                                  {q.text[lang] || q.text.en}
                                </h3>

                                <div className="grid grid-cols-1 gap-2.5">
                                  {q.options.map((opt) => {
                                    const isSelected =
                                      selectedVal === opt.value;
                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() =>
                                          handleSelectOption(q.id, opt.value)
                                        }
                                        className={`w-full text-left px-4 py-3 rounded-xl border font-sans text-xs sm:text-[13px] flex items-start justify-between gap-3 active:scale-[0.985] transition-all cursor-pointer ${
                                          isSelected
                                            ? "bg-[#0B1120] border-[#0B1120] text-white dark:bg-amber-500/15 dark:border-amber-400/50 dark:text-amber-200 font-semibold"
                                            : "bg-[#FAF9F6] dark:bg-[#0B0D12] hover:bg-slate-100/80 dark:hover:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 font-medium"
                                        } ${focusRingClass}`}
                                      >
                                        <span className="leading-relaxed">
                                          {opt.label[lang] || opt.label.en}
                                        </span>
                                        <span
                                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                                            isSelected
                                              ? "border-white bg-white text-slate-950 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                                              : "border-slate-300 dark:border-zinc-600"
                                          }`}
                                        >
                                          {isSelected && (
                                            <Check
                                              className="w-3 h-3 animate-checkmark-draw"
                                              strokeWidth={3}
                                            />
                                          )}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-5 sm:px-7 bg-[#FAF9F6] dark:bg-[#0B0D12] border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <span className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400 block">
                              {assessment.answeredCount} /{" "}
                              {assessment.totalQuestions}{" "}
                              {t.profiler.progressLabel}
                            </span>
                            {!assessment.isComplete && (
                              <span className="font-sans text-[11px] text-amber-700 dark:text-amber-400 block">
                                Answer {assessment.totalQuestions - assessment.answeredCount} more{" "}
                                {assessment.totalQuestions - assessment.answeredCount === 1
                                  ? "question"
                                  : "questions"}{" "}
                                to unlock your profile
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={handleGenerateProfile}
                            className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-sans text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.97] transition-all cursor-pointer ${
                              assessment.isComplete
                                ? "bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950"
                                : "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-400"
                            } ${focusRingClass}`}
                          >
                            <span>{t.profiler.generateBtn}</span>
                            <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ------------------------------------------------------- */}
                  {/* STAGE 3: SUITABILITY REPORT + EXPORT / PRINT / SHARE    */}
                  {/* ------------------------------------------------------- */}
                  {profilerStep === "result" && assessment.isComplete && (
                    <div className="bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
                      {/* Print-Only Firm Masthead */}
                      <div className="hidden print:block pb-4 border-b border-slate-300">
                        <p className="font-serif text-xl font-bold text-slate-950">
                          Dalal Investments
                        </p>
                        <p className="font-sans text-xs text-slate-600 mt-0.5">
                          Uday Ashokbhai Dalal • AMFI-Registered Mutual Fund
                          Distributor (ARN-6217) • +91 98980 65499
                        </p>
                      </div>

                      {/* Report Header */}
                      <div className="pb-5 border-b border-slate-200 dark:border-white/10">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
                            {t.profiler.resultEyebrow}
                          </span>
                          <span className="font-sans text-[11px] text-slate-400">
                            {t.profiler.generatedOn}: {generatedDate}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h2 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-white">
                            {assessment.tier.title[lang] ||
                              assessment.tier.title.en}
                          </h2>
                          <span
                            className={`px-3 py-1 rounded-lg border font-sans text-xs font-bold ${assessment.tier.badgeClass}`}
                          >
                            {t.profiler.compositeLabel}:{" "}
                            <OdometerNum value={assessment.compositeScore} />/100
                          </span>
                        </div>

                        <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                          {assessment.tier.summary[lang] ||
                            assessment.tier.summary.en}
                        </p>
                      </div>

                      {/* Capacity vs Tolerance Metrics */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10">
                          <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                            {t.profiler.capacityLabel}
                          </span>
                          <span className="font-serif text-2xl text-slate-950 dark:text-white mt-0.5 block">
                            <OdometerNum value={assessment.capacityScore} />%
                          </span>
                        </div>
                        <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10">
                          <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                            {t.profiler.toleranceLabel}
                          </span>
                          <span className="font-serif text-2xl text-slate-950 dark:text-white mt-0.5 block">
                            <OdometerNum value={assessment.toleranceScore} />%
                          </span>
                        </div>
                      </div>

                      {/* SEBI Suitability Guardrail Notice (If Triggered) */}
                      {assessment.overrideApplied && (
                        <div className="p-4 rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-300/80 dark:border-amber-500/30 flex items-start gap-3">
                          <AlertTriangle
                            size={17}
                            className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                          />
                          <div>
                            <span className="font-sans text-xs font-bold text-amber-900 dark:text-amber-300 block">
                              {t.profiler.guardrailTitle}
                            </span>
                            <p className="font-sans text-xs text-amber-800 dark:text-amber-200/90 mt-1 leading-relaxed">
                              {assessment.overrideReason}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Illustrative Asset Allocation Mix */}
                      <div className="p-5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10 space-y-3.5">
                        <span className="font-sans text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200 block">
                          {t.profiler.allocationHeading}
                        </span>

                        {/* Segmented Bar */}
                        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200 dark:bg-white/10">
                          {assessment.tier.allocation.map((slice, idx) => (
                            <div
                              key={idx}
                              style={{
                                width: `${slice.value}%`,
                                backgroundColor: slice.color
                              }}
                              title={`${slice.name[lang] || slice.name.en}: ${slice.value}%`}
                            />
                          ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {assessment.tier.allocation.map((slice, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#111318] border border-slate-200/80 dark:border-white/10 font-sans text-xs"
                            >
                              <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-zinc-300">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: slice.color }}
                                />
                                {slice.name[lang] || slice.name.en}
                              </span>
                              <span className="font-bold text-slate-950 dark:text-white">
                                {slice.value}%
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-1.5">
                          <span className="font-sans text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                            {t.profiler.suitabilityHeading}
                          </span>
                          <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                            {assessment.tier.suitabilityNote[lang] ||
                              assessment.tier.suitabilityNote.en}
                          </p>
                          <p className="font-sans text-[11px] text-slate-500 dark:text-zinc-500 pt-1 leading-relaxed">
                            {t.profiler.allocationNote}
                          </p>
                        </div>
                      </div>

                      {/* Export, Print & Share With Us Section */}
                      <div className="no-print pt-4 border-t border-slate-200 dark:border-white/10 space-y-4">
                        <div>
                          <h3 className="font-serif text-lg text-slate-950 dark:text-white">
                            {t.profiler.shareSectionTitle}
                          </h3>
                          <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                            {t.profiler.shareSectionSub}
                          </p>
                        </div>

                        {/* Primary Share With Us Buttons */}
                        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                          <Link
                            to="/contact"
                            state={{
                              topic: "new-sip",
                              notes: profileSummaryNotes
                            }}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
                          >
                            <CalendarCheck size={15} />
                            <span>{t.profiler.discussBtn}</span>
                            <ArrowRight size={14} />
                          </Link>

                          <a
                            href={profilerWhatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-sans text-xs sm:text-sm font-semibold transition-colors"
                          >
                            <PhoneCall size={14} />
                            <span>{t.profiler.whatsappBtn}</span>
                          </a>
                        </div>

                        {/* Export, Print & Modify Strip */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={handlePrintReport}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Printer size={13} />
                            <span>{t.profiler.printBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleExportSummary}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Download size={13} />
                            <span>{t.profiler.exportBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setProfilerStep("quiz");
                              scrollToStage();
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white font-sans text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <span>{t.profiler.retakeBtn}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleStartFresh}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 font-sans text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <RotateCcw size={12} />
                            <span>{t.profiler.resetNewBtn}</span>
                          </button>
                        </div>
                      </div>

                      {/* Print-Only Statutory Disclaimer */}
                      <p className="hidden print:block text-[10px] text-slate-500 leading-relaxed pt-4 border-t border-slate-300">
                        {t.disclaimer}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <Calculators lang={lang} />
              )}
            </div>

            {/* RIGHT 5 COLUMNS: IMMEDIATE PERSONAL ASSISTANCE CARD */}
            <aside className="no-print lg:col-span-5 lg:sticky lg:top-24">
              <div className="p-5 sm:p-7 lg:p-8 rounded-2xl lg:rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 space-y-4 lg:space-y-5">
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
                        className="text-emerald-700 dark:text-emerald-400 shrink-0 animate-checkmark-draw"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex flex-wrap lg:flex-col items-center lg:items-stretch gap-2.5">
                  <Link
                    to="/contact"
                    className="lg:w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <CalendarCheck size={15} />
                    <span>{t.primaryCta}</span>
                    <ArrowRight size={14} />
                  </Link>

                  <a
                    href={defaultWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lg:w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-5 lg:py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <PhoneCall size={14} className="text-emerald-600" />
                    <span>{t.whatsappCta}</span>
                  </a>

                  <Link
                    to="/blogs"
                    className="w-full mt-0.5 lg:mt-1 inline-flex items-center justify-center gap-1.5 py-1.5 font-sans text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors"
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
      <div className="no-print">
        <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />
      </div>

      <SeoHead
        title="Mutual Fund Calculators & Risk Profiler | Dalal Investments (ARN-6217)"
        description={t.subheadline}
        canonicalUrl={`${origin}/investor-tools`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Mutual Fund Calculators & Risk Profiler | Dalal Investments",
          description: t.subheadline,
          url: `${origin}/investor-tools`,
          inLanguage: lang,
          publisher: {
            "@type": "FinancialService",
            name: "Dalal Investments (ARN-6217)"
          }
        }}
      />
    </div>
  );
};

export default Tools;