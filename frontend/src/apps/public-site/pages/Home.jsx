import React, { useState, useEffect } from "react";
import { Link, useNavigationType } from "react-router-dom";
import { ArrowRight, Copy, Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";
import Logo from "../../../assets/logo_nobrand.png";

const COPY = {
  en: {
    brandTitle: "Dalal Investments",
    headline: "Your mutual fund desk, through every market cycle.",
    subheadline:
      "AMFI-registered mutual fund distribution (ARN-6217) in Surat, Gujarat—supporting families, professionals, retirees, and NRIs since 2003.",
    consultCta: "Book a Portfolio Review",
    whatsappCta: "Message on WhatsApp",
    locationMeta: "Surat, Gujarat",
    trustStrip: [
      {
        title: "100% held directly in your own folio",
        detail: "Units remain in your personal AMC & RTA folios—never pooled or held in third-party custody."
      },
      {
        title: "Regular Plan distribution, zero separate fee",
        detail: "Trail commission is paid by AMCs; we do not charge investors any separate fee."
      },
      {
        title: "Family, HUF & NRI servicing",
        detail: "Structured support for NRE/NRO, HUF, minor, and joint family folios."
      },
      {
        title: "English, हिंदी & ગુજરાતી",
        detail: "Portfolio walkthroughs and review calls in the language your family prefers."
      }
    ],
    pillarsTitle: "Practice Areas",
    pillarsSub:
      "Structured around your household cashflow, time horizon, and risk comfort rather than short-term market noise.",
    pillars: [
      {
        label: "Wealth Accumulation",
        title: "Goal-Based SIP & Step-Up Investing",
        desc: "Build long-term corpuses for children's education, marriage, and financial milestones through disciplined monthly SIPs aligned with your cashflow."
      },
      {
        label: "Retirement Income",
        title: "Retirement & SWP Cashflow Structuring",
        desc: "Transition from mutual fund accumulation to systematic monthly withdrawals (SWP) structured around your post-retirement cashflow."
      },
      {
        label: "Portfolio Review",
        title: "Existing Mutual Fund Folio Review",
        desc: "Consolidate scattered folios, identify overlapping schemes, and align your mutual fund holdings with your investment horizon and risk profile."
      },
      {
        label: "Family & NRI Desk",
        title: "NRI, HUF & Family Folio Support",
        desc: "End-to-end operational assistance for NRE/NRO mutual fund investments, HUF folios, minor accounts, KYC updates, and nomination compliance."
      }
    ],
    toolsCard: {
      eyebrow: "Calculators & Risk Profiler",
      title: "Model your SIP, Step-Up, or SWP before you invest.",
      desc: "Explore 10-to-25-year arithmetic illustrations or answer 8 straightforward questions in English, Hindi, or Gujarati to check your risk profile.",
      cta: "Open Investor Tools",
      to: "/investor-tools"
    },
    journalCard: {
      eyebrow: "The Investor Journal",
      title: "Plain-language guides on inflation, taxation, and discipline.",
      desc: "Read practical notes on staying invested through market cycles, understanding mutual fund taxation, and planning retirement withdrawals.",
      cta: "Read Market Guides",
      to: "/blogs"
    },
    processTitle: "How We Work",
    processSub:
      "Three straightforward steps to review or begin your mutual fund portfolio.",
    steps: [
      {
        num: "01",
        title: "15-Minute Introductory Discussion",
        desc: "Share your current mutual fund holdings, family milestones, and time horizon with Udaybhai over phone, WhatsApp, or in person in Surat."
      },
      {
        num: "02",
        title: "Risk Profile & Scheme Selection",
        desc: "Based on your risk appetite and goal horizon, we present suitable Regular Plan mutual fund schemes aligned with your objectives."
      },
      {
        num: "03",
        title: "Paperless Execution & Ongoing Service",
        desc: "Complete KYC and transactions directly in your own folio, backed by periodic portfolio reviews and operational support."
      }
    ],
    ctaBannerTitle: "Want a second look at your existing mutual fund folios?",
    ctaBannerDesc:
      "Schedule a complimentary, no-obligation portfolio review with Uday Ashokbhai Dalal (ARN-6217).",
    ctaAboutBtn: "About & Credentials",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All figures, return rates, examples, and projections shown on this website are purely hypothetical and arithmetic illustrations for investor education and planning purposes only—they do not represent actual scheme performance or assured outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    brandTitle: "Dalal Investments",
    headline: "हर बाजार चक्र में आपका विश्वसनीय म्यूचुअल फंड डेस्क।",
    subheadline:
      "सूरत, गुजरात में AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूशन (ARN-6217) — 2003 से परिवारों, पेशेवरों, रिटायर्ड नागरिकों और NRIs की सेवा में।",
    consultCta: "पोर्टफोलियो समीक्षा बुक करें",
    whatsappCta: "WhatsApp पर बात करें",
    locationMeta: "सूरत, गुजरात",
    trustStrip: [
      {
        title: "100% निवेश सीधे आपके अपने फोलियो में",
        detail: "सभी यूनिट्स आपके अपने AMC और RTA फोलियो में रहती हैं—कभी किसी पूल खाते में नहीं।"
      },
      {
        title: "रेगुलर प्लान डिस्ट्रीब्यूशन, कोई अलग शुल्क नहीं",
        detail: "AMC द्वारा ट्रेल कमीशन दिया जाता है; हम निवेशकों से कोई अलग शुल्क नहीं लेते।"
      },
      {
        title: "फैमिली, HUF और NRI सहायता",
        detail: "NRE/NRO, HUF, माइनर और संयुक्त पारिवारिक फोलियो के लिए संपूर्ण सहायता।"
      },
      {
        title: "अंग्रेजी, हिंदी और गुजराती",
        detail: "आपके परिवार की पसंदीदा भाषा में पोर्टफोलियो चर्चा और नियमित समीक्षा।"
      }
    ],
    pillarsTitle: "सेवा क्षेत्र",
    pillarsSub:
      "अल्पकालिक बाजार शोर के बजाय आपके परिवार के कैशफ्लो, समय-सीमा और जोखिम क्षमता के अनुसार तैयार।",
    pillars: [
      {
        label: "दीर्घकालिक कोष",
        title: "लक्ष्य-आधारित SIP और स्टेप-अप निवेश",
        desc: "बच्चों की शिक्षा, विवाह और पारिवारिक लक्ष्यों के लिए आपकी आय के अनुसार अनुशासित मासिक SIP द्वारा दीर्घकालिक कोष बनाएं।"
      },
      {
        label: "रिटायरमेंट आय",
        title: "रिटायरमेंट और SWP कैशफ्लो संरचना",
        desc: "सिस्टमैटिक विड्रॉल प्लान (SWP) के माध्यम से अपनी रिटायरमेंट आवश्यकताओं के अनुसार नियमित निकासी की संरचना तैयार करें।"
      },
      {
        label: "फोलियो समीक्षा",
        title: "मौजूदा म्यूचुअल फंड फोलियो समीक्षा",
        desc: "बिखरे हुए फोलियो को एक साथ लाएं, दोहराव वाली स्कीमों की पहचान करें और अपने निवेश को अपनी समय-सीमा व जोखिम क्षमता के अनुरूप बनाएं।"
      },
      {
        label: "फैमिली और NRI डेस्क",
        title: "NRI, HUF और पारिवारिक फोलियो सहायता",
        desc: "NRE/NRO म्यूचुअल फंड निवेश, HUF फोलियो, माइनर अकाउंट, KYC अपडेट और नॉमिनेशन के लिए संपूर्ण परिचालन सहायता।"
      }
    ],
    toolsCard: {
      eyebrow: "कैलकुलेटर और रिस्क प्रोफाइलर",
      title: "निवेश से पहले अपनी SIP, स्टेप-अप या SWP की गणना करें।",
      desc: "10 से 25 वर्षों के गणितीय उदाहरण देखें या अंग्रेजी, हिंदी या गुजराती में 8 सरल प्रश्नों से अपनी जोखिम क्षमता समझें।",
      cta: "इन्वेस्टर टूल्स खोलें",
      to: "/investor-tools"
    },
    journalCard: {
      eyebrow: "द इन्वेस्टर जर्नल",
      title: "महंगाई, टैक्स और निवेश अनुशासन पर सरल भाषा में लेख।",
      desc: "बाजार के उतार-चढ़ाव में धैर्य बनाए रखने, म्यूचुअल फंड टैक्स नियमों और रिटायरमेंट निकासी की योजना पर व्यावहारिक लेख पढ़ें।",
      cta: "लेख पढ़ें",
      to: "/blogs"
    },
    processTitle: "हमारी कार्यप्रणाली",
    processSub:
      "अपने म्यूचुअल फंड पोर्टफोलियो की समीक्षा या शुरुआत करने के तीन सरल चरण।",
    steps: [
      {
        num: "01",
        title: "15-मिनट प्रारंभिक चर्चा",
        desc: "उदयभाई के साथ फोन, WhatsApp या सूरत कार्यालय में अपने मौजूदा निवेश और पारिवारिक लक्ष्यों पर चर्चा करें।"
      },
      {
        num: "02",
        title: "रिस्क प्रोफाइल और स्कीम चयन",
        desc: "आपकी जोखिम क्षमता और लक्ष्य की समय-सीमा के आधार पर हम उपयुक्त रेगुलर प्लान म्यूचुअल फंड स्कीमों के विकल्प प्रस्तुत करते हैं।"
      },
      {
        num: "03",
        title: "पेपरलेस निवेश और नियमित सेवा",
        desc: "आपके अपने फोलियो में आसान KYC और लेनदेन, साथ ही समय-समय पर पोर्टफोलियो समीक्षा और परिचालन सहायता।"
      }
    ],
    ctaBannerTitle: "क्या आप अपने मौजूदा म्यूचुअल फंड फोलियो की समीक्षा चाहते हैं?",
    ctaBannerDesc:
      "उदय अशोकभाई दलाल (ARN-6217) के साथ निःशुल्क पोर्टफोलियो चेकअप बुक करें।",
    ctaAboutBtn: "हमारे बारे में",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस वेबसाइट पर दिखाए गए सभी आंकड़े, रिटर्न दरें, उदाहरण और अनुमान केवल निवेशक शिक्षा के उद्देश्य से काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना प्रदर्शन या सुनिश्चित परिणामों का प्रतिनिधित्व नहीं करते हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    brandTitle: "Dalal Investments",
    headline: "દરેક બજાર ચક્રમાં તમારું વિશ્વસનીય મ્યુચ્યુઅલ ફંડ ડેસ્ક.",
    subheadline:
      "સુરત, ગુજરાતમાં AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન (ARN-6217) — 2003 થી પરિવારો, પ્રોફેશનલ્સ, નિવૃત્ત નાગરિકો અને NRIs ની સેવામાં.",
    consultCta: "પોર્ટફોલિયો રિવ્યુ બુક કરો",
    whatsappCta: "WhatsApp પર સંપર્ક કરો",
    locationMeta: "સુરત, ગુજરાત",
    trustStrip: [
      {
        title: "100% રોકાણ સીધું તમારા પોતાના ફોલિયોમાં",
        detail: "તમારા યુનિટ્સ તમારા પોતાના AMC અને RTA ફોલિયોમાં રહે છે—ક્યારેય પૂલ એકાઉન્ટમાં નહીં."
      },
      {
        title: "રેગ્યુલર પ્લાન ડિસ્ટ્રિબ્યુશન, કોઈ અલગ ફી નહીં",
        detail: "AMC તરફથી ટ્રેલ કમિશન મળે છે; અમે રોકાણકારો પાસેથી કોઈ અલગ ફી લેતા નથી."
      },
      {
        title: "ફેમિલી, HUF અને NRI સર્વિસિંગ",
        detail: "NRE/NRO, HUF, માઈનોર અને સંયુક્ત પારિવારિક ફોલિયો માટે સંપૂર્ણ સહાય."
      },
      {
        title: "અંગ્રેજી, હિન્દી અને ગુજરાતી",
        detail: "તમારા પરિવારની પસંદગીની ભાષામાં પોર્ટફોલિયો સમજૂતી અને નિયમિત સમીક્ષા."
      }
    ],
    pillarsTitle: "સેવા ક્ષેત્રો",
    pillarsSub:
      "ટૂંકા ગાળાના બજારના શોરને બદલે તમારા પરિવારના કેશફ્લો, સમયમર્યાદા અને જોખમ ક્ષમતા મુજબ ગોઠવેલ.",
    pillars: [
      {
        label: "લાંબા ગાળાનું ભંડોળ",
        title: "ધ્યેય-આધારિત SIP અને સ્ટેપ-અપ રોકાણ",
        desc: "બાળકોના શિક્ષણ, લગ્ન અને પારિવારિક ધ્યેયો માટે તમારી આવક મુજબ શિસ્તબદ્ધ માસિક SIP દ્વારા લાંબા ગાળાનું ભંડોળ બનાવો."
      },
      {
        label: "નિવૃત્તિ આવક",
        title: "નિવૃત્તિ અને SWP કેશફ્લો માળખું",
        desc: "સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) દ્વારા તમારી નિવૃત્તિ જરૂરિયાતો મુજબ નિયમિત ઉપાડનું માળખું ગોઠવો."
      },
      {
        label: "ફોલિયો રિવ્યુ",
        title: "વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયો રિવ્યુ",
        desc: "અલગ-અલગ ફોલિયોને એકત્રિત કરો, ઓવરલેપ થતી સ્કીમ્સ ઓળખો અને તમારા રોકાણને તમારી સમયમર્યાદા અને જોખમ ક્ષમતા મુજબ ગોઠવો."
      },
      {
        label: "ફેમિલી અને NRI ડેસ્ક",
        title: "NRI, HUF અને ફેમિલી ફોલિયો સપોર્ટ",
        desc: "NRE/NRO મ્યુચ્યુઅલ ફંડ રોકાણ, HUF ફોલિયો, માઈનોર એકાઉન્ટ, KYC અપડેટ અને નોમિનેશન માટે સંપૂર્ણ સહાય."
      }
    ],
    toolsCard: {
      eyebrow: "કેલ્ક્યુલેટર અને રિસ્ક પ્રોફાઇલર",
      title: "રોકાણ કરતા પહેલા તમારી SIP, સ્ટેપ-અપ કે SWP ની ગણતરી કરો.",
      desc: "10 થી 25 વર્ષના ગાણિતિક ઉદાહરણો જુઓ અથવા અંગ્રેજી, હિન્દી કે ગુજરાતીમાં 8 સરળ પ્રશ્નો દ્વારા તમારી જોખમ ક્ષમતા સમજો.",
      cta: "ઇન્વેસ્ટર ટૂલ્સ ખોલો",
      to: "/investor-tools"
    },
    journalCard: {
      eyebrow: "ધ ઇન્વેસ્ટર જર્નલ",
      title: "મોંઘવારી, ટેક્સ અને રોકાણ શિસ્ત પર સરળ ભાષામાં લેખો.",
      desc: "બજારની વધઘટમાં ધીરજ રાખવા, મ્યુચ્યુઅલ ફંડ ટેક્સ નિયમો અને નિવૃત્તિ ઉપાડની યોજના વિશે વ્યવહારુ લેખો વાંચો.",
      cta: "લેખો વાંચો",
      to: "/blogs"
    },
    processTitle: "કાર્યપદ્ધતિ",
    processSub:
      "તમારા મ્યુચ્યુઅલ ફંડ પોર્ટફોલિયોની સમીક્ષા કે શરૂઆત કરવાના ત્રણ સરળ પગલાં.",
    steps: [
      {
        num: "01",
        title: "15-મિનિટ પ્રારંભિક ચર્ચા",
        desc: "ઉદયભાઈ સાથે ફોન, WhatsApp અથવા સુરત ઓફિસમાં તમારા વર્તમાન રોકાણ અને પારિવારિક ધ્યેયો વિશે ચર્ચા કરો."
      },
      {
        num: "02",
        title: "રિસ્ક પ્રોફાઇલ અને સ્કીમ પસંદગી",
        desc: "તમારી જોખમ ક્ષમતા અને ધ્યેયની સમયમર્યાદા મુજબ અમે અનુકૂળ રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ સ્કીમ્સના વિકલ્પો રજૂ કરીએ છીએ."
      },
      {
        num: "03",
        title: "પેપરલેસ રોકાણ અને નિયમિત સેવા",
        desc: "તમારા પોતાના ફોલિયોમાં સરળ KYC અને વ્યવહારો, સાથે સમયાંતરે પોર્ટફોલિયો રિવ્યુ અને ઓપરેશનલ સપોર્ટ."
      }
    ],
    ctaBannerTitle: "શું તમે તમારા વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયોની સમીક્ષા કરવા માંગો છો?",
    ctaBannerDesc:
      "ઉદય અશોકભાઈ દલાલ (ARN-6217) સાથે વિનામૂલ્યે પોર્ટફોલિયો ચેકઅપ બુક કરો.",
    ctaAboutBtn: "અમારા વિશે",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ વેબસાઇટ પર દર્શાવેલ તમામ આંકડા, વળતરના દરો, ઉદાહરણો અને અંદાજો માત્ર રોકાણકાર શિક્ષણના હેતુથી કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ પ્રદર્શન કે ખાતરીપૂર્વકના પરિણામો દર્શાવતા નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const HOME_SCROLL_KEY = "dalal_home_scroll_y";

const Home = () => {
  const navType = useNavigationType();
  const [lang, setLang] = usePublicLang();
  const [copiedArn, setCopiedArn] = useState(false);
  const [splashStage, setSplashStage] = useState("loading");

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashStage("fading"), 650);
    const doneTimer = setTimeout(() => setSplashStage("done"), 1150);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const t = COPY[lang] || COPY.en;

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pub-accent-text)] focus-visible:ring-offset-2";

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

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited Dalal Investments and would like to discuss mutual fund investments."
  )}`;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="min-h-screen bg-[var(--pub-bg)] text-[var(--pub-ink)] flex flex-col">
      {splashStage !== "done" && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--pub-bg)] transition-opacity duration-500 ease-out ${
            splashStage === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="relative flex items-center justify-center w-20 h-20">
            <div className="absolute inset-0 rounded-full border-2 border-[var(--pub-border)]" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[var(--pub-accent-text)] animate-spin" />
            <img
              src={Logo}
              alt=""
              className="w-10 h-10 object-contain select-none"
            />
          </div>
          <p className="mt-4 font-display text-lg font-medium text-[var(--pub-ink)] tracking-[-0.01em]">
            Dalal Investments
          </p>
        </div>
      )}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .dalal-page {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .dalal-page .font-display {
          font-family: 'Newsreader', Georgia, serif;
        }
        @keyframes heroFadeUp {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .hero-enter {
          animation: heroFadeUp 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .hero-enter-delay {
          animation: heroFadeUp 700ms cubic-bezier(0.22, 1, 0.36, 1) 140ms both;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-enter,
          .hero-enter-delay {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <Navbar lang={lang} setLang={setLang} transparentOnTop={true} />

      <main className="dalal-page flex-1 w-full">
        {/* 1. ARCHITECTURAL HERO (FULL SCREEN ENCOMPASSING NAVBAR) */}
        <section className="relative min-h-0 lg:min-h-[100svh] flex items-start lg:items-center overflow-hidden bg-[var(--pub-bg)] text-[var(--pub-ink)] border-b border-[var(--pub-border)]">
          {/* Subtle Warm Directional Depth */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 75% 55% at 85% 15%, var(--pub-accent-glow), transparent 70%)"
            }}
          />

          {/* Main Hero Editorial Stage */}
          <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left 7 Columns: Core Positioning, Actions & Key Commitments */}
              <div
                className={`lg:col-span-7 transition-[opacity,transform] duration-700 ease-out ${
                  splashStage === "loading" ? "opacity-0 translate-y-3" : "opacity-100 translate-y-0"
                }`}
              >
                <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[4.15rem] font-medium leading-[1.04] tracking-[-0.025em] text-[var(--pub-ink)]">
                  <ScrambleText text={t.headline} lang={lang} />
                </h1>

                <p className="mt-5 sm:mt-6 text-base sm:text-lg text-[var(--pub-ink-muted)] max-w-2xl leading-relaxed">
                  <ScrambleText text={t.subheadline} lang={lang} />
                </p>

                <div className="mt-8 sm:mt-9 flex flex-row flex-wrap items-center gap-2.5 sm:gap-3.5">
                  <Link
                    to="/contact"
                    className={`inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3 sm:py-3.5 rounded-lg bg-[var(--pub-accent)] hover:bg-[var(--pub-accent-hover)] text-[var(--pub-ink-inverse)] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${focusRingClass}`}
                  >
                    <span><ScrambleText text={t.consultCta} lang={lang} /></span>
                    <ArrowRight size={14} className="shrink-0" />
                  </Link>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-lg border border-[var(--pub-border-subtle)] bg-[var(--pub-surface)] hover:border-[var(--pub-ink)] text-[var(--pub-ink)] text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${focusRingClass}`}
                  >
                    <span><ScrambleText text={t.whatsappCta} lang={lang} /></span>
                  </a>
                </div>

                {/* Compact 2x2 Key Commitments */}
                <div className="mt-9 sm:mt-11 pt-6 border-t border-[var(--pub-border)] grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                  {t.trustStrip.map((item, i) => (
                    <div key={i} className="flex items-baseline gap-2.5">
                      <span className="font-display text-xs font-medium text-[var(--pub-accent-text)] shrink-0">
                        0{i + 1}
                      </span>
                      <span className="text-[13px] sm:text-sm font-medium text-[var(--pub-ink)] leading-snug">
                        <ScrambleText text={item.title} lang={lang} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 Columns (Desktop Only): Unboxed Brand Crest & Founder Signature */}
              <div
                className={`hidden lg:flex lg:col-span-5 lg:border-l lg:border-[var(--pub-border)] lg:pl-12 flex-col items-center justify-center text-center transition-[opacity,transform] duration-700 delay-150 ease-out ${
                  splashStage === "loading" ? "opacity-0 translate-y-3" : "opacity-100 translate-y-0"
                }`}
              >
                <img
                  src={Logo}
                  alt="Dalal Investments crest"
                  className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 object-contain select-none"
                />

                <div className="mt-5 font-display text-2xl sm:text-3xl font-medium tracking-[-0.01em] text-[var(--pub-ink)]">
                  {t.brandTitle}
                </div>

                <div className="my-4 flex items-center justify-center gap-3 w-36" aria-hidden="true">
                  <span className="h-px flex-1 bg-[var(--pub-border)]" />
                  <span className="w-1.5 h-1.5 rotate-45 bg-[var(--pub-accent-text)]" />
                  <span className="h-px flex-1 bg-[var(--pub-border)]" />
                </div>

                <div className="text-sm sm:text-base font-medium text-[var(--pub-ink)]">
                  Uday Ashokbhai Dalal
                </div>
                <div className="mt-1 text-xs sm:text-[13px] text-[var(--pub-accent-text)] font-medium">
                  AMFI-Registered Mutual Fund Distributor
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-[var(--pub-ink-muted)]">
                  <button
                    type="button"
                    onClick={handleCopyArn}
                    title="Copy ARN-6217"
                    className={`inline-flex items-center gap-1 hover:text-[var(--pub-ink)] cursor-pointer ${focusRingClass}`}
                  >
                    <span>ARN-6217</span>
                    {copiedArn ? <Check size={11} /> : <Copy size={11} className="opacity-70" />}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span><ScrambleText text={t.locationMeta} lang={lang} /></span>
                  <span aria-hidden="true">·</span>
                  <span>Since 2003</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PRACTICE AREAS */}
        <section className="bg-[var(--pub-surface)] dark:bg-[var(--pub-bg)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-24">
            <div className="max-w-2xl mb-8 sm:mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-medium text-[var(--pub-ink)]">
                <ScrambleText text={t.pillarsTitle} lang={lang} />
              </h2>
              <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[var(--pub-ink-muted)] leading-relaxed">
                <ScrambleText text={t.pillarsSub} lang={lang} />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--pub-border)] divide-y md:divide-y-0 lg:divide-x divide-[var(--pub-border)]">
              {t.pillars.map((item, idx) => (
                <div
                  key={idx}
                  className="py-6 sm:py-8 lg:px-6 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pub-accent-text)] mb-2 sm:mb-3">
                      <ScrambleText text={item.label} lang={lang} />
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-medium text-[var(--pub-ink)] leading-snug">
                      <ScrambleText text={item.title} lang={lang} />
                    </h3>
                    <p className="mt-2 sm:mt-3 text-sm text-[var(--pub-ink-muted)] leading-relaxed">
                      <ScrambleText text={item.desc} lang={lang} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. 50/50 SPLIT: TOOLS (ACCENT) & JOURNAL (BASE) */}
        <section className="border-y border-[var(--pub-border)]">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-2">
            {/* Left Half: Tools */}
            <div className="bg-[var(--pub-accent)] text-[var(--pub-ink-inverse)] px-5 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-20 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--pub-accent-soft)] mb-2.5 sm:mb-3">
                  <ScrambleText text={t.toolsCard.eyebrow} lang={lang} />
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium leading-snug">
                  <ScrambleText text={t.toolsCard.title} lang={lang} />
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-[var(--pub-ink-inverse)]/85 leading-relaxed max-w-md">
                  <ScrambleText text={t.toolsCard.desc} lang={lang} />
                </p>
              </div>

              <div className="mt-7 sm:mt-10">
                <Link
                  to={t.toolsCard.to}
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FAF6EE] hover:bg-white text-[var(--pub-accent)] text-sm font-semibold transition-colors ${focusRingClass}`}
                >
                  <span><ScrambleText text={t.toolsCard.cta} lang={lang} /></span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            {/* Right Half: Journal */}
            <div className="bg-[var(--pub-bg)] dark:bg-[var(--pub-surface)] text-[var(--pub-ink)] px-5 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-20 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[var(--pub-border)]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--pub-accent-text)] mb-2.5 sm:mb-3">
                  <ScrambleText text={t.journalCard.eyebrow} lang={lang} />
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium leading-snug">
                  <ScrambleText text={t.journalCard.title} lang={lang} />
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-[var(--pub-ink-muted)] leading-relaxed max-w-md">
                  <ScrambleText text={t.journalCard.desc} lang={lang} />
                </p>
              </div>

              <div className="mt-7 sm:mt-10">
                <Link
                  to={t.journalCard.to}
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[var(--pub-ink)] hover:bg-[var(--pub-ink)] hover:text-[var(--pub-bg)] text-sm font-semibold transition-colors ${focusRingClass}`}
                >
                  <span><ScrambleText text={t.journalCard.cta} lang={lang} /></span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. HOW WE WORK */}
        <section className="bg-[var(--pub-surface)] dark:bg-[var(--pub-bg)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-24">
            <div className="max-w-2xl mb-8 sm:mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-medium text-[var(--pub-ink)]">
                <ScrambleText text={t.processTitle} lang={lang} />
              </h2>
              <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[var(--pub-ink-muted)] leading-relaxed">
                <ScrambleText text={t.processSub} lang={lang} />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-10">
              {t.steps.map((s) => (
                <div
                  key={s.num}
                  className="border-t-2 border-[var(--pub-accent-text)] pt-4 sm:pt-5"
                >
                  <div className="text-xs font-semibold tracking-widest text-[var(--pub-accent-text)] mb-1.5 sm:mb-2">
                    {s.num}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-medium text-[var(--pub-ink)]">
                    <ScrambleText text={s.title} lang={lang} />
                  </h3>
                  <p className="mt-2 text-sm text-[var(--pub-ink-muted)] leading-relaxed">
                    <ScrambleText text={s.desc} lang={lang} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CLOSING CONSULTATION BAND */}
        <section className="bg-[var(--pub-band-bg)] text-[var(--pub-band-ink)] border-t border-[var(--pub-band-border)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-medium">
                <ScrambleText text={t.ctaBannerTitle} lang={lang} />
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--pub-band-ink-muted)] leading-relaxed">
                <ScrambleText text={t.ctaBannerDesc} lang={lang} />
              </p>
            </div>

            <div className="flex flex-row flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to="/contact"
                className={`inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-lg bg-[var(--pub-accent)] hover:bg-[var(--pub-accent-hover)] text-[var(--pub-ink-inverse)] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${focusRingClass}`}
              >
                <span><ScrambleText text={t.consultCta} lang={lang} /></span>
                <ArrowRight size={14} className="shrink-0" />
              </Link>
              <Link
                to="/about-us"
                className={`inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-lg border border-[var(--pub-band-btn-outline)] hover:border-[var(--pub-band-ink)] text-[var(--pub-band-ink)] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${focusRingClass}`}
              >
                <span><ScrambleText text={t.ctaAboutBtn} lang={lang} /></span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer disclaimer={t.disclaimer} maxWidthClass="w-full" />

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
