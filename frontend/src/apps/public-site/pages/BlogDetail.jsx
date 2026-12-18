import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Send,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  PhoneCall,
  BookOpen,
  Calendar,
  Share2,
  ListOrdered,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../shared/hooks/useApi";
import Logo from "../../../assets/logo_nobrand.png";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const BlogDetailSkeleton = () => (
  <div className="flex-1 animate-pulse" aria-hidden="true">
    <div className="border-b border-slate-200/90 dark:border-white/10">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-10 space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="h-4 w-36 rounded bg-slate-200 dark:bg-white/10" />
          <div className="flex gap-2">
            <div className="h-8 w-24 rounded-md bg-slate-200 dark:bg-white/10" />
            <div className="h-8 w-32 rounded-md bg-slate-200 dark:bg-white/10" />
          </div>
        </div>
        <div className="max-w-4xl space-y-4">
          <div className="flex gap-2.5">
            <div className="h-5 w-24 rounded bg-slate-200 dark:bg-white/10" />
            <div className="h-5 w-20 rounded bg-slate-100 dark:bg-white/[0.06]" />
          </div>
          <div className="h-10 w-4/5 rounded-lg bg-slate-200 dark:bg-white/10" />
          <div className="h-5 w-2/3 rounded bg-slate-100 dark:bg-white/[0.06]" />
        </div>
      </div>
    </div>
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-8 space-y-6">
        <div className="h-32 rounded-r-lg bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08]" />
        <div className="space-y-3 max-w-3xl">
          <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-white/10" />
          <div className="h-4 w-4/5 rounded bg-slate-100 dark:bg-white/[0.06]" />
        </div>
      </div>
      <div className="hidden lg:block lg:col-span-4 space-y-5">
        <div className="h-48 rounded-xl bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08]" />
        <div className="h-36 rounded-xl bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08]" />
      </div>
    </div>
  </div>
);

const DETAIL_TEXT = {
  en: {
    brandSub: "Uday Ashokbhai Dalal • AMFI-Registered Mutual Fund Distributor",
    publicationName: "The Investor Journal",
    backBtn: "All Editions",
    keyTakeaways: "Key Takeaways",
    tocHeading: "In This Guide",
    shareHeading: "Share This Guide",
    copyLink: "Copy Link",
    copied: "Copied",
    shareWhatsapp: "Share on WhatsApp",
    authorLabel: "WRITTEN & REVIEWED BY",
    authorRole: "AMFI-Registered Mutual Fund Distributor • ARN-6217",
    aiBadge: "AI-Assisted • Distributor Reviewed",
    calloutIllustrationNote:
      "*Figures shown above are hypothetical arithmetic illustrations based on assumed rates of return for educational purposes only, and do not represent actual or guaranteed returns.",
    aiDisclosure:
      "Editorial Transparency & Illustration Note: This educational guide was drafted with AI assistance and reviewed for clarity and accuracy by Dalal Investments. All figures, return rates, and examples shown are hypothetical illustrations based on assumed rates of return and do not represent actual scheme performance or guaranteed future returns.",
    sidebarCtaTitle: "Need Help Applying This to Your Portfolio?",
    sidebarCtaSub:
      "Get a 1-on-1 mutual fund & SIP review aligned to your family's goals.",
    sidebarCtaBtn: "Chat on WhatsApp",
    ctaKicker: "COMPLIMENTARY PORTFOLIO REVIEW",
    ctaTitle: "Have Questions About How This Applies to Your Family?",
    ctaSub:
      "Speak directly with Uday Ashokbhai Dalal (+91 98980 65499) for transparent, goal-aligned Mutual Fund distribution support.",
    ctaReviewBtn: "Book a Portfolio Review",
    ctaBtn: "Message on WhatsApp",
    moreGuides: "Continue Reading",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All numbers, return percentages, calculations, and examples shown in this article are purely hypothetical and arithmetic illustrations based on assumed rates of return for investor education only—they do not represent actual scheme figures or guaranteed outcomes. This educational guide was drafted with AI assistance and reviewed by Dalal Investments. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    brandSub: "उदय अशोकभाई दलाल • AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर",
    publicationName: "निवेशक पत्रिका",
    backBtn: "सभी लेख",
    keyTakeaways: "मुख्य बिंदु",
    tocHeading: "इस लेख में",
    shareHeading: "यह लेख साझा करें",
    copyLink: "लिंक कॉपी करें",
    copied: "कॉपी हो गया",
    shareWhatsapp: "WhatsApp पर शेयर करें",
    authorLabel: "लेखक एवं समीक्षक",
    authorRole: "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217",
    aiBadge: "AI-सहायता प्राप्त • डिस्ट्रीब्यूटर द्वारा समीक्षित",
    calloutIllustrationNote:
      "*ऊपर दिखाए गए आंकड़े केवल शैक्षिक उद्देश्य से अनुमानित रिटर्न दरों पर आधारित काल्पनिक गणितीय चित्रण हैं, और वास्तविक या सुनिश्चित रिटर्न का प्रतिनिधित्व नहीं करते हैं।",
    aiDisclosure:
      "संपादकीय पारदर्शिता एवं चित्रण नोट: यह शैक्षिक लेख AI की सहायता से तैयार किया गया है और दलाल इन्वेस्टमेंट्स द्वारा सटीकता एवं स्पष्टता के लिए समीक्षित है। इसमें दिखाए गए सभी आंकड़े, रिटर्न दरें और उदाहरण अनुमानित रिटर्न पर आधारित काल्पनिक चित्रण हैं और वास्तविक या गारंटीकृत रिटर्न नहीं हैं।",
    sidebarCtaTitle: "अपने पोर्टफोलियो के लिए सहायता चाहिए?",
    sidebarCtaSub:
      "अपने परिवार के लक्ष्यों के अनुसार व्यक्तिगत SIP और म्यूचुअल फंड समीक्षा प्राप्त करें।",
    sidebarCtaBtn: "WhatsApp पर बात करें",
    ctaKicker: "निःशुल्क पोर्टफोलियो समीक्षा",
    ctaTitle: "क्या आप जानना चाहते हैं कि यह आपके निवेश पर कैसे लागू होता है?",
    ctaSub:
      "पारदर्शी म्यूचुअल फंड सहायता के लिए उदय अशोकभाई दलाल (+91 98980 65499) से सीधे बात करें।",
    ctaReviewBtn: "पोर्टफोलियो समीक्षा बुक करें",
    ctaBtn: "WhatsApp पर संदेश भेजें",
    moreGuides: "अन्य मार्गदर्शिकाएं पढ़ें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस लेख में दिखाए गए सभी आंकड़े, रिटर्न प्रतिशत, गणनाएं और उदाहरण केवल निवेशक शिक्षा के लिए अनुमानित रिटर्न दरों पर आधारित काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना आंकड़े या सुनिश्चित परिणाम नहीं हैं। यह शैक्षिक लेख AI की सहायता से तैयार और दलाल इन्वेस्टमेंट्स द्वारा समीक्षित है। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    brandSub: "ઉદય અશોકભાઈ દલાલ • AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
    publicationName: "રોકાણકાર જર્નલ",
    backBtn: "બધા લેખો",
    keyTakeaways: "મુખ્ય મુદ્દાઓ",
    tocHeading: "આ લેખમાં",
    shareHeading: "આ લેખ શેર કરો",
    copyLink: "લિંક કોપી કરો",
    copied: "કોપી થઈ ગયું",
    shareWhatsapp: "WhatsApp પર શેર કરો",
    authorLabel: "લેખક અને સમીક્ષક",
    authorRole: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217",
    aiBadge: "AI-સહાયિત • ડિસ્ટ્રિબ્યુટર દ્વારા સમીક્ષિત",
    calloutIllustrationNote:
      "*ઉપર દર્શાવેલ આંકડા માત્ર શૈક્ષણિક હેતુથી અંદાજિત વળતર દરો પર આધારિત કાલ્પનિક ગાણિતિક ચિત્રણ છે, અને વાસ્તવિક કે ખાતરીપૂર્વકના વળતર દર્શાવતા નથી.",
    aiDisclosure:
      "પારદર્શિતા અને ચિત્રણ નોંધ: આ શૈક્ષણિક માર્ગદર્શિકા AI ની મદદથી તૈયાર કરવામાં આવી છે અને દલાલ ઇન્વેસ્ટમેન્ટ્સ દ્વારા ચકાસવામાં આવી છે. તેમાં દર્શાવેલ તમામ આંકડા, વળતર દરો અને ઉદાહરણો અંદાજિત વળતર પર આધારિત કાલ્પનિક ચિત્રણ છે અને વાસ્તવિક કે ખાતરીપૂર્વકના વળતર નથી.",
    sidebarCtaTitle: "તમારા પોર્ટફોલિયો માટે સહાય જોઈએ છે?",
    sidebarCtaSub:
      "તમારા પરિવારના લક્ષ્યો મુજબ વ્યક્તિગત SIP અને મ્યુચ્યુઅલ ફંડ સમીક્ષા મેળવો.",
    sidebarCtaBtn: "WhatsApp પર વાત કરો",
    ctaKicker: "વિનામૂલ્યે પોર્ટફોલિયો રિવ્યુ",
    ctaTitle: "શું તમે જાણવા માંગો છો કે આ તમારા રોકાણ પર કેવી રીતે લાગુ પડે છે?",
    ctaSub:
      "પારદર્શક મ્યુચ્યુઅલ ફંડ સહાય માટે ઉદય અશોકભાઈ દલાલ (+91 98980 65499) સાથે સીધી વાત કરો.",
    ctaReviewBtn: "પોર્ટફોલિયો રિવ્યુ બુક કરો",
    ctaBtn: "WhatsApp પર સંદેશ મોકલો",
    moreGuides: "વધુ માર્ગદર્શિકાઓ વાંચો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ લેખમાં દર્શાવેલ તમામ આંકડા, વળતર ટકાવારી, ગણતરીઓ અને ઉદાહરણો માત્ર રોકાણકાર શિક્ષણ માટે અંદાજિત વળતર દરો પર આધારિત કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ આંકડા કે ખાતરીપૂર્વકના પરિણામો નથી. આ શૈક્ષણિક લેખ AI ની મદદથી તૈયાર અને દલાલ ઇન્વેસ્ટમેન્ટ્સ દ્વારા સમીક્ષિત છે. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const ACCENT_STYLES = {
  emerald: {
    pill: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30",
    progress: "bg-emerald-600 dark:bg-emerald-400",
    bullet: "bg-emerald-600 dark:bg-emerald-400",
    tocActive: "border-emerald-600 text-emerald-700 dark:text-emerald-400"
  },
  sky: {
    pill: "text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-200 dark:border-sky-500/30",
    progress: "bg-sky-600 dark:bg-sky-400",
    bullet: "bg-sky-600 dark:bg-sky-400",
    tocActive: "border-sky-600 text-sky-700 dark:text-sky-400"
  },
  amber: {
    pill: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30",
    progress: "bg-amber-500 dark:bg-amber-400",
    bullet: "bg-amber-600 dark:bg-amber-400",
    tocActive: "border-amber-500 text-amber-700 dark:text-amber-400"
  },
  indigo: {
    pill: "text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30",
    progress: "bg-indigo-600 dark:bg-indigo-400",
    bullet: "bg-indigo-600 dark:bg-indigo-400",
    tocActive: "border-indigo-600 text-indigo-700 dark:text-indigo-400"
  }
};

/**
 * Smart parser that structures raw or markdown-formatted article text into clean
 * editorial sections, headings, body paragraphs, and bullet lists.
 */
const parseArticleContent = (rawBody) => {
  if (!rawBody) return { nodes: [], headings: [] };

  const nodes = [];
  const headings = [];
  let paragraphCount = 0;

  const registerHeading = (text) => {
    const clean = text.replace(/^#+\s*/, "").trim();
    if (!clean) return;
    const id = `sec-${headings.length + 1}`;
    headings.push({ id, title: clean });
    nodes.push({ type: "heading", id, text: clean });
  };

  const pushBullets = (items) => {
    const cleaned = items
      .map((item) => item.replace(/^[•\-*]\s*/, "").trim())
      .filter(Boolean);
    if (cleaned.length > 0) {
      nodes.push({ type: "bullets", items: cleaned });
    }
  };

  const pushParagraph = (text) => {
    const clean = text.trim();
    if (!clean) return;
    paragraphCount += 1;
    nodes.push({
      type: "paragraph",
      text: clean,
      isLead: paragraphCount === 1
    });
  };

  const normalizedBody = String(rawBody).replace(/\s+•\s+/g, "\n• ");

  const rawBlocks = normalizedBody
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  rawBlocks.forEach((block) => {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const isBulletLine = (line) => /^[•\-*]\s*/.test(line);

    if (lines.some(isBulletLine)) {
      let currentBullets = [];

      lines.forEach((line) => {
        if (isBulletLine(line)) {
          currentBullets.push(line);
        } else {
          if (currentBullets.length > 0) {
            pushBullets(currentBullets);
            currentBullets = [];
          }
          if (
            line.startsWith("## ") ||
            (line.length < 85 && !/[.!?।]$/.test(line))
          ) {
            registerHeading(line);
          } else {
            pushParagraph(line);
          }
        }
      });

      if (currentBullets.length > 0) {
        pushBullets(currentBullets);
      }
      return;
    }

    if (block.startsWith("## ")) {
      registerHeading(lines[0]);
      const rest = lines.slice(1).join(" ").trim();
      if (rest) pushParagraph(rest);
      return;
    }

    const inlineHeadingMatch = block.match(
      /^([A-Z][^.!?\n]{3,42}:\s+[A-Z][a-zA-Z0-9\s,&'-]{3,45})\s+([A-Z][a-z].{40,})$/
    );
    if (inlineHeadingMatch) {
      registerHeading(inlineHeadingMatch[1]);
      pushParagraph(inlineHeadingMatch[2]);
      return;
    }

    if (block.length < 75 && !/[.!?।]$/.test(block) && lines.length === 1) {
      registerHeading(block);
      return;
    }

    pushParagraph(lines.join(" "));
  });

  return { nodes, headings };
};

const BulletItemText = ({ text }) => {
  const colonIdx = text.indexOf(":");
  if (colonIdx > 2 && colonIdx < 45) {
    const lead = text.slice(0, colonIdx + 1);
    const body = text.slice(colonIdx + 1);
    return (
      <span>
        <strong className="font-bold text-slate-950 dark:text-white">
          {lead}
        </strong>
        {body}
      </span>
    );
  }
  return <span>{text}</span>;
};

const BlogDetail = () => {
  const { slug } = useParams();
  const { request } = useApi();

  const [lang, setLang] = usePublicLang();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const t = DETAIL_TEXT[lang] || DETAIL_TEXT.en;

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#0B0C10]";

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      if (docHeight > 0) {
        setScrollProgress(
          Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
        );
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setErrorMsg("");

    const fetchArticle = async () => {
      try {
        const res = await request(`/blogs/public/${slug}`, "GET");
        if (isMounted && res?.success) {
          setBlog(res.data);
          setRelated(Array.isArray(res.related) ? res.related : []);
        }
      } catch (err) {
        if (isMounted) {
          setErrorMsg(err?.message || "Article not found.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchArticle();
    return () => {
      isMounted = false;
    };
  }, [slug, request]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const handleShareWhatsapp = () => {
    if (!blog) return;
    const loc = blog.content?.[lang] || blog.content?.en || {};
    const url = window.location.href;
    const msg =
      loc.whatsappShareText?.trim() ||
      `*${loc.title}*\n\n${loc.subtitle || ""}\n\nRead full guide: ${url}\n\n_Mutual Fund investments are subject to market risks. Illustrations shown are for educational purposes only. — Dalal Investments | Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor • ARN-6217)_`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const loc = blog?.content?.[lang] || blog?.content?.en || {};
  const accent = ACCENT_STYLES[blog?.themeAccent] || ACCENT_STYLES.emerald;
  const callout = loc.comparisonCallout;
  const takeaways = Array.isArray(loc.keyTakeaways)
    ? loc.keyTakeaways.filter((item) => item && item.trim())
    : [];

  const { nodes: articleNodes, headings: articleHeadings } = useMemo(
    () => parseArticleContent(loc.body || blog?.content?.en?.body),
    [loc.body, blog]
  );

  const publishedDate = blog
    ? new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : "";

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="mayfair-blog-detail min-h-screen bg-[#FAF9F6] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip pb-20 lg:pb-0 selection:bg-emerald-500/20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-blog-detail {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-blog-detail .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-blog-detail .font-sans {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
      `}</style>
      <Navbar lang={lang} setLang={setLang} />

      {/* Live Reading Progress Bar (pinned to top edge so it never floats when Navbar auto-hides) */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-slate-200/60 dark:bg-white/[0.06] pointer-events-none">
        <div
          className={`h-full transition-all duration-150 ${accent.progress}`}
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {loading ? (
        <BlogDetailSkeleton />
      ) : errorMsg || !blog ? (
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
          <div className="bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.09] rounded-xl p-10 sm:p-16 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Article Unavailable
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 max-w-md mx-auto">
              {errorMsg}
            </p>
            <div className="pt-2">
              <Link
                to="/blogs"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-slate-950 dark:bg-sky-500 text-white text-xs font-bold uppercase tracking-wider"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.backBtn}</span>
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <>
          {/* ================================================================= */}
          {/* OPEN FULL-BLEED EDITORIAL HEADER BAND                             */}
          {/* ================================================================= */}
          <header className="border-b border-slate-200/90 dark:border-white/10">
            <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-4 sm:pt-7 lg:pt-8 pb-6 sm:pb-10 lg:pb-12">
              {/* Top Breadcrumb & Quick Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 mb-4 lg:pb-6 lg:mb-6 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-2.5 text-xs">
                  <Link
                    to="/blogs"
                    className={`inline-flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200 hover:text-sky-700 dark:hover:text-sky-400 transition-colors rounded-sm ${focusRingClass}`}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>
                      <ScrambleText text={t.backBtn} lang={lang} />
                    </span>
                  </Link>
                  <span className="text-slate-300 dark:text-zinc-700">/</span>
                  <span className="font-bold uppercase tracking-wider text-[11px] text-slate-500 dark:text-zinc-400">
                    {blog.category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 dark:bg-[#14171F] dark:hover:bg-[#1C202B] border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-700 dark:text-zinc-200 active:scale-[0.97] transition-all cursor-pointer ${
                      copied ? "animate-pulse-confirm border-emerald-500/50 text-emerald-700 dark:text-emerald-400" : ""
                    } ${focusRingClass}`}
                  >
                    <span className="relative inline-block w-3.5 h-3.5 shrink-0">
                      <Copy
                        className={`w-3.5 h-3.5 text-slate-500 dark:text-zinc-400 absolute inset-0 transition-all duration-200 ${
                          copied ? "opacity-0 scale-75 blur-[3px]" : "opacity-100 scale-100 blur-0"
                        }`}
                      />
                      <Check
                        className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute inset-0 transition-all duration-200 ${
                          copied ? "opacity-100 scale-100 blur-0" : "opacity-0 scale-75 blur-[3px]"
                        }`}
                      />
                    </span>
                    <span>{copied ? t.copied : t.copyLink}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareWhatsapp}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#111827] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs font-semibold active:scale-[0.97] transition-all cursor-pointer ${focusRingClass}`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.shareWhatsapp}</span>
                  </button>
                </div>
              </div>

              {/* Editorial Title, Deck & Author Strip */}
              <div className="max-w-4xl space-y-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-widest border ${accent.pill}`}
                  >
                    {blog.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{loc.readTime || "4 min read"}</span>
                  </span>
                  {publishedDate && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{publishedDate}</span>
                    </span>
                  )}
                </div>

                <h1 className="font-serif text-2xl sm:text-4xl lg:text-[46px] font-bold text-slate-950 dark:text-white tracking-tight leading-[1.14]">
                  {loc.title || blog.content?.en?.title}
                </h1>

                {loc.subtitle && (
                  <p className="text-sm sm:text-xl text-slate-600 dark:text-zinc-300 leading-relaxed font-normal">
                    {loc.subtitle}
                  </p>
                )}

                {/* Author, Regulatory Credential & AI Transparency Byline */}
                <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <img
                      src={Logo}
                      alt="Dalal Investments"
                      width={36}
                      height={36}
                      decoding="async"
                      className="h-9 w-auto object-contain shrink-0"
                    />
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white">
                        Uday Ashokbhai Dalal
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {t.authorRole}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-white/[0.04] px-3 py-1.5 rounded-md border border-slate-200/80 dark:border-white/[0.08]">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Investor Education Series</span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-white/[0.04] px-3 py-1.5 rounded-md border border-slate-200/80 dark:border-white/[0.08]">
                      <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      <span>{t.aiBadge}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* ================================================================= */}
          {/* MAIN OPEN EDITORIAL COLUMN + STICKY COMPANION RAIL                */}
          {/* ================================================================= */}
          <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-10 lg:py-12 space-y-8 lg:space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
              {/* LEFT 8 COLUMNS: OPEN EDITORIAL PROSE FLOW (NO OUTER BOX) */}
              <article className="lg:col-span-8 lg:pr-8 lg:border-r lg:border-slate-200/90 dark:lg:border-white/[0.08] space-y-6 lg:space-y-8">
                {/* Key Takeaways Highlight Strip */}
                {takeaways.length > 0 && (
                  <div className="bg-white dark:bg-[#12151C] border border-slate-200 dark:border-white/[0.08] border-l-4 border-l-slate-950 dark:border-l-sky-400 rounded-r-lg p-5 sm:p-6 space-y-3 shadow-2xs">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-900 dark:text-zinc-100 block">
                      <ScrambleText text={t.keyTakeaways} lang={lang} />
                    </span>
                    <ul className="space-y-2.5">
                      {takeaways.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 font-medium leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 animate-checkmark-draw" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Illustrative Number Comparison Panel */}
                {callout?.heading && (
                  <div className="p-5 sm:p-7 rounded-xl bg-slate-950 dark:bg-[#12151C] border border-slate-800 dark:border-white/[0.1] text-white space-y-4 shadow-sm">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400 block">
                      {callout.heading}
                    </span>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                      <div className="p-4 rounded-lg bg-white/[0.05] border border-white/10">
                        <span className="text-xs text-slate-300 block">
                          {callout.leftLabel}
                        </span>
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white mt-1 block">
                          {callout.leftValue}
                        </span>
                      </div>

                      <div className="p-4 rounded-lg bg-emerald-500/15 border border-emerald-400/40">
                        <span className="text-xs text-emerald-300 font-semibold block">
                          {callout.rightLabel}
                        </span>
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-300 mt-1 block">
                          {callout.rightValue}
                        </span>
                      </div>
                    </div>

                    {callout.highlightNote && (
                      <div className="text-xs sm:text-sm font-bold text-amber-300 pt-1">
                        {callout.highlightNote}
                      </div>
                    )}

                    <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-white/10">
                      {t.calloutIllustrationNote}
                    </p>
                  </div>
                )}

                {/* Formatted Editorial Body */}
                <div className="max-w-3xl space-y-6 text-[16px] sm:text-[17.5px] text-slate-800 dark:text-zinc-200 leading-[1.85]">
                  {articleNodes.map((node, idx) => {
                    if (node.type === "heading") {
                      return (
                        <h2
                          key={idx}
                          id={node.id}
                          className="scroll-mt-28 font-serif text-xl sm:text-2xl lg:text-[26px] font-bold text-slate-950 dark:text-white pt-5 pb-2 border-b border-slate-200/80 dark:border-white/[0.08] tracking-tight leading-snug"
                        >
                          {node.text}
                        </h2>
                      );
                    }

                    if (node.type === "bullets") {
                      return (
                        <ul
                          key={idx}
                          className="space-y-3 bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] rounded-lg p-5 sm:p-6 my-2"
                        >
                          {node.items.map((item, li) => (
                            <li
                              key={li}
                              className="flex items-start gap-3 text-[15px] sm:text-base leading-relaxed"
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${accent.bullet} mt-2.5 shrink-0`}
                              />
                              <BulletItemText text={item} />
                            </li>
                          ))}
                        </ul>
                      );
                    }

                    return (
                      <p
                        key={idx}
                        className={
                          node.isLead
                            ? "first-letter:font-serif first-letter:text-4xl sm:first-letter:text-5xl first-letter:font-bold first-letter:text-slate-950 dark:first-letter:text-white first-letter:float-left first-letter:mr-3 first-letter:leading-none"
                            : ""
                        }
                      >
                        {node.text}
                      </p>
                    );
                  })}
                </div>

                {/* End-of-Article Author & AI Transparency Stamp */}
                <div className="max-w-3xl pt-8 mt-10 border-t-2 border-slate-900 dark:border-white/20 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={Logo}
                        alt="Dalal Investments"
                        className="h-10 w-auto object-contain shrink-0"
                      />
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
                          {t.authorLabel}
                        </span>
                        <div className="text-sm font-extrabold text-slate-950 dark:text-white">
                          Dalal Investments • Uday Ashokbhai Dalal
                        </div>
                        <div className="text-xs text-slate-500 dark:text-zinc-400">
                          {t.authorRole} • +91 98980 65499
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleShareWhatsapp}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.shareWhatsapp}</span>
                    </button>
                  </div>

                  {/* Subtle AI Content & Illustration Transparency Note */}
                  <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-white dark:bg-[#12151C] border border-slate-200/80 dark:border-white/[0.07] text-[11.5px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <span>{t.aiDisclosure}</span>
                  </div>
                </div>
              </article>

              {/* RIGHT 4 COLUMNS: STICKY EDITORIAL COMPANION RAIL */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
                {/* 1. In This Guide (Auto-Generated Table of Contents) */}
                {articleHeadings.length > 0 && (
                  <div className="bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] rounded-xl p-6 space-y-3.5">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.07]">
                      <ListOrdered className="w-4 h-4 text-slate-800 dark:text-sky-400" />
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                        {t.tocHeading}
                      </h3>
                    </div>

                    <nav className="space-y-2">
                      {articleHeadings.map((h, i) => (
                        <a
                          key={h.id}
                          href={`#${h.id}`}
                          className="flex items-start gap-2.5 py-1 text-xs sm:text-[13px] font-semibold text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-sky-400 transition-colors leading-snug"
                        >
                          <span className="font-mono text-[11px] text-slate-400 pt-0.5">
                            0{i + 1}.
                          </span>
                          <span>{h.title}</span>
                        </a>
                      ))}
                    </nav>
                  </div>
                )}

                {/* 2. Share & Forward Box (Desktop sidebar only; mobile uses top bar) */}
                <div className="hidden lg:block bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] rounded-xl p-6 space-y-3.5">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.07]">
                    <Share2 className="w-4 h-4 text-slate-800 dark:text-sky-400" />
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                      {t.shareHeading}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={handleShareWhatsapp}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.shareWhatsapp}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-[#181C26] dark:hover:bg-[#1E2330] border border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-zinc-200 text-xs font-bold uppercase tracking-wider active:scale-[0.97] transition-all cursor-pointer ${
                        copied ? "animate-pulse-confirm border-emerald-500/50 text-emerald-700 dark:text-emerald-400" : ""
                      } ${focusRingClass}`}
                    >
                      <span className="relative inline-block w-3.5 h-3.5 shrink-0">
                        <Copy
                          className={`w-3.5 h-3.5 text-slate-500 absolute inset-0 transition-all duration-200 ${
                            copied ? "opacity-0 scale-75 blur-[3px]" : "opacity-100 scale-100 blur-0"
                          }`}
                        />
                        <Check
                          className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 absolute inset-0 transition-all duration-200 ${
                            copied ? "opacity-100 scale-100 blur-0" : "opacity-0 scale-75 blur-[3px]"
                          }`}
                        />
                      </span>
                      <span>{copied ? t.copied : t.copyLink}</span>
                    </button>
                  </div>
                </div>

                {/* 3. Direct Portfolio Review Sidebar Card (Desktop sidebar only; mobile uses bottom banner) */}
                <div className="hidden lg:block bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 text-white rounded-xl p-6 space-y-3">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-widest text-amber-400 block">
                    ARN-6217 • SURAT
                  </span>
                  <h3 className="font-serif text-lg text-white leading-snug">
                    {t.sidebarCtaTitle}
                  </h3>
                  <p className="font-sans text-xs text-slate-300 leading-relaxed">
                    {t.sidebarCtaSub}
                  </p>
                  <div className="pt-1">
                    <a
                      href={`https://wa.me/919898065499?text=${encodeURIComponent(
                        `Hello Udaybhai, I just read "${
                          loc.title || blog.content?.en?.title
                        }" on Dalal Investments and would like to discuss my mutual fund folios.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs font-semibold transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{t.sidebarCtaBtn}</span>
                    </a>
                  </div>
                </div>

                {/* 4. Continue Reading Related Guides */}
                {related.length > 0 && (
                  <div className="bg-white dark:bg-[#12151C] border border-slate-200/90 dark:border-white/[0.08] rounded-xl p-6 space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b-2 border-slate-900 dark:border-white/20">
                      <BookOpen className="w-4 h-4 text-slate-900 dark:text-sky-400" />
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
                        {t.moreGuides}
                      </h3>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-white/[0.07]">
                      {related.map((item) => {
                        const rLoc =
                          item.content?.[lang] || item.content?.en || {};
                        return (
                          <Link
                            key={item._id}
                            to={`/blogs/${item.slug}`}
                            className="py-3.5 first:pt-0 last:pb-0 block group space-y-1"
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 block">
                              {item.category}
                            </span>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-serif text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors leading-snug line-clamp-2">
                                {rLoc.title || item.content?.en?.title}
                              </h4>
                              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0 mt-0.5" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </aside>
            </div>

            {/* =============================================================== */}
            {/* BOTTOM PORTFOLIO REVIEW BANNER                                  */}
            {/* =============================================================== */}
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
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <a
                  href={`https://wa.me/919898065499?text=${encodeURIComponent(
                    `Hello Udaybhai, I just read "${
                      loc.title || blog.content?.en?.title
                    }" on Dalal Investments and would like to discuss my mutual fund folios.`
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
        </>
      )}

      {/* =================================================================== */}
      {/* SEBI COMPLIANCE & DISTRIBUTOR FOOTER                                */}
      {/* =================================================================== */}
      <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />

      {blog && (
        <SeoHead
          title={`${loc.title || blog.content?.en?.title} | Dalal Investments`}
          description={
            loc.subtitle ||
            blog.content?.en?.subtitle ||
            "Investor education guide by Uday Ashokbhai Dalal (AMFI-Registered Mutual Fund Distributor • ARN-6217)."
          }
          canonicalUrl={`${origin}/blogs/${blog.slug}`}
          ogType="article"
          lang={lang}
          jsonLd={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: loc.title || blog.content?.en?.title,
            description: loc.subtitle || blog.content?.en?.subtitle,
            inLanguage: lang,
            datePublished: blog.publishedAt || blog.createdAt,
            dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
            author: {
              "@type": "Person",
              name: "Uday Ashokbhai Dalal"
            },
            publisher: {
              "@type": "Organization",
              name: "Dalal Investments (ARN-6217)"
            },
            mainEntityOfPage: `${origin}/blogs/${blog.slug}`
          }}
        />
      )}
    </div>
  );
};

export default BlogDetail;