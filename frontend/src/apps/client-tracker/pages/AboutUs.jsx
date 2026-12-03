import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Award,
  Users,
  PhoneCall,
  BookOpen,
  MapPin,
  Clock
} from "lucide-react";
import PublicNavbar from "../components/Shared/PublicNavbar"; 
import Logo from "../../../assets/logo_nobrand.png";

const ABOUT_TEXT = {
  en: {
    brandSub: "Uday Ashokbhai Dalal • AMFI Registered Mutual Fund Distributor",
    kicker: "ABOUT DALAL INVESTMENTS",
    title: "Dedicated Mutual Fund Distribution & Family Wealth Guidance",
    subtitle:
      "Helping individuals, professionals, and families in Surat and across India build disciplined, goal-aligned long-term wealth.",
    comingSoonBadge: "Full Profile Coming Soon",
    overviewTitle: "Who We Are",
    overviewBody:
      "Led by Uday Ashokbhai Dalal (AMFI Registered Mutual Fund Distributor • ARN-6217), Dalal Investments focuses on transparent, goal-based Mutual Fund investing, SIP planning, and calm behavioral guidance across market cycles.",
    pillars: [
      {
        title: "AMFI Registered Practice",
        desc: "Operating under ARN-6217 with strict adherence to AMFI/SEBI investor-first standards."
      },
      {
        title: "Goal-Based Wealth Planning",
        desc: "Tailored SIP, Step-Up SIP, SWP, and asset-allocation strategies aligned with your family milestones."
      },
      {
        title: "Personal Relationship Support",
        desc: "Direct, accessible support for portfolio reviews, onboarding, and family folio management."
      }
    ],
    ctaTitle: "Connect With Dalal Investments",
    ctaSub:
      "Have a question about starting an SIP or reviewing your existing Mutual Fund portfolio?",
    whatsappBtn: "Chat on WhatsApp",
    blogsBtn: "Read Investor Insights",
    disclaimer:
      "Mutual Fund investments are subject to market risks, read all scheme related documents carefully."
  },
  hi: {
    brandSub: "उदय अशोकभाई दलाल • AMFI पंजीकृत म्यूचुअल फंड वितरक",
    kicker: "दलाल इन्वेस्टमेंट्स के बारे में",
    title: "समर्पित म्यूचुअल फंड वितरण और पारिवारिक वेल्थ मार्गदर्शन",
    subtitle:
      "सूरत और पूरे भारत में व्यक्तियों और परिवारों को अनुशासित, लक्ष्य-आधारित दीर्घकालिक संपत्ति बनाने में सहयोग।",
    comingSoonBadge: "विस्तृत परिचय शीघ्र आ रहा है",
    overviewTitle: "हमारा परिचय",
    overviewBody:
      "उदय अशोकभाई दलाल (AMFI पंजीकृत म्यूचुअल फंड वितरक • ARN-6217) के नेतृत्व में दलाल इन्वेस्टमेंट्स पारदर्शी म्यूचुअल फंड निवेश, SIP प्लानिंग और बाजार के हर दौर में सही मार्गदर्शन प्रदान करता है।",
    pillars: [
      {
        title: "AMFI पंजीकृत सेवा",
        desc: "ARN-6217 के अंतर्गत AMFI/SEBI के मानकों के पूर्ण पालन के साथ विश्वसनीय सेवा।"
      },
      {
        title: "लक्ष्य-आधारित प्लानिंग",
        desc: "आपके पारिवारिक लक्ष्यों के अनुरूप SIP, Step-Up SIP, SWP और एसेट एलोकेशन रणनीति।"
      },
      {
        title: "व्यक्तिगत सहयोग",
        desc: "पोर्टफोलियो समीक्षा और निवेश से जुड़े हर प्रश्न के लिए सीधा और सरल मार्गदर्शन।"
      }
    ],
    ctaTitle: "दलाल इन्वेस्टमेंट्स से जुड़ें",
    ctaSub:
      "नई SIP शुरू करने या अपने वर्तमान पोर्टफोलियो की समीक्षा के लिए सीधे संपर्क करें।",
    whatsappBtn: "WhatsApp पर बात करें",
    blogsBtn: "निवेशक लेख पढ़ें",
    disclaimer:
      "म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें।"
  },
  gu: {
    brandSub: "ઉદય અશોકભાઈ દલાલ • AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર",
    kicker: "દલાલ ઇન્વેસ્ટમેન્ટ્સ વિશે",
    title: "સમર્પિત મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન અને પારિવારિક વેલ્થ માર્ગદર્શન",
    subtitle:
      "સુરત અને સમગ્ર ભારતમાં વ્યક્તિઓ અને પરિવારોને શિસ્તબદ્ધ, લક્ષ્ય-આધારિત લાંબા ગાળાની સંપત્તિ બનાવવામાં સહયોગ.",
    comingSoonBadge: "સંપૂર્ણ પરિચય ટૂંક સમયમાં આવી રહ્યો છે",
    overviewTitle: "અમારો પરિચય",
    overviewBody:
      "ઉદય અશોકભાઈ દલાલ (AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217) ના નેતૃત્વ હેઠળ દલાલ ઇન્વેસ્ટમેન્ટ્સ પારદર્શક મ્યુચ્યુઅલ ફંડ રોકાણ, SIP પ્લાનિંગ અને બજારના દરેક તબક્કે યોગ્ય માર્ગદર્શન પૂરું પાડે છે.",
    pillars: [
      {
        title: "AMFI રજિસ્ટર્ડ પ્રેક્ટિસ",
        desc: "ARN-6217 હેઠળ AMFI/SEBI ના ધોરણોના સંપૂર્ણ પાલન સાથે વિશ્વસનીય સેવા."
      },
      {
        title: "લક્ષ્ય-આધારિત પ્લાનિંગ",
        desc: "તમારા પારિવારિક લક્ષ્યો અનુસાર SIP, Step-Up SIP, SWP અને એસેટ એલોકેશન વ્યૂહરચના."
      },
      {
        title: "વ્યક્તિગત સહયોગ",
        desc: "પોર્ટફોલિયો સમીક્ષા અને રોકાણ સંબંધિત દરેક પ્રશ્ન માટે સીધું અને સરળ માર્ગદર્શન."
      }
    ],
    ctaTitle: "દલાલ ઇન્વેસ્ટમેન્ટ્સ સાથે જોડાઓ",
    ctaSub:
      "નવી SIP શરૂ કરવા અથવા તમારા હાલના પોર્ટફોલિયોની સમીક્ષા કરવા માટે સીધો સંપર્ક કરો.",
    whatsappBtn: "WhatsApp પર વાત કરો",
    blogsBtn: "રોકાણકાર લેખો વાંચો",
    disclaimer:
      "મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો."
  }
};

const AboutUs = () => {
  const [lang, setLang] = useState("en");
  const t = ABOUT_TEXT[lang] || ABOUT_TEXT.en;

  const pillarIcons = [ShieldCheck, Award, Users];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col pb-16 lg:pb-0">
      <PublicNavbar lang={lang} setLang={setLang} subtitle={t.brandSub} />

      {/* Hero Section */}
      <section className="bg-white dark:bg-[#121216] border-b border-slate-200 dark:border-white/[0.08]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-sky-700 dark:text-sky-400">
              {t.kicker}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
              <Clock className="w-3 h-3" />
              <span>{t.comingSoonBadge}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-3xl">
            {t.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
            {t.subtitle}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Firm Overview Card */}
        <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] rounded-lg p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100 dark:border-white/[0.06]">
            <img
              src={Logo}
              alt="Dalal Investments"
              className="h-11 w-auto object-contain"
            />
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Dalal Investments
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <span>Uday Ashokbhai Dalal • ARN-6217 • Surat, Gujarat</span>
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              {t.overviewTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
              {t.overviewBody}
            </p>
          </div>
        </div>

        {/* 3 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {t.pillars.map((item, idx) => {
            const Icon = pillarIcons[idx] || ShieldCheck;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] rounded-lg p-5 space-y-2.5 shadow-xs"
              >
                <div className="w-9 h-9 rounded-md bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-400/30 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Contact & Insights CTA */}
        <section className="bg-[#1B202C] dark:bg-[#16161A] border border-white/[0.08] text-white rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <h3 className="text-base sm:text-lg font-extrabold">
              {t.ctaTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t.ctaSub}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/blogs"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-colors"
            >
              <BookOpen className="w-4 h-4 text-sky-300" />
              <span>{t.blogsBtn}</span>
            </Link>

            <a
              href={`https://wa.me/919898065499?text=${encodeURIComponent(
                "Hello Udaybhai, I visited Dalal Investments and would like to connect."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{t.whatsappBtn}</span>
            </a>
          </div>
        </section>
      </main>

      {/* SEBI Footer */}
      <footer className="bg-white dark:bg-[#121216] border-t border-slate-200 dark:border-white/[0.08] mt-auto">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-1.5 text-xs text-slate-500 dark:text-zinc-400">
          <div className="font-bold text-slate-800 dark:text-zinc-200">
            Dalal Investments • Uday Ashokbhai Dalal • AMFI Registered Mutual Fund
            Distributor (ARN-6217) • +91 98980 65499
          </div>
          <p className="text-[11px] text-slate-400 dark:text-zinc-500 leading-relaxed">
            {t.disclaimer}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AboutUs;