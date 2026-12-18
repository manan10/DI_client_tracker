import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigationType } from "react-router-dom";
import {
  Search,
  Clock,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  PhoneCall,
  Calendar,
  Tag,
  X
} from "lucide-react";
import { useApi } from "../../../shared/hooks/useApi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const BLOGS_SCROLL_KEY = "dalal_blogs_scroll_y";

// Forgiving typo-tolerant matcher (handles exact substring + 1–2 char typos per word)
const editDistance = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
};

const isFuzzyMatch = (fields, query) => {
  const combined = fields.filter(Boolean).join(" ").toLowerCase();
  if (!combined) return false;
  if (combined.includes(query)) return true;

  const queryWords = query.split(/\s+/).filter((w) => w.length >= 3);
  if (queryWords.length === 0) return false;
  const targetWords = combined.split(/[\s,.\-—/()]+/).filter(Boolean);

  return queryWords.every((qw) => {
    if (combined.includes(qw)) return true;
    const maxEdits = qw.length >= 7 ? 2 : 1;
    return targetWords.some((tw) => editDistance(qw, tw) <= maxEdits);
  });
};

const BlogsSkeleton = () => (
  <div className="space-y-8 lg:space-y-12 animate-pulse" aria-hidden="true">
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pb-8 lg:pb-10 border-b border-slate-200 dark:border-white/[0.08]">
      <div className="lg:col-span-8 bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 rounded-2xl lg:rounded-xl p-5 sm:p-8 lg:p-10 space-y-5">
        <div className="flex gap-2.5">
          <div className="h-5 w-20 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-5 w-24 rounded bg-slate-200 dark:bg-white/10" />
        </div>
        <div className="h-9 w-4/5 rounded-lg bg-slate-200 dark:bg-white/10" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-white/[0.06]" />
        <div className="h-4 w-2/3 rounded bg-slate-100 dark:bg-white/[0.06]" />
        <div className="pt-6 border-t border-slate-100 dark:border-white/[0.07] flex justify-between items-center">
          <div className="h-4 w-40 rounded bg-slate-100 dark:bg-white/[0.06]" />
          <div className="h-9 w-32 rounded-xl bg-slate-200 dark:bg-white/10" />
        </div>
      </div>
      <div className="hidden lg:block lg:col-span-4 bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 rounded-xl p-6 space-y-4">
        <div className="h-4 w-28 rounded bg-slate-200 dark:bg-white/10" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
            <div className="h-3 w-16 rounded bg-slate-100 dark:bg-white/[0.06]" />
            <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/10" />
          </div>
        ))}
      </div>
    </section>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] rounded-lg p-6 space-y-4"
        >
          <div className="h-4 w-20 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-6 w-5/6 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-4 w-full rounded bg-slate-100 dark:bg-white/[0.06]" />
          <div className="h-4 w-2/3 rounded bg-slate-100 dark:bg-white/[0.06]" />
        </div>
      ))}
    </div>
  </div>
);

const UI_TEXT = {
  en: {
    brandSub: "Uday Ashokbhai Dalal • AMFI-Registered Mutual Fund Distributor",
    publicationName: "The Investor Journal",
    editionTag: "INVESTOR EDUCATION & INSIGHTS DESK",
    headlineStart: "Disciplined Investing, ",
    headlineItalic: "Explained Simply",
    heroSub:
      "Practical explainers on SIP compounding, inflation, SWP cashflows, and long-term mutual fund habits—without the market noise.",
    searchPlaceholder: "Search articles (e.g. Step-Up SIP, Inflation, SWP)...",
    allCategories: "All Editions",
    featuredBadge: "Lead Story",
    moreStories: "More Guides & Analysis",
    latestRailTitle: "Quick Index",
    readArticle: "Read Full Article",
    emptyTitle: "No published articles match your filter",
    emptySub:
      "Clear your search term or select 'All Editions' to browse all investor guides.",
    clearFilters: "Reset Filters",
    ctaKicker: "COMPLIMENTARY PORTFOLIO REVIEW",
    ctaTitle: "Align Your SIPs & Family Goals With Clear Guidance",
    ctaSub:
      "Speak directly with Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor • ARN-6217) for a transparent review of your mutual fund folios.",
    ctaReviewBtn: "Book a Portfolio Review",
    ctaBtn: "Chat on WhatsApp",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All articles and calculations on this page are purely for investor education and illustrative purposes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    brandSub: "उदय अशोकभाई दलाल • AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर",
    publicationName: "निवेशक पत्रिका",
    editionTag: "निवेशक शिक्षा एवं इनसाइट्स डेस्क",
    headlineStart: "अनुशासित निवेश, ",
    headlineItalic: "सरल शब्दों में",
    heroSub:
      "SIP कंपाउंडिंग, महंगाई, SWP कैशफ्लो और दीर्घकालिक म्यूचुअल फंड आदतों पर व्यावहारिक लेख—बाजार के शोर से दूर।",
    searchPlaceholder: "लेख खोजें (जैसे Step-Up SIP, महंगाई, SWP)...",
    allCategories: "सभी विषय",
    featuredBadge: "मुख्य लेख",
    moreStories: "अन्य मार्गदर्शिकाएं और विश्लेषण",
    latestRailTitle: "त्वरित सूची",
    readArticle: "पूरा लेख पढ़ें",
    emptyTitle: "कोई प्रकाशित लेख नहीं मिला",
    emptySub:
      "कृपया सर्च फ़िल्टर साफ़ करें या सभी लेख देखने के लिए 'सभी विषय' चुनें।",
    clearFilters: "फ़िल्टर साफ़ करें",
    ctaKicker: "निःशुल्क पोर्टफोलियो समीक्षा",
    ctaTitle: "अपने लक्ष्यों और SIP को सही दिशा दें",
    ctaSub:
      "अपने म्यूचुअल फंड फोलियो की स्पष्ट समीक्षा के लिए उदय अशोकभाई दलाल (AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217) से सीधे जुड़ें।",
    ctaReviewBtn: "पोर्टफोलियो समीक्षा बुक करें",
    ctaBtn: "WhatsApp पर बात करें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस पृष्ठ पर दिए गए सभी लेख और गणनाएं केवल निवेशक शिक्षा और उदाहरणात्मक उद्देश्यों के लिए हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    brandSub: "ઉદય અશોકભાઈ દલાલ • AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
    publicationName: "રોકાણકાર જર્નલ",
    editionTag: "રોકાણકાર શિક્ષણ અને ઇનસાઇટ્સ ડેસ્ક",
    headlineStart: "શિસ્તબદ્ધ રોકાણ, ",
    headlineItalic: "સરળ સમજૂતી સાથે",
    heroSub:
      "SIP કમ્પાઉન્ડિંગ, મોંઘવારી, SWP કેશફ્લો અને લાંબા ગાળાની મ્યુચ્યુઅલ ફંડ આદતો પર ઉપયોગી લેખો—બજારના શોરબકોરથી દૂર.",
    searchPlaceholder: "લેખ શોધો (જેમ કે Step-Up SIP, મોંઘવારી, SWP)...",
    allCategories: "બધા વિષયો",
    featuredBadge: "મુખ્ય લેખ",
    moreStories: "વધુ માર્ગદર્શિકા અને વિશ્લેષણ",
    latestRailTitle: "ઝડપી સૂચિ",
    readArticle: "સંપૂર્ણ લેખ વાંચો",
    emptyTitle: "કોઈ પ્રકાશિત લેખ મળ્યો નથી",
    emptySub:
      "કૃપા કરીને સર્ચ ફિલ્ટર દૂર કરો અથવા બધા લેખો જોવા માટે 'બધા વિષયો' પસંદ કરો.",
    clearFilters: "ફિલ્ટર દૂર કરો",
    ctaKicker: "વિનામૂલ્યે પોર્ટફોલિયો રિવ્યુ",
    ctaTitle: "તમારા લક્ષ્યો અને SIP નું યોગ્ય આયોજન કરો",
    ctaSub:
      "તમારા મ્યુચ્યુઅલ ફંડ ફોલિયોની પારદર્શક સમીક્ષા માટે ઉદય અશોકભાઈ દલાલ (AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217) સાથે સીધા જોડાઓ.",
    ctaReviewBtn: "પોર્ટફોલિયો રિવ્યુ બુક કરો",
    ctaBtn: "WhatsApp પર વાત કરો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ પૃષ્ઠ પરના તમામ લેખો અને ગણતરીઓ માત્ર રોકાણકાર શિક્ષણ અને ઉદાહરણાત્મક હેતુઓ માટે છે. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const ACCENT_STYLES = {
  emerald: {
    pill: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30",
    dot: "bg-emerald-600 dark:bg-emerald-400",
    borderTop: "border-t-emerald-600 dark:border-t-emerald-500"
  },
  sky: {
    pill: "text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/30",
    dot: "bg-sky-600 dark:bg-sky-400",
    borderTop: "border-t-sky-600 dark:border-t-sky-500"
  },
  amber: {
    pill: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30",
    dot: "bg-amber-600 dark:bg-amber-400",
    borderTop: "border-t-amber-600 dark:border-t-amber-500"
  },
  indigo: {
    pill: "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30",
    dot: "bg-indigo-600 dark:bg-indigo-400",
    borderTop: "border-t-indigo-600 dark:border-t-indigo-500"
  }
};

const Blogs = () => {
  const { request } = useApi();
  const navType = useNavigationType();

  const [lang, setLang] = usePublicLang();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const t = UI_TEXT[lang] || UI_TEXT.en;

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0B0C10]";

  // Preserve scroll position only on browser Back/Forward (POP)
  useEffect(() => {
    if (navType === "POP") {
      const savedY = sessionStorage.getItem(BLOGS_SCROLL_KEY);
      if (savedY) {
        const y = parseInt(savedY, 10);
        if (!Number.isNaN(y) && y > 0) {
          requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
        }
      }
    }
    const handleScroll = () => {
      sessionStorage.setItem(BLOGS_SCROLL_KEY, String(window.scrollY));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      sessionStorage.setItem(BLOGS_SCROLL_KEY, String(window.scrollY));
      window.removeEventListener("scroll", handleScroll);
    };
  }, [navType]);

  useEffect(() => {
    let isMounted = true;
    const fetchBlogs = async () => {
      try {
        const res = await request("/blogs/public", "GET");
        if (isMounted && res?.success) {
          setBlogs(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.error("Failed to fetch public blogs:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchBlogs();
    return () => {
      isMounted = false;
    };
  }, [request]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(blogs.map((b) => b.category).filter(Boolean))
    );
    return ["ALL", ...unique];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return blogs.filter((b) => {
      if (selectedCategory !== "ALL" && b.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return isFuzzyMatch(
        [
          b.content?.en?.title,
          b.content?.hi?.title,
          b.content?.gu?.title,
          b.content?.en?.subtitle,
          b.content?.hi?.subtitle,
          b.content?.gu?.subtitle,
          b.category,
          ...(Array.isArray(b.tags) ? b.tags : [])
        ],
        q
      );
    });
  }, [blogs, selectedCategory, searchQuery]);

  const featuredBlog = useMemo(() => {
    if (selectedCategory !== "ALL" || searchQuery.trim()) return null;
    return filteredBlogs.find((b) => b.featured) || filteredBlogs[0] || null;
  }, [filteredBlogs, selectedCategory, searchQuery]);

  const remainingBlogs = useMemo(() => {
    if (!featuredBlog) return filteredBlogs;
    return filteredBlogs.filter((b) => b._id !== featuredBlog._id);
  }, [filteredBlogs, featuredBlog]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }, []);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="mayfair-blogs min-h-screen bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip selection:bg-emerald-500/20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-blogs {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-blogs .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-blogs .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>
      <Navbar lang={lang} setLang={setLang} />

      {/* =================================================================== */}
      {/* EDITORIAL PUBLICATION MASTHEAD                                      */}
      {/* =================================================================== */}
      <header className="border-b border-slate-200/90 dark:border-white/10">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-5 sm:pt-10 lg:pt-12 pb-0">
          {/* Top Dateline Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 lg:pb-4 lg:mb-6 border-b border-slate-200/80 dark:border-white/10 text-[10.5px] lg:text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
            <div className="flex items-center gap-2.5">
              <span className="h-[1.5px] w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
              <span className="text-amber-800 dark:text-amber-300 font-semibold">
                <ScrambleText text={t.publicationName} lang={lang} />
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-zinc-700">
                •
              </span>
              <span className="hidden sm:inline text-slate-500 dark:text-zinc-400">
                <ScrambleText text={t.editionTag} lang={lang} />
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px]">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{todayFormatted}</span>
            </div>
          </div>

          {/* Editorial Headline & Search Expand Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-end pb-5 lg:pb-7">
            <div className="lg:col-span-8 space-y-2 lg:space-y-3">
              <h1 className="font-serif text-[1.9rem] sm:text-5xl lg:text-[3.5rem] text-slate-950 dark:text-slate-100 leading-[1.12]">
                <ScrambleText text={t.headlineStart} lang={lang} />
                <span>
                  <ScrambleText text={t.headlineItalic} lang={lang} />
                </span>
              </h1>
              <p className="font-sans text-[13.5px] sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 leading-relaxed max-w-prose">
                <ScrambleText text={t.heroSub} lang={lang} />
              </p>
            </div>

            {/* Expandable Forgiving Search Input */}
            <div className="lg:col-span-4 w-full flex lg:justify-end">
              <div
                className={`relative w-full transition-all duration-250 ease-out origin-right ${
                  searchFocused || searchQuery
                    ? "lg:w-full scale-[1.01] shadow-sm"
                    : "lg:w-[88%]"
                }`}
              >
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className={`w-full pl-10 pr-9 py-2.5 sm:py-3 rounded-xl bg-white dark:bg-[#111318] border border-slate-300/90 dark:border-white/15 focus:border-slate-900 dark:focus:border-emerald-400 text-xs sm:text-sm text-slate-900 dark:text-zinc-100 outline-none transition-all ${focusRingClass}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer rounded-md ${focusRingClass}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Newspaper Section Navigation Tabs */}
          <nav
            aria-label="Article categories"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar border-t border-slate-200/70 dark:border-white/10 pt-1"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-3 text-xs sm:text-[13px] font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-slate-950 dark:border-emerald-400 text-slate-950 dark:text-white"
                      : "border-transparent text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200"
                  }`}
                >
                  {cat === "ALL" ? t.allCategories : cat}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MAIN BROADSHEET CONTENT WORKSPACE                                   */}
      {/* =================================================================== */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 lg:py-12 space-y-8 lg:space-y-12">
        {loading ? (
          <BlogsSkeleton />
        ) : filteredBlogs.length === 0 ? (
          <div className="bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.09] rounded-lg p-10 sm:p-16 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              {t.emptyTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
              {t.emptySub}
            </p>
            {(selectedCategory !== "ALL" || searchQuery) && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setSearchQuery("");
                  }}
                  className="px-4 py-2 rounded-md bg-slate-900 dark:bg-sky-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {t.clearFilters}
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* =============================================================== */}
            {/* LEAD FEATURED STORY + QUICK INDEX SIDEBAR (12-COL BROADSHEET)    */}
            {/* =============================================================== */}
            {featuredBlog &&
              (() => {
                const loc =
                  featuredBlog.content?.[lang] || featuredBlog.content?.en || {};
                const accent =
                  ACCENT_STYLES[featuredBlog.themeAccent] ||
                  ACCENT_STYLES.emerald;
                const callout = loc.comparisonCallout;
                const keyPoints = Array.isArray(loc.keyTakeaways)
                  ? loc.keyTakeaways.slice(0, 3)
                  : [];

                return (
                  <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 pb-8 lg:pb-10 border-b border-slate-200 dark:border-white/[0.08]">
                    {/* Left 8 Columns: Lead Story Editorial */}
                    <article className="lg:col-span-8 flex flex-col justify-between bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 rounded-2xl lg:rounded-xl p-5 sm:p-8 lg:p-10">
                      <div className="space-y-3.5 lg:space-y-5">
                        {/* Metadata Kicker */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest bg-slate-950 dark:bg-sky-500 text-white">
                            {t.featuredBadge}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${accent.pill}`}
                          >
                            {featuredBlog.category}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{loc.readTime || "4 min read"}</span>
                          </span>
                        </div>

                        {/* Lead Headline */}
                        <Link
                          to={`/blogs/${featuredBlog.slug}`}
                          className="block group"
                        >
                          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors leading-[1.2]">
                            {loc.title || featuredBlog.content?.en?.title}
                          </h2>
                        </Link>

                        {/* Lead Excerpt */}
                        {loc.subtitle && (
                          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                            {loc.subtitle}
                          </p>
                        )}

                        {/* Key Takeaways Preview (Desktop / Tablet only to keep mobile compact) */}
                        {keyPoints.length > 0 && (
                          <ul className="hidden sm:block space-y-2 pt-1 border-l-2 border-slate-300 dark:border-white/15 pl-4">
                            {keyPoints.map((point, idx) => (
                              <li
                                key={idx}
                                className="text-xs sm:text-sm text-slate-700 dark:text-zinc-300 leading-snug"
                              >
                                {point}
                              </li>
                            ))}
                          </ul>
                        )}

                        {/* Inline Comparison Data Strip (When Available) */}
                        {callout?.heading && (
                          <div className="mt-4 bg-[#FAF9F6] dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] rounded-lg p-4 sm:p-5 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
                                {callout.heading}
                              </span>
                              {callout.highlightNote && (
                                <span className="hidden sm:inline-block text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                                  {callout.highlightNote}
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                              <div className="p-3.5 rounded-md bg-white dark:bg-[#14171F] border border-slate-200 dark:border-white/[0.08]">
                                <span className="text-[11px] text-slate-500 dark:text-zinc-400 block">
                                  {callout.leftLabel}
                                </span>
                                <span className="text-lg sm:text-xl font-extrabold font-mono text-slate-800 dark:text-zinc-100 mt-0.5 block">
                                  {callout.leftValue}
                                </span>
                              </div>
                              <div className="p-3.5 rounded-md bg-white dark:bg-[#14171F] border border-emerald-300 dark:border-emerald-500/40">
                                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block">
                                  {callout.rightLabel}
                                </span>
                                <span className="text-lg sm:text-xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300 mt-0.5 block">
                                  {callout.rightValue}
                                </span>
                              </div>
                            </div>

                            {callout.highlightNote && (
                              <p className="sm:hidden text-xs font-bold text-emerald-700 dark:text-emerald-300 pt-1">
                                {callout.highlightNote}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Article Footer Row */}
                      <div className="pt-6 mt-6 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
                        <div className="text-xs text-slate-500 dark:text-zinc-400">
                          <span className="font-semibold text-slate-800 dark:text-zinc-200">
                            By Uday Ashokbhai Dalal
                          </span>
                          <span className="mx-2 text-slate-300 dark:text-zinc-700">
                            •
                          </span>
                          <span>
                            {formatDate(
                              featuredBlog.publishedAt || featuredBlog.createdAt
                            )}
                          </span>
                        </div>

                        <Link
                          to={`/blogs/${featuredBlog.slug}`}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111827] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs font-semibold transition-colors"
                        >
                          <span>{t.readArticle}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>

                    {/* Right 4 Columns: Editorial Quick-Index Rail (Desktop only; mobile uses top category tabs + directory) */}
                    <aside className="hidden lg:flex lg:col-span-4 flex-col justify-between bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 rounded-xl p-6 sm:p-7">
                      <div>
                        <div className="flex items-center justify-between pb-3.5 mb-4 border-b-2 border-slate-900 dark:border-white/20">
                          <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                            {t.latestRailTitle}
                          </h3>
                          <span className="text-[11px] font-mono font-bold text-slate-400">
                            {blogs.length}{" "}
                            {blogs.length === 1 ? "Guide" : "Guides"}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-white/[0.07]">
                          {blogs.slice(0, 5).map((item, idx) => {
                            const itemLoc =
                              item.content?.[lang] || item.content?.en || {};
                            return (
                              <Link
                                key={item._id}
                                to={`/blogs/${item.slug}`}
                                className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5 group"
                              >
                                <span className="font-serif text-lg font-bold text-slate-300 dark:text-zinc-600 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-none pt-0.5">
                                  0{idx + 1}
                                </span>
                                <div className="min-w-0 flex-1 space-y-1">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 block">
                                    {item.category}
                                  </span>
                                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors leading-snug line-clamp-2">
                                    {itemLoc.title || item.content?.en?.title}
                                  </h4>
                                  <span className="text-[11px] text-slate-400 block">
                                    {itemLoc.readTime || "4 min read"}
                                  </span>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      {/* Topic Pills Cloud */}
                      {categories.length > 2 && (
                        <div className="pt-6 mt-6 border-t border-slate-100 dark:border-white/[0.07] space-y-2.5">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            <Tag className="w-3 h-3" />
                            <span>Topics Covered</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {categories
                              .filter((c) => c !== "ALL")
                              .map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() => setSelectedCategory(cat)}
                                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-[11px] font-semibold text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
                                >
                                  {cat}
                                </button>
                              ))}
                          </div>
                        </div>
                      )}
                    </aside>
                  </section>
                );
              })()}

            {/* =============================================================== */}
            {/* ARTICLE DIRECTORY GRID (3-COLUMN MAGAZINE LAYOUT)               */}
            {/* =============================================================== */}
            {remainingBlogs.length > 0 && (
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-3">
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-slate-800 dark:text-zinc-200">
                    {featuredBlog
                      ? t.moreStories
                      : selectedCategory === "ALL"
                        ? t.allCategories
                        : selectedCategory}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {remainingBlogs.length}{" "}
                    {remainingBlogs.length === 1 ? "Article" : "Articles"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {remainingBlogs.map((blog, idx) => {
                    const loc =
                      blog.content?.[lang] || blog.content?.en || {};
                    const accent =
                      ACCENT_STYLES[blog.themeAccent] || ACCENT_STYLES.emerald;

                    return (
                      <Link
                        key={blog._id}
                        to={`/blogs/${blog.slug}`}
                        style={{ animationDelay: `${Math.min(idx * 35, 180)}ms` }}
                        className={`bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] border-t-4 ${accent.borderTop} hover:border-slate-400 dark:hover:border-white/25 rounded-lg p-6 flex flex-col justify-between transition-all group shadow-2xs active:scale-[0.99] ${focusRingClass}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${accent.pill}`}
                            >
                              {blog.category}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                              <Clock className="w-3 h-3" />
                              <span>{loc.readTime || "4 min read"}</span>
                            </span>
                          </div>

                          <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors leading-snug">
                            {loc.title || blog.content?.en?.title}
                          </h3>

                          {loc.subtitle && (
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                              {loc.subtitle}
                            </p>
                          )}
                        </div>

                        <div className="pt-5 mt-5 border-t border-slate-100 dark:border-white/[0.07] flex items-center justify-between">
                          <span className="text-[11px] font-medium text-slate-400">
                            {formatDate(blog.publishedAt || blog.createdAt)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 dark:text-sky-400 group-hover:text-sky-700 dark:group-hover:text-sky-300">
                            <span>{t.readArticle}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* =================================================================== */}
        {/* INVESTOR PORTFOLIO REVIEW BANNER                                    */}
        {/* =================================================================== */}
        <section className="bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 text-white rounded-2xl lg:rounded-xl p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
          <div className="space-y-1.5 lg:space-y-2 max-w-2xl">
            <span className="font-sans text-[10.5px] lg:text-[11px] font-semibold uppercase tracking-widest text-amber-400 block">
              {t.ctaKicker}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl text-white leading-snug">
              {t.ctaTitle}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t.ctaSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-6 lg:py-3.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{t.ctaReviewBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`https://wa.me/919898065499?text=${encodeURIComponent(
                "Hello Udaybhai, I was reading the investor guides on Dalal Investments and would like to discuss my mutual fund folios."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 lg:px-6 lg:py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-sans text-xs sm:text-sm font-semibold transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.ctaBtn}</span>
            </a>
          </div>
        </section>
      </main>

      {/* =================================================================== */}
      {/* SEBI COMPLIANCE & DISTRIBUTOR FOOTER                                */}
      {/* =================================================================== */}
      <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />

      <SeoHead
        title="The Investor Journal | Mutual Fund & SIP Guides • Dalal Investments"
        description={t.heroSub}
        canonicalUrl={`${origin}/blogs`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "FinancialService",
          name: "Dalal Investments",
          description:
            "AMFI-Registered Mutual Fund Distributor (ARN-6217) led by Uday Ashokbhai Dalal in Surat, Gujarat.",
          telephone: "+91-98980-65499",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Surat",
            addressRegion: "Gujarat",
            addressCountry: "IN"
          },
          url: `${origin}/blogs`
        }}
      />
    </div>
  );
};

export default Blogs;