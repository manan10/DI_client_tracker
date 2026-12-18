import React, { useState, useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  PhoneCall,
  CheckCircle2,
  MapPin,
  Clock,
  ArrowRight,
  RotateCcw,
  Send,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const COPY = {
  en: {
    eyebrow: "Investor Service & Portfolio Review Desk",
    headlineStart: "Book a 15-Minute ",
    headlineItalic: "Portfolio Review",
    subheadline:
      "Have a clear, no-obligation conversation with Uday Ashokbhai Dalal regarding goal-based SIP investing, retirement SWP cashflows, NRI/HUF folios, or a second look at your existing mutual fund holdings.",
    credentialLine:
      "Uday Ashokbhai Dalal  •  AMFI-Registered Mutual Fund Distributor (ARN-6217)  •  Surat, Gujarat",
    stepsTitle: "How the Review Works",
    steps: [
      {
        num: "I",
        title: "Share Your Objective",
        desc: "Submit the brief form with your contact details and the topic you would like to discuss."
      },
      {
        num: "II",
        title: "15-Minute Discovery Call",
        desc: "Udaybhai connects with you at your preferred window via phone, WhatsApp, or in person in Surat."
      },
      {
        num: "III",
        title: "Clear Mutual Fund Roadmap",
        desc: "Receive straightforward Regular Plan scheme options aligned with your time horizon and risk profile."
      }
    ],
    officeTitle: "Direct Contact & Office",
    officeLocation:
      "S-81,82 Silicon Shoppers, Udhana Main Rd, Udhana, Surat, Gujarat - 394210",
    officeHours: "Monday – Saturday • 10:00 AM – 5:00 PM IST",
    whatsappHeading: "Prefer a quick message first?",
    whatsappDesc:
      "Write directly to Udaybhai on WhatsApp for quick queries or to coordinate a call.",
    whatsappBtn: "Message on WhatsApp (+91 98980 65499)",
    formTitleStart: "Request a ",
    formTitleItalic: "Callback",
    formSubtitle: "Fields marked with * are required. Zero spam, zero obligation.",
    labels: {
      topic: "What would you like help with? *",
      fullName: "Full Name *",
      phone: "Phone / WhatsApp Number *",
      city: "City & Country *",
      investorType: "Investor Category",
      amountRange: "Approximate Investment / Portfolio Size (Optional)",
      timeSlot: "Preferred Callback Window",
      notes: "Additional Context or Questions (Optional)"
    },
    placeholders: {
      fullName: "e.g., Rajeshbhai Patel",
      phone: "e.g., +91 98250 XXXXX",
      city: "e.g., Surat, India or London, UK",
      notes: "Mention any specific goals, timeline, or questions you have..."
    },
    investorTypes: [
      { id: "individual", label: "Individual / Family" },
      { id: "nri", label: "NRI (NRE / NRO)" },
      { id: "huf", label: "HUF / Business" },
      { id: "retiree", label: "Retiree / Senior" }
    ],
    topics: [
      { id: "new-sip", label: "Start a New SIP / Goal Plan" },
      { id: "folio-review", label: "Review Existing MF Folios" },
      { id: "retirement-swp", label: "Retirement / Monthly SWP" },
      { id: "nri-huf-kyc", label: "NRI, HUF or KYC Support" },
      { id: "others", label: "Others / General Inquiry" }
    ],
    amountRanges: [
      "Prefer not to say",
      "Starting ₹5,000 – ₹15,000 / month SIP",
      "₹15,000 – ₹50,000+ / month SIP",
      "Lumpsum / Existing Portfolio ₹5L – ₹25L",
      "Lumpsum / Existing Portfolio ₹25L+"
    ],
    timeSlots: [
      "Morning (10:00 AM – 1:00 PM)",
      "Afternoon (2:00 PM – 5:00 PM)",
      "Evening (5:00 PM – 8:00 PM)",
      "WhatsApp Message First"
    ],
    submitBtn: "Request Portfolio Review",
    submittingBtn: "Submitting Request...",
    errors: {
      nameRequired: "Please enter your full name.",
      phoneRequired: "Please enter a valid 10-digit phone or WhatsApp number.",
      cityRequired: "Please enter your city."
    },
    success: {
      badge: "Request Received",
      titleStart: "Thank you, ",
      desc: "Your portfolio review request has been recorded. Uday Ashokbhai Dalal will reach out to you during your preferred window.",
      refLabel: "Reference ID",
      whatsappForwardBtn: "Also Send Summary via WhatsApp",
      resetBtn: "Submit Another Request",
      backHomeBtn: "Back to Home"
    },
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All figures, return rates, examples, and projections shown on this website are purely hypothetical and arithmetic illustrations for investor education and planning purposes only—they do not represent actual scheme performance or assured outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "निवेशक सेवा और पोर्टफोलियो चेकअप डेस्क",
    headlineStart: "15-मिनट ",
    headlineItalic: "पोर्टफोलियो चेकअप बुक करें",
    subheadline:
      "लक्ष्य-आधारित SIP निवेश, रिटायरमेंट SWP कैशफ्लो, NRI/HUF फोलियो या अपने मौजूदा म्यूचुअल फंड निवेश की समीक्षा के लिए उदय अशोकभाई दलाल के साथ निःशुल्क चर्चा करें।",
    credentialLine:
      "उदय अशोकभाई दलाल  •  AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217)  •  सूरत, गुजरात",
    stepsTitle: "प्रक्रिया कैसे काम करती है",
    steps: [
      {
        num: "I",
        title: "अपना उद्देश्य साझा करें",
        desc: "अपना संपर्क विवरण और चर्चा का विषय संक्षिप्त फॉर्म में भरें।"
      },
      {
        num: "II",
        title: "15-मिनट प्रारंभिक चर्चा",
        desc: "उदयभाई आपके पसंदीदा समय पर फोन, WhatsApp या सूरत कार्यालय में संपर्क करेंगे।"
      },
      {
        num: "III",
        title: "स्पष्ट म्यूचुअल फंड रोडमैप",
        desc: "आपकी समय-सीमा और जोखिम क्षमता के अनुरूप उपयुक्त रेगुलर प्लान स्कीमों की जानकारी प्राप्त करें।"
      }
    ],
    officeTitle: "सीधा संपर्क और कार्यालय",
    officeLocation:
      "S-81,82 सिलिकॉन शॉपर्स, उधना मेन रोड, उधना, सूरत, गुजरात - 394210",
    officeHours: "सोमवार – शनिवार • सुबह 10:00 – शाम 5:00 IST",
    whatsappHeading: "पहले WhatsApp पर संदेश भेजना चाहते हैं?",
    whatsappDesc:
      "त्वरित प्रश्नों या कॉल का समय तय करने के लिए सीधे उदयभाई को WhatsApp करें।",
    whatsappBtn: "WhatsApp पर बात करें (+91 98980 65499)",
    formTitleStart: "कॉल ",
    formTitleItalic: "अनुरोध करें",
    formSubtitle: "* चिह्नित फ़ील्ड अनिवार्य हैं। कोई बाध्यता नहीं।",
    labels: {
      topic: "आप किस विषय पर सहायता चाहते हैं? *",
      fullName: "पूरा नाम *",
      phone: "फोन / WhatsApp नंबर *",
      city: "शहर और देश *",
      investorType: "निवेशक श्रेणी",
      amountRange: "अनुमानित निवेश / पोर्टफोलियो आकार (वैकल्पिक)",
      timeSlot: "कॉल के लिए पसंदीदा समय",
      notes: "अतिरिक्त विवरण या प्रश्न (वैकल्पिक)"
    },
    placeholders: {
      fullName: "जैसे: राजेशभाई पटेल",
      phone: "जैसे: +91 98250 XXXXX",
      city: "जैसे: सूरत, भारत",
      notes: "अपने वित्तीय लक्ष्य या प्रश्न लिखें..."
    },
    investorTypes: [
      { id: "individual", label: "व्यक्तिगत / परिवार" },
      { id: "nri", label: "NRI (NRE / NRO)" },
      { id: "huf", label: "HUF / व्यवसाय" },
      { id: "retiree", label: "रिटायर्ड / वरिष्ठ नागरिक" }
    ],
    topics: [
      { id: "new-sip", label: "नई SIP / लक्ष्य योजना शुरू करें" },
      { id: "folio-review", label: "मौजूदा MF फोलियो की समीक्षा" },
      { id: "retirement-swp", label: "रिटायरमेंट / मासिक SWP" },
      { id: "nri-huf-kyc", label: "NRI, HUF या KYC सहायता" },
      { id: "others", label: "अन्य / सामान्य पूछताछ" }
    ],
    amountRanges: [
      "अभी नहीं बताना चाहते",
      "₹5,000 – ₹15,000 / माह SIP",
      "₹15,000 – ₹50,000+ / माह SIP",
      "एकमुश्त / मौजूदा पोर्टफोलियो ₹5L – ₹25L",
      "एकमुश्त / मौजूदा पोर्टफोलियो ₹25L+"
    ],
    timeSlots: [
      "सुबह (10:00 AM – 1:00 PM)",
      "दोपहर (2:00 PM – 5:00 PM)",
      "शाम (5:00 PM – 8:00 PM)",
      "पहले WhatsApp संदेश करें"
    ],
    submitBtn: "पोर्टफोलियो चेकअप बुक करें",
    submittingBtn: "अनुरोध भेजा जा रहा है...",
    errors: {
      nameRequired: "कृपया अपना पूरा नाम दर्ज करें।",
      phoneRequired: "कृपया मान्य फोन या WhatsApp नंबर दर्ज करें।",
      cityRequired: "कृपया अपना शहर दर्ज करें।"
    },
    success: {
      badge: "अनुरोध प्राप्त हुआ",
      titleStart: "धन्यवाद, ",
      desc: "आपका पोर्टफोलियो चेकअप अनुरोध दर्ज कर लिया गया है। उदय अशोकभाई दलाल आपके पसंदीदा समय पर संपर्क करेंगे।",
      refLabel: "संदर्भ संख्या",
      whatsappForwardBtn: "WhatsApp पर विवरण भेजें",
      resetBtn: "नया अनुरोध भेजें",
      backHomeBtn: "होम पेज पर जाएं"
    },
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस वेबसाइट पर दिखाए गए सभी आंकड़े, रिटर्न दरें, उदाहरण और अनुमान केवल निवेशक शिक्षा के उद्देश्य से काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना प्रदर्शन या सुनिश्चित परिणामों का प्रतिनिधित्व नहीं करते हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    eyebrow: "ઇન્વેસ્ટર સર્વિસ અને પોર્ટફોલિયો ચેકઅપ ડેસ્ક",
    headlineStart: "15-મિનિટ ",
    headlineItalic: "પોર્ટફોલિયો ચેકઅપ બુક કરો",
    subheadline:
      "ધ્યેય-આધારિત SIP રોકાણ, નિવૃત્તિ SWP કેશફ્લો, NRI/HUF ફોલિયો અથવા તમારા વર્તમાન મ્યુચ્યુઅલ ફંડ રોકાણની સમીક્ષા માટે ઉદય અશોકભાઈ દલાલ સાથે વિનામૂલ્યે ચર્ચા કરો.",
    credentialLine:
      "ઉદય અશોકભાઈ દલાલ  •  AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217)  •  સુરત, ગુજરાત",
    stepsTitle: "પ્રક્રિયા કેવી રીતે કામ કરે છે",
    steps: [
      {
        num: "I",
        title: "તમારો હેતુ જણાવો",
        desc: "તમારી સંપર્ક વિગતો અને ચર્ચાનો વિષય ટૂંકા ફોર્મમાં ભરો."
      },
      {
        num: "II",
        title: "15-મિનિટ પ્રારંભિક ચર્ચા",
        desc: "ઉદયભાઈ તમારા પસંદગીના સમયે ફોન, WhatsApp અથવા સુરત ઓફિસમાં સંપર્ક કરશે."
      },
      {
        num: "III",
        title: "સ્પષ્ટ મ્યુચ્યુઅલ ફંડ રોડમેપ",
        desc: "તમારી સમયમર્યાદા અને જોખમ ક્ષમતા મુજબ અનુકૂળ રેગ્યુલર પ્લાન સ્કીમ્સની માહિતી મેળવો."
      }
    ],
    officeTitle: "સીધો સંપર્ક અને ઓફિસ",
    officeLocation:
      "S-81,82 સિલિકોન શોપર્સ, ઉધના મેઈન રોડ, ઉધના, સુરત, ગુજરાત - 394210",
    officeHours: "સોમવાર – શનિવાર • સવારે 10:00 – સાંજે 5:00 IST",
    whatsappHeading: "પહેલા WhatsApp પર મેસેજ કરવા માંગો છો?",
    whatsappDesc:
      "ઝડપી પ્રશ્નો અથવા કોલનો સમય નક્કી કરવા માટે સીધા ઉદયભાઈને WhatsApp કરો.",
    whatsappBtn: "WhatsApp પર સંપર્ક કરો (+91 98980 65499)",
    formTitleStart: "કોલબેક માટે ",
    formTitleItalic: "વિનંતી કરો",
    formSubtitle: "* ચિહ્નિત વિગતો ફરજિયાત છે. કોઈ બંધન નથી.",
    labels: {
      topic: "તમે કયા વિષય પર મદદ ઈચ્છો છો? *",
      fullName: "પૂરું નામ *",
      phone: "ફોન / WhatsApp નંબર *",
      city: "શહેર અને દેશ *",
      investorType: "રોકાણકાર શ્રેણી",
      amountRange: "અંદાજિત રોકાણ / પોર્ટફોલિયો કદ (વૈકલ્પિક)",
      timeSlot: "કોલ માટે પસંદગીનો સમય",
      notes: "વધારાની વિગતો અથવા પ્રશ્નો (વૈકલ્પિક)"
    },
    placeholders: {
      fullName: "દા.ત., રાજેશભાઈ પટેલ",
      phone: "દા.ત., +91 98250 XXXXX",
      city: "દા.ત., સુરત, ભારત",
      notes: "તમારા નાણાકીય ધ્યેયો અથવા પ્રશ્નો લખો..."
    },
    investorTypes: [
      { id: "individual", label: "વ્યક્તિગત / પરિવાર" },
      { id: "nri", label: "NRI (NRE / NRO)" },
      { id: "huf", label: "HUF / બિઝનેસ" },
      { id: "retiree", label: "નિવૃત્ત / સિનિયર સિટિઝન" }
    ],
    topics: [
      { id: "new-sip", label: "નવી SIP / ધ્યેય આયોજન શરૂ કરો" },
      { id: "folio-review", label: "વર્તમાન MF ફોલિયો રિવ્યુ" },
      { id: "retirement-swp", label: "નિવૃત્તિ / માસિક SWP" },
      { id: "nri-huf-kyc", label: "NRI, HUF અથવા KYC સહાય" },
      { id: "others", label: "અન્ય / સામાન્ય પૂછપરછ" }
    ],
    amountRanges: [
      "હાલ જણાવવા માંગતા નથી",
      "₹5,000 – ₹15,000 / માસિક SIP",
      "₹15,000 – ₹50,000+ / માસિક SIP",
      "લમ્પસમ / વર્તમાન પોર્ટફોલિયો ₹5L – ₹25L",
      "લમ્પસમ / વર્તમાન પોર્ટફોલિયો ₹25L+"
    ],
    timeSlots: [
      "સવારે (10:00 AM – 1:00 PM)",
      "બપોરે (2:00 PM – 5:00 PM)",
      "સાંજે (5:00 PM – 8:00 PM)",
      "પહેલા WhatsApp મેસેજ કરો"
    ],
    submitBtn: "પોર્ટફોલિયો ચેકઅપ બુક કરો",
    submittingBtn: "વિનંતી મોકલાઈ રહી છે...",
    errors: {
      nameRequired: "કૃપા કરીને તમારું પૂરું નામ દાખલ કરો.",
      phoneRequired: "કૃપા કરીને માન્ય ફોન અથવા WhatsApp નંબર દાખલ કરો.",
      cityRequired: "કૃપા કરીને તમારું શહેર દાખલ કરો."
    },
    success: {
      badge: "વિનંતી મળી ગઈ છે",
      titleStart: "આભાર, ",
      desc: "તમારી પોર્ટફોલિયો ચેકઅપ વિનંતી નોંધાઈ ગઈ છે. ઉદય અશોકભાઈ દલાલ તમારા પસંદગીના સમયે સંપર્ક કરશે.",
      refLabel: "સંદર્ભ નંબર",
      whatsappForwardBtn: "WhatsApp પર વિગતો મોકલો",
      resetBtn: "બીજી વિનંતી મોકલો",
      backHomeBtn: "હોમ પેજ પર જાઓ"
    },
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ વેબસાઇટ પર દર્શાવેલ તમામ આંકડા, વળતરના દરો, ઉદાહરણો અને અંદાજો માત્ર રોકાણકાર શિક્ષણના હેતુથી કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ પ્રદર્શન કે ખાતરીપૂર્વકના પરિણામો દર્શાવતા નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const Consult = () => {
  const [lang, setLang] = usePublicLang();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const t = COPY[lang] || COPY.en;

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    topic: "new-sip",
    notes: ""
  });

  const [submittedReceipt, setSubmittedReceipt] = useState(null);
  const [touched, setTouched] = useState({ fullName: false, phone: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#09090B]";

  const trimmedName = formData.fullName.trim();
  const phoneDigits = formData.phone.replace(/\D/g, "");
  const isNameValid = trimmedName.length > 0;
  const isPhoneValid = phoneDigits.length >= 10;
  const isFormReady = isNameValid && isPhoneValid;

  const handleLanguageChange = (nextLang) => {
    setLang(nextLang);
  };

  useEffect(() => {
    const paramTopic = searchParams.get("topic") || location.state?.topic;
    const paramNotes = searchParams.get("notes") || location.state?.notes;

    if (paramTopic || paramNotes) {
      setFormData((prev) => ({
        ...prev,
        topic: paramTopic || prev.topic,
        notes: paramNotes || prev.notes
      }));
    }
  }, [searchParams, location.state]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const buildWhatsappUrl = (receipt) =>
    `https://wa.me/919898065499?text=${encodeURIComponent(
      [
        `Hello Udaybhai, I'd like to connect regarding ${receipt.topicLabel}.`,
        ``,
        `*Name:* ${receipt.fullName}`,
        `*Phone:* ${receipt.phone}`,
        receipt.notes ? `*Message:* ${receipt.notes}` : null
      ]
        .filter(Boolean)
        .join("\n")
    )}`;

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({ fullName: true, phone: true });

    if (!isNameValid) {
      toast.error(t.errors.nameRequired);
      return;
    }
    if (!isPhoneValid) {
      toast.error(t.errors.phoneRequired);
      return;
    }

    setIsSubmitting(true);
    const selectedTopicObj = t.topics.find((item) => item.id === formData.topic);
    const receipt = {
      refCode: `DI-${Math.floor(100000 + Math.random() * 900000)}`,
      fullName: trimmedName,
      phone: formData.phone.trim(),
      topicLabel: selectedTopicObj?.label || formData.topic,
      notes: formData.notes.trim()
    };

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedReceipt(receipt);
      window.open(buildWhatsappUrl(receipt), "_blank", "noopener,noreferrer");
      toast.success("Opening WhatsApp enquiry...");
    }, 360);
  };

  const handleReset = () => {
    setSubmittedReceipt(null);
    setFormData((prev) => ({
      ...prev,
      notes: ""
    }));
  };

  const directWhatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited Dalal Investments and would like to book a 15-minute mutual fund portfolio review."
  )}`;

  const receiptWhatsappUrl = submittedReceipt
    ? buildWhatsappUrl(submittedReceipt)
    : directWhatsappUrl;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="mayfair-consult min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-clip transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-consult {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-consult .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-consult .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>

      <Navbar lang={lang} setLang={handleLanguageChange} />

      <main className="flex-1 w-full">
        {/* ================================================================= */}
        {/* 1. CLEAN EDITORIAL MASTHEAD (MATCHING ABOUT US)                   */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-6 sm:pt-12 sm:pb-12 lg:pt-20 lg:pb-16">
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

            <p className="mt-3 lg:mt-5 font-sans text-[13.5px] sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-prose leading-relaxed">
              <ScrambleText text={t.subheadline} lang={lang} />
            </p>

            {/* Quiet Unboxed Credential Byline */}
            <div className="mt-4 pt-3 lg:mt-8 lg:pt-5 border-t border-slate-200/80 dark:border-white/10">
              <p className="font-sans text-[11px] sm:text-[13px] font-medium text-slate-500 dark:text-zinc-400 tracking-wide">
                {t.credentialLine}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. TWO-COLUMN CONSULTATION STAGE                                  */}
        {/* ================================================================= */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-16 items-start">
            {/* LEFT 5 COLUMNS: UNBOXED PROCESS, OFFICE & DIRECT WHATSAPP */}
            <aside className="lg:col-span-5 space-y-6 lg:space-y-9 order-2 lg:order-1">
              {/* 3-Step Expectations */}
              <div>
                <span className="font-sans text-[10.5px] lg:text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-3 lg:mb-4">
                  {t.stepsTitle}
                </span>

                <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
                  {t.steps.map((s) => (
                    <div key={s.num} className="py-3.5 lg:py-5 flex items-start gap-3 lg:gap-4">
                      <span className="font-serif italic font-normal text-sm lg:text-base text-amber-700 dark:text-amber-400 mt-0.5 shrink-0 w-5">
                        {s.num}.
                      </span>
                      <div>
                        <h2 className="font-serif text-base lg:text-xl text-slate-950 dark:text-white leading-snug">
                          {s.title}
                        </h2>
                        <p className="mt-1 lg:mt-1.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unboxed Office & Registration Details */}
              <div className="pt-2 space-y-3">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block">
                  {t.officeTitle}
                </span>

                <div>
                  <p className="font-serif text-xl text-slate-950 dark:text-white">
                    Dalal Investments
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-0.5">
                    Uday Ashokbhai Dalal • ARN-6217
                  </p>
                </div>

                <div className="pt-2 space-y-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      size={15}
                      className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                    />
                    <span>{t.officeLocation}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock
                      size={15}
                      className="text-[#0F5288] dark:text-sky-400 shrink-0"
                    />
                    <span>{t.officeHours}</span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Alternative */}
              <div className="p-6 rounded-xl bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 text-white">
                <h3 className="font-serif text-xl sm:text-2xl text-white">
                  {t.whatsappHeading}
                </h3>
                <p className="mt-1.5 font-sans text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {t.whatsappDesc}
                </p>

                <a
                  href={directWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
                >
                  <PhoneCall size={15} />
                  <span>{t.whatsappBtn}</span>
                </a>
              </div>
            </aside>

            {/* RIGHT 7 COLUMNS: CALLBACK REQUEST FORM OR CONFIRMATION RECEIPT */}
            <section className="lg:col-span-7 order-1 lg:order-2">
              {!submittedReceipt ? (
                <form
                  onSubmit={handleSubmit}
                  className="bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-2xl lg:rounded-xl p-4 sm:p-8 lg:p-10 space-y-4 lg:space-y-6"
                >
                  <div className="border-b border-slate-100 dark:border-white/10 pb-3.5 lg:pb-5">
                    <h2 className="font-serif text-xl sm:text-2xl lg:text-3xl text-slate-950 dark:text-white">
                      {t.formTitleStart}
                      {t.formTitleItalic}
                    </h2>
                    <p className="font-sans text-[11.5px] lg:text-xs text-slate-500 dark:text-zinc-400 mt-1">
                      {t.formSubtitle}
                    </p>
                  </div>

                  {/* Primary Topic Selection (Compact Pills on Mobile, 2-Col Grid on Desktop) */}
                  <div>
                    <label className="block font-sans text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-2 lg:mb-2.5">
                      {t.labels.topic}
                    </label>
                    <div className="flex flex-wrap gap-2 lg:grid lg:grid-cols-2 lg:gap-2.5">
                      {t.topics.map((item, idx) => {
                        const selected = formData.topic === item.id;
                        const isLastOdd =
                          idx === t.topics.length - 1 &&
                          t.topics.length % 2 === 1;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleChange("topic", item.id)}
                            className={`px-3 py-2 lg:px-3.5 lg:py-3 rounded-full lg:rounded-xl border text-left font-sans text-xs lg:text-[13px] font-semibold transition-all cursor-pointer ${
                              isLastOdd ? "lg:col-span-2" : ""
                            } ${
                              selected
                                ? "bg-[#0B1120] text-white border-[#0B1120] dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-400/50"
                                : "bg-[#FAF9F6] dark:bg-[#0B0D12] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Phone (Inline Validation + Format Hints Upfront) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="consult-fullName"
                        className="block font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                      >
                        {t.labels.fullName}
                      </label>
                      <input
                        id="consult-fullName"
                        type="text"
                        value={formData.fullName}
                        onBlur={() => setTouched((p) => ({ ...p, fullName: true }))}
                        onChange={(e) =>
                          handleChange("fullName", e.target.value)
                        }
                        placeholder={t.placeholders.fullName}
                        className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border font-sans text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                          touched.fullName && !isNameValid
                            ? "border-rose-500 dark:border-rose-400"
                            : "border-slate-300 dark:border-white/15 focus:border-[#0F5288] dark:focus:border-amber-400"
                        } ${focusRingClass}`}
                      />
                      {touched.fullName && !isNameValid && (
                        <p className="mt-1 font-sans text-[11px] font-medium text-rose-600 dark:text-rose-400">
                          {t.errors.nameRequired}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-phone"
                        className="block font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                      >
                        {t.labels.phone}
                      </label>
                      <input
                        id="consult-phone"
                        type="tel"
                        value={formData.phone}
                        onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder={t.placeholders.phone}
                        className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border font-sans text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                          touched.phone && !isPhoneValid
                            ? "border-rose-500 dark:border-rose-400"
                            : "border-slate-300 dark:border-white/15 focus:border-[#0F5288] dark:focus:border-amber-400"
                        } ${focusRingClass}`}
                      />
                      <p
                        className={`mt-1 font-sans text-[11px] ${
                          touched.phone && !isPhoneValid
                            ? "font-medium text-rose-600 dark:text-rose-400"
                            : "text-slate-400 dark:text-zinc-500"
                        }`}
                      >
                        {touched.phone && !isPhoneValid
                          ? t.errors.phoneRequired
                          : "10+ digits (e.g. +91 98765 43210)"}
                      </p>
                    </div>
                  </div>

                  {/* Additional Context */}
                  <div>
                    <label
                      htmlFor="consult-notes"
                      className="block font-sans text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5"
                    >
                      {t.labels.notes}
                    </label>
                    <textarea
                      id="consult-notes"
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => handleChange("notes", e.target.value)}
                      placeholder={t.placeholders.notes}
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-300 dark:border-white/15 font-sans text-sm text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0F5288] dark:focus:border-amber-400 transition-colors resize-y ${focusRingClass}`}
                    />
                  </div>

                  {/* Submit CTA (Button to Progress + Explain Incomplete State) */}
                  <div className="pt-1 space-y-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl font-sans text-sm font-semibold tracking-tight active:scale-[0.985] transition-all cursor-pointer ${
                        isFormReady
                          ? "bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white"
                          : "bg-emerald-700/80 hover:bg-emerald-700 text-white/95"
                      } ${focusRingClass}`}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Preparing WhatsApp Enquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Send Enquiry on WhatsApp</span>
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                    {!isFormReady && (
                      <p className="font-sans text-[11px] text-slate-500 dark:text-zinc-400 text-center">
                        Enter your name and a valid 10-digit phone number to send.
                      </p>
                    )}
                  </div>
                </form>
              ) : (
                /* CONFIRMATION RECEIPT STATE */
                <div className="bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 font-sans text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-4 animate-pulse-confirm">
                    <CheckCircle2 size={13} className="animate-checkmark-draw" />
                    <span>{t.success.badge}</span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl text-slate-950 dark:text-white">
                    {t.success.titleStart}
                    {submittedReceipt.fullName}.
                  </h2>

                  <p className="mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-xl">
                    {t.success.desc}
                  </p>

                  {/* Summary Ledger */}
                  <div className="mt-6 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10 p-4 sm:p-5 space-y-2.5 font-sans text-xs">
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-white/10">
                      <span className="text-slate-500 dark:text-zinc-400 font-semibold">
                        {t.success.refLabel}
                      </span>
                      <span className="font-bold text-slate-950 dark:text-amber-300">
                        {submittedReceipt.refCode}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-500 dark:text-zinc-400">
                        Topic
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white text-right">
                        {submittedReceipt.topicLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-slate-500 dark:text-zinc-400">
                        Contact
                      </span>
                      <span className="font-medium text-slate-800 dark:text-zinc-200 text-right">
                        {submittedReceipt.phone}
                      </span>
                    </div>
                    {submittedReceipt.notes && (
                      <div className="pt-2 border-t border-slate-200/80 dark:border-white/10">
                        <span className="text-slate-500 dark:text-zinc-400 block mb-1">
                          Notes
                        </span>
                        <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                          {submittedReceipt.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Strip */}
                  <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <a
                      href={receiptWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <PhoneCall size={15} />
                      <span>{t.success.whatsappForwardBtn}</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/5 font-sans text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>{t.success.resetBtn}</span>
                    </button>

                    <Link
                      to="/"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-3 font-sans text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>{t.success.backHomeBtn}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              )}
            </section>
          </div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* SEBI / AMFI COMPLIANCE FOOTER                                     */}
      {/* ================================================================= */}
      <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />

      <SeoHead
        title="Book a 15-Minute Portfolio Review | Dalal Investments (ARN-6217)"
        description={t.subheadline}
        canonicalUrl={`${origin}/contact`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Book a 15-Minute Portfolio Review | Dalal Investments",
          description: t.subheadline,
          url: `${origin}/contact`,
          inLanguage: lang,
          mainEntity: {
            "@type": "FinancialService",
            name: "Dalal Investments",
            telephone: "+91-98980-65499",
            areaServed: "IN",
            address: {
              "@type": "PostalAddress",
              streetAddress:
                "S-81,82 Silicon Shoppers, Udhana Main Rd, Udhana",
              addressLocality: "Surat",
              addressRegion: "Gujarat",
              postalCode: "394210",
              addressCountry: "IN"
            }
          }
        }}
      />
    </div>
  );
};

export default Consult;