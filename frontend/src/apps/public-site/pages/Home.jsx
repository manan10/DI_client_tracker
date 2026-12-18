import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigationType } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CalendarCheck,
  ShieldCheck,
  PhoneCall,
  CheckCircle2,
  ChevronDown,
  Copy,
  Check
} from "lucide-react";
import Logo from "../../../assets/logo_nobrand.png";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import HeroIntro from "../components/HeroIntro";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const COPY = {
  en: {
    kicker: "AMFI-REGISTERED MUTUAL FUND DISTRIBUTOR • ARN-6217",
    headlineLine1: "Disciplined Investing",
    headlineLine2: "Built for Generations.",
    subheadline:
      "Clear, jargon-free mutual fund distribution and goal-based portfolio assistance for families, professionals, retirees, and NRIs—led by Uday Ashokbhai Dalal.",
    exploreCta: "Explore More",
    consultCta: "Book a Portfolio Review",
    whatsappCta: "Contact Us",
    brandTitle: "Dalal Investments",
    distributorName: "Uday Ashokbhai Dalal",
    brandTagline: "AMFI-Registered Mutual Fund Distributor",
    brandMeta: "ARN-6217 • Surat, Gujarat",
    trustPoints: [
      "100% held directly in your own folio",
      "Family, HUF & NRI servicing",
      "English, हिंदी & ગુજરાતી"
    ],
    destinations: [
      {
        num: "01",
        title: "The Investor Journal",
        sub: "Guides & market commentary",
        to: "/blogs",
        icon: BookOpen
      },
      {
        num: "02",
        title: "Calculators & Risk Quiz",
        sub: "SIP, Step-Up, SWP & profiler",
        to: "/investor-tools",
        icon: Calculator
      },
      {
        num: "03",
        title: "About & Services",
        sub: "Credentials, process & FAQs",
        to: "/about-us",
        icon: ShieldCheck
      },
      {
        num: "04",
        title: "Portfolio Review",
        sub: "Request a callback",
        to: "/contact",
        icon: CalendarCheck
      }
    ],
    pillarsTitle: "PRACTICE AREAS",
    pillarsHeading: "Structured Mutual Fund Distribution",
    pillars: [
      {
        num: "01",
        tag: "Long-Term Goals",
        title: "Goal-Based SIP & Step-Up Investing",
        desc: "Build long-term corpuses for children's education, marriage, and financial milestones through disciplined monthly SIPs aligned with your cashflow."
      },
      {
        num: "02",
        tag: "Regular Cashflow",
        title: "Retirement & SWP Cashflow Structuring",
        desc: "Transition smoothly from accumulating assets to structuring systematic monthly withdrawals (SWP) tailored to your post-retirement needs."
      },
      {
        num: "03",
        tag: "Folio Review",
        title: "Existing Mutual Fund Folio Review",
        desc: "Consolidate scattered folios, identify overlapping schemes, and align your mutual fund holdings with your investment horizon and risk profile."
      },
      {
        num: "04",
        tag: "Family & NRI Desk",
        title: "NRI, HUF & Family Folio Support",
        desc: "End-to-end operational assistance for NRE/NRO mutual fund investments, HUF folios, minor accounts, KYC updates, and nomination compliance."
      }
    ],
    toolsEyebrow: "SELF-SERVE INVESTOR DESK",
    toolsHeading: "Explore With Clarity Before You Invest",
    toolsDesc:
      "Interactive calculators, risk profiling, and plain-language educational articles.",
    toolCards: [
      {
        roman: "I",
        badge: "Illustrative Calculators",
        title: "SIP, Step-Up & Retirement SWP Calculators",
        desc: "Explore how annual SIP step-ups or systematic withdrawal rates illustrate potential long-term outcomes over 10 to 25 years.",
        cta: "Open Calculators",
        to: "/investor-tools"
      },
      {
        roman: "II",
        badge: "3-Minute Assessment",
        title: "Multilingual Investor Risk Profiler",
        desc: "Answer 8 straightforward questions in English, Hindi, or Gujarati to understand your risk tolerance and illustrative asset mix.",
        cta: "Check Risk Profile",
        to: "/investor-tools"
      },
      {
        roman: "III",
        badge: "The Investor Journal",
        title: "Investor Education & Market Guides",
        desc: "Read practical explainers on inflation, taxation rules, staying disciplined during market volatility, and retirement cashflows.",
        cta: "Read Articles",
        to: "/blogs"
      }
    ],
    processEyebrow: "HOW WE WORK",
    processHeading: "Simple, Transparent Onboarding",
    steps: [
      {
        step: "01",
        title: "15-Minute Introductory Discussion",
        desc: "Share your current mutual fund holdings, family milestones, and time horizon with Udaybhai—over phone, WhatsApp, or in person in Surat."
      },
      {
        step: "02",
        title: "Risk Profile & Scheme Selection",
        desc: "Based on your risk appetite and goal horizon, we present suitable Regular Plan mutual fund schemes aligned with your objectives."
      },
      {
        step: "03",
        title: "Paperless Execution & Ongoing Service",
        desc: "Complete KYC and transactions directly in your own folio, backed by periodic portfolio reviews and operational support."
      }
    ],
    ctaBannerTitle: "Want a second look at your existing mutual fund folios?",
    ctaBannerDesc:
      "Schedule a complimentary, no-obligation portfolio review with Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor, ARN-6217).",
    ctaAboutBtn: "About & Services",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All figures, return rates, examples, and projections shown on this website are purely hypothetical and arithmetic illustrations for investor education and planning purposes only—they do not represent actual scheme performance or assured outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    kicker: "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217",
    headlineLine1: "अनुशासित निवेश,",
    headlineLine2: "पीढ़ियों की समृद्धि के लिए।",
    subheadline:
      "परिवारों, पेशेवरों, रिटायर्ड नागरिकों और NRIs के लिए सरल, पारदर्शी म्यूचुअल फंड डिस्ट्रीब्यूशन और लक्ष्य-आधारित पोर्टफोलियो सहायता — उदय अशोकभाई दलाल के नेतृत्व में।",
    exploreCta: "और जानें",
    consultCta: "15-मिनट चेकअप बुक करें",
    whatsappCta: "WhatsApp पर बात करें",
    brandTitle: "Dalal Investments",
    distributorName: "उदय अशोकभाई दलाल",
    brandTagline: "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर",
    brandMeta: "ARN-6217 • सूरत, गुजरात",
    trustPoints: [
      "100% निवेश सीधे आपके अपने फोलियो में",
      "फैमिली, HUF और NRI सहायता",
      "अंग्रेजी, हिंदी और गुजराती"
    ],
    destinations: [
      {
        num: "01",
        title: "द इन्वेस्टर जर्नल",
        sub: "निवेशक गाइड और लेख",
        to: "/blogs",
        icon: BookOpen
      },
      {
        num: "02",
        title: "कैलकुलेटर और रिस्क क्विज़",
        sub: "SIP, स्टेप-अप और SWP टूल्स",
        to: "/investor-tools",
        icon: Calculator
      },
      {
        num: "03",
        title: "हमारे बारे में",
        sub: "योग्यता, प्रक्रिया और प्रश्न",
        to: "/about-us",
        icon: ShieldCheck
      },
      {
        num: "04",
        title: "पोर्टफोलियो चेकअप",
        sub: "15-मिनट कॉल अनुरोध करें",
        to: "/contact",
        icon: CalendarCheck
      }
    ],
    pillarsTitle: "सेवा क्षेत्र",
    pillarsHeading: "व्यवस्थित म्यूचुअल फंड डिस्ट्रीब्यूशन",
    pillars: [
      {
        num: "01",
        tag: "दीर्घकालिक लक्ष्य",
        title: "लक्ष्य-आधारित SIP और स्टेप-अप निवेश",
        desc: "बच्चों की शिक्षा, विवाह और पारिवारिक लक्ष्यों के लिए आपकी आय के अनुसार अनुशासित मासिक SIP द्वारा दीर्घकालिक कोष बनाएं।"
      },
      {
        num: "02",
        tag: "नियमित कैशफ्लो",
        title: "रिटायरमेंट और SWP कैशफ्लो संरचना",
        desc: "सिस्टमैटिक विड्रॉल प्लान (SWP) के माध्यम से अपनी रिटायरमेंट आवश्यकताओं के अनुसार नियमित निकासी की संरचना तैयार करें।"
      },
      {
        num: "03",
        tag: "फोलियो चेकअप",
        title: "मौजूदा म्यूचुअल फंड फोलियो समीक्षा",
        desc: "बिखरे हुए फोलियो को एक साथ लाएं, दोहराव वाली स्कीमों की पहचान करें और अपने निवेश को अपनी समय-सीमा व जोखिम क्षमता के अनुरूप बनाएं।"
      },
      {
        num: "04",
        tag: "फैमिली और NRI डेस्क",
        title: "NRI, HUF और पारिवारिक फोलियो सहायता",
        desc: "NRE/NRO म्यूचुअल फंड निवेश, HUF फोलियो, माइनर अकाउंट, KYC अपडेट और नॉमिनेशन के लिए संपूर्ण परिचालन सहायता।"
      }
    ],
    toolsEyebrow: "निवेशक टूल्स डेस्क",
    toolsHeading: "निवेश से पहले स्पष्ट जानकारी प्राप्त करें",
    toolsDesc:
      "इंटरैक्टिव कैलकुलेटर, रिस्क प्रोफाइलर और सरल भाषा में लिखे शैक्षिक लेख।",
    toolCards: [
      {
        roman: "I",
        badge: "उदाहरणात्मक कैलकुलेटर",
        title: "SIP, स्टेप-अप और रिटायरमेंट SWP कैलकुलेटर",
        desc: "देखें कि वार्षिक SIP बढ़ोतरी या SWP निकासी दर 10 से 25 वर्षों के संभावित परिणामों को कैसे दर्शाती है।",
        cta: "कैलकुलेटर खोलें",
        to: "/investor-tools"
      },
      {
        roman: "II",
        badge: "3-मिनट मूल्यांकन",
        title: "बहुभाषी रिस्क प्रोफाइलर",
        desc: "अंग्रेजी, हिंदी या गुजराती में 8 सरल प्रश्नों के उत्तर दें और अपनी जोखिम क्षमता व संभावित एसेट एलोकेशन समझें।",
        cta: "रिस्क प्रोफाइल जांचें",
        to: "/investor-tools"
      },
      {
        roman: "III",
        badge: "द इन्वेस्टर जर्नल",
        title: "निवेशक शिक्षा और मार्केट गाइड",
        desc: "महंगाई, टैक्स नियमों, बाजार के उतार-चढ़ाव में धैर्य और रिटायरमेंट कैशफ्लो पर स्पष्ट लेख पढ़ें।",
        cta: "लेख पढ़ें",
        to: "/blogs"
      }
    ],
    processEyebrow: "कार्यप्रणाली",
    processHeading: "सरल और पारदर्शी शुरुआत",
    steps: [
      {
        step: "01",
        title: "15-मिनट प्रारंभिक चर्चा",
        desc: "उदयभाई के साथ फोन, WhatsApp या सूरत कार्यालय में अपने मौजूदा निवेश और पारिवारिक लक्ष्यों पर चर्चा करें।"
      },
      {
        step: "02",
        title: "रिस्क प्रोफाइल और स्कीम चयन",
        desc: "आपकी जोखिम क्षमता और लक्ष्य की समय-सीमा के आधार पर हम उपयुक्त रेगुलर प्लान म्यूचुअल फंड स्कीमों का सुझाव देते हैं।"
      },
      {
        step: "03",
        title: "पेपरलेस निवेश और नियमित सेवा",
        desc: "आपके अपने फोलियो में आसान KYC और लेनदेन, साथ ही समय-समय पर पोर्टफोलियो समीक्षा और परिचालन सहायता।"
      }
    ],
    ctaBannerTitle: "क्या आप अपने मौजूदा म्यूचुअल फंड फोलियो की समीक्षा चाहते हैं?",
    ctaBannerDesc:
      "उदय अशोकभाई दलाल (AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर, ARN-6217) के साथ निःशुल्क पोर्टफोलियो चेकअप बुक करें।",
    ctaAboutBtn: "हमारे बारे में",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस वेबसाइट पर दिखाए गए सभी आंकड़े, रिटर्न दरें, उदाहरण और अनुमान केवल निवेशक शिक्षा के उद्देश्य से काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना प्रदर्शन या सुनिश्चित परिणामों का प्रतिनिधित्व नहीं करते हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    kicker: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217",
    headlineLine1: "શિસ્તબદ્ધ રોકાણ,",
    headlineLine2: "પેઢીઓની સમૃદ્ધિ માટે.",
    subheadline:
      "પરિવારો, પ્રોફેશનલ્સ, નિવૃત્ત નાગરિકો અને NRIs માટે સરળ, પારદર્શક મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન અને ધ્યેય-આધારિત પોર્ટફોલિયો સહાય — ઉદય અશોકભાઈ દલાલના નેતૃત્વમાં.",
    exploreCta: "વધુ જાણો",
    consultCta: "15-મિનિટ ચેકઅપ બુક કરો",
    whatsappCta: "WhatsApp પર સંપર્ક કરો",
    brandTitle: "Dalal Investments",
    distributorName: "ઉદય અશોકભાઈ દલાલ",
    brandTagline: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
    brandMeta: "ARN-6217 • સુરત, ગુજરાત",
    trustPoints: [
      "100% રોકાણ સીધું તમારા પોતાના ફોલિયોમાં",
      "ફેમિલી, HUF અને NRI સર્વિસિંગ",
      "અંગ્રેજી, હિન્દી અને ગુજરાતી"
    ],
    destinations: [
      {
        num: "01",
        title: "ધ ઇન્વેસ્ટર જર્નલ",
        sub: "રોકાણકાર ગાઇડ અને લેખો",
        to: "/blogs",
        icon: BookOpen
      },
      {
        num: "02",
        title: "કેલ્ક્યુલેટર અને રિસ્ક ક્વિઝ",
        sub: "SIP, સ્ટેપ-અપ અને SWP ટૂલ્સ",
        to: "/investor-tools",
        icon: Calculator
      },
      {
        num: "03",
        title: "અમારા વિશે",
        sub: "યોગ્યતા, પ્રક્રિયા અને પ્રશ્નો",
        to: "/about-us",
        icon: ShieldCheck
      },
      {
        num: "04",
        title: "પોર્ટફોલિયો ચેકઅપ",
        sub: "15-મિનિટ કોલબેક બુક કરો",
        to: "/contact",
        icon: CalendarCheck
      }
    ],
    pillarsTitle: "સેવા ક્ષેત્રો",
    pillarsHeading: "સુવ્યવસ્થિત મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન",
    pillars: [
      {
        num: "01",
        tag: "લાંબા ગાળાના ધ્યેયો",
        title: "ધ્યેય-આધારિત SIP અને સ્ટેપ-અપ રોકાણ",
        desc: "બાળકોના શિક્ષણ, લગ્ન અને પારિવારિક ધ્યેયો માટે તમારી આવક મુજબ શિસ્તબદ્ધ માસિક SIP દ્વારા લાંબા ગાળાનું ભંડોળ બનાવો."
      },
      {
        num: "02",
        tag: "નિયમિત કેશફ્લો",
        title: "નિવૃત્તિ અને SWP કેશફ્લો માળખું",
        desc: "સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) દ્વારા તમારી નિવૃત્તિ જરૂરિયાતો મુજબ નિયમિત ઉપાડનું માળખું ગોઠવો."
      },
      {
        num: "03",
        tag: "ફોલિયો ચેકઅપ",
        title: "વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયો રિવ્યુ",
        desc: "અલગ-અલગ ફોલિયોને એકત્રિત કરો, ઓવરલેપ થતી સ્કીમ્સ ઓળખો અને તમારા રોકાણને તમારી સમયમર્યાદા અને જોખમ ક્ષમતા મુજબ ગોઠવો."
      },
      {
        num: "04",
        tag: "ફેમિલી અને NRI ડેસ્ક",
        title: "NRI, HUF અને ફેમિલી ફોલિયો સપોર્ટ",
        desc: "NRE/NRO મ્યુચ્યુઅલ ફંડ રોકાણ, HUF ફોલિયો, માઈનોર એકાઉન્ટ, KYC અપડેટ અને નોમિનેશન માટે સંપૂર્ણ સહાય."
      }
    ],
    toolsEyebrow: "ઇન્વેસ્ટર ટૂલ્સ ડેસ્ક",
    toolsHeading: "રોકાણ કરતા પહેલા સ્પષ્ટ સમજ મેળવો",
    toolsDesc:
      "ઇન્ટરેક્ટિવ કેલ્ક્યુલેટર, રિસ્ક પ્રોફાઇલર અને સરળ ભાષામાં લખાયેલા શૈક્ષણિક લેખો.",
    toolCards: [
      {
        roman: "I",
        badge: "ઉદાહરણાત્મક કેલ્ક્યુલેટર",
        title: "SIP, સ્ટેપ-અપ અને રિટાયરમેન્ટ SWP કેલ્ક્યુલેટર",
        desc: "જુઓ કે વાર્ષિક SIP વધારો અથવા SWP ઉપાડ દર 10 થી 25 વર્ષના સંભવિત પરિણામોને કેવી રીતે દર્શાવે છે.",
        cta: "કેલ્ક્યુલેટર ખોલો",
        to: "/investor-tools"
      },
      {
        roman: "II",
        badge: "3-મિનિટ મૂલ્યાંકન",
        title: "બહુભાષી રિસ્ક પ્રોફાઇલર",
        desc: "અંગ્રેજી, હિન્દી અથવા ગુજરાતીમાં 8 સરળ પ્રશ્નોના જવાબ આપો અને તમારી જોખમ ક્ષમતા અને સંભવિત એસેટ મિક્સ સમજો.",
        cta: "રિસ્ક પ્રોફાઇલ તપાસો",
        to: "/investor-tools"
      },
      {
        roman: "III",
        badge: "ધ ઇન્વેસ્ટર જર્નલ",
        title: "રોકાણકાર શિક્ષણ અને માર્કેટ ગાઇડ્સ",
        desc: "મોંઘવારી, ટેક્સ નિયમો, બજારની વધઘટમાં ધીરજ અને નિવૃત્તિ કેશફ્લો વિશે સ્પષ્ટ લેખો વાંચો.",
        cta: "લેખો વાંચો",
        to: "/blogs"
      }
    ],
    processEyebrow: "કાર્યપદ્ધતિ",
    processHeading: "સરળ અને પારદર્શક પ્રક્રિયા",
    steps: [
      {
        step: "01",
        title: "15-મિનિટ પ્રારંભિક ચર્ચા",
        desc: "ઉદયભાઈ સાથે ફોન, WhatsApp અથવા સુરત ઓફિસમાં તમારા વર્તમાન રોકાણ અને પારિવારિક ધ્યેયો વિશે ચર્ચા કરો."
      },
      {
        step: "02",
        title: "રિસ્ક પ્રોફાઇલ અને સ્કીમ પસંદગી",
        desc: "તમારી જોખમ ક્ષમતા અને ધ્યેયની સમયમર્યાદા મુજબ અમે અનુકૂળ રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ સ્કીમ્સ સૂચવીએ છીએ."
      },
      {
        step: "03",
        title: "પેપરલેસ રોકાણ અને નિયમિત સેવા",
        desc: "તમારા પોતાના ફોલિયોમાં સરળ KYC અને વ્યવહારો, સાથે સમયાંતરે પોર્ટફોલિયો રિવ્યુ અને ઓપરેશનલ સપોર્ટ."
      }
    ],
    ctaBannerTitle: "શું તમે તમારા વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયોની સમીક્ષા કરવા માંગો છો?",
    ctaBannerDesc:
      "ઉદય અશોકભાઈ દલાલ (AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર, ARN-6217) સાથે વિનામૂલ્યે પોર્ટફોલિયો ચેકઅપ બુક કરો.",
    ctaAboutBtn: "અમારા વિશે",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ વેબસાઇટ પર દર્શાવેલ તમામ આંકડા, વળતરના દરો, ઉદાહરણો અને અંદાજો માત્ર રોકાણકાર શિક્ષણના હેતુથી કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ પ્રદર્શન કે ખાતરીપૂર્વકના પરિણામો દર્શાવતા નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const HOME_SCROLL_KEY = "dalal_home_scroll_y";

const useInView = (threshold = 0.15) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
};

const NumberOdometer = ({ value, active = true, className = "" }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const digits = String(value).split("");
  return (
    <span className={`inline-flex items-baseline overflow-hidden ${className}`} aria-label={String(value)}>
      {digits.map((char, idx) => {
        const num = Number(char);
        if (Number.isNaN(num)) {
          return <span key={idx}>{char}</span>;
        }
        return (
          <span
            key={idx}
            className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]"
          >
            <span
              className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: active && mounted ? `translateY(-${num * 10}%)` : "translateY(0%)",
                transitionDelay: `${idx * 60}ms`
              }}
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

const Home = () => {
  const navType = useNavigationType();
  const [lang, setLang] = usePublicLang();
  const [openMobilePillar, setOpenMobilePillar] = useState(0);
  const [copiedArn, setCopiedArn] = useState(false);
  const [activeToolIdx, setActiveToolIdx] = useState(0);
  const [carouselPullX, setCarouselPullX] = useState(0);
  const [isPullingCarousel, setIsPullingCarousel] = useState(false);

  const exploreRef = useRef(null);
  const mobileExploreRef = useRef(null);
  const carouselRef = useRef(null);
  const touchStartXRef = useRef(0);

  const [pillarsRef, pillarsInView] = useInView(0.12);
  const [toolsRef, toolsInView] = useInView(0.12);
  const [stepsRef, stepsInView] = useInView(0.12);

  const t = COPY[lang] || COPY.en;

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0B0C10]";

  // Preserve scroll position only on browser Back/Forward (POP); fresh tab clicks start at top
  useEffect(() => {
    if (navType === "POP") {
      const savedY = sessionStorage.getItem(HOME_SCROLL_KEY);
      if (savedY) {
        const y = parseInt(savedY, 10);
        if (!Number.isNaN(y) && y > 0) {
          requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
        }
      }
    }
    const handleScroll = () => {
      sessionStorage.setItem(HOME_SCROLL_KEY, String(window.scrollY));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      sessionStorage.setItem(HOME_SCROLL_KEY, String(window.scrollY));
      window.removeEventListener("scroll", handleScroll);
    };
  }, [navType]);

  const handleCopyArn = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText("ARN-6217").catch(() => {});
    }
    setCopiedArn(true);
    setTimeout(() => setCopiedArn(false), 1800);
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    Array.from(el.children).forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(center - childCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = idx;
      }
    });
    setActiveToolIdx(closestIdx);
  };

  const handleCarouselTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    setIsPullingCarousel(true);
  };

  const handleCarouselTouchMove = (e) => {
    const el = carouselRef.current;
    if (!el) return;
    const deltaX = e.touches[0].clientX - touchStartXRef.current;
    const atStart = el.scrollLeft <= 1 && deltaX > 0;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && deltaX < 0;
    if (atStart || atEnd) {
      // Damped rubber-band resistance past the edge
      setCarouselPullX(Math.max(-36, Math.min(36, deltaX * 0.28)));
    } else if (carouselPullX !== 0) {
      setCarouselPullX(0);
    }
  };

  const handleCarouselTouchEnd = () => {
    setIsPullingCarousel(false);
    setCarouselPullX(0);
  };

  const handleExploreClick = () => {
    const target =
      typeof window !== "undefined" && window.innerWidth < 1024
        ? mobileExploreRef.current
        : exploreRef.current;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited Dalal Investments and would like to discuss mutual fund investments."
  )}`;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="mayfair-home min-h-screen bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip transition-colors duration-300 selection:bg-emerald-500/20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');
        .mayfair-home {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-home .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-home .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <HeroIntro brandTitle={t.brandTitle} />

      <Navbar lang={lang} setLang={setLang} />

      {/* =================================================================== */}
      {/* MOBILE / TABLET NATIVE VIEW (< lg)                                  */}
      {/* =================================================================== */}
      <div className="lg:hidden flex-1 flex flex-col">
        {/* 1. COMPACT MOBILE HERO */}
        <section className="px-4 sm:px-8 pt-7 pb-7 border-b border-slate-200/90 dark:border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-[1.5px] w-5 bg-amber-600 dark:bg-amber-400 shrink-0" />
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 leading-snug">
              <ScrambleText text={t.kicker} lang={lang} />
            </span>
          </div>

          <h1 className="font-serif text-[1.9rem] sm:text-4xl text-slate-950 dark:text-slate-100 leading-[1.12]">
            <ScrambleText text={t.headlineLine1} lang={lang} />
            <span className="block mt-0.5">
              <ScrambleText text={t.headlineLine2} lang={lang} />
            </span>
          </h1>

          <p className="mt-3 font-sans text-[13.5px] sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-prose">
            <ScrambleText text={t.subheadline} lang={lang} />
          </p>

          {/* Primary Native Action Row */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/contact"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
            >
              <CalendarCheck size={14} className="shrink-0" />
              <span>{t.consultCta}</span>
            </Link>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700/10 dark:bg-emerald-500/15 border border-emerald-700/20 dark:border-emerald-400/25 text-emerald-800 dark:text-emerald-300 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
            >
              <PhoneCall size={14} className="shrink-0" />
              <span>{t.whatsappCta}</span>
            </a>
          </div>

          {/* Compact Trust Chips (Checkmark Draw) */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {t.trustPoints.map((pt, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 font-sans text-[11px] text-slate-600 dark:text-zinc-300"
              >
                <CheckCircle2
                  size={12}
                  className="text-emerald-700 dark:text-emerald-400 shrink-0 animate-checkmark-draw"
                />
                <span>{pt}</span>
              </span>
            ))}
          </div>

          {/* 2x2 App-Style Quick Destinations (Staggered) */}
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {t.destinations.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={`mob-dest-${item.to}`}
                  to={item.to}
                  style={{ transitionDelay: `${idx * 35}ms` }}
                  className={`group p-3.5 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 active:scale-[0.97] transition-all flex flex-col justify-between gap-2.5 shadow-2xs ${focusRingClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-emerald-800 dark:text-emerald-400">
                      <Icon size={15} />
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="font-serif text-[15px] text-slate-950 dark:text-white block leading-snug">
                      {item.title}
                    </span>
                    <span className="font-sans text-[11px] text-slate-500 dark:text-zinc-400 block truncate mt-0.5">
                      {item.sub}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 2. MOBILE PRACTICE AREAS (TAP-TO-EXPAND ACCORDION) */}
        <section
          ref={mobileExploreRef}
          className="px-4 sm:px-8 py-8 border-b border-slate-200/90 dark:border-white/10 scroll-mt-16"
        >
          <div className="mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-400 block mb-1">
              {t.pillarsTitle}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.pillarsHeading}
            </h2>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10 overflow-hidden shadow-2xs">
            {t.pillars.map((item, idx) => {
              const isOpen = openMobilePillar === idx;
              return (
                <div key={`mob-pillar-${item.num}`} className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMobilePillar(isOpen ? -1 : idx)
                    }
                    aria-expanded={isOpen}
                    className={`w-full flex items-center justify-between gap-3 text-left cursor-pointer rounded-lg ${focusRingClass}`}
                  >
                    <div className="min-w-0 flex items-baseline gap-2.5">
                      <span className="font-serif italic text-sm text-amber-700 dark:text-amber-400 shrink-0">
                        {item.num}.
                      </span>
                      <div className="min-w-0">
                        <span className="font-serif text-base text-slate-950 dark:text-white block leading-snug">
                          {item.title}
                        </span>
                        <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                          {item.tag}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-emerald-700 dark:text-emerald-400"
                          : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-all ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 duration-220"
                        : "grid-rows-[0fr] opacity-0 duration-140"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="mt-2.5 pl-6 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. MOBILE SELF-SERVE DESK (SWIPEABLE HORIZONTAL CARDS) */}
        <section className="py-8 border-b border-slate-200/90 dark:border-white/10">
          <div className="px-4 sm:px-8 mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-1">
              {t.toolsEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.toolsHeading}
            </h2>
          </div>

          <div
            ref={carouselRef}
            onScroll={handleCarouselScroll}
            onTouchStart={handleCarouselTouchStart}
            onTouchMove={handleCarouselTouchMove}
            onTouchEnd={handleCarouselTouchEnd}
            style={{
              transform: `translateX(${carouselPullX}px)`,
              transition: isPullingCarousel
                ? "none"
                : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)"
            }}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 sm:px-8 pb-2 no-scrollbar"
          >
            {t.toolCards.map((card, i) => {
              const isFocused = activeToolIdx === i;
              return (
                <Link
                  key={`mob-tool-${i}`}
                  to={card.to}
                  className={`w-[82%] sm:w-[60%] shrink-0 snap-center bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-2xl p-4 flex flex-col justify-between gap-4 shadow-2xs transition-all duration-300 ease-out ${
                    isFocused
                      ? "scale-100 opacity-100"
                      : "scale-[0.95] opacity-75"
                  } ${focusRingClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="font-sans text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                        {card.badge}
                      </span>
                      <span className="font-serif italic text-sm text-amber-700 dark:text-amber-400">
                        {card.roman}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg text-slate-950 dark:text-white leading-snug">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-3 max-w-prose">
                      {card.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400">
                    <span>{card.cta}</span>
                    <ArrowRight size={14} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 4. MOBILE COMPACT TIMELINE & CLOSING CALLOUT */}
        <section className="px-4 sm:px-8 py-8 space-y-6">
          <div>
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-1">
              {t.processEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.processHeading}
            </h2>
          </div>

          <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-white/10">
            {t.steps.map((s) => (
              <div key={`mob-step-${s.step}`} className="relative">
                <span className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#FAF9F6] dark:bg-[#0B0C10] border border-amber-600/50 dark:border-amber-400/50 flex items-center justify-center font-sans text-[9px] font-bold text-amber-800 dark:text-amber-300">
                  {s.step}
                </span>
                <h3 className="font-serif text-base text-slate-950 dark:text-white leading-snug">
                  {s.title}
                </h3>
                <p className="mt-1 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 p-5 text-white space-y-4">
            <div>
              <h3 className="font-serif text-xl text-white leading-snug">
                {t.ctaBannerTitle}
              </h3>
              <p className="mt-1.5 font-sans text-xs text-slate-300 leading-relaxed">
                {t.ctaBannerDesc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs font-semibold transition-colors"
              >
                <CalendarCheck size={14} />
                <span>{t.consultCta}</span>
              </Link>
              <Link
                to="/about-us"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-sans text-xs font-semibold transition-colors"
              >
                <span>{t.ctaAboutBtn}</span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP VIEW (>= lg) — UNCHANGED                                    */}
      {/* =================================================================== */}
      <div className="hidden lg:flex flex-1 flex-col">
      {/* =================================================================== */}
      {/* 1. CLASSY 2-COLUMN HERO STAGE (MATCHING ABOUT US & CONSULT)         */}
      {/* =================================================================== */}
      <section className="w-full border-b border-slate-200/90 dark:border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-10 sm:pt-14 sm:pb-16 lg:pt-18 lg:pb-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
            {/* LEFT 7 COLUMNS: EDITORIAL HEADLINE & CTAs */}
            <div className="lg:col-span-7 order-2 lg:order-1 text-left">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="h-[1.5px] w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
                <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300">
                  <ScrambleText text={t.kicker} lang={lang} />
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.75rem] text-slate-950 dark:text-slate-100 leading-[1.1]">
                <ScrambleText text={t.headlineLine1} lang={lang} />
                <span className="block mt-1">
                  <ScrambleText text={t.headlineLine2} lang={lang} />
                </span>
              </h1>

              <p className="mt-4 sm:mt-6 font-sans text-sm sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-prose leading-relaxed">
                <ScrambleText text={t.subheadline} lang={lang} />
              </p>

              {/* Action Strip */}
              <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3.5">
                <button
                  type="button"
                  onClick={handleExploreClick}
                  className={`group inline-flex items-center justify-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-xl bg-[#111827] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all cursor-pointer ${focusRingClass}`}
                >
                  <span>{t.exploreCta}</span>
                  <ArrowDown
                    size={16}
                    strokeWidth={2.2}
                    className="transition-transform duration-300 group-hover:translate-y-0.5"
                  />
                </button>

                <Link
                  to="/contact"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white dark:bg-[#111318] hover:bg-slate-50 dark:hover:bg-white/5 text-slate-900 dark:text-zinc-100 border border-slate-300 dark:border-white/15 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
                >
                  <CalendarCheck
                    size={15}
                    className="text-emerald-700 dark:text-emerald-400 shrink-0"
                  />
                  <span>{t.consultCta}</span>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-emerald-800 dark:text-emerald-400 hover:bg-emerald-500/10 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
                >
                  <PhoneCall size={15} />
                  <span>{t.whatsappCta}</span>
                </a>
              </div>

              {/* Quiet Institutional Trust Strip (Checkmark Draw) */}
              <div className="mt-7 sm:mt-9 pt-5 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row sm:flex-wrap gap-y-2 gap-x-6 font-sans text-xs text-slate-600 dark:text-zinc-400 font-medium">
                {t.trustPoints.map((pt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2
                      size={14}
                      className="text-emerald-700 dark:text-emerald-400 shrink-0 animate-checkmark-draw"
                    />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT 5 COLUMNS: CLEAN, UNBOXED BRANDING */}
            <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center text-center pb-6 sm:pb-8 lg:pb-0 border-b lg:border-b-0 border-slate-200/80 dark:border-white/10 lg:border-l lg:border-slate-200/80 lg:dark:border-white/10 lg:pl-12">
              <div className="mb-3.5 sm:mb-6 select-none">
                <img
                  src={Logo}
                  alt="Dalal Investments"
                  width={176}
                  height={176}
                  decoding="async"
                  className="h-24 sm:h-36 lg:h-44 w-auto object-contain"
                />
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[3rem] text-slate-950 dark:text-white leading-none">
                {t.brandTitle}
              </h2>

              <div className="flex items-center gap-3 my-3 sm:my-5 w-40 sm:w-56">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-500/60 to-amber-500/80" />
                <span className="w-1.5 h-1.5 rotate-45 bg-amber-600 dark:bg-amber-400" />
                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-500/60 to-amber-500/80" />
              </div>

              <p className="font-sans text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 tracking-wide">
                {t.distributorName}
              </p>
              <p className="font-sans text-[11px] sm:text-xs font-medium text-emerald-800 dark:text-emerald-400 mt-1">
                {t.brandTagline}
              </p>
              <button
                type="button"
                onClick={handleCopyArn}
                title="Copy ARN-6217"
                className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-sans text-[11px] sm:text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5 transition-all cursor-pointer tracking-wider uppercase ${
                  copiedArn ? "animate-pulse-confirm text-emerald-700 dark:text-emerald-400" : ""
                } ${focusRingClass}`}
              >
                <span>
                  ARN-<NumberOdometer value="6217" active={true} /> • {t.brandMeta.split("•")[1]?.trim()}
                </span>
                <span className="relative inline-block w-3 h-3 shrink-0">
                  <Copy
                    size={12}
                    className={`absolute inset-0 transition-all duration-200 ${
                      copiedArn
                        ? "opacity-0 scale-75 blur-[3px]"
                        : "opacity-70 scale-100 blur-0"
                    }`}
                  />
                  <Check
                    size={12}
                    className={`absolute inset-0 text-emerald-700 dark:text-emerald-400 transition-all duration-200 ${
                      copiedArn
                        ? "opacity-100 scale-100 blur-0"
                        : "opacity-0 scale-75 blur-[3px]"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Flush Architectural Directory Bar */}
        <div className="w-full border-t border-slate-200 dark:border-white/10 bg-white/75 dark:bg-white/[0.02]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/10 sm:border-x border-slate-200 dark:border-white/10">
              {t.destinations.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group py-3.5 sm:p-6 flex items-center sm:items-start justify-between gap-3 hover:bg-white dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-sans text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                          {item.num}
                        </span>
                        <Icon
                          size={13}
                          className="text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors shrink-0"
                        />
                      </div>
                      <span className="font-serif text-base sm:text-lg text-slate-950 dark:text-white block truncate group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors">
                        <ScrambleText text={item.title} lang={lang} />
                      </span>
                      <span className="font-sans text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 block truncate mt-0.5">
                        <ScrambleText text={item.sub} lang={lang} />
                      </span>
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* EXPLORE TARGET SECTIONS                                             */}
      {/* =================================================================== */}
      <main ref={exploreRef} className="flex-1 w-full scroll-mt-16">
        {/* 2. PRACTICE AREAS (2x2 Architectural Grid with Stagger & Number Odometer) */}
        <section
          ref={pillarsRef}
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 border-b border-slate-200 dark:border-white/10"
        >
          <div className="max-w-3xl mb-8 sm:mb-12">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-400 block mb-2">
              <ScrambleText text={t.pillarsTitle} lang={lang} />
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
              <ScrambleText text={t.pillarsHeading} lang={lang} />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#111318]">
            {t.pillars.map((item, idx) => (
              <div
                key={item.num}
                style={{ transitionDelay: `${idx * 40}ms` }}
                className={`p-5 sm:p-9 flex flex-col justify-between hover:bg-[#FAF9F6]/70 dark:hover:bg-white/[0.02] transition-all duration-500 ease-out motion-reduce:transition-none ${
                  pillarsInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2"
                } ${
                  idx < 2 ? "border-b border-slate-200 dark:border-white/10" : ""
                } ${
                  idx === 2
                    ? "border-b md:border-b-0 border-slate-200 dark:border-white/10"
                    : ""
                } ${
                  idx % 2 === 0
                    ? "md:border-r md:border-slate-200 md:dark:border-white/10"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
                    <span className="font-serif italic font-normal text-base text-amber-700 dark:text-amber-400">
                      <NumberOdometer value={item.num} active={pillarsInView} />.
                    </span>
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    <ScrambleText text={item.title} lang={lang} />
                  </h3>

                  <p className="mt-2 sm:mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                    <ScrambleText text={item.desc} lang={lang} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. SELF-SERVE INVESTOR DESK (Staggered Cards) */}
        <section
          ref={toolsRef}
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 border-b border-slate-200 dark:border-white/10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-12">
            <div>
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-2">
                <ScrambleText text={t.toolsEyebrow} lang={lang} />
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                <ScrambleText text={t.toolsHeading} lang={lang} />
              </h2>
            </div>
            <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-prose leading-relaxed">
              <ScrambleText text={t.toolsDesc} lang={lang} />
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {t.toolCards.map((card, i) => (
              <div
                key={i}
                style={{ transitionDelay: `${i * 45}ms` }}
                className={`bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 rounded-xl p-5 sm:p-8 flex flex-col justify-between transition-all duration-500 ease-out motion-reduce:transition-none ${
                  toolsInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                      {card.badge}
                    </span>
                    <span className="font-serif italic font-normal text-base text-amber-700 dark:text-amber-400">
                      {card.roman}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    {card.title}
                  </h3>

                  <p className="mt-2 sm:mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 sm:mt-6 pt-3.5 sm:pt-4 border-t border-slate-100 dark:border-white/5">
                  <Link
                    to={card.to}
                    className={`inline-flex items-center gap-2 font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400 hover:underline rounded-sm ${focusRingClass}`}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. HOW WE WORK & CLOSING CONSULTATION CALLOUT */}
        <section
          ref={stepsRef}
          className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20"
        >
          <div className="max-w-3xl mb-8 sm:mb-12">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-2">
              <ScrambleText text={t.processEyebrow} lang={lang} />
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
              <ScrambleText text={t.processHeading} lang={lang} />
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
            {t.steps.map((s, idx) => (
              <div
                key={s.step}
                style={{ transitionDelay: `${idx * 45}ms` }}
                className={`p-5 sm:p-7 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 transition-all duration-500 ease-out motion-reduce:transition-none ${
                  stepsInView
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-2"
                }`}
              >
                <span className="font-sans text-xs font-semibold tracking-wider text-amber-700 dark:text-amber-400 block mb-2.5 sm:mb-3">
                  STEP <NumberOdometer value={s.step} active={stepsInView} />
                </span>
                <h3 className="font-serif text-lg sm:text-2xl text-slate-950 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 sm:mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Closing Consultation Callout Strip */}
          <div className="mt-10 sm:mt-14 rounded-xl bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 text-white">
            <div className="max-w-prose">
              <h3 className="font-serif text-2xl sm:text-3xl text-white">
                {t.ctaBannerTitle}
              </h3>
              <p className="mt-2 font-sans text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.ctaBannerDesc}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                to="/contact"
                className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
              >
                <CalendarCheck size={16} />
                <span>{t.consultCta}</span>
              </Link>
              <Link
                to="/about-us"
                className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
              >
                <span>{t.ctaAboutBtn}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      </div>

      {/* =================================================================== */}
      {/* SEBI / AMFI COMPLIANCE FOOTER                                       */}
      {/* =================================================================== */}
      <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />

      <SeoHead
        title="Dalal Investments | AMFI-Registered Mutual Fund Distributor (ARN-6217)"
        description={t.subheadline}
        canonicalUrl={`${origin}/`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "Dalal Investments",
              alternateName: ["Dalal Investment", "Dalal Investments Surat"],
              url: `${origin}/`
            },
            {
              "@type": "FinancialService",
              name: "Dalal Investments",
              alternateName: "Dalal Investment",
              description:
                "AMFI-Registered Mutual Fund Distributor (ARN-6217) led by Uday Ashokbhai Dalal in Surat, Gujarat, serving families, professionals, retirees, HUF, and NRIs.",
              url: `${origin}/`,
              telephone: "+91-98980-65499",
              founder: {
                "@type": "Person",
                name: "Uday Ashokbhai Dalal"
              },
              knowsLanguage: ["en", "hi", "gu"],
              areaServed: "IN",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Surat",
                addressRegion: "Gujarat",
                addressCountry: "IN"
              }
            }
          ]
        }}
      />
    </div>
  );
};

export default Home;