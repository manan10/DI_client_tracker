import React, { useState, useMemo } from "react";
import {
  Search,
  Send,
  ChevronDown,
  Copy,
  Check,
  ChevronsUpDown
} from "lucide-react";
import { toast } from "sonner";

const OBJECTION_PLAYBOOK = [
  {
    id: "ath",
    category: "Market Timing",
    objection: {
      en: "“Markets are at an all-time high. Should I wait for a crash before investing?”",
      hi: "“बाजार अभी ऑल-टाइम हाई पर है। क्या मुझे गिरावट का इंतजार करना चाहिए?”",
      gu: "“બજાર અત્યારે ઓલ-ટાઈમ હાઈ પર છે. શું મારે ઘટાડાની રાહ જોવી જોઈએ?”"
    },
    reframe: {
      en: "An all-time high in a growing economy is normal, not a warning sign. Because India's GDP and corporate profits expand every year, stock indices naturally spend a large share of their time near record highs.",
      hi: "बढ़ती अर्थव्यवस्था में ऑल-टाइम हाई एक सामान्य बात है, खतरे की घंटी नहीं। चूंकि भारत की GDP और कंपनियों का मुनाफा हर साल बढ़ता है, इसलिए बाजार का नए शिखर पर रहना स्वाभाविक है।",
      gu: "વિકસતી અર્થવ્યવસ્થામાં ઓલ-ટાઈમ હાઈ એક સામાન્ય બાબત છે, ભયની નિશાની નથી. ભારતની GDP અને કંપનીઓનો નફો દર વર્ષે વધતો હોવાથી બજાર નવી ઊંચાઈએ રહે તે સ્વાભાવિક છે."
    },
    mathExample: {
      en: "Historically, Nifty 50 has touched fresh all-time highs in 18 out of the last 22 calendar years. Investors who waited in 2017, 2020, or 2023 for a 'big crash' ended up buying at 30–60% higher levels later while earning 3.5% in a savings account.",
      hi: "पिछले 22 वर्षों में से 18 वर्षों में Nifty 50 ने नया ऑल-टाइम हाई बनाया है। जो निवेशक 2017 या 2020 में बड़ी गिरावट का इंतजार करते रहे, उन्हें बाद में 30–60% ऊंचे स्तर पर निवेश करना पड़ा।",
      gu: "છેલ્લા ૨૨ વર્ષમાંથી ૧૮ વર્ષમાં Nifty 50 એ નવો ઓલ-ટાઈમ હાઈ બનાવ્યો છે. જે રોકાણકારો ૨૦૧૭ કે ૨૦૨૦ માં મોટા ઘટાડાની રાહ જોતા રહ્યા, તેમને પાછળથી ૩૦–૬૦% ઊંચા સ્તરે રોકાણ કરવું પડ્યું."
    },
    actionStep: {
      en: "Never pause monthly SIPs due to market levels. For large lumpsums, park the money in a Liquid/Arbitrage fund and stagger it into equity over 6 months via STP.",
      hi: "बाजार के स्तर को देखकर मासिक SIP कभी न रोकें। एकमुश्त बड़ी राशि के लिए लिक्विड/आर्बिट्राज फंड में पैसा रखकर 6 महीने के STP के जरिए निवेश करें।",
      gu: "બજારનું સ્તર જોઈને માસિક SIP ક્યારેય બંધ ન કરો. મોટી એકસાથે રકમ માટે લિક્વિડ/આર્બिट्राज ફંડમાં પૈસા મૂકી ૬ મહિનાના STP દ્વારા રોકાણ કરો."
    }
  },
  {
    id: "direct-vs-regular",
    category: "Fees & Value",
    objection: {
      en: "“Direct plans have a lower expense ratio. Why should I invest through a distributor?”",
      hi: "“डायरेक्ट प्लान में खर्च कम है। मैं डिस्ट्रीब्यूटर के माध्यम से निवेश क्यों करूं?”",
      gu: "“ડાયરેક્ટ પ્લાનમાં ખર્ચ ઓછો છે. મારે ડિસ્ટ્રિબ્યુટર દ્વારા રોકાણ શા માટે કરવું?”"
    },
    reframe: {
      en: "A Direct plan is like buying medicines without a doctor's prescription — you save the consultation fee, but you carry 100% of the risk of wrong fund selection, overlap, and panic selling during volatility.",
      hi: "डायरेक्ट प्लान बिना डॉक्टर की सलाह के दवाई लेने जैसा है — आप फीस तो बचा लेते हैं, लेकिन गलत फंड चुनने और गिरावट में घबराकर बेचने का पूरा जोखिम खुद उठाते हैं।",
      gu: "ડાયરેક્ટ પ્લાન ડૉક્ટરની સલાહ વગર દવા લેવા જેવું છે — તમે ફી તો બચાવો છો, પરંતુ ખોટું ફંડ પસંદ કરવાનું અને ઘટાડામાં ગભરાઈને વેચવાનું ૧૦૦% જોખમ જાતે લો છો."
    },
    mathExample: {
      en: "While a Direct plan saves ~0.75%–1.0% annually in TER, AMFI & behavioral studies consistently show that unguided DIY investors lose 4%–6% per year by chasing last year's top funds and stopping SIPs during corrections.",
      hi: "डायरेक्ट प्लान में सालाना ~0.75%–1.0% खर्च बचता है, लेकिन AMFI डेटा दिखाता है कि बिना सलाह निवेश करने वाले लोग गलत समय पर खरीदने-बेचने के कारण सालाना 4%–6% रिटर्न गंवा देते हैं।",
      gu: "ડાયરેક્ટ પ્લાનમાં વાર્ષિક ~૦.૭૫%–૧.૦% ખર્ચ બચે છે, પરંતુ AMFI ડેટા દર્શાવે છે કે માર્ગદર્શન વગર રોકાણ કરનારા લોકો ખોટા સમયે લે-વેચ કરીને વાર્ષિક ૪%–૬% વળતર ગુમાવે છે."
    },
    actionStep: {
      en: "With Dalal Investments, you get asset allocation aligned to your risk profile, annual portfolio rebalancing, tax-loss harvesting, and calm behavioral hand-holding across market cycles.",
      hi: "दलाल इन्वेस्टमेंट्स के साथ आपको सही एसेट एलोकेशन, वार्षिक पोर्टफोलियो री-बैलेंसिंग, टैक्स प्लानिंग और हर उतार-चढ़ाव में निरंतर मार्गदर्शन मिलता है।",
      gu: "દલાલ ઇન્વેસ્ટમેન્ટ્સ સાથે તમને યોગ્ય એસેટ એલોકેશન, વાર્ષિક પોર્ટફોલિયો રિ-બેલેન્સિંગ, ટેક્સ પ્લાનિંગ અને દરેક વધઘટમાં સતત માર્ગદર્શન મળે છે."
    }
  },
  {
    id: "pause-sip",
    category: "Volatility",
    objection: {
      en: "“My portfolio has been flat or down in the last 6–12 months. Let's pause my SIP.”",
      hi: "“पिछले 6–12 महीने से मेरा पोर्टफोलियो नीचे या स्थिर है। अभी SIP रोक देते हैं।”",
      gu: "“છેલ્લા ૬–૧૨ મહિનાથી મારો પોર્ટફોલિયો ડાઉન કે સ્થિર છે. અત્યારે SIP બંધ કરી દઈએ.”"
    },
    reframe: {
      en: "Short-term flat or negative periods are not a failure of your SIP — they are the exact accumulation phase where your future wealth is manufactured.",
      hi: "कम समय के लिए बाजार का स्थिर या नीचे रहना SIP की विफलता नहीं है — यही वह समय है जब आपके भविष्य के मुनाफे की असली नींव रखी जाती है।",
      gu: "ટૂંકા ગાળા માટે બજાર સ્થિર કે નીચું રહેવું એ SIP ની નિષ્ફળતા નથી — આ જ એ સમય છે જ્યારે તમારા ભવિષ્યના નફાનો સાચો પાયો નખાય છે."
    },
    mathExample: {
      en: "If your ₹20,000 SIP buys units at ₹100 NAV, you get 200 units. If the market corrects 20% to ₹80 NAV, the same ₹20,000 buys 250 units (+25% more). When the market eventually recovers to ₹110, those cheaper units generate disproportionate gains.",
      hi: "यदि आपकी ₹20,000 की SIP ₹100 NAV पर 200 यूनिट्स खरीदती है, तो 20% गिरावट (₹80 NAV) पर वही किस्त 250 यूनिट्स (+25% अधिक) खरीदती है, जो रिकवरी पर बड़ा मुनाफा देती हैं।",
      gu: "જો તમારી ₹૨૦,૦૦૦ ની SIP ₹૧૦૦ NAV પર ૨૦૦ યુનિટ્સ ખરીદે છે, તો ૨૦% ઘટાડા (₹૮૦ NAV) પર એ જ હપ્તો ૨૫૦ યુનિટ્સ (+૨૫% વધુ) ખરીદે છે, જે રિકવરી પર મોટો નફો આપે છે."
    },
    actionStep: {
      en: "Never stop an SIP during a red phase unless you have an urgent cash emergency. In fact, if you have surplus cash, adding a small top-up during dips accelerates recovery.",
      hi: "जब तक कोई बड़ी आर्थिक इमरजेंसी न हो, गिरावट में SIP कभी बंद न करें। यदि अतिरिक्त बचत हो, तो गिरावट में टॉप-अप करना रिकवरी को और तेज कर देता है।",
      gu: "જ્યાં સુધી કોઈ મોટી આર્થિક ઇમરજન્સી ન હોય, ઘટાડામાં SIP ક્યારેય બંધ ન કરો. જો વધારાની બચત હોય તો ઘટાડામાં ટોપ-અપ કરવાથી રિકવરી વધુ ઝડપી બને છે."
    }
  },
  {
    id: "fd-safe",
    category: "Safety & Tax",
    objection: {
      en: "“Bank FD is 100% safe and gives guaranteed interest without any market tension.”",
      hi: "“बैंक FD 100% सुरक्षित है और बिना किसी बाजार टेंशन के निश्चित ब्याज देती है।”",
      gu: "“બેંક FD ૧૦૦% સુરક્ષિત છે અને કોઈપણ બજાર ટેન્શન વગર ફિક્સ વ્યાજ આપે છે.”"
    },
    reframe: {
      en: "Bank FDs protect your nominal rupee number, but they fail to protect your purchasing power because FD interest is taxed every single year regardless of whether you withdraw it.",
      hi: "बैंक FD आपके पैसे की संख्या तो सुरक्षित रखती है, लेकिन आपकी क्रय शक्ति नहीं बचा पाती क्योंकि FD के ब्याज पर हर साल टैक्स लगता है।",
      gu: "બેંક FD તમારા પૈસાની સંખ્યા તો સુરક્ષિત રાખે છે, પરંતુ તમારી ખરીદશક્તિ બચાવી શકતી નથી કારણ કે FD ના વ્યાજ પર દર વર્ષે ટેક્સ લાગે છે."
    },
    mathExample: {
      en: "On a ₹10 Lakh FD earning 6.5% (₹65,000/yr), someone in the 30% tax slab pays ~₹20,280 in annual tax — leaving ₹44,720 (4.47% net). Meanwhile, real household, education, and medical inflation in India runs at 6.5%–8%.",
      hi: "6.5% ब्याज वाली ₹10 लाख की FD (₹65,000/वर्ष) पर 30% टैक्स स्लैब में ~₹20,280 टैक्स कटता है और हाथ में सिर्फ 4.47% बचता है — जबकि महंगाई 6.5%–8% है।",
      gu: "૬.૫% વ્યાજ વાળી ₹૧૦ લાખની FD (₹૬૫,૦૦૦/વર્ષ) પર ૩૦% ટેક્સ સ્લેબમાં ~₹૨૦,૨૮૦ ટેક્સ કપાય છે અને હાથમાં ફક્ત ૪.૪૭% બચે છે — જ્યારે મોંઘવારી ૬.૫%–૮% છે."
    },
    actionStep: {
      en: "Keep 6 months of emergency funds in Bank FD or Liquid Funds, and move 5+ year wealth goals into Equity/Hybrid Mutual Funds where gains compound tax-deferred until redemption.",
      hi: "6 महीने का इमरजेंसी फंड बैंक FD या लिक्विड फंड में रखें, और 5+ साल के लक्ष्यों को इक्विटी/हाइब्रिड म्यूचुअल फंड में लगाएं जहां निकासी तक कोई वार्षिक टैक्स नहीं लगता।",
      gu: "૬ મહિનાનું ઇમરજન્સી ફંડ બેંક FD કે લિક્વિડ ફંડમાં રાખો, અને ૫+ વર્ષના લક્ષ્યોને ઇક્વિટી/હાઇબ્રિડ મ્યુચ્યુઅલ ફંડમાં મૂકો જ્યાં ઉપાડ સુધી વાર્ષિક ટેક્સ લાગતો નથી."
    }
  },
  {
    id: "real-estate-gold",
    category: "Asset Comparison",
    objection: {
      en: "“Real estate or physical gold is better — at least I can see and touch my asset.”",
      hi: "“रियल एस्टेट या सोना बेहतर है — कम से कम मैं अपनी संपत्ति को देख और छू सकता हूं।”",
      gu: "“રિયલ એસ્ટેટ કે સોનું વધુ સારું — ઓછામાં ઓછું હું મારી સંપત્તિને જોઈ અને સ્પર્શી શકું છું.”"
    },
    reframe: {
      en: "Physical assets feel tangible, yet real estate suffers from illiquidity, high stamp duty, maintenance, and indivisibility, while physical gold carries making charges and locker costs.",
      hi: "भौतिक संपत्ति दिखने में अच्छी लगती है, लेकिन प्रॉपर्टी में लिक्विडिटी की कमी, स्टैम्प ड्यूटी और रखरखाव का खर्च होता है, जबकि फिजिकल गोल्ड में मेकिंग चार्ज लगता है।",
      gu: "ભૌતિક સંપત્તિ દેખાવમાં સારી લાગે છે, પરંતુ પ્રોપર્ટીમાં લિક્વિડિટીનો અભાવ, સ્ટેમ્પ ડ્યુટી અને મેન્ટેનન્સ ખર્ચ હોય છે, જ્યારે ફિઝિકલ ગોલ્ડમાં મેકિંગ ચાર્જ લાગે છે."
    },
    mathExample: {
      en: "If you own a ₹1 Crore flat and urgently need ₹12 Lakhs for a child's university admission, you cannot sell 'one bedroom'. With a ₹1 Crore mutual fund portfolio, you can redeem exactly ₹12 Lakhs online and have it in your bank within 48 hours.",
      hi: "यदि आपके पास ₹1 करोड़ का फ्लैट है और बच्चों की पढ़ाई के लिए तुरंत ₹12 लाख चाहिए, तो आप फ्लैट का एक हिस्सा नहीं बेच सकते। म्यूचुअल फंड से आप ठीक ₹12 लाख 48 घंटे में बैंक में पा सकते हैं।",
      gu: "જો તમારી પાસે ₹૧ કરોડનો ફ્લેટ હોય અને બાળકોના અભ્યાસ માટે તાત્કાલિક ₹૧૨ લાખની જરૂર પડે, તો તમે ફ્લેટનો એક ભાગ વેચી શકતા નથી. મ્યુચ્યુઅલ ફંડમાંથી બરાબર ₹૧૨ લાખ ૪૮ કલાકમાં બેંકમાં મેળવી શકાય છે."
    },
    actionStep: {
      en: "Keep Gold at 10%–15% of your portfolio via Gold ETFs/Mutual Funds for inflation protection, and let diversified Equity funds serve as your liquid, scalable wealth core.",
      hi: "महंगाई से सुरक्षा के लिए गोल्ड ETF/फंड के जरिए 10%–15% सोना रखें, और मुख्य वेल्थ ग्रोथ के लिए लिक्विड इक्विटी म्यूचुअल फंड का उपयोग करें।",
      gu: "મોંઘવારી સામે રક્ષણ માટે ગોલ્ડ ETF/ફંડ દ્વારા ૧૦%–૧૫% સોનું રાખો, અને મુખ્ય વેલ્થ ગ્રોથ માટે લિક્વિડ ઇક્વિટી મ્યુચ્યુઅલ ફંડનો ઉપયોગ કરો."
    }
  },
  {
    id: "small-amount",
    category: "Getting Started",
    objection: {
      en: "“I can only spare ₹3,000–₹5,000 a month right now. Is it even worth starting?”",
      hi: "“मैं अभी महीने के सिर्फ ₹3,000–₹5,000 ही बचा सकता हूं। क्या इससे कुछ फर्क पड़ेगा?”",
      gu: "“હું અત્યારે મહિને માત્ર ₹૩,૦૦૦–₹૫,૦૦૦ જ બચાવી શકું છું. શું આટલાથી કોઈ ફેર પડશે?”"
    },
    reframe: {
      en: "Compounding is driven far more by the number of years you stay invested than by your starting ticket size. Waiting until you have 'big money' is the most common wealth trap.",
      hi: "कंपाउंडिंग शुरुआती रकम से कहीं ज्यादा इस बात पर निर्भर करती है कि आप कितने साल निवेशित रहते हैं। बड़ी रकम जमा होने का इंतजार करना सबसे बड़ी भूल है।",
      gu: "કમ્પાઉન્ડિંગ શરૂઆતની રકમ કરતાં તમે કેટલા વર્ષ રોકાણ જાળવી રાખો છો તેના પર વધુ આધાર રાખે છે. મોટી રકમ ભેગી થવાની રાહ જોવી એ સૌથી મોટી ભૂલ છે."
    },
    mathExample: {
      en: "A ₹5,000 monthly SIP started today with a 10% annual step-up grows to ~₹1.49 Crore in 25 years (@ 12% illustrative return) — proving that a modest start paired with consistency builds serious family wealth.",
      hi: "आज शुरू की गई ₹5,000 की मासिक SIP 10% वार्षिक Step-Up के साथ 25 वर्षों में (~12% रिटर्न पर) लगभग ₹1.49 करोड़ बन सकती है।",
      gu: "આજે શરૂ કરેલી ₹૫,૦૦૦ ની માસિક SIP ૧૦% વાર્ષિક Step-Up સાથે ૨૫ વર્ષમાં (~૧૨% વળતર પર) અંદાજે ₹૧.૪૯ કરોડ બની શકે છે."
    },
    actionStep: {
      en: "Start with whatever amount feels comfortable today — even ₹3,000 or ₹5,000 — and set a reminder to step it up every April as your income grows.",
      hi: "आज जो भी राशि सुविधाजनक लगे — ₹3,000 या ₹5,000 — उससे शुरुआत करें और हर अप्रैल आय बढ़ने के साथ इसे बढ़ाते जाएं।",
      gu: "આજે જે પણ રકમ અનુકૂળ લાગે — ₹૩,૦૦૦ કે ₹૫,૦૦૦ — તેનાથી શરૂઆત કરો અને દર એપ્રિલ મહિને આવક વધવાની સાથે તેમાં વધારો કરતા જાઓ."
    }
  },
  {
    id: "lic-endowment",
    category: "Insurance vs Investment",
    objection: {
      en: "“I already put my savings into traditional LIC / endowment policies for guaranteed returns.”",
      hi: "“मैं गारंटीड रिटर्न के लिए पारंपरिक LIC / एंडोमेंट पॉलिसी में पैसा लगाता हूं।”",
      gu: "“હું ગેરંટીડ રિટર્ન માટે પરંપરાગત LIC / એન્ડોમેન્ટ પોલિસીમાં પૈસા રોકું છું.”"
    },
    reframe: {
      en: "Traditional endowment and money-back plans bundle low life cover with low-yield debt returns, leaving your family under-insured while locking your money up for 15–25 years.",
      hi: "पारंपरिक एंडोमेंट और मनी-बैक पॉलिसी कम बीमा सुरक्षा और कम रिटर्न को एक साथ जोड़ देती हैं, जिससे परिवार को पर्याप्त सुरक्षा भी नहीं मिलती और पैसा 20 साल तक बंध जाता है।",
      gu: "પરંપરાગત એન્ડોમેન્ટ અને મની-બેક પોલિસી ઓછા વીમા કવચ અને ઓછા વળતરને ભેગા કરે છે, જેનાથી પરિવારને પૂરતું રક્ષણ પણ મળતું નથી અને પૈસા ૨૦ વર્ષ સુધી બંધાઈ રહે છે."
    },
    mathExample: {
      en: "Paying ₹1 Lakh/year into an endowment policy typically gives ~₹10–12 Lakh life cover and ~5% IRR (₹34 Lakhs in 20 years). Separating ₹15,000/yr for a ₹1 Crore Term Plan + ₹85,000/yr in Equity SIP builds ~₹64 Lakhs (@ 12%*) with 8x higher family protection.",
      hi: "₹1 लाख/वर्ष की एंडोमेंट पॉलिसी में ~₹10–12 लाख कवर और ~5% रिटर्न (20 साल में ₹34 लाख) मिलता है। वहीं ₹15,000 में ₹1 करोड़ टर्म कवर + ₹85,000 SIP से 8 गुना ज्यादा सुरक्षा और ~₹64 लाख फंड बन सकता है।",
      gu: "₹૧ લાખ/વર્ષની એન્ડોમેન્ટ પોલિસીમાં ~₹૧૦–૧૨ લાખ કવર અને ~૫% વળતર (૨૦ વર્ષમાં ₹૩૪ લાખ) મળે છે. જ્યારે ₹૧૫,૦૦૦ માં ₹૧ કરોડ ટર્મ કવર + ₹૮૫,૦૦૦ SIP થી ૮ ગણી વધુ સુરક્ષા અને ~₹૬૪ લાખ ભંડોળ બની શકે છે."
    },
    actionStep: {
      en: "Keep existing old policies if they are close to maturity, but ensure all fresh protection goes into a pure Term Plan and all fresh wealth creation goes into Mutual Funds.",
      hi: "यदि पुरानी पॉलिसी परिपक्वता (Maturity) के करीब है तो उसे चलने दें, लेकिन नए निवेश के लिए शुद्ध टर्म इंश्योरेंस और म्यूचुअल फंड को हमेशा अलग रखें।",
      gu: "જો જૂની પોલિસી પાકવાની નજીક હોય તો તેને ચાલુ રાખો, પરંતુ નવા આયોજન માટે શુદ્ધ ટર્મ ઇન્શ્યોરન્સ અને મ્યુચ્યુઅલ ફંડને હંમેશા અલગ રાખો."
    }
  },
  {
    id: "mutual-funds-gambling",
    category: "Risk Perception",
    objection: {
      en: "“Isn't the stock market / mutual fund just like gambling (satta)?”",
      hi: "“क्या शेयर बाजार और म्यूचुअल फंड सट्टे जैसा नहीं है?”",
      gu: "“શું શેરબજાર અને મ્યુચ્યુઅલ ફંડ સટ્ટા જેવું નથી?”"
    },
    reframe: {
      en: "Daily speculative F&O or tip-based intraday trading is gambling because it relies on short-term luck. Diversified equity mutual funds, by contrast, make you a fractional owner in India's largest, audited, profit-making businesses.",
      hi: "बिना शोध के रोज-रोज इंट्राडे या F&O ट्रेडिंग करना सट्टा है। इसके विपरीत, इक्विटी म्यूचुअल फंड आपको देश की शीर्ष, मुनाफे वाली और SEBI-विनियमित कंपनियों का हिस्सेदार बनाता है।",
      gu: "સંશોધન વગર રોજિંદું ઇન્ટ્રાડે કે F&O ટ્રેડિંગ કરવું એ સટ્ટો છે. તેનાથી વિપરીત, ઇક્વિટી મ્યુચ્યુઅલ ફંડ તમને દેશની ટોચની, નફાકારક અને SEBI-નિયંત્રિત કંપનીઓના ભાગીદાર બનાવે છે."
    },
    mathExample: {
      en: "Over the past 25 years, Nifty 50 has grown from ~1,000 to 24,000+ because India's top banks, IT leaders, pharma, and consumer companies multiplied their revenues and profits — not because of luck.",
      hi: "पिछले 25 वर्षों में Nifty 50 ~1,000 से बढ़कर 24,000+ तक इसलिए पहुंचा है क्योंकि देश के शीर्ष बैंकों, IT और फार्मा कंपनियों का मुनाफा कई गुना बढ़ा है।",
      gu: "છેલ્લા ૨૫ વર્ષમાં Nifty 50 ~૧,૦૦૦ થી વધીને ૨૪,૦૦૦+ સુધી એટલા માટે પહોંચ્યો છે કારણ કે દેશની ટોચની બેંકો, IT અને ફાર્મા કંપનીઓનો નફો અનેકગણો વધ્યો છે."
    },
    actionStep: {
      en: "Start with a core Large-Cap or Flexi-Cap fund for a 7+ year horizon so you experience firsthand how business earnings compound steadily over time.",
      hi: "7+ साल के लक्ष्य के साथ एक लार्ज-कैप या फ्लेक्सी-कैप फंड से शुरुआत करें ताकि आप स्वयं देख सकें कि कंपनियों की कमाई समय के साथ कैसे संपत्ति बनाती है।",
      gu: "૭+ વર્ષના લક્ષ્ય સાથે લાર્જ-કેપ અથવા ફ્લેક્સી-કેપ ફંડથી શરૂઆત કરો જેથી તમે જાતે જોઈ શકો કે કંપનીઓની કમાણી સમય જતાં કેવી રીતે સંપત્તિ બનાવે છે."
    }
  },
  {
    id: "too-many-funds",
    category: "Portfolio Overlap",
    objection: {
      en: "“I already have 12–15 mutual funds across different apps, so I am well diversified.”",
      hi: "“मेरे पास अलग-अलग ऐप्स में 12–15 म्यूचुअल फंड हैं, इसलिए मेरा पोर्टफोलियो पूरी तरह डाइवर्सिफाइड है।”",
      gu: "“મારી પાસે અલગ-અલગ એપ્સમાં ૧૨–૧૫ મ્યુચ્યુઅલ ફંડ છે, એટલે મારો પોર્ટફોલિયો પૂરેપૂરો ડાયવર્સિફાઇડ છે.”"
    },
    reframe: {
      en: "Holding 15 funds does not create diversification — it creates over-diversification. Most diversified equity funds hold the same top 40–50 stocks, meaning you end up owning a bloated 'closet index' with zero clear strategy.",
      hi: "15 फंड रखने से डाइवर्सिफिकेशन नहीं होता, बल्कि ओवर-डाइवर्सिफिकेशन हो जाता है। अधिकांश फंड्स में वही शीर्ष 40–50 कंपनियां होती हैं, जिससे पोर्टफोलियो सिर्फ भीड़ बन जाता है।",
      gu: "૧૫ ફંડ રાખવાથી ડાયવર્સિફિકેશન થતું નથી, પરંતુ ઓવર-ડાયવર્સિફિકેશન થઈ જાય છે. મોટાભાગના ફંડ્સમાં એ જ ટોચની ૪૦–૫૦ કંપનીઓ હોય છે, જેનાથી પોર્ટફોલિયો માત્ર ભીડ બની જાય છે."
    },
    mathExample: {
      en: "When you hold 4–5 funds in the same category (e.g., 4 Large-Cap or Flexi-Cap funds), stock overlap often exceeds 65%–75%. Tracking performance, nominee updates, and tax harvesting across 15 folios becomes an administrative headache.",
      hi: "एक ही श्रेणी के 4–5 फंड रखने पर 65%–75% तक शेयर एक जैसे (Overlap) निकलते हैं। साथ ही 15 फोलियो में नॉमिनी अपडेट और टैक्स प्लानिंग करना बेहद कठिन हो जाता है।",
      gu: "એક જ કેટેગરીના ૪–૫ ફંડ રાખવાથી ૬૫%–૭૫% સુધી શેર એકસરખા (Overlap) નીકળે છે. ઉપરાંત ૧૫ ફોલિયોમાં નોમિની અપડેટ અને ટેક્સ પ્લાનિંગ કરવું ખૂબ મુશ્કેલ બને છે."
    },
    actionStep: {
      en: "Consolidate into a clean, purposeful 4 to 6 fund architecture covering distinct roles (Core Flexi/Large, Mid/Small Growth, Hybrid/Debt stability, and Gold).",
      hi: "पोर्टफोलियो को समेटकर 4 से 6 चुनिंदा फंड्स की स्पष्ट संरचना बनाएं — जिसमें कोर इक्विटी, मिड/स्मॉल ग्रोथ, डेट/हाइब्रिड स्थिरता और गोल्ड शामिल हों।",
      gu: "પોર્ટફોલિયોને સંકલિત કરીને ૪ થી ૬ પસંદગીના ફંડ્સની સ્પષ્ટ રચના બનાવો — જેમાં કોર ઇક્વિટી, મિડ/સ્મોલ ગ્રોથ, ડેટ/હાઇબ્રિડ સ્થિરતા અને ગોલ્ડ સામેલ હોય."
    }
  },
  {
    id: "book-profits",
    category: "Profit Booking",
    objection: {
      en: "“My fund is up 25%–30% right now. Shouldn't I withdraw and book profits?”",
      hi: "“मेरा फंड अभी 25%–30% ऊपर है। क्या मुझे मुनाफा निकाल लेना चाहिए?”",
      gu: "“મારું ફંડ અત્યારે ૨૫%–૩૦% ઉપર છે. શું મારે નફો બુક કરીને પૈસા ઉપાડી લેવા જોઈએ?”"
    },
    reframe: {
      en: "In wealth creation, pulling money out of a compounding engine just because it went up 25% interrupts exponential growth and leaves you with idle cash that you won't know when to reinvest.",
      hi: "सिर्फ 25% मुनाफा दिखने पर पूरा पैसा बाहर निकाल लेना कंपाउंडिंग की रफ्तार को बीच में ही रोक देता है — और फिर वह पैसा बैंक खाते में बेकार पड़ा रहता है।",
      gu: "માત્ર ૨૫% નફો દેખાવા પર પૂરા પૈસા બહાર કાઢી લેવાથી કમ્પાઉન્ડિંગની ગતિ વચ્ચેથી જ અટકી જાય છે — અને પછી એ પૈસા બેંક ખાતામાં નકામા પડી રહે છે."
    },
    mathExample: {
      en: "To turn ₹10 Lakhs into ₹1 Crore (@ 12% CAGR), your money needs to compound uninterrupted for ~20 years. If you exit every time it rises 25% and pay capital gains tax each time, you cut your final 20-year wealth nearly in half.",
      hi: "₹10 लाख को ₹1 करोड़ (@ 12% CAGR) बनाने के लिए पैसे को बिना रुके ~20 साल तक बढ़ना होता है। हर 25% बढ़त पर पैसा निकालने और टैक्स देने से अंतिम संपत्ति आधी रह जाती है।",
      gu: "₹૧૦ લાખને ₹૧ કરોડ (@ ૧૨% CAGR) બનાવવા માટે પૈસાને અટક્યા વગર ~૨૦ વર્ષ સુધી વધવા દેવા પડે છે. દરેક ૨૫% વધારા પર પૈસા ઉપાડવા અને ટેક્સ ભરવાથી અંતિમ સંપત્તિ અડધી રહી જાય છે."
    },
    actionStep: {
      en: "Only withdraw when you are within 1–2 years of your actual financial goal, or do a disciplined partial rebalance if equity exceeds your target allocation by >10%.",
      hi: "पैसा तभी निकालें जब आपका वास्तविक लक्ष्य 1–2 साल दूर हो, या यदि इक्विटी हिस्सा आपके तय लक्ष्य से 10% से ज्यादा बढ़ गया हो तो केवल अतिरिक्त मुनाफा डेट में शिफ्ट करें।",
      gu: "પૈસા ત્યારે જ ઉપાડો જ્યારે તમારું વાસ્તવિક લક્ષ્ય ૧–૨ વર્ષ દૂર હોય, અથવા જો ઇક્વિટી હિસ્સો તમારા નક્કી કરેલા લક્ષ્ય કરતાં ૧૦% થી વધુ વધી ગયો હોય તો માત્ર વધારાનો નફો ડેટમાં શિફ્ટ કરો."
    }
  }
];

const ObjectionPlaybook = ({ lang = "en" }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIds, setOpenIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(OBJECTION_PLAYBOOK.map((o) => o.category)));
    return ["All", ...unique];
  }, []);

  const filteredObjections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return OBJECTION_PLAYBOOK.filter((item) => {
      const matchesCat =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      return (
        item.category.toLowerCase().includes(q) ||
        item.objection.en.toLowerCase().includes(q) ||
        item.objection.hi.toLowerCase().includes(q) ||
        item.objection.gu.toLowerCase().includes(q) ||
        item.reframe.en.toLowerCase().includes(q) ||
        item.mathExample.en.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const toggleAccordion = (id) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const anyOpen = filteredObjections.some((item) => !!openIds[item.id]);

  const handleToggleAll = () => {
    if (anyOpen) {
      setOpenIds({});
    } else {
      const allMap = {};
      filteredObjections.forEach((item) => {
        allMap[item.id] = true;
      });
      setOpenIds(allMap);
    }
  };

  const formatFullReply = (item) => {
    return [
      `*${item.objection[lang]}*`,
      ``,
      `1️⃣ *Perspective:* ${item.reframe[lang]}`,
      ``,
      `2️⃣ *The Numbers:* ${item.mathExample[lang]}`,
      ``,
      `3️⃣ *Recommended Approach:* ${item.actionStep[lang]}`,
      ``,
      `_— Dalal Investments_`
    ].join("\n");
  };

  const handleCopyReply = async (e, item) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(formatFullReply(item));
      setCopiedId(item.id);
      toast.success("Full advisory response copied");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Unable to copy");
    }
  };

  const handleSendWhatsapp = (e, item) => {
    e.stopPropagation();
    const msg = formatFullReply(item);
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Search & Category Filter Bar (Borderless on Mobile, Boxed on sm+) */}
      <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-0 sm:border sm:border-slate-200 dark:sm:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md p-0 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:max-w-lg min-w-0">
            <Search className="w-4 h-4 text-sky-600 dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search client objection (e.g., all-time high, direct plan, FD, gold, LIC)..."
              className="w-full pl-9 pr-3.5 py-2.5 sm:py-2 rounded-md bg-white sm:bg-slate-50 dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
              {filteredObjections.length} Topics
            </span>

            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white sm:bg-slate-100 hover:bg-slate-200 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-xs font-semibold text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.08] transition-colors cursor-pointer"
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{anyOpen ? "Collapse All" : "Expand All"}</span>
            </button>
          </div>
        </div>

        {/* Category Pills (Hidden Scrollbar) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 sm:px-2.5 sm:py-1 rounded text-[11px] font-semibold shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-sky-600 text-white"
                    : "bg-white sm:bg-slate-100 dark:bg-[#09090B] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 border border-slate-200/80 sm:border-transparent dark:border-white/[0.06]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Accordion Ledger (No Outer Box on Mobile, Framed Container on sm+) */}
      <div className="bg-transparent sm:bg-white dark:sm:bg-[#16161A] border-y sm:border border-slate-200 dark:border-white/[0.09] sm:dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-none sm:rounded-md divide-y divide-slate-200/80 dark:divide-white/[0.06] overflow-hidden">
        {filteredObjections.map((item, index) => {
          const isOpen = !!openIds[item.id];

          return (
            <div key={item.id} className="transition-colors">
              {/* Accordion Header: Question Only */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleAccordion(item.id)}
                className={`w-full px-1 sm:px-5 py-4 text-left flex items-center justify-between gap-3 sm:gap-4 transition-colors cursor-pointer ${
                  isOpen
                    ? "bg-sky-50/70 dark:bg-sky-400/[0.06]"
                    : "hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 min-w-0">
                  <span className="text-xs font-bold tabular-nums text-slate-400 dark:text-zinc-500 shrink-0">
                    {String(index + 1).padStart(2, "0")}.
                  </span>

                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 rounded border border-sky-200/70 dark:border-sky-400/35 shrink-0">
                    {item.category}
                  </span>

                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                    {item.objection[lang]}
                  </span>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-slate-400 dark:text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-sky-600 dark:text-sky-400" : ""
                  }`}
                />
              </button>

              {/* Accordion Body: 3-Part Structured Advisory Walkthrough */}
              {isOpen && (
                <div className="px-1 sm:px-6 pb-5 sm:pb-6 pt-3 bg-transparent sm:bg-slate-50/50 dark:sm:bg-[#111115] space-y-3.5 sm:space-y-4 border-t border-slate-100 dark:border-white/[0.05]">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-3.5">
                    {/* 1. Reframe */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                        1. How to Reframe It
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {item.reframe[lang]}
                      </p>
                    </div>

                    {/* 2. Real-World Math */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                        2. The Numbers & Reality
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {item.mathExample[lang]}
                      </p>
                    </div>

                    {/* 3. Actionable Next Step */}
                    <div className="p-3.5 sm:p-4 rounded-md bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                        3. Recommended Next Step
                      </span>
                      <p className="text-xs sm:text-[13px] text-slate-700 dark:text-zinc-200 leading-relaxed">
                        {item.actionStep[lang]}
                      </p>
                    </div>
                  </div>

                  {/* Dispatch Row */}
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleCopyReply(e, item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-700 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          <span>Copy Full Explanation</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleSendWhatsapp(e, item)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Explanation on WhatsApp</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredObjections.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-zinc-400">
            No matching objections found. Try clearing your search or category filter.
          </div>
        )}
      </div>
    </div>
  );
};

export default ObjectionPlaybook;