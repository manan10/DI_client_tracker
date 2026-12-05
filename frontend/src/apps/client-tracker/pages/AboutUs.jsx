import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Clock,
  PhoneCall,
  Mail,
  CalendarCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ArrowRight
} from "lucide-react";
import PublicNavbar from "../components/Shared/PublicNavbar";
import PublicFooter from "../components/Shared/PublicFooter";
import Logo from "../../../assets/logo_nobrand.png";
import SeoHead from "../../../shared/components/SeoHead";

const COPY = {
  en: {
    eyebrow: "About the Practice",
    headlineStart: "A Steady Hand for ",
    headlineItalic: "Generational Wealth",
    subheadline:
      "Dalal Investments is an AMFI-registered Mutual Fund Distribution practice in Surat, Gujarat—built on personal accountability, plain-language guidance, and long-term discipline.",
    credentialLine:
      "AMFI Registered Mutual Fund Distributor (ARN-6217)  •  Surat, Gujarat  •  English, हिंदी & ગુજરાતી",
    founderSectionEyebrow: "From the Founder",
    founderName: "Uday Ashokbhai Dalal",
    founderRole: "Founder & Principal Mutual Fund Distributor",
    founderCredentials: "AMFI ARN-6217 • Surat, India",
    founderQuote:
      "“Successful mutual fund investing rarely comes from predicting the market. It comes from choosing sensible funds aligned with your family’s timeline—and having the discipline to stay the course when headlines turn noisy.”",
    storyParagraphs: [
      "Dalal Investments was established in Surat with a simple, enduring purpose: to give families, salaried professionals, business owners, and NRIs a trustworthy place to organize their mutual fund investments without jargon or sales pressure.",
      "Over the years, we have seen that most households do not struggle because they lack access to financial products—they struggle because of scattered folios, overlapping schemes, and impulsive decisions during market ups and downs.",
      "Our role as an AMFI-Registered Mutual Fund Distributor (ARN-6217) is to bring order, clarity, and continuity to your family’s portfolio—from starting a child’s education SIP to structuring steady monthly SWP cashflows for retirement."
    ],
    principlesEyebrow: "How We Think",
    principlesHeadingStart: "Three Principles That ",
    principlesHeadingItalic: "Guide Our Practice",
    principles: [
      {
        num: "I",
        title: "100% Direct Folio Ownership",
        desc: "Your money never passes through us. Every rupee moves directly from your bank account to the Asset Management Company, with units held strictly in your own name and PAN."
      },
      {
        num: "II",
        title: "Process Over Prediction",
        desc: "Instead of chasing last year’s top-performing fund, we anchor every SIP and lumpsum allocation to your goal horizon, cashflow needs, and comfort with volatility."
      },
      {
        num: "III",
        title: "Multi-Generational Continuity",
        desc: "We maintain clean family-level records, assist with nominations, HUF and NRI compliance, and ensure your spouse and children understand the portfolio roadmap."
      }
    ],
    whoWeServeEyebrow: "Who We Serve",
    whoWeServeHeadingStart: "Mutual Fund Support for ",
    whoWeServeHeadingItalic: "Every Life Stage",
    clientTracks: [
      {
        num: "01",
        title: "Salaried Professionals & Young Families",
        desc: "Structured monthly SIPs and annual Step-Up plans designed around career growth, children's education, and long-term financial independence."
      },
      {
        num: "02",
        title: "Business Owners & HUF Entities",
        desc: "Disciplined deployment of surplus liquidity and treasury reserves across liquid, debt, hybrid, and equity mutual fund categories."
      },
      {
        num: "03",
        title: "Retirees & Senior Citizens",
        desc: "Transitioning retirement corpuses into tax-efficient Systematic Withdrawal Plans (SWP) structured for regular monthly household cashflow."
      },
      {
        num: "04",
        title: "Non-Resident Indians (NRIs)",
        desc: "End-to-end operational assistance for NRE and NRO mutual fund folios, FATCA declarations, KYC updates, and India-based family coordination."
      }
    ],
    comparisonEyebrow: "Transparency",
    comparisonHeadingStart: "Working With an MFD vs. ",
    comparisonHeadingItalic: "DIY Apps",
    comparisonSub:
      "Direct plans on apps remove distributor commissions, while Regular Plans through an AMFI-registered distributor include ongoing human guidance, folio servicing, and behavioral discipline.",
    comparisonRows: [
      {
        aspect: "Scheme Selection & Goal Mapping",
        mfd: "Aligned to your time horizon, risk profile, and family milestones rather than chasing last year's top-ranked fund.",
        diy: "Overwhelming list of 1,500+ schemes often chosen based on short-term star ratings."
      },
      {
        aspect: "Behavior During Market Crashes",
        mfd: "Proactive reassurance and SIP continuity coaching when headlines trigger panic selling.",
        diy: "Easy one-tap redemptions during market downturns that lock in permanent losses."
      },
      {
        aspect: "Family Folio & Paperwork Support",
        mfd: "Hands-on assistance with KYC modifications, nominee updates, minor-to-major transitions, and HUF/NRI documentation.",
        diy: "Automated ticket queues and self-service troubleshooting."
      },
      {
        aspect: "Transparent Compensation",
        mfd: "Trail commission paid by the AMC under Regular Plans; zero separate fee charged to you.",
        diy: "Lower expense ratio under Direct Plans with zero human guidance."
      }
    ],
    teamEyebrow: "People & Office",
    teamHeadingStart: "Our Team & ",
    teamHeadingItalic: "Surat Office",
    teamMembers: [
      {
        name: "Uday Ashokbhai Dalal",
        role: "Founder & Principal Mutual Fund Distributor",
        credentials: "AMFI Registered • ARN-6217",
        bio: "Leads investor relationships, goal-based mutual fund portfolio structuring, retirement SWP planning, and family folio reviews across Surat and NRI households."
      },
      {
        name: "Client Servicing & Operations Lead [Placeholder]",
        role: "Investor Onboarding & Folio Support",
        credentials: "KYC, CAMS / KFintech & Compliance Desk",
        bio: "Assists investors with digital KYC verification, NRE/NRO and HUF documentation, mandate registration, and periodic consolidated portfolio statements."
      },
      {
        name: "Investor Relations Associate [Placeholder]",
        role: "SIP Tracking & Client Coordination",
        credentials: "Customer Support Desk",
        bio: "Coordinates review appointments, assists with routine service requests, and ensures smooth communication in English, Hindi, and Gujarati."
      }
    ],
    officeDetails: {
      heading: "Surat Office",
      firm: "Dalal Investments",
      proprietor: "Uday Ashokbhai Dalal • ARN-6217",
      address:
        "304, Shivalik Business Center, Ring Road, Surat – 395002, Gujarat, India [Placeholder Address]",
      phone: "+91 98980 65499",
      email: "connect@dalalinvestments.in [Placeholder Email]",
      hours: "Monday – Saturday • 10:00 AM – 7:00 PM IST"
    },
    faqEyebrow: "Frequently Asked Questions",
    faqHeadingStart: "Common Questions From ",
    faqHeadingItalic: "Investors",
    faqs: [
      {
        q: "Is my money deposited with Dalal Investments?",
        a: "No, never. 100% of your investment goes directly from your bank account to the respective Asset Management Company (AMC) such as SBI, HDFC, ICICI Prudential, Nippon India, etc., and units are allotted strictly in your own name and PAN."
      },
      {
        q: "How is Dalal Investments compensated for its services?",
        a: "As an AMFI-Registered Mutual Fund Distributor (ARN-6217), we distribute Regular Plans of mutual funds and receive trail commissions directly from the Asset Management Companies (AMCs). We do not charge investors any separate consultation, onboarding, or advisory fee."
      },
      {
        q: "Can you review mutual funds I already bought elsewhere or on DIY apps?",
        a: "Yes. You can book a 15-minute portfolio checkup with us. We review your existing folios for scheme overlap, asset allocation drift, and goal alignment with zero obligation."
      },
      {
        q: "What is the minimum amount needed to start a SIP?",
        a: "You can begin a disciplined monthly SIP starting from ₹1,000 to ₹5,000 per month depending on your goal horizon and chosen mutual fund scheme."
      },
      {
        q: "Do you assist NRIs and HUF accounts?",
        a: "Yes. We assist NRIs (NRE and NRO accounts), Hindu Undivided Families (HUFs), minor accounts, and senior citizens with end-to-end KYC, FATCA, and transaction support."
      }
    ],
    ctaTitleStart: "Ready to organize your family's ",
    ctaTitleItalic: "mutual fund roadmap?",
    ctaSub:
      "Schedule a 15-minute introductory call or send a quick message on WhatsApp.",
    ctaPrimary: "Book a 15-Min Checkup",
    ctaSecondary: "Chat on WhatsApp",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate advisory fee, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "हमारे बारे में",
    headlineStart: "पीढ़ियों की संपत्ति के लिए ",
    headlineItalic: "विश्वसनीय मार्गदर्शन",
    subheadline:
      "दलाल इन्वेस्टमेंट्स सूरत, गुजरात स्थित एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूशन प्रैक्टिस है—जो व्यक्तिगत जिम्मेदारी, सरल भाषा और दीर्घकालिक अनुशासन पर आधारित है।",
    credentialLine:
      "AMFI पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217)  •  सूरत, गुजरात  •  English, हिंदी और ગુજરાતી",
    founderSectionEyebrow: "संस्थापक का संदेश",
    founderName: "उदय अशोकभाई दलाल",
    founderRole: "संस्थापक और प्रमुख म्यूचुअल फंड डिस्ट्रीब्यूटर",
    founderCredentials: "AMFI ARN-6217 • सूरत, भारत",
    founderQuote:
      "“सफल म्यूचुअल फंड निवेश बाजार की भविष्यवाणी करने से नहीं आता। यह आपके परिवार की समय-सीमा के अनुरूप सही फंड चुनने और बाजार के उतार-चढ़ाव में धैर्य बनाए रखने से आता है।”",
    storyParagraphs: [
      "दलाल इन्वेस्टमेंट्स की स्थापना सूरत में एक सरल उद्देश्य के साथ की गई थी: परिवारों, नौकरीपेशा पेशेवरों, व्यापारियों और NRIs को बिना किसी उलझन या दबाव के अपने म्यूचुअल फंड निवेश को व्यवस्थित करने के लिए एक विश्वसनीय मंच प्रदान करना।",
      "हमने देखा है कि अधिकांश परिवार निवेश में इसलिए पीछे नहीं रहते क्योंकि उनके पास विकल्पों की कमी है, बल्कि बिखरे हुए फोलियो, दोहराव वाली स्कीमों और बाजार के उतार-चढ़ाव में भावनात्मक निर्णयों के कारण उलझन में रहते हैं।",
      "एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) के रूप में हमारी भूमिका आपके परिवार के पोर्टफोलियो में स्पष्टता और निरंतरता लाना है—चाहे वह बच्चों की शिक्षा के लिए SIP शुरू करना हो या रिटायरमेंट के लिए नियमित मासिक SWP कैशफ्लो तैयार करना हो।"
    ],
    principlesEyebrow: "हमारे सिद्धांत",
    principlesHeadingStart: "तीन सिद्धांत जो ",
    principlesHeadingItalic: "हमारा मार्गदर्शन करते हैं",
    principles: [
      {
        num: "I",
        title: "100% सीधा फोलियो स्वामित्व",
        desc: "आपका पैसा कभी हमारे पास नहीं आता। प्रत्येक रुपया सीधे आपके बैंक खाते से एसेट मैनेजमेंट कंपनी (AMC) में जाता है और यूनिट्स आपके अपने नाम और PAN पर रहती हैं।"
      },
      {
        num: "II",
        title: "अनुमान के बजाय अनुशासित प्रक्रिया",
        desc: "पिछले वर्ष के शीर्ष फंड के पीछे भागने के बजाय हम प्रत्येक SIP और निवेश को आपके लक्ष्य की समय-सीमा और जोखिम क्षमता से जोड़ते हैं।"
      },
      {
        num: "III",
        title: "पीढ़ियों तक निरंतरता",
        desc: "हम पारिवारिक स्तर पर सुव्यवस्थित रिकॉर्ड रखते हैं, नॉमिनेशन तथा HUF/NRI अनुपालन में मदद करते हैं और सुनिश्चित करते हैं कि परिवार को निवेश की पूरी समझ रहे।"
      }
    ],
    whoWeServeEyebrow: "हम किनकी सेवा करते हैं",
    whoWeServeHeadingStart: "हर जीवन पड़ाव के लिए ",
    whoWeServeHeadingItalic: "म्यूचुअल फंड सहायता",
    clientTracks: [
      {
        num: "01",
        title: "नौकरीपेशा पेशेवर और युवा परिवार",
        desc: "करियर की प्रगति, बच्चों की शिक्षा और दीर्घकालिक आर्थिक स्वतंत्रता के लिए व्यवस्थित मासिक SIP और वार्षिक स्टेप-अप योजनाएं।"
      },
      {
        num: "02",
        title: "व्यापारी वर्ग और HUF संस्थाएं",
        desc: "लिक्विड, डेट, हाइब्रिड और इक्विटी म्यूचुअल फंड श्रेणियों में अतिरिक्त पूंजी का अनुशासित निवेश।"
      },
      {
        num: "03",
        title: "रिटायर्ड और वरिष्ठ नागरिक",
        desc: "नियमित मासिक घरेलू आय के लिए रिटायरमेंट पूंजी को टैक्स-कुशल सिस्टमैटिक विड्रॉल प्लान (SWP) में व्यवस्थित करना।"
      },
      {
        num: "04",
        title: "अनिवासी भारतीय (NRIs)",
        desc: "NRE और NRO म्यूचुअल फंड फोलियो, FATCA घोषणा, KYC अपडेट और भारत स्थित परिवार के साथ समन्वय के लिए संपूर्ण सहायता।"
      }
    ],
    comparisonEyebrow: "पारदर्शिता",
    comparisonHeadingStart: "म्यूचुअल फंड डिस्ट्रीब्यूटर बनाम ",
    comparisonHeadingItalic: "DIY ऐप्स",
    comparisonSub:
      "ऐप्स पर डायरेक्ट प्लान में डिस्ट्रीब्यूटर कमीशन नहीं होता, जबकि AMFI-पंजीकृत डिस्ट्रीब्यूटर के माध्यम से रेगुलर प्लान में निरंतर मार्गदर्शन, फोलियो सेवा और व्यवहारिक अनुशासन शामिल रहता है।",
    comparisonRows: [
      {
        aspect: "स्कीम चयन और लक्ष्य मैपिंग",
        mfd: "पिछले वर्ष के शीर्ष रिटर्न के पीछे भागने के बजाय आपकी समय-सीमा और जोखिम क्षमता के अनुरूप चयन।",
        diy: "1,500+ स्कीमों की लंबी सूची जिन्हें अक्सर केवल अल्पकालिक रेटिंग देखकर चुना जाता है।"
      },
      {
        aspect: "बाजार गिरावट के दौरान व्यवहार",
        mfd: "बाजार में घबराहट के समय शांत मार्गदर्शन और SIP निरंतरता बनाए रखने में सहयोग।",
        diy: "बाजार गिरने पर एक क्लिक में निकासी की सुविधा जिससे स्थायी नुकसान हो सकता है।"
      },
      {
        aspect: "पारिवारिक फोलियो और दस्तावेज़ सहायता",
        mfd: "KYC संशोधन, नॉमिनी अपडेट, माइनर-टू-मेजर प्रक्रिया और HUF/NRI दस्तावेजों में सीधा सहयोग।",
        diy: "स्वचालित टिकट सिस्टम और स्वयं सहायता की बाध्यता।"
      },
      {
        aspect: "पारदर्शी शुल्क व्यवस्था",
        mfd: "रेगुलर प्लान के तहत AMC द्वारा ट्रेल कमीशन दिया जाता है; आपसे कोई अलग शुल्क नहीं लिया जाता।",
        diy: "कम एक्सपेंस रेशियो लेकिन कोई व्यक्तिगत मार्गदर्शन उपलब्ध नहीं।"
      }
    ],
    teamEyebrow: "टीम और कार्यालय",
    teamHeadingStart: "हमारी टीम और ",
    teamHeadingItalic: "सूरत कार्यालय",
    teamMembers: [
      {
        name: "उदय अशोकभाई दलाल",
        role: "संस्थापक और प्रमुख म्यूचुअल फंड डिस्ट्रीब्यूटर",
        credentials: "AMFI पंजीकृत • ARN-6217",
        bio: "सूरत और NRI परिवारों के लिए निवेशक संबंध, लक्ष्य-आधारित पोर्टफोलियो संरचना, रिटायरमेंट SWP प्लानिंग और फोलियो समीक्षा का नेतृत्व करते हैं।"
      },
      {
        name: "क्लाइंट सर्विसिंग और ऑपरेशंस लीड [प्लेसहोल्डर]",
        role: "निवेशक ऑनबोर्डिंग और फोलियो सहायता",
        credentials: "KYC, CAMS / KFintech और अनुपालन डेस्क",
        bio: "डिजिटल KYC सत्यापन, NRE/NRO और HUF दस्तावेजीकरण, मैंडेट पंजीकरण और समेकित पोर्टफोलियो विवरण में सहायता करते हैं।"
      },
      {
        name: "इन्वेस्टर रिलेशंस एसोसिएट [प्लेसहोल्डर]",
        role: "SIP ट्रैकिंग और क्लाइंट समन्वय",
        credentials: "ग्राहक सहायता डेस्क",
        bio: "समीक्षा अपॉइंटमेंट समन्वय, नियमित सेवा अनुरोध और अंग्रेजी, हिंदी व गुजराती में सुगम संवाद सुनिश्चित करते हैं।"
      }
    ],
    officeDetails: {
      heading: "सूरत कार्यालय",
      firm: "Dalal Investments",
      proprietor: "उदय अशोकभाई दलाल • ARN-6217",
      address:
        "304, शिवालिक बिज़नेस सेंटर, रिंग रोड, सूरत – 395002, गुजरात, भारत [प्लेसहोल्डर पता]",
      phone: "+91 98980 65499",
      email: "connect@dalalinvestments.in [प्लेसहोल्डर ईमेल]",
      hours: "सोमवार – शनिवार • सुबह 10:00 – शाम 7:00 IST"
    },
    faqEyebrow: "अक्सर पूछे जाने वाले प्रश्न",
    faqHeadingStart: "निवेशकों के ",
    faqHeadingItalic: "सामान्य प्रश्न",
    faqs: [
      {
        q: "क्या मेरा पैसा दलाल इन्वेस्टमेंट्स के पास जमा होता है?",
        a: "नहीं, कभी नहीं। आपका 100% निवेश सीधे आपके बैंक खाते से संबंधित एसेट मैनेजमेंट कंपनी (जैसे SBI, HDFC, ICICI Prudential, Nippon India आदि) में जाता है और यूनिट्स सीधे आपके नाम और PAN पर आवंटित होती हैं।"
      },
      {
        q: "दलाल इन्वेस्टमेंट्स को अपनी सेवाओं के लिए पारिश्रमिक कैसे मिलता है?",
        a: "एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) के रूप में हम म्यूचुअल फंड के रेगुलर प्लान वितरित करते हैं और सीधे AMC से ट्रेल कमीशन प्राप्त करते हैं। हम निवेशकों से कोई अलग परामर्श या सेवा शुल्क नहीं लेते हैं।"
      },
      {
        q: "क्या आप उन म्यूचुअल फंड्स की समीक्षा कर सकते हैं जो मैंने कहीं और या ऐप्स पर खरीदे हैं?",
        a: "जी हां। आप हमारे साथ 15-मिनट पोर्टफोलियो चेकअप बुक कर सकते हैं। हम बिना किसी बाध्यता के आपके मौजूदा फोलियो की समीक्षा करते हैं।"
      },
      {
        q: "SIP शुरू करने के लिए न्यूनतम कितनी राशि आवश्यक है?",
        a: "आप अपने लक्ष्य और चुनी गई स्कीम के अनुसार ₹1,000 से ₹5,000 प्रति माह से अनुशासित SIP शुरू कर सकते हैं।"
      },
      {
        q: "क्या आप NRIs और HUF खातों में सहायता करते हैं?",
        a: "जी हां। हम NRIs (NRE और NRO खाते), HUF, माइनर अकाउंट और वरिष्ठ नागरिकों को संपूर्ण KYC, FATCA और लेनदेन सहायता प्रदान करते हैं।"
      }
    ],
    ctaTitleStart: "क्या आप अपने परिवार के ",
    ctaTitleItalic: "म्यूचुअल फंड रोडमैप को व्यवस्थित करने के लिए तैयार हैं?",
    ctaSub:
      "15-मिनट प्रारंभिक चर्चा बुक करें या WhatsApp पर संदेश भेजें।",
    ctaPrimary: "15-मिनट चेकअप बुक करें",
    ctaSecondary: "WhatsApp पर बात करें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। पिछला प्रदर्शन भविष्य के रिटर्न की गारंटी नहीं है। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और AMC से कमीशन प्राप्त करता है।"
  },
  gu: {
    eyebrow: "અમારા વિશે",
    headlineStart: "પેઢીઓની સંપત્તિ માટે ",
    headlineItalic: "વિશ્વસનીય માર્ગદર્શન",
    subheadline:
      "દલાલ ઇન્વેસ્ટમેન્ટ્સ સુરત, ગુજરાત સ્થિત AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન પ્રેક્ટિસ છે—જે વ્યક્તિગત જવાબદારી, સરળ ભાષા અને લાંબા ગાળાની શિસ્ત પર આધારિત છે.",
    credentialLine:
      "AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217)  •  સુરત, ગુજરાત  •  English, हिंदी અને ગુજરાતી",
    founderSectionEyebrow: "સ્થાપકનો સંદેશ",
    founderName: "ઉદય અશોકભાઈ દલાલ",
    founderRole: "સ્થાપક અને મુખ્ય મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
    founderCredentials: "AMFI ARN-6217 • સુરત, ભારત",
    founderQuote:
      "“સફળ મ્યુચ્યુઅલ ફંડ રોકાણ બજારની આગાહી કરવાથી નથી આવતું. તે તમારા પરિવારની સમયમર્યાદા મુજબ યોગ્ય ફંડ પસંદ કરવાથી અને બજારની વધઘટમાં ધીરજ જાળવી રાખવાથી આવે છે.”",
    storyParagraphs: [
      "દલાલ ઇન્વેસ્ટમેન્ટ્સની સ્થાપના સુરતમાં એક સરળ હેતુ સાથે કરવામાં આવી હતી: પરિવારો, નોકરિયાત પ્રોફેશનલ્સ, બિઝનેસ ઓનર્સ અને NRIs ને કોઈપણ ગૂંચવણ કે દબાણ વગર તેમના મ્યુચ્યુઅલ ફંડ રોકાણને સુવ્યવસ્થિત કરવા માટે એક વિશ્વસનીય સ્થળ પૂરું પાડવું.",
      "અમે જોયું છે કે મોટાભાગના પરિવારો રોકાણમાં વિકલ્પોના અભાવે નહીં, પરંતુ અલગ-અલગ ફોલિયો, ઓવરલેપ થતી સ્કીમ્સ અને બજારની વધઘટમાં ભાવનાત્મક નિર્ણયોના કારણે મૂંઝવણ અનુભવે છે.",
      "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) તરીકે અમારી ભૂમિકા તમારા પરિવારના પોર્ટફોલિયોમાં સ્પષ્ટતા અને સાતત્ય લાવવાની છે—પછી ભલે તે બાળકના શિક્ષણ માટે SIP શરૂ કરવાની હોય કે નિવૃત્તિ માટે નિયમિત માસિક SWP કેશફ્લો ગોઠવવાનો હોય."
    ],
    principlesEyebrow: "અમારા સિદ્ધાંતો",
    principlesHeadingStart: "ત્રણ સિદ્ધાંતો જે ",
    principlesHeadingItalic: "અમારું માર્ગદર્શન કરે છે",
    principles: [
      {
        num: "I",
        title: "100% સીધું ફોલિયો માલિકીપણું",
        desc: "તમારા પૈસા ક્યારેય અમારી પાસે આવતા નથી. દરેક રૂપિયો સીધો તમારા બેંક ખાતામાંથી એસેટ મેનેજમેન્ટ કંપની (AMC) માં જાય છે અને યુનિટ્સ તમારા પોતાના નામ અને PAN પર રહે છે."
      },
      {
        num: "II",
        title: "અનુમાન કરતાં શિસ્તબદ્ધ પ્રક્રિયા",
        desc: "ગયા વર્ષના ટોપ-પર્ફોર્મિંગ ફંડ પાછળ દોડવાને બદલે અમે દરેક SIP અને રોકાણને તમારા ધ્યેયની સમયમર્યાદા અને જોખમ ક્ષમતા સાથે જોડીએ છીએ."
      },
      {
        num: "III",
        title: "પેઢીઓ સુધી સાતત્ય",
        desc: "અમે પારિવારિક સ્તરે સુવ્યવસ્થિત રેકોર્ડ રાખીએ છીએ, નોમિનેશન તથા HUF/NRI અનુપાલનમાં મદદ કરીએ છીએ અને ખાતરી કરીએ છીએ કે પરિવારને રોકાણની પૂરી સમજ રહે."
      }
    ],
    whoWeServeEyebrow: "અમે કોની સેવા કરીએ છીએ",
    whoWeServeHeadingStart: "જીવનના દરેક તબક્કા માટે ",
    whoWeServeHeadingItalic: "મ્યુચ્યુઅલ ફંડ સહાય",
    clientTracks: [
      {
        num: "01",
        title: "નોકરિયાત પ્રોફેશનલ્સ અને યુવા પરિવારો",
        desc: "કારકિર્દીની પ્રગતિ, બાળકોના શિક્ષણ અને લાંબા ગાળાની આર્થિક સ્વતંત્રતા માટે સુવ્યવસ્થિત માસિક SIP અને વાર્ષિક સ્ટેપ-અપ યોજનાઓ."
      },
      {
        num: "02",
        title: "બિઝનેસ ઓનર્સ અને HUF સંસ્થાઓ",
        desc: "લિક્વિડ, ડેટ, હાઇબ્રिड અને ઇક્વિટી મ્યુચ્યુઅલ ફંડ શ્રેણીઓમાં વધારાની મૂડીનું શિસ્તબદ્ધ રોકાણ."
      },
      {
        num: "03",
        title: "નિવૃત્ત અને સિનિયર સિટિઝન્સ",
        desc: "નિયમિત માસિક ઘરેલું આવક માટે નિવૃત્તિ ભંડોળને ટેક્સ-કાર્યક્ષમ સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) માં ગોઠવવું."
      },
      {
        num: "04",
        title: "બિન-નિવાસી ભારતીયો (NRIs)",
        desc: "NRE અને NRO મ્યુચ્યુઅલ ફંડ ફોલિયો, FATCA ડિક્લેરેશન, KYC અપડેટ અને ભારત સ્થિત પરિવાર સાથે સંકલન માટે સંપૂર્ણ સહાય."
      }
    ],
    comparisonEyebrow: "પારદર્શિતા",
    comparisonHeadingStart: "મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર વિરુદ્ધ ",
    comparisonHeadingItalic: "DIY એપ્સ",
    comparisonSub:
      "એપ્સ પર ડાયરેક્ટ પ્લાનમાં ડિસ્ટ્રિબ્યુટર કમિશન હોતું નથી, જ્યારે AMFI-રજિસ્ટર્ડ ડિસ્ટ્રિબ્યુટર દ્વારા રેગ્યુલર પ્લાનમાં સતત માર્ગદર્શન, ફોલિયો સર્વિસ અને શિસ્ત સામેલ હોય છે.",
    comparisonRows: [
      {
        aspect: "સ્કીમ પસંદગી અને ધ્યેય મેપિંગ",
        mfd: "ગયા વર્ષના ટોપ રિટર્ન પાછળ દોડવાને બદલે તમારી સમયમર્યાદા અને જોખમ ક્ષમતા મુજબ પસંદગી.",
        diy: "1,500+ સ્કીમ્સની લાંબી યાદી જે મોટાભાગે ટૂંકા ગાળાના રેટિંગ જોઈને પસંદ થાય છે."
      },
      {
        aspect: "બજાર ઘટાડા દરમિયાન વર્તન",
        mfd: "બજારમાં ગભરાટના સમયે શાંત માર્ગદર્શન અને SIP ચાલુ રાખવામાં સહયોગ.",
        diy: "બજાર ઘટે ત્યારે એક ક્લિકમાં ઉપાડની સુવિધા જે કાયમી નુકસાન કરાવી શકે છે."
      },
      {
        aspect: "ફેમિલી ફોલિયો અને દસ્તાવેજ સહાય",
        mfd: "KYC સુધારા, નોમિની અપડેટ, માઈનોર-ટુ-મેજર પ્રક્રિયા અને HUF/NRI દસ્તાવેજોમાં સીધો સહયોગ.",
        diy: "ઓટોમેટેડ ટિકિટ સિસ્ટમ અને જાતે ઉકેલ લાવવાની ફરજ."
      },
      {
        aspect: "પારદર્શક કમિશન વ્યવસ્થા",
        mfd: "રેગ્યુલર પ્લાન હેઠળ AMC દ્વારા ટ્રેલ કમિશન ચૂકવાય છે; તમારી પાસેથી કોઈ અલગ ફી લેવાતી નથી.",
        diy: "ઓછો એક્સપેન્સ રેશિયો પરંતુ કોઈ વ્યક્તિગત માર્ગદર્શન ઉપલબ્ધ નથી."
      }
    ],
    teamEyebrow: "ટીમ અને ઓફિસ",
    teamHeadingStart: "અમારી ટીમ અને ",
    teamHeadingItalic: "સુરત ઓફિસ",
    teamMembers: [
      {
        name: "ઉદય અશોકભાઈ દલાલ",
        role: "સ્થાપક અને મુખ્ય મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
        credentials: "AMFI રજિસ્ટર્ડ • ARN-6217",
        bio: "સુરત અને NRI પરિવારો માટે રોકાણકાર સંબંધો, ધ્યેય-આધારિત પોર્ટફોલિયો રચના, રિટાયરમેન્ટ SWP પ્લાનિંગ અને ફોલિયો રિવ્યુનું નેતૃત્વ કરે છે."
      },
      {
        name: "ક્લાયન્ટ સર્વિસિંગ અને ઓપરેશન્સ લીડ [પ્લેસહોલ્ડર]",
        role: "ઇન્વેસ્ટર ઓનબોર્ડિંગ અને ફોલિયો સપોર્ટ",
        credentials: "KYC, CAMS / KFintech અને અનુપાલન ડેસ્ક",
        bio: "ડિજિટલ KYC ચકાસણી, NRE/NRO અને HUF દસ્તાવેજીકરણ, મેન્ડેટ રજિસ્ટ્રેશન અને પોર્ટફોલિયો સ્ટેટમેન્ટ્સમાં મદદ કરે છે."
      },
      {
        name: "ઇન્વેસ્ટર રિલેશન્સ એસોસિયેટ [પ્લેસહોલ્ડર]",
        role: "SIP ટ્રેકિંગ અને ક્લાયન્ટ સંકલન",
        credentials: "ગ્રાહક સહાય ડેસ્ક",
        bio: "રિવ્યુ એપોઇન્ટમેન્ટ સંકલન, નિયમિત સર્વિસ વિનંતીઓ અને અંગ્રેજી, હિન્દી તથા ગુજરાતીમાં સરળ સંવાદ સુનિશ્ચિત કરે છે."
      }
    ],
    officeDetails: {
      heading: "સુરત ઓફિસ",
      firm: "Dalal Investments",
      proprietor: "ઉદય અશોકભાઈ દલાલ • ARN-6217",
      address:
        "304, શિવાલિક બિઝનેસ સેન્ટર, રિંગ રોડ, સુરત – 395002, ગુજરાત, ભારત [પ્લેસહોલ્ડર સરનામું]",
      phone: "+91 98980 65499",
      email: "connect@dalalinvestments.in [પ્લેસહોલ્ડર ઈમેલ]",
      hours: "સોમવાર – શનિવાર • સવારે 10:00 – સાંજે 7:00 IST"
    },
    faqEyebrow: "વારંવાર પૂછાતા પ્રશ્નો",
    faqHeadingStart: "રોકાણકારોના ",
    faqHeadingItalic: "સામાન્ય પ્રશ્નો",
    faqs: [
      {
        q: "શું મારા પૈસા દલાલ ઇન્વેસ્ટમેન્ટ્સ પાસે જમા થાય છે?",
        a: "ના, ક્યારેય નહીં. તમારું 100% રોકાણ સીધું તમારા બેંક ખાતામાંથી સંબંધિત એસેટ મેનેજમેન્ટ કંપની (જેમ કે SBI, HDFC, ICICI Prudential, Nippon India વગેરે) માં જાય છે અને યુનિટ્સ સીધા તમારા નામ અને PAN પર ફાળવવામાં આવે છે."
      },
      {
        q: "દલાલ ઇન્વેસ્ટમેન્ટ્સને તેની સેવાઓ માટે વળતર કેવી રીતે મળે છે?",
        a: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) તરીકે અમે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરીએ છીએ અને સીધા AMC પાસેથી ટ્રેલ કમિશન મેળવીએ છીએ. અમે રોકાણકારો પાસેથી કોઈ અલગ ફી લેતા નથી."
      },
      {
        q: "શું તમે મેં અન્ય જગ્યાએ કે એપ્સ પર ખરીદેલા મ્યુચ્યુઅલ ફંડ્સની સમીક્ષા કરી શકો છો?",
        a: "હા. તમે અમારી સાથે 15-મિનિટ પોર્ટફોલિયો ચેકઅપ બુક કરી શકો છો. અમે કોઈપણ બંધન વગર તમારા વર્તમાન ફોલિયોની સમીક્ષા કરીએ છીએ."
      },
      {
        q: "SIP શરૂ કરવા માટે ન્યૂનતમ કેટલી રકમ જરૂરી છે?",
        a: "તમે તમારા ધ્યેય અને પસંદ કરેલી સ્કીમ મુજબ ₹1,000 થી ₹5,000 પ્રતિ માસથી શિસ્તબદ્ધ SIP શરૂ કરી શકો છો."
      },
      {
        q: "શું તમે NRIs અને HUF ખાતાઓમાં મદદ કરો છો?",
        a: "હા. અમે NRIs (NRE અને NRO ખાતા), HUF, માઈનોર એકાઉન્ટ અને સિનિયર સિટિઝન્સને સંપૂર્ણ KYC, FATCA અને વ્યવહાર સહાય પૂરી પાડીએ છીએ."
      }
    ],
    ctaTitleStart: "શું તમે તમારા પરિવારના ",
    ctaTitleItalic: "મ્યુચ્યુઅલ ફંડ રોડમેપને વ્યવસ્થિત કરવા માટે તૈયાર છો?",
    ctaSub:
      "15-મિનિટ પ્રારંભિક ચર્ચા બુક કરો અથવા WhatsApp પર મેસેજ મોકલો.",
    ctaPrimary: "15-મિનિટ ચેકઅપ બુક કરો",
    ctaSecondary: "WhatsApp પર વાત કરો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. ભૂતકાળનું પ્રદર્શન ભવિષ્યના વળતરની ખાતરી નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે."
  }
};

const AboutUs = () => {
  const [lang, setLang] = useState("en");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const t = COPY[lang] || COPY.en;

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited the Dalal Investments website and would like to connect."
  )}`;

  return (
    <div className="mayfair-about min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-hidden transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-about {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-about .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-about .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>

      <PublicNavbar lang={lang} setLang={setLang} />

      <main className="flex-1 w-full">
        {/* ================================================================= */}
        {/* 1. CLEAN EDITORIAL HEADER (NO BOXED METRICS STRIP)                */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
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

            <p className="mt-5 font-sans text-sm sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
              {t.subheadline}
            </p>

            {/* Quiet Unboxed Credential Byline */}
            <div className="mt-8 pt-5 border-t border-slate-200/80 dark:border-white/10">
              <p className="font-sans text-xs sm:text-[13px] font-medium text-slate-500 dark:text-zinc-400 tracking-wide">
                {t.credentialLine}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. FOUNDER'S LETTER & FIRM STORY (UNBOXED EDITORIAL ESSAY)        */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              {/* Left 4 Cols: Founder Identity & Crest (Unboxed) */}
              <div className="lg:col-span-4 lg:sticky lg:top-24">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-5">
                  {t.founderSectionEyebrow}
                </span>

                <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                  <img
                    src={Logo}
                    alt="Dalal Investments"
                    className="h-14 sm:h-16 lg:h-20 w-auto object-contain shrink-0"
                  />
                  <div className="lg:mt-4">
                    <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                      {t.founderName}
                    </h2>
                    <p className="font-sans text-xs sm:text-sm font-medium text-slate-600 dark:text-zinc-400 mt-0.5">
                      {t.founderRole}
                    </p>
                    <p className="font-sans text-xs font-semibold text-amber-800 dark:text-amber-300 mt-1.5">
                      {t.founderCredentials}
                    </p>
                  </div>
                </div>

                <div className="hidden lg:block w-12 h-px bg-slate-300 dark:bg-white/15 my-6" />

                <div className="mt-6 lg:mt-0 flex flex-wrap lg:flex-col items-start gap-3">
                  <Link
                    to="/consult"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs font-semibold transition-colors"
                  >
                    <CalendarCheck size={14} />
                    <span>{t.ctaPrimary}</span>
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-1 py-1.5 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <PhoneCall size={13} />
                    <span>{t.ctaSecondary}</span>
                  </a>
                </div>
              </div>

              {/* Right 8 Cols: Narrative Essay & Integrated Pull-Quote */}
              <div className="lg:col-span-8 space-y-6">
                <blockquote className="font-serif italic font-normal text-xl sm:text-2xl lg:text-[1.65rem] text-slate-900 dark:text-slate-100 leading-relaxed pb-6 border-b border-slate-200/80 dark:border-white/10">
                  {t.founderQuote}
                </blockquote>

                <div className="space-y-4 pt-1">
                  {t.storyParagraphs.map((para, i) => (
                    <p
                      key={i}
                      className="font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. GUIDING PRINCIPLES (3 UNBOXED EDITORIAL COLUMNS)               */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-2">
                {t.principlesEyebrow}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                {t.principlesHeadingStart}
                {t.principlesHeadingItalic}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-slate-200 dark:border-white/10 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/10">
              {t.principles.map((item, idx) => (
                <div
                  key={item.num}
                  className={`py-6 sm:py-8 ${
                    idx === 0
                      ? "md:pr-8 lg:pr-10"
                      : idx === 1
                      ? "md:px-8 lg:px-10"
                      : "md:pl-8 lg:pl-10"
                  }`}
                >
                  <span className="font-serif italic font-normal text-base text-amber-700 dark:text-amber-400 block mb-3">
                    {item.num}.
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. WHO WE SERVE (2x2 ARCHITECTURAL INDEX)                         */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-2xl mb-8 sm:mb-12">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-2">
                {t.whoWeServeEyebrow}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                {t.whoWeServeHeadingStart}
                {t.whoWeServeHeadingItalic}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-slate-200 dark:border-white/10">
              {t.clientTracks.map((track, idx) => (
                <div
                  key={track.num}
                  className={`py-6 sm:py-8 border-b border-slate-200 dark:border-white/10 ${
                    idx % 2 === 0
                      ? "md:pr-8 lg:pr-12 md:border-r md:border-slate-200 md:dark:border-white/10"
                      : "md:pl-8 lg:pl-12"
                  }`}
                >
                  <span className="font-sans text-xs font-semibold tracking-wider text-amber-700 dark:text-amber-400 block mb-2.5">
                    {track.num}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {track.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. MFD VS DIY APPS COMPARISON                                     */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-3xl mb-8 sm:mb-10">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-2">
                {t.comparisonEyebrow}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                {t.comparisonHeadingStart}
                {t.comparisonHeadingItalic}
              </h2>
              <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {t.comparisonSub}
              </p>
            </div>

            <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#111318] divide-y divide-slate-200 dark:divide-white/10">
              {t.comparisonRows.map((row, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start"
                >
                  <div className="lg:col-span-3">
                    <span className="font-serif text-base sm:text-lg text-slate-950 dark:text-white">
                      {row.aspect}
                    </span>
                  </div>

                  <div className="lg:col-span-5 flex items-start gap-2.5">
                    <CheckCircle2
                      size={16}
                      className="text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                    />
                    <div>
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block mb-0.5">
                        Dalal Investments (Regular Plan)
                      </span>
                      <p className="font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                        {row.mfd}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-slate-100 lg:dark:border-white/10 lg:pl-5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 block mb-0.5">
                      Self-Service / DIY Apps
                    </span>
                    <p className="font-sans text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                      {row.diy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 6. TEAM & SURAT OFFICE LOCATION                                   */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="mb-8 sm:mb-10">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-2">
                {t.teamEyebrow}
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                {t.teamHeadingStart}
                {t.teamHeadingItalic}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left 8 Cols: Team Roster */}
              <div className="lg:col-span-8 divide-y divide-slate-200 dark:divide-white/10 border-t border-b border-slate-200 dark:border-white/10">
                {t.teamMembers.map((member, idx) => (
                  <div key={idx} className="py-5 sm:py-6">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl text-slate-950 dark:text-white">
                          {member.name}
                        </h3>
                        <p className="font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400 mt-0.5">
                          {member.role}
                        </p>
                      </div>
                      <span className="font-sans text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                        {member.credentials}
                      </span>
                    </div>
                    <p className="mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                ))}
              </div>

              {/* Right 4 Cols: Office Ledger */}
              <div className="lg:col-span-4 p-6 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 space-y-4">
                <div>
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500 block mb-1">
                    {t.officeDetails.heading}
                  </span>
                  <p className="font-serif text-xl text-slate-950 dark:text-white">
                    Dalal Investments
                  </p>
                  <p className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400 mt-0.5">
                    {t.officeDetails.proprietor}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-3 font-sans text-xs sm:text-sm text-slate-700 dark:text-zinc-300">
                  <div className="flex items-start gap-2.5">
                    <MapPin
                      size={16}
                      className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
                    />
                    <span className="leading-relaxed">
                      {t.officeDetails.address}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <PhoneCall
                      size={15}
                      className="text-emerald-700 dark:text-emerald-400 shrink-0"
                    />
                    <a
                      href="tel:+919898065499"
                      className="font-semibold hover:underline"
                    >
                      {t.officeDetails.phone}
                    </a>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Mail
                      size={15}
                      className="text-[#0F5288] dark:text-sky-400 shrink-0"
                    />
                    <span className="break-all">{t.officeDetails.email}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Clock
                      size={15}
                      className="text-slate-500 dark:text-zinc-400 shrink-0"
                    />
                    <span>{t.officeDetails.hours}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 7. INVESTOR FAQ ACCORDION & CLOSING STRIP                         */}
        {/* ================================================================= */}
        <section className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl mb-8 sm:mb-10">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-2">
              {t.faqEyebrow}
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
              {t.faqHeadingStart}
              {t.faqHeadingItalic}
            </h2>
          </div>

          <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10 max-w-4xl">
            {t.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="py-4 sm:py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-serif text-base sm:text-xl text-slate-950 dark:text-white group-hover:text-[#0F5288] dark:group-hover:text-amber-300 transition-colors">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-[#0F5288] dark:text-amber-400"
                          : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed pr-6">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Closing Consultation Callout */}
          <div className="mt-12 sm:mt-16 rounded-xl bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
            <div className="max-w-2xl">
              <h3 className="font-serif text-2xl sm:text-3xl text-white">
                {t.ctaTitleStart}
                {t.ctaTitleItalic}
              </h3>
              <p className="mt-2 font-sans text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t.ctaSub}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                to="/consult"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
              >
                <CalendarCheck size={16} />
                <span>{t.ctaPrimary}</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/blogs"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-sans text-xs sm:text-sm font-semibold transition-colors"
              >
                <BookOpen size={15} />
                <span>Investor Guides</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* SEBI / AMFI COMPLIANCE FOOTER                                     */}
      {/* ================================================================= */}
      <PublicFooter disclaimer={t.disclaimer} />

      <SeoHead
        title="About Uday Ashokbhai Dalal | AMFI Registered MFD (ARN-6217) • Dalal Investment"
        description={t.subheadline}
        canonicalUrl={`${window.location.origin}/about-us`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "AboutPage",
              name: "About Dalal Investment",
              description: t.subheadline,
              url: `${window.location.origin}/about-us`,
              inLanguage: lang,
              mainEntity: {
                "@type": "FinancialService",
                name: "Dalal Investment",
                telephone: "+91-98980-65499",
                founder: {
                  "@type": "Person",
                  name: "Uday Ashokbhai Dalal"
                },
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Surat",
                  addressRegion: "Gujarat",
                  addressCountry: "IN"
                }
              }
            },
            {
              "@type": "FAQPage",
              mainEntity: (t.faqs || []).map((faq) => ({
                "@type": "Question",
                name: faq.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.a
                }
              }))
            }
          ]
        }}
      />
    </div>
  );
};

export default AboutUs;