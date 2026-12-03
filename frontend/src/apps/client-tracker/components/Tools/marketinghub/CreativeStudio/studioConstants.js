export const CARD_FONTS = [
  {
    id: "sovereign-editorial",
    name: "Sovereign Editorial",
    vibe: "Playfair Display + Jakarta",
    brandFont: "'Playfair Display', Georgia, serif",
    brandWeight: "800",
    headingFont: "'Playfair Display', Georgia, serif",
    headingWeight: "800",
    numberFont: "'Plus Jakarta Sans', sans-serif",
    numberWeight: "800",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    bodyWeight: "600",
    headingScale: 1.02
  },
  {
    id: "swiss-fintech",
    name: "Modern FinTech",
    vibe: "Syne + Jakarta Sans",
    brandFont: "'Playfair Display', Georgia, serif",
    brandWeight: "800",
    headingFont: "'Syne', sans-serif",
    headingWeight: "800",
    numberFont: "'Syne', sans-serif",
    numberWeight: "800",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    bodyWeight: "600",
    headingScale: 0.94
  },
  {
    id: "imperial-crest",
    name: "Imperial Roman",
    vibe: "Cinzel + DM Sans",
    brandFont: "'Cinzel', Georgia, serif",
    brandWeight: "700",
    headingFont: "'Cinzel', Georgia, serif",
    headingWeight: "700",
    numberFont: "'DM Sans', sans-serif",
    numberWeight: "800",
    bodyFont: "'DM Sans', sans-serif",
    bodyWeight: "600",
    headingScale: 0.9
  },
  {
    id: "magazine-serif",
    name: "Magazine Display",
    vibe: "DM Serif + Outfit",
    brandFont: "'DM Serif Display', Georgia, serif",
    brandWeight: "400",
    headingFont: "'DM Serif Display', Georgia, serif",
    headingWeight: "400",
    numberFont: "'Outfit', sans-serif",
    numberWeight: "800",
    bodyFont: "'Outfit', sans-serif",
    bodyWeight: "600",
    headingScale: 1.05
  },
  {
    id: "bodoni-luxury",
    name: "Luxury Contrast",
    vibe: "Bodoni Moda + Jakarta",
    brandFont: "'Bodoni Moda', Georgia, serif",
    brandWeight: "700",
    headingFont: "'Bodoni Moda', Georgia, serif",
    headingWeight: "700",
    numberFont: "'Plus Jakarta Sans', sans-serif",
    numberWeight: "800",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    bodyWeight: "600",
    headingScale: 1.0
  },
  {
    id: "wallstreet-mono",
    name: "Wealth Terminal",
    vibe: "Space Grotesk + Mono",
    brandFont: "'Space Grotesk', sans-serif",
    brandWeight: "700",
    headingFont: "'Space Grotesk', sans-serif",
    headingWeight: "700",
    numberFont: "'JetBrains Mono', monospace",
    numberWeight: "800",
    bodyFont: "'Space Grotesk', sans-serif",
    bodyWeight: "600",
    headingScale: 0.96
  },
  {
    id: "heritage-bank",
    name: "Private Banking",
    vibe: "Cormorant + Outfit",
    brandFont: "'Cormorant Garamond', Georgia, serif",
    brandWeight: "700",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    headingWeight: "700",
    numberFont: "'Outfit', sans-serif",
    numberWeight: "800",
    bodyFont: "'Outfit', sans-serif",
    bodyWeight: "600",
    headingScale: 1.12
  },
  {
    id: "poster-impact",
    name: "Poster Impact",
    vibe: "Oswald + Jakarta Sans",
    brandFont: "'Playfair Display', Georgia, serif",
    brandWeight: "800",
    headingFont: "'Oswald', sans-serif",
    headingWeight: "700",
    numberFont: "'Oswald', sans-serif",
    numberWeight: "700",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    bodyWeight: "600",
    headingScale: 1.08
  }
];

export const CARD_LAYOUTS = [
  { id: "dual-vs", name: "Dual VS Cards", desc: "Side-by-side comparison cards with VS badge" },
  { id: "exec-stack", name: "Executive Bars", desc: "Full-width comparison bars & hero banner" },
  { id: "bullion-crest", name: "Sovereign Crest", desc: "Centered heritage emblem & double gold border" },
  { id: "hero-split", name: "Hero Spotlight", desc: "Oversized outcome callout + clean metrics" }
];

export const CARD_THEMES = [
  {
    id: "emerald-bullion",
    name: "Sovereign Emerald",
    bgStart: "#031C17",
    bgMid: "#06332A",
    bgEnd: "#02120E",
    glowPrimary: "rgba(16, 185, 129, 0.36)",
    glowSecondary: "rgba(245, 158, 11, 0.25)",
    cardBg: "rgba(7, 42, 35, 0.88)",
    cardBorder: "rgba(52, 211, 153, 0.35)",
    accent: "#10B981",
    accentBright: "#34D399",
    highlightGold: "#FBBF24",
    ctaBgStart: "#F59E0B",
    ctaBgEnd: "#D97706",
    ctaText: "#140A02",
    textPrimary: "#FFFFFF",
    textSecondary: "#D1FAE5",
    textMuted: "#6EE7B7",
    isLight: false
  },
  {
    id: "royal-sapphire",
    name: "Royal Sapphire",
    bgStart: "#060B26",
    bgMid: "#0F1B54",
    bgEnd: "#040717",
    glowPrimary: "rgba(56, 189, 248, 0.4)",
    glowSecondary: "rgba(251, 191, 36, 0.22)",
    cardBg: "rgba(16, 28, 82, 0.88)",
    cardBorder: "rgba(96, 165, 250, 0.38)",
    accent: "#38BDF8",
    accentBright: "#7DD3FC",
    highlightGold: "#FBBF24",
    ctaBgStart: "#38BDF8",
    ctaBgEnd: "#2563EB",
    ctaText: "#FFFFFF",
    textPrimary: "#FFFFFF",
    textSecondary: "#E0F2FE",
    textMuted: "#93C5FD",
    isLight: false
  },
  {
    id: "imperial-maroon",
    name: "Imperial Maroon",
    bgStart: "#240710",
    bgMid: "#3D0D1C",
    bgEnd: "#17040A",
    glowPrimary: "rgba(244, 63, 94, 0.35)",
    glowSecondary: "rgba(251, 191, 36, 0.28)",
    cardBg: "rgba(56, 14, 28, 0.88)",
    cardBorder: "rgba(251, 191, 36, 0.38)",
    accent: "#FB7185",
    accentBright: "#FDA4AF",
    highlightGold: "#FCD34D",
    ctaBgStart: "#F59E0B",
    ctaBgEnd: "#D97706",
    ctaText: "#1C080D",
    textPrimary: "#FFF1F2",
    textSecondary: "#FFE4E6",
    textMuted: "#FBBF24",
    isLight: false
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Bullion",
    bgStart: "#0D0D10",
    bgMid: "#18181F",
    bgEnd: "#09090B",
    glowPrimary: "rgba(245, 158, 11, 0.32)",
    glowSecondary: "rgba(16, 185, 129, 0.18)",
    cardBg: "rgba(28, 28, 36, 0.92)",
    cardBorder: "rgba(251, 191, 36, 0.42)",
    accent: "#F59E0B",
    accentBright: "#FCD34D",
    highlightGold: "#FDE047",
    ctaBgStart: "#FBBF24",
    ctaBgEnd: "#D97706",
    ctaText: "#09090B",
    textPrimary: "#FAFAFA",
    textSecondary: "#E4E4E7",
    textMuted: "#FBBF24",
    isLight: false
  },
  {
    id: "vibrant-ivory",
    name: "Vibrant Ivory",
    bgStart: "#FFFDF9",
    bgMid: "#F3F9F6",
    bgEnd: "#E4F3EC",
    glowPrimary: "rgba(16, 185, 129, 0.18)",
    glowSecondary: "rgba(245, 158, 11, 0.18)",
    cardBg: "#FFFFFF",
    cardBorder: "rgba(5, 150, 105, 0.28)",
    accent: "#059669",
    accentBright: "#047857",
    highlightGold: "#D97706",
    ctaBgStart: "#064E3B",
    ctaBgEnd: "#047857",
    ctaText: "#FFFFFF",
    textPrimary: "#062822",
    textSecondary: "#1E3A34",
    textMuted: "#047857",
    isLight: true
  },
  {
    id: "porcelain-cobalt",
    name: "Porcelain Cobalt",
    bgStart: "#FFFFFF",
    bgMid: "#F0F6FF",
    bgEnd: "#E0ECFF",
    glowPrimary: "rgba(37, 99, 235, 0.16)",
    glowSecondary: "rgba(245, 158, 11, 0.16)",
    cardBg: "#FFFFFF",
    cardBorder: "rgba(37, 99, 235, 0.25)",
    accent: "#2563EB",
    accentBright: "#1D4ED8",
    highlightGold: "#EA580C",
    ctaBgStart: "#1E3A8A",
    ctaBgEnd: "#2563EB",
    ctaText: "#FFFFFF",
    textPrimary: "#0F172A",
    textSecondary: "#334155",
    textMuted: "#1D4ED8",
    isLight: true
  },
  {
    id: "warm-sand",
    name: "Heritage Sand",
    bgStart: "#FDF8F2",
    bgMid: "#F7EDE0",
    bgEnd: "#EFE0CC",
    glowPrimary: "rgba(217, 119, 6, 0.18)",
    glowSecondary: "rgba(180, 83, 9, 0.14)",
    cardBg: "#FFFDFB",
    cardBorder: "rgba(180, 83, 9, 0.28)",
    accent: "#B45309",
    accentBright: "#92400E",
    highlightGold: "#C2410C",
    ctaBgStart: "#78350F",
    ctaBgEnd: "#92400E",
    ctaText: "#FFFBEB",
    textPrimary: "#291509",
    textSecondary: "#57331D",
    textMuted: "#92400E",
    isLight: true
  },
  {
    id: "mint-slate",
    name: "Teal Horizon",
    bgStart: "#071E26",
    bgMid: "#0D323E",
    bgEnd: "#041318",
    glowPrimary: "rgba(45, 212, 191, 0.36)",
    glowSecondary: "rgba(251, 191, 36, 0.22)",
    cardBg: "rgba(14, 48, 59, 0.88)",
    cardBorder: "rgba(94, 234, 212, 0.35)",
    accent: "#14B8A6",
    accentBright: "#5EEAD4",
    highlightGold: "#FBBF24",
    ctaBgStart: "#14B8A6",
    ctaBgEnd: "#0F766E",
    ctaText: "#04161A",
    textPrimary: "#F0FDFA",
    textSecondary: "#CCFBF1",
    textMuted: "#5EEAD4",
    isLight: false
  }
];

export const TOPIC_PRESETS = [
  {
    id: "stepup-sip",
    label: "10% Annual Step-Up SIP",
    prompt: "How increasing your ₹10,000 monthly SIP by 10% every year turns ₹75.6 Lakhs into ₹1.49 Crore over 20 years.",
    content: {
      en: {
        categoryTag: "STEP-UP SIP",
        headline: "Double Your SIP Corpus Without Feeling It",
        comparisonTitle: "₹10,000/MO SIP FOR 20 YEARS (AT 12% CAGR*)",
        barA: { label: "Flat SIP", valueText: "₹75.6 L", percent: 51 },
        barB: { label: "10% Yearly Step-Up", valueText: "₹1.49 Cr", percent: 100 },
        keyMetric: { value: "+₹73.4 Lakhs", label: "EXTRA WEALTH CREATED" },
        takeaway: "Increase your SIP by just 10% every year as your income grows.",
        whatsappPost: "*DALAL INVESTMENT — WEALTH MULTIPLIER*\n\nMost investors start a ₹10,000 monthly SIP and leave it unchanged for years. As your income grows, a flat SIP loses its punch against inflation.\n\nLook at what happens over *20 years (at 12% illustrative return)* when you increase your SIP by just *10% every year*:\n\n• *Standard Flat SIP (₹10,000/mo):* ₹75.6 Lakhs\n• *With 10% Annual Step-Up:* *₹1.49 Crore*\n\nThat is *+₹73.4 Lakhs in additional wealth* — simply by increasing your Year 1 SIP of ₹10,000 to ₹11,000 in Year 2, ₹12,100 in Year 3, and so on.\n\nReply *STEP-UP* and we will activate an automatic Annual Step-Up on your folios.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative calculation at 12% CAGR. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "STEP-UP SIP",
        headline: "बिना बजट पर बोझ डाले अपना SIP फंड दोगुना करें",
        comparisonTitle: "₹10,000/माह SIP • 20 वर्ष (12% CAGR*)",
        barA: { label: "सामान्य स्थिर SIP", valueText: "₹75.6 लाख", percent: 51 },
        barB: { label: "10% वार्षिक Step-Up", valueText: "₹1.49 करोड़", percent: 100 },
        keyMetric: { value: "+₹73.4 लाख", label: "अतिरिक्त संपत्ति का निर्माण" },
        takeaway: "आय बढ़ने के साथ हर साल अपनी SIP को सिर्फ 10% बढ़ाएं।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — वेल्थ मल्टीप्लायर*\n\nअधिकांश निवेशक ₹10,000 की मासिक SIP शुरू करके उसे वर्षों तक वैसा ही छोड़ देते हैं। लेकिन आय बढ़ने के साथ स्थिर SIP महंगाई का मुकाबला नहीं कर पाती।\n\nदेखिए *20 वर्षों में (12% उदाहरणात्मक रिटर्न पर)* हर साल सिर्फ *10% Step-Up* करने से क्या अंतर आता है:\n\n• *सामान्य स्थिर SIP (₹10,000/माह):* ₹75.6 लाख\n• *10% वार्षिक Step-Up के साथ:* *₹1.49 करोड़*\n\nयानी *+₹73.4 लाख की अतिरिक्त संपत्ति* — सिर्फ दूसरे साल ₹10,000 को ₹11,000 और तीसरे साल ₹12,100 करने से।\n\nयदि आप अपनी वर्तमान SIP में ऑटोमैटिक Step-Up जोड़ना चाहते हैं, तो *STEP-UP* लिखकर भेजें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*12% CAGR पर आधारित उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "STEP-UP SIP",
        headline: "બજેટ પર ભાર મૂક્યા વગર SIP ભંડોળ બમણું કરો",
        comparisonTitle: "₹10,000/માસ SIP • ૨૦ વર્ષ (12% CAGR*)",
        barA: { label: "સાદી સ્થિર SIP", valueText: "₹75.6 લાખ", percent: 51 },
        barB: { label: "10% વાર્ષિક Step-Up", valueText: "₹1.49 કરોડ", percent: 100 },
        keyMetric: { value: "+₹73.4 લાખ", label: "વધારાની સંપત્તિનું સર્જન" },
        takeaway: "આવક વધવાની સાથે દર વર્ષે તમારી SIP માત્ર 10% વધારો.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — વેલ્થ મલ્ટિપ્લાયર*\n\nમોટાભાગના રોકાણકારો ₹૧૦,૦૦૦ ની માસિક SIP શરૂ કરીને વર્ષો સુધી તેને બદલતા નથી. પરંતુ આવક વધવાની સાથે સ્થિર SIP મોંઘવારી સામે ટકી શકતી નથી.\n\nજુઓ *૨૦ વર્ષમાં (૧૨% ઉદાહરણાત્મક વળતર પર)* દર વર્ષે માત્ર *૧૦% Step-Up* કરવાથી શું ફેર પડે છે:\n\n• *સાદી સ્થિર SIP (₹૧૦,૦૦૦/માસ):* ₹૭૫.૬ લાખ\n• *૧૦% વાર્ષિક Step-Up સાથે:* *₹૧.૪૯ કરોડ*\n\nએટલે કે *+₹૭૩.૪ લાખની વધારાની સંપત્તિ* — માત્ર બીજા વર્ષે ₹૧૦,૦૦૦ ને ₹૧૧,૦૦૦ અને ત્રીજા વર્ષે ₹૧૨,૧૦૦ કરવાથી.\n\nજો તમે તમારી હાલની SIP માં ઓટોમેટિક Step-Up ઉમેરવા માંગતા હો, તો *STEP-UP* લખીને મોકલો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*૧૨% CAGR પર આધારિત ઉદાહરણાત્મક ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "inflation-fd",
    label: "Bank FD vs. Inflation Reality",
    prompt: "What ₹10 Lakhs invested in a 6.5% Bank FD (in 30% tax bracket) is actually worth in purchasing power after 10 years at 6.5% inflation.",
    content: {
      en: {
        categoryTag: "FD VS INFLATION",
        headline: "What ₹10 Lakhs in a Bank FD Really Buys in 10 Years",
        comparisonTitle: "₹10 LAKHS SAVED TODAY (30% TAX BRACKET)",
        barA: { label: "After-Tax FD Value", valueText: "₹15.6 L", percent: 83 },
        barB: { label: "Cost of Same Lifestyle", valueText: "₹18.8 L", percent: 100 },
        keyMetric: { value: "-₹3.2 Lakhs", label: "HIDDEN LOSS IN PURCHASING POWER" },
        takeaway: "FDs protect your number, not your lifestyle. Beat inflation with Mutual Funds.",
        whatsappPost: "*DALAL INVESTMENT — INFLATION REALITY CHECK*\n\nA 6.5% Bank Fixed Deposit feels completely safe on paper — until you factor in *annual income tax* and *real inflation*.\n\nLook at what happens to *₹10 Lakhs over 10 years* (for an investor in the 30% tax bracket):\n• *Post-Tax FD Value (4.55% net):* ₹15.6 Lakhs\n• *Cost of Today's ₹10L Lifestyle (at 6.5% inflation):* *₹18.8 Lakhs*\n\nEven though your bank balance grows, you actually fall *₹3.2 Lakhs short* of buying the exact same lifestyle!\n\nKeep 6 months of emergency cash in FDs, and let Mutual Funds grow your long-term wealth faster than inflation.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "FD बनाम महंगाई",
        headline: "10 साल बाद बैंक FD के ₹10 लाख की असली कीमत क्या होगी?",
        comparisonTitle: "आज के ₹10 लाख • 10 वर्ष बाद (30% टैक्स)",
        barA: { label: "टैक्स के बाद FD मूल्य", valueText: "₹15.6 लाख", percent: 83 },
        barB: { label: "वही जीवनशैली का खर्च", valueText: "₹18.8 लाख", percent: 100 },
        keyMetric: { value: "-₹3.2 लाख", label: "क्रय शक्ति में छिपा नुकसान" },
        takeaway: "FD सिर्फ संख्या बचाती है, जीवनशैली नहीं। महंगाई को म्यूचुअल फंड से मात दें।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — महंगाई की सच्चाई*\n\n6.5% बैंक FD कागज पर सुरक्षित लगती है — लेकिन *इनकम टैक्स* और *महंगाई* के बाद तस्वीर बदल जाती है।\n\n*10 वर्षों में ₹10 लाख* का हिसाब देखें (30% टैक्स स्लैब):\n• *टैक्स के बाद FD मूल्य:* ₹15.6 लाख\n• *आज के ₹10 लाख के खर्च की लागत (6.5% महंगाई):* *₹18.8 लाख*\n\nयानी बैंक में पैसा बढ़ने के बावजूद आप *₹3.2 लाख पीछे* रह जाते हैं! इमरजेंसी फंड FD में रखें, और लंबे लक्ष्यों के लिए म्यूचुअल फंड चुनें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "FD વિરુદ્ધ મોંઘવારી",
        headline: "૧૦ વર્ષ પછી બેંક FD ના ₹10 લાખની સાચી કિંમત શું હશે?",
        comparisonTitle: "આજના ₹10 લાખ • ૧૦ વર્ષ પછી (૩૦% ટેક્સ)",
        barA: { label: "ટેક્સ પછી FD મૂલ્ય", valueText: "₹15.6 લાખ", percent: 83 },
        barB: { label: "એ જ જીવનશૈલીનો ખર્ચ", valueText: "₹18.8 લાખ", percent: 100 },
        keyMetric: { value: "-₹3.2 લાખ", label: "ખરીદશક્તિમાં છુપું નુકસાન" },
        takeaway: "FD માત્ર આંકડો બચાવે છે, જીવનશૈલી નહીં. મોંઘવારીને મ્યુચ્યુઅલ ફંડથી હરાવો.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — મોંઘવારીની વાસ્તવિકતા*\n\n૬.૫% બેંક FD કાગળ પર સુરક્ષિત લાગે છે — પરંતુ *ઇન્કમ ટેક્સ* અને *મોંઘવારી* પછી ચિત્ર બદલાઈ જાય છે.\n\n*૧૦ વર્ષમાં ₹૧૦ લાખ* ની ગણતરી જુઓ (૩૦% ટેક્સ સ્લેબ):\n• *ટેક્સ પછી FD મૂલ્ય:* ₹૧૫.૬ લાખ\n• *આજના ₹૧૦ લાખના ખર્ચની કિંમત (૬.૫% મોંઘવારી):* *₹૧૮.૮ લાખ*\n\nએટલે કે બેંકમાં પૈસા વધવા છતાં તમે *₹૩.૨ લાખ પાછળ* રહી જાઓ છો! ઇમરજન્સી ફંડ FD માં રાખો અને લાંબા ગાળાના લક્ષ્યો માટે મ્યુચ્યુઅલ ફંડ પસંદ કરો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "cost-of-delay",
    label: "Cost of Waiting 5 Years",
    prompt: "Starting a ₹15,000 monthly SIP at age 25 vs age 30 until age 55 at 12% illustrative CAGR.",
    content: {
      en: {
        categoryTag: "COST OF DELAY",
        headline: "The ₹2.45 Crore Price of Waiting Just 5 Years",
        comparisonTitle: "₹15,000/MO SIP TILL AGE 55 (AT 12% CAGR*)",
        barA: { label: "Start at Age 30", valueText: "₹2.84 Cr", percent: 54 },
        barB: { label: "Start at Age 25", valueText: "₹5.29 Cr", percent: 100 },
        keyMetric: { value: "₹2.45 Crore", label: "LOST BY WAITING 5 YEARS" },
        takeaway: "In compounding, starting today beats investing more later.",
        whatsappPost: "*DALAL INVESTMENT — COST OF DELAY*\n\nMany young earners wait until their 30s to start investing seriously, thinking a few years won't make much difference.\n\nCompare two investors putting aside *₹15,000/month until age 55 (at 12% illustrative return)*:\n\n• *Starts at Age 25:* Invests ₹54 L → Builds *₹5.29 Crore*\n• *Starts at Age 30:* Invests ₹45 L → Builds *₹2.84 Crore*\n\nWaiting just *5 years* saved ₹9 Lakhs in monthly deposits, but cost *₹2.45 Crore* in final retirement wealth!\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative calculation at 12% CAGR. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "देरी की कीमत",
        headline: "सिर्फ 5 साल इंतजार करने की कीमत: ₹2.45 करोड़!",
        comparisonTitle: "₹15,000/माह SIP 55 की उम्र तक (12% CAGR*)",
        barA: { label: "30 की उम्र में शुरुआत", valueText: "₹2.84 करोड़", percent: 54 },
        barB: { label: "25 की उम्र में शुरुआत", valueText: "₹5.29 करोड़", percent: 100 },
        keyMetric: { value: "₹2.45 करोड़", label: "5 साल देरी से हुआ नुकसान" },
        takeaway: "कंपाउंडिंग में आज शुरू करना, बाद में ज्यादा निवेश करने से बेहतर है।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — देरी की असली कीमत*\n\nकई युवा निवेशक यह सोचकर 30 की उम्र तक इंतजार करते हैं कि 4–5 साल से क्या फर्क पड़ेगा।\n\n*55 की उम्र तक ₹15,000/माह की SIP (12% उदाहरणात्मक रिटर्न पर)* की तुलना देखें:\n\n• *25 की उम्र में शुरुआत:* ₹54 लाख निवेश → *₹5.29 करोड़*\n• *30 की उम्र में शुरुआत:* ₹45 लाख निवेश → *₹2.84 करोड़*\n\nसिर्फ *5 साल की देरी* से ₹2.45 करोड़ की रिटायरमेंट संपत्ति कम हो गई!\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*12% CAGR पर आधारित उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "વિલંબની કિંમત",
        headline: "માત્ર ૫ વર્ષ રાહ જોવાની કિંમત: ₹2.45 કરોડ!",
        comparisonTitle: "₹15,000/માસ SIP ૫૫ વર્ષ સુધી (12% CAGR*)",
        barA: { label: "૩૦ વર્ષે શરૂઆત", valueText: "₹2.84 કરોડ", percent: 54 },
        barB: { label: "૨૫ વર્ષે શરૂઆત", valueText: "₹5.29 કરોડ", percent: 100 },
        keyMetric: { value: "₹2.45 કરોડ", label: "૫ વર્ષ રાહ જોવાથી નુકસાન" },
        takeaway: "કમ્પાઉન્ડિંગમાં આજે શરૂ કરવું, પાછળથી વધુ રોકાણ કરવા કરતાં શ્રેષ્ઠ છે.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — વિલંબની સાચી કિંમત*\n\nઘણા યુવાનો એવું વિચારીને ૩૦ વર્ષની ઉંમર સુધી રાહ જુએ છે કે ૪–૫ વર્ષથી શું ફેર પડશે.\n\n*૫૫ વર્ષની ઉંમર સુધી ₹૧૫,૦૦૦/માસની SIP (૧૨% ઉદાહરણાત્મક વળતર પર)* ની સરખામણી જુઓ:\n\n• *૨૫ વર્ષે શરૂઆત:* ₹૫૪ લાખ રોકાણ → *₹૫.૨૯ કરોડ*\n• *૩૦ વર્ષે શરૂઆત:* ₹૪૫ લાખ રોકાણ → *₹૨.૮૪ કરોડ*\n\nમાત્ર *૫ વર્ષના વિલંબથી* ₹૨.૪૫ કરોડનું રિટાયરમેન્ટ ભંડોળ ઓછું થયું!\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*૧૨% CAGR પર આધારિત ઉદાહરણાત્મક ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "market-dips",
    label: "Why Market Dips Help SIPs",
    prompt: "How a 20% market dip lets your ₹10,000 monthly SIP buy 125 units instead of 100 units automatically.",
    content: {
      en: {
        categoryTag: "MARKET DIPS = SALE",
        headline: "Why Market Corrections Are an SIP Investor's Sale",
        comparisonTitle: "UNITS BOUGHT WITH SAME ₹10,000 SIP",
        barA: { label: "Market Peak (NAV ₹100)", valueText: "100 Units", percent: 80 },
        barB: { label: "20% Market Dip (NAV ₹80)", valueText: "125 Units", percent: 100 },
        keyMetric: { value: "+25% Units", label: "BOUGHT AT DISCOUNT AUTOMATICALLY" },
        takeaway: "Never stop your SIP in a falling market — that is when wealth is built.",
        whatsappPost: "*DALAL INVESTMENT — MARKET VOLATILITY NOTE*\n\nSeeing red in your portfolio over a few months can feel uncomfortable — but for an active *SIP investor*, temporary market dips are actually your biggest wealth engine.\n\nHere is why:\n• When NAV is *₹100*, your ₹10,000 SIP buys *100 units*.\n• When markets dip 20% to *₹80 NAV*, the same ₹10,000 buys *125 units* (+25% more!).\n\nPausing your SIP during a correction is like walking out of a store when everything goes on a 20% discount. Stay invested through the cycle!\n\n_— Dalal Investments_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "मार्केट गिरावट = सेल",
        headline: "बाजार की गिरावट SIP निवेशकों के लिए 'डिस्काउंट सेल' है",
        comparisonTitle: "वही ₹10,000 SIP से मिलने वाली यूनिट्स",
        barA: { label: "ऊंचा बाजार (NAV ₹100)", valueText: "100 यूनिट्स", percent: 80 },
        barB: { label: "20% गिरावट (NAV ₹80)", valueText: "125 यूनिट्स", percent: 100 },
        keyMetric: { value: "+25% यूनिट्स", label: "कम कीमत पर अपने आप मिलीं" },
        takeaway: "बाजार गिरने पर SIP कभी न रोकें — असली संपत्ति यहीं बनती है।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — मार्केट वॉलैटिलिटी नोट*\n\nकुछ महीनों तक पोर्टफोलियो को लाल निशान में देखना असहज लग सकता है — लेकिन सक्रिय *SIP निवेशक* के लिए बाजार की गिरावट सबसे बड़ी ताकत होती है।\n\n• जब NAV *₹100* है, तो ₹10,000 की SIP *100 यूनिट्स* खरीदती है।\n• जब बाजार 20% गिरकर *₹80 NAV* पर आता है, तो वही ₹10,000 *125 यूनिट्स* (+25% ज्यादा!) खरीदता है।\n\nगिरावट में SIP रोकना डिस्काउंट सेल से बाहर निकलने जैसा है। निवेश जारी रखें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "માર્કેટ ઘટાડો = સેલ",
        headline: "બજારનો ઘટાડો SIP રોકાણકારો માટે 'ડિસ્કાઉન્ટ સેલ' છે",
        comparisonTitle: "એ જ ₹10,000 SIP થી મળતા યુનિટ્સ",
        barA: { label: "ઊંચું બજાર (NAV ₹100)", valueText: "100 યુનિટ્સ", percent: 80 },
        barB: { label: "20% ઘટાડો (NAV ₹80)", valueText: "125 યુનિટ્સ", percent: 100 },
        keyMetric: { value: "+25% યુનિટ્સ", label: "ઓછી કિંમતે આપમેળે મળ્યા" },
        takeaway: "બજારના ઘટાડામાં SIP ક્યારેય બંધ ન કરો — સાચી સંપત્તિ અહીં જ બને છે.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — માર્કેટ વોલેટિલિટી નોટ*\n\nથોડા મહિનાઓ સુધી પોર્ટફોલિયો લાલ નિશાનમાં જોવો અસહજ લાગી શકે — પરંતુ સક્રિય *SIP રોકાણકાર* માટે બજારનો ઘટાડો સૌથી મોટી તાકાત બને છે.\n\n• જ્યારે NAV *₹૧૦૦* હોય, ત્યારે ₹૧૦,૦૦૦ ની SIP *૧૦૦ યુનિટ્સ* ખરીદે છે.\n• જ્યારે બજાર ૨૦% ઘટીને *₹૮૦ NAV* પર આવે, ત્યારે એ જ ₹૧૦,૦૦૦ *૧૨૫ યુનિટ્સ* (+૨૫% વધુ!) ખરીદે છે.\n\nઘટાડામાં SIP બંધ કરવી એ ડિસ્કાઉન્ટ સેલમાંથી બહાર નીકળી જવા જેવું છે. રોકાણ ચાલુ રાખો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "child-education",
    label: "Child Higher Education Goal",
    prompt: "How education inflation at 10% turns a ₹20 Lakh college degree today into ₹63 Lakhs in 12 years — and how a ₹18,500/mo SIP builds it.",
    content: {
      en: {
        categoryTag: "EDUCATION GOAL",
        headline: "Don't Let 10% Education Inflation Catch You Off Guard",
        comparisonTitle: "HIGHER EDUCATION COST IN 12 YEARS (@ 10% INFLATION)",
        barA: { label: "Degree Cost Today", valueText: "₹20.0 L", percent: 32 },
        barB: { label: "Cost in 12 Years", valueText: "₹62.8 L", percent: 100 },
        keyMetric: { value: "₹18,500 / mo", label: "SIP TODAY TO BUILD ₹62.8 L (@ 12%*)" },
        takeaway: "Start a dedicated Education SIP early so your child never compromises on dreams.",
        whatsappPost: "*DALAL INVESTMENT — CHILD EDUCATION PLANNER*\n\nCollege tuition and overseas education costs rise at nearly *10% every year* — much faster than everyday household inflation.\n\nLook at the numbers over *12 years*:\n• *Course Cost Today:* ₹20.0 Lakhs\n• *Estimated Cost in 12 Years:* *₹62.8 Lakhs*\n\nInstead of breaking your retirement savings or taking an expensive education loan later, a dedicated *₹18,500/month SIP (at 12% illustrative return)* can comfortably build that ₹62.8 Lakh fund.\n\nReply *EDUCATION* and we will map out an exact goal plan for your child's future.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative calculation at 12% CAGR. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "बच्चों की शिक्षा",
        headline: "10% एजुकेशन महंगाई से अपने बच्चे के सपनों को सुरक्षित रखें",
        comparisonTitle: "12 वर्षों में उच्च शिक्षा का खर्च (@ 10% महंगाई)",
        barA: { label: "आज की पढ़ाई का खर्च", valueText: "₹20.0 लाख", percent: 32 },
        barB: { label: "12 साल बाद का खर्च", valueText: "₹62.8 लाख", percent: 100 },
        keyMetric: { value: "₹18,500 / माह", label: "SIP से तैयार होगा ₹62.8 लाख फंड (@ 12%*)" },
        takeaway: "आज ही एक समर्पित एजुकेशन SIP शुरू करें ताकि भविष्य में लोन न लेना पड़े।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — चाइल्ड एजुकेशन प्लानर*\n\nउच्च शिक्षा की फीस हर साल लगभग *10% की रफ्तार* से बढ़ रही है।\n\n*12 वर्षों का गणित* देखें:\n• *आज की डिग्री का खर्च:* ₹20.0 लाख\n• *12 साल बाद अनुमानित खर्च:* *₹62.8 लाख*\n\nभविष्य में महंगे एजुकेशन लोन या रिटायरमेंट बचत तोड़ने से बचने के लिए आज *₹18,500/माह की SIP (12% उदाहरणात्मक रिटर्न पर)* आसानी से यह लक्ष्य पूरा कर सकती है।\n\nअपने बच्चे के लक्ष्य की प्लानिंग के लिए *EDUCATION* लिखकर भेजें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*12% CAGR पर आधारित उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "બાળકોનું ઉચ્ચ શિક્ષણ",
        headline: "૧૦% એજ્યુકેશન મોંઘવારી સામે બાળકના સપના સુરક્ષિત કરો",
        comparisonTitle: "૧૨ વર્ષમાં ઉચ્ચ શિક્ષણનો ખર્ચ (@ 10% મોંઘવારી)",
        barA: { label: "આજનો અભ્યાસ ખર્ચ", valueText: "₹20.0 લાખ", percent: 32 },
        barB: { label: "૧૨ વર્ષ પછીનો ખર્ચ", valueText: "₹62.8 લાખ", percent: 100 },
        keyMetric: { value: "₹18,500 / માસ", label: "SIP થી બનશે ₹62.8 લાખનું ભંડોળ (@ 12%*)" },
        takeaway: "આજે જ સમર્પિત એજ્યુકેશન SIP શરૂ કરો જેથી ભવિષ્યમાં લોન લેવી ન પડે.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — ચાઇલ્ડ એજ્યુકેશન પ્લાનર*\n\nઉચ્ચ શિક્ષણનો ખર્ચ દર વર્ષે લગભગ *૧૦% ના દરે* વધી રહ્યો છે.\n\n*૧૨ વર્ષનું ગણિત* જુઓ:\n• *આજની ડિગ્રીનો ખર્ચ:* ₹૨૦.૦ લાખ\n• *૧૨ વર્ષ પછી અંદાજિત ખર્ચ:* *₹૬૨.૮ લાખ*\n\nભવિષ્યમાં મોંઘી લોન લેવાને બદલે આજે *₹૧૮,૫૦૦/માસની SIP (૧૨% ઉદાહરણાત્મક વળતર પર)* સરળતાથી આ ભંડોળ ઊભું કરી શકે છે.\n\nતમારા બાળકના ભવિષ્યના પ્લાનિંગ માટે *EDUCATION* લખીને મોકલો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*૧૨% CAGR પર આધારિત ઉદાહરણાત્મક ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "swp-income",
    label: "SWP Monthly Retirement Income",
    prompt: "How a Systematic Withdrawal Plan (SWP) on ₹1 Crore corpus generates ₹65,000 monthly cashflow while still growing principal over 15 years.",
    content: {
      en: {
        categoryTag: "RETIREMENT • SWP",
        headline: "Generate Tax-Smart Monthly Income Without Depleting Capital",
        comparisonTitle: "₹1 CRORE CORPUS • ₹65,000/MO SWP FOR 15 YRS (@ 10%*)",
        barA: { label: "Total Income Paid Out", valueText: "₹1.17 Cr", percent: 83 },
        barB: { label: "Remaining Fund Value", valueText: "₹1.41 Cr", percent: 100 },
        keyMetric: { value: "₹2.58 Crore", label: "TOTAL PAYOUT + REMAINING CORPUS" },
        takeaway: "SWP delivers predictable monthly cashflow with far higher tax efficiency than FDs.",
        whatsappPost: "*DALAL INVESTMENT — SMART RETIREMENT INCOME (SWP)*\n\nLooking for regular monthly income in retirement without locking your money into low-yield, heavily taxed deposits?\n\nSee how a *Systematic Withdrawal Plan (SWP)* works on a *₹1 Crore corpus (at 10% illustrative return)* while withdrawing *₹65,000 every month*:\n\n• *Total Monthly Income Paid Over 15 Yrs:* ₹1.17 Crore\n• *Remaining Corpus After 15 Years:* *₹1.41 Crore*\n\nPlus, unlike FD interest where the entire payout is taxed at your slab rate, SWP taxes *only the capital gain portion* of each withdrawal!\n\nReply *SWP* to design a personalized monthly cashflow plan.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative calculation at 10% CAGR. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "रिटायरमेंट • SWP",
        headline: "मूलधन घटाए बिना हर महीने पाएं टैक्स-स्मार्ट नियमित आय",
        comparisonTitle: "₹1 करोड़ फंड • ₹65,000/माह SWP 15 वर्ष (@ 10%*)",
        barA: { label: "15 साल में मिली कुल आय", valueText: "₹1.17 करोड़", percent: 83 },
        barB: { label: "15 साल बाद बचा फंड", valueText: "₹1.41 करोड़", percent: 100 },
        keyMetric: { value: "₹2.58 करोड़", label: "कुल मासिक आय + बचा हुआ मूलधन" },
        takeaway: "SWP आपको FD की तुलना में बेहतर टैक्स बचत के साथ नियमित मासिक आय देता है।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — स्मार्ट रिटायरमेंट इनकम (SWP)*\n\nरिटायरमेंट में नियमित मासिक आय के लिए क्या आप भी केवल बैंक FD पर निर्भर हैं?\n\nदेखिए *₹1 करोड़ के फंड पर (10% उदाहरणात्मक रिटर्न)* हर महीने *₹65,000 SWP* लेने पर 15 साल में क्या होता है:\n\n• *15 वर्षों में मिली कुल मासिक आय:* ₹1.17 करोड़\n• *15 साल बाद भी बचा हुआ फंड:* *₹1.41 करोड़*\n\nसाथ ही, FD की तरह पूरे ब्याज पर टैक्स देने के बजाय SWP में *केवल मुनाफे के हिस्से पर ही टैक्स* लगता है!\n\nअपना SWP प्लान बनवाने के लिए *SWP* लिखकर भेजें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*10% CAGR पर आधारित उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "રિટાયરમેન્ટ • SWP",
        headline: "મૂડી ઘટાડ્યા વગર દર મહિને મેળવો ટેક્સ-સ્માર્ટ નિયમિત આવક",
        comparisonTitle: "₹1 કરોડ ભંડોળ • ₹65,000/માસ SWP ૧૫ વર્ષ (@ 10%*)",
        barA: { label: "૧૫ વર્ષમાં મળેલી કુલ આવક", valueText: "₹1.17 કરોડ", percent: 83 },
        barB: { label: "૧૫ વર્ષ પછી બચેલું ભંડોળ", valueText: "₹1.41 કરોડ", percent: 100 },
        keyMetric: { value: "₹2.58 કરોડ", label: "કુલ માસિક આવક + બચેલી મૂડી" },
        takeaway: "SWP તમને FD કરતાં વધુ સારી ટેક્સ બચત સાથે નિયમિત માસિક આવક આપે છે.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — સ્માર્ટ રિટાયરમેન્ટ ઇન્કમ (SWP)*\n\nરિટાયરમેન્ટમાં નિયમિત માસિક આવક માટે શું તમે પણ માત્ર બેંક FD પર નિર્ભર છો?\n\nજુઓ *₹૧ કરોડના ભંડોળ પર (૧૦% ઉદાહરણાત્મક વળતર)* દર મહિને *₹૬૫,૦૦૦ SWP* લેવાથી ૧૫ વર્ષમાં શું થાય છે:\n\n• *૧૫ વર્ષમાં મળેલી કુલ માસિક આવક:* ₹૧.૧૭ કરોડ\n• *૧૫ વર્ષ પછી પણ બચેલું ભંડોળ:* *₹૧.૪૧ કરોડ*\n\nઉપરાંત, FD ની જેમ પૂરા વ્યાજ પર ટેક્સ ભરવાને બદલે SWP માં *માત્ર નફાના ભાગ પર જ ટેક્સ* લાગે છે!\n\nતમારો SWP પ્લાન બનાવવા માટે *SWP* લખીને મોકલો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*૧૦% CAGR પર આધારિત ઉદાહરણાત્મક ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "asset-allocation",
    label: "Power of Asset Allocation",
    prompt: "Why balancing Equity, Debt & Gold delivers smoother wealth creation and protects your portfolio during sudden market swings.",
    content: {
      en: {
        categoryTag: "ASSET ALLOCATION",
        headline: "Don't Put All Your Eggs in One Market Basket",
        comparisonTitle: "PORTFOLIO FALL DURING A 30% MARKET CRASH",
        barA: { label: "100% Single-Asset", valueText: "-30.0%", percent: 100 },
        barB: { label: "Balanced Multi-Asset", valueText: "-14.5%", percent: 48 },
        keyMetric: { value: "50% Less Drop", label: "WITH SMART EQUITY • DEBT • GOLD MIX" },
        takeaway: "Asset allocation protects your peace of mind so you stay invested for long-term gains.",
        whatsappPost: "*DALAL INVESTMENT — ASSET ALLOCATION NOTE*\n\nEvery year, a different asset class tops the leaderboard — sometimes Equity, sometimes Gold, and sometimes Debt. Chasing last year's winner often leads to buying high and selling low.\n\nLook at what happens during a sudden *30% equity market correction*:\n• *100% Single-Asset Portfolio:* Drops *-30.0%*\n• *Balanced Multi-Asset Portfolio (Equity + Debt + Gold):* Cushioning limits fall to *-14.5%*\n\nA well-balanced asset mix reduces volatility by nearly half, giving you the confidence to stay invested when markets turn choppy.\n\nReply *REVIEW* for a free asset-allocation checkup of your family portfolio.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative scenario. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "एसेट एलोकेशन",
        headline: "सारा पैसा एक ही जगह न लगाएं — संतुलन से बनती है सुरक्षित संपत्ति",
        comparisonTitle: "30% बाजार गिरावट के दौरान पोर्टफोलियो पर असर",
        barA: { label: "100% सिंगल-एसेट निवेश", valueText: "-30.0%", percent: 100 },
        barB: { label: "संतुलित मल्टी-एसेट मिक्स", valueText: "-14.5%", percent: 48 },
        keyMetric: { value: "50% कम गिरावट", label: "इक्विटी • डेट • गोल्ड के सही संतुलन से" },
        takeaway: "सही एसेट एलोकेशन बाजार के उतार-चढ़ाव में आपके निवेश और मानसिक शांति दोनों को बचाता है।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — एसेट एलोकेशन नोट*\n\nहर साल एक अलग एसेट क्लास सबसे आगे रहती है — कभी इक्विटी, कभी गोल्ड, तो कभी डेट। पिछले साल के विनर के पीछे भागना अक्सर नुकसानदेह होता है।\n\nदेखिए *30% बाजार गिरावट* के समय क्या फर्क पड़ता है:\n• *100% सिंगल-एसेट पोर्टफोलियो:* *-30.0%* गिरावट\n• *संतुलित मल्टी-एसेट पोर्टफोलियो (इक्विटी + डेट + गोल्ड):* सिर्फ *-14.5%* गिरावट\n\nसही एसेट एलोकेशन आपके पोर्टफोलियो के जोखिम को लगभग आधा कर देता है।\n\nअपने पोर्टफोलियो के एसेट एलोकेशन रिव्यू के लिए *REVIEW* लिखकर भेजें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "એસેટ એલોકેશન",
        headline: "બધા પૈસા એક જ જગ્યાએ ન રોકો — સંતુલનથી બને છે સુરક્ષિત સંપત્તિ",
        comparisonTitle: "30% બજાર ઘટાડા દરમિયાન પોર્ટફોલિયો પર અસર",
        barA: { label: "100% સિંગલ-એસેટ રોકાણ", valueText: "-30.0%", percent: 100 },
        barB: { label: "સંતુલિત મલ્ટી-એસેટ મિક્સ", valueText: "-14.5%", percent: 48 },
        keyMetric: { value: "50% ઓછો ઘટાડો", label: "ઇક્વિટી • ડેટ • ગોલ્ડના યોગ્ય સંતુલનથી" },
        takeaway: "યોગ્ય એસેટ એલોકેશન બજારની વધઘટમાં તમારા રોકાણ અને માનસિક શાંતિ બંને બચાવે છે.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — એસેટ એલોકેશન નોટ*\n\nદર વર્ષે એક અલગ એસેટ ક્લાસ આગળ રહે છે — ક્યારેક ઇક્વિટી, ક્યારેક ગોલ્ડ, તો ક્યારેક ડેટ.\n\nજુઓ *૩૦% બજાર ઘટાડા* સમયે શું તફાવત પડે છે:\n• *૧૦૦% સિંગલ-એસેટ પોર્ટફોલિયો:* *-૩૦.૦%* ઘટાડો\n• *સંતુલિત મલ્ટી-એસેટ પોર્ટફોલિયો (ઇક્વિટી + ડેટ + ગોલ્ડ):* માત્ર *-૧૪.૫%* ઘટાડો\n\nયોગ્ય એસેટ એલોકેશન જોખમને લગભગ અડધું કરી દે છે અને તમને લાંબા ગાળા સુધી રોકાણ જાળવી રાખવાનો વિશ્વાસ આપે છે.\n\nતમારા પોર્ટફોલિયોના રિવ્યુ માટે *REVIEW* લખીને મોકલો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*ઉદાહરણાत्मक ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  },
  {
    id: "emergency-buffer",
    label: "6-Month Emergency Shield",
    prompt: "Why keeping 6 months of household expenses in Liquid Funds protects your long-term equity SIPs from sudden medical or business emergencies.",
    content: {
      en: {
        categoryTag: "EMERGENCY SHIELD",
        headline: "Protect Your Long-Term SIPs With a 6-Month Cash Shield",
        comparisonTitle: "EMERGENCY BUFFER FOR ₹75,000/MO FAMILY EXPENSES",
        barA: { label: "Savings Account (3% p.a.)", valueText: "₹4.63 L", percent: 94 },
        barB: { label: "Liquid Mutual Fund (6.8%*)", valueText: "₹4.81 L", percent: 100 },
        keyMetric: { value: "6 Months", label: "EXPENSES IN INSTANT LIQUID FUNDS" },
        takeaway: "An emergency fund ensures you never have to sell equity investments in a crisis.",
        whatsappPost: "*DALAL INVESTMENT — FINANCIAL SAFETY FIRST*\n\nThe #1 reason investors break their long-term SIPs early is an unexpected medical bill, car repair, or temporary business cash crunch.\n\nBefore aggressively investing for wealth, build a *6-Month Emergency Shield* (e.g., *₹4.5 Lakhs* for a family spending ₹75,000/month):\n\n• *Idle Savings Account (~3%):* Grows to ₹4.63 L in 1 year\n• *Liquid Mutual Fund (~6.8% illustrative):* Grows to *₹4.81 L* with 24-hour bank redemption\n\nWhen your emergency shield is ready, your equity SIPs can compound undisturbed for decades!\n\nReply *LIQUID* to set up your family's emergency buffer.\n\n_— Dalal Investment_\n_Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor | ARN-6217)_\n_*Illustrative calculation. Mutual Fund investments are subject to market risks, read all scheme related documents carefully._"
      },
      hi: {
        categoryTag: "इमरजेंसी सुरक्षा",
        headline: "6 महीने के इमरजेंसी फंड से अपनी लंबी SIP को सुरक्षित रखें",
        comparisonTitle: "₹75,000/माह घरेलू खर्च के लिए 6 महीने का बफर",
        barA: { label: "सेविंग्स अकाउंट (3% सालाना)", valueText: "₹4.63 लाख", percent: 94 },
        barB: { label: "लिक्विड म्यूचुअल फंड (6.8%*)", valueText: "₹4.81 लाख", percent: 100 },
        keyMetric: { value: "6 महीने का खर्च", label: "तुरंत उपलब्ध लिक्विड फंड में रखें" },
        takeaway: "मजबूत इमरजेंसी फंड होने पर किसी भी संकट में आपको अपनी इक्विटी SIP नहीं तोड़नी पड़ती।",
        whatsappPost: "*दलाल इन्वेस्टमेंट — फाइनेंशियल सेफ्टी फर्स्ट*\n\nअधिकांश निवेशक अपनी लंबी SIP बीच में इसलिए तोड़ देते हैं क्योंकि अचानक मेडिकल या घर का बड़ा खर्च आ जाता है।\n\nयदि आपका मासिक घरेलू खर्च ₹75,000 है, तो पहले *6 महीने का इमरजेंसी फंड (₹4.5 लाख)* तैयार करें:\n\n• *सामान्य सेविंग्स अकाउंट (~3%):* 1 साल में ₹4.63 लाख\n• *लिक्विड म्यूचुअल फंड (~6.8% उदाहरणात्मक):* *₹4.81 लाख* (24 घंटे में बैंक में उपलब्ध)\n\nजब इमरजेंसी सुरक्षा तैयार होती है, तो आपकी इक्विटी SIP बिना रुके वर्षों तक बढ़ती रहती है!\n\nअपना इमरजेंसी फंड शुरू करने के लिए *LIQUID* लिखकर भेजें।\n\n_— दलाल इन्वेस्टमेंट_\n_उदय अशोकभाई दलाल (AMFI रजिस्टर्ड म्यूचुअल फंड डिस्ट्रीब्यूटर | ARN-6217)_\n_*उदाहरणात्मक गणना। म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं।_"
      },
      gu: {
        categoryTag: "ઇમરજન્સી સુરક્ષા",
        headline: "૬ મહિનાના ઇમરજન્સી ફંડથી તમારી લાંબી SIP સુરક્ષિત રાખો",
        comparisonTitle: "₹75,000/માસ ઘરખર્ચ માટે ૬ મહિનાનું બફર",
        barA: { label: "સેવિંગ્સ એકાઉન્ટ (3% વાર્ષિક)", valueText: "₹4.63 લાખ", percent: 94 },
        barB: { label: "લિક્વિડ મ્યુચ્યુઅલ ફંડ (6.8%*)", valueText: "₹4.81 લાખ", percent: 100 },
        keyMetric: { value: "૬ મહિનાનો ખર્ચ", label: "તરત ઉપલબ્ધ લિક્વિડ ફંડમાં રાખો" },
        takeaway: "મજબૂત ઇમરજન્સી ફંડ હોય તો કોઈપણ મુશ્કેલીમાં તમારી ઇક્વિટી SIP તોડવી પડતી નથી.",
        whatsappPost: "*દલાલ ઇન્વેસ્ટમેન્ટ — ફાઇનાન્શિયલ સેફ્ટી ફર્સ્ટ*\n\nમોટાભાગના રોકાણકારો અચાનક આવતા મેડિકલ કે ઘરના મોટા ખર્ચને કારણે પોતાની લાંબી SIP વચ્ચેથી બંધ કરી દે છે.\n\nજો તમારો માસિક ઘરખર્ચ ₹૭૫,૦૦૦ હોય, તો પહેલા *૬ મહિનાનું ઇમરજન્સી ફંડ (₹૪.૫ લાખ)* તૈયાર કરો:\n\n• *સેવિંગ્સ એકાઉન્ટ (~૩%):* ૧ વર્ષમાં ₹૪.૬૩ લાખ\n• *લિક્વિડ મ્યુચ્યુઅલ ફંડ (~૬.૮% ઉદાહરણાત્મક):* *₹૪.૮૧ લાખ* (૨૪ કલાકમાં બેંકમાં ઉપલબ્ધ)\n\nજ્યારે ઇમરજન્સી સુરક્ષા તૈયાર હોય, ત્યારે તમારી ઇક્વિટી SIP વર્ષો સુધી અવિરત વધતી રહે છે!\n\nતમારું ઇમરજન્સી ફંડ શરૂ કરવા માટે *LIQUID* લખીને મોકલો.\n\n_— દલાલ ઇન્વેસ્ટમેન્ટ_\n_ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર | ARN-6217)_\n_*ઉદાહરણાત્મક ગણતરી. મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે._"
      }
    }
  }
];