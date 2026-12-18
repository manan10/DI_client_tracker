import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Check,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowRight,
  PhoneCall
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../shared/hooks/useApi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePublicLang } from "../hooks/usePublicLang";
import { RISK_QUESTIONS } from "../../../shared/utils/riskProfiler/riskQuestions";
import { calculateRiskAssessment } from "../../../shared/utils/riskProfiler/riskScoringEngine";
import SeoHead from "../../../shared/components/SeoHead";

const PUBLIC_LABELS = {
  en: {
    eyebrow: "Investor Suitability Assessment • AMFI ARN-6217",
    headlineStart: "Investor Risk ",
    headlineItalic: "Suitability Profile",
    greeting: "Prepared Exclusively For",
    instructions:
      "Please answer the 10 brief questions below so we can assess your investment horizon, liquidity buffer, and volatility comfort before discussing suitable Regular Plan mutual fund schemes.",
    completedCount: "Answered",
    progressLabel: "Assessment Progress",
    submitBtn: "Submit Risk Assessment",
    submittingBtn: "Submitting Assessment...",
    thankYouBadge: "Assessment Recorded",
    thankYouTitle: "Thank You — Your Profile Is Recorded",
    thankYouSub:
      "Your responses have been securely saved with Dalal Investments (Uday Ashokbhai Dalal, AMFI-Registered Mutual Fund Distributor • ARN-6217).",
    assignedProfile: "Assessed Investor Risk Tier",
    allocationTitle: "Illustrative Asset Allocation Mix",
    allocationNote:
      "*Illustrative suitability split for investor education and mutual fund category alignment only; not an assured return guarantee.",
    nextStepsTitle: "Discuss Your Profile With Udaybhai",
    nextStepsDesc:
      "Have questions about your risk tier or existing mutual fund folios? Reach out directly on WhatsApp or schedule a 15-minute review.",
    whatsappBtn: "Message on WhatsApp",
    homeBtn: "Visit Dalal Investments",
    loadingText: "Loading Investor Assessment...",
    unavailableTitle: "Assessment Link Unavailable",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. This risk suitability questionnaire and the resulting illustrative asset-allocation split are provided solely as incidental guidance for mutual fund distribution under AMFI/SEBI best practices—they do not constitute paid financial planning or guaranteed return projections. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "निवेशक उपयुक्तता मूल्यांकन • AMFI ARN-6217",
    headlineStart: "निवेशक जोखिम ",
    headlineItalic: "उपयुक्तता प्रोफ़ाइल",
    greeting: "विशेष रूप से तैयार",
    instructions:
      "कृपया नीचे दिए गए 10 संक्षिप्त प्रश्नों के उत्तर दें ताकि उपयुक्त रेगुलर प्लान म्यूचुअल फंड स्कीमों पर चर्चा से पहले हम आपकी निवेश अवधि, तरलता और जोखिम सहनशीलता को समझ सकें।",
    completedCount: "पूर्ण",
    progressLabel: "मूल्यांकन प्रगति",
    submitBtn: "जोखिम मूल्यांकन सबमिट करें",
    submittingBtn: "सबमिट हो रहा है...",
    thankYouBadge: "मूल्यांकन दर्ज हुआ",
    thankYouTitle: "धन्यवाद — आपकी प्रोफ़ाइल दर्ज कर ली गई है",
    thankYouSub:
      "आपके उत्तर दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल, AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर • ARN-6217) के पास सुरक्षित रूप से दर्ज कर लिए गए हैं।",
    assignedProfile: "निर्धारित निवेशक जोखिम श्रेणी",
    allocationTitle: "उदाहरणात्मक एसेट एलोकेशन मिश्रण",
    allocationNote:
      "*यह केवल निवेशक शिक्षा और म्यूचुअल फंड श्रेणी चयन के लिए एक उदाहरणात्मक उपयुक्तता विभाजन है; यह सुनिश्चित रिटर्न की गारंटी नहीं है।",
    nextStepsTitle: "उदयभाई के साथ अपनी प्रोफ़ाइल पर चर्चा करें",
    nextStepsDesc:
      "अपनी जोखिम श्रेणी या मौजूदा म्यूचुअल फंड फोलियो के बारे में कोई प्रश्न है? सीधे WhatsApp पर संपर्क करें या 15-मिनट की समीक्षा बुक करें।",
    whatsappBtn: "WhatsApp पर संदेश भेजें",
    homeBtn: "दलाल इन्वेस्टमेंट्स होम",
    loadingText: "मूल्यांकन लोड हो रहा है...",
    unavailableTitle: "मूल्यांकन लिंक उपलब्ध नहीं है",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। यह जोखिम उपयुक्तता प्रश्नावली और परिणामी उदाहरणात्मक एसेट-एलोकेशन विभाजन केवल AMFI/SEBI मानकों के तहत म्यूचुअल फंड वितरण के प्रासंगिक मार्गदर्शन के रूप में प्रदान किया गया है—यह सशुल्क वित्तीय नियोजन या गारंटीकृत रिटर्न का अनुमान नहीं है। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    eyebrow: "રોકાણકાર યોગ્યતા મૂલ્યાંકન • AMFI ARN-6217",
    headlineStart: "રોકાણકાર જોખમ ",
    headlineItalic: "યોગ્યતા પ્રોફાઇલ",
    greeting: "ખાસ તૈયાર કરેલ",
    instructions:
      "કૃપા કરીને નીચેના 10 સંક્ષિપ્ત પ્રશ્નોના જવાબ આપો જેથી અનુકૂળ રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ સ્કીમ્સ પર ચર્ચા કરતા પહેલા અમે તમારી રોકાણ અવધિ, લિક્વિડિટી અને જોખમ સહનશક્તિ સમજી શકીએ.",
    completedCount: "પૂર્ણ",
    progressLabel: "મૂલ્યાંકન પ્રગતિ",
    submitBtn: "જોખમ મૂલ્યાંકન સબમિટ કરો",
    submittingBtn: "સબમિટ થઈ રહ્યું છે...",
    thankYouBadge: "મૂલ્યાંકન નોંધાયું",
    thankYouTitle: "આભાર — તમારી પ્રોફાઇલ નોંધાઈ ગઈ છે",
    thankYouSub:
      "તમારા જવાબો દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ, AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર • ARN-6217) પાસે સુરક્ષિત રીતે નોંધાઈ ગયા છે.",
    assignedProfile: "નિર્ધારિત રોકાણકાર જોખમ શ્રેણી",
    allocationTitle: "ઉદાહરણાત્મક એસેટ એલોકેશન મિક્સ",
    allocationNote:
      "*આ માત્ર રોકાણકાર શિક્ષણ અને મ્યુચ્યુઅલ ફંડ શ્રેણી પસંદગી માટેનું ઉદાહરણાત્મક યોગ્યતા વિભાજન છે; તે ખાતરીપૂર્વકના વળતરની ગેરંટી નથી.",
    nextStepsTitle: "ઉદયભાઈ સાથે તમારી પ્રોફાઇલ પર ચર્ચા કરો",
    nextStepsDesc:
      "તમારી જોખમ શ્રેણી અથવા વર્તમાન મ્યુચ્યુઅલ ફંડ ફોલિયો વિશે કોઈ પ્રશ્ન છે? સીધા WhatsApp પર સંપર્ક કરો અથવા 15-મિનિટનો રિવ્યુ બુક કરો.",
    whatsappBtn: "WhatsApp પર મેસેજ મોકલો",
    homeBtn: "દલાલ ઇન્વેસ્ટમેન્ટ્સ હોમ",
    loadingText: "મૂલ્યાંકન લોડ થઈ રહ્યું છે...",
    unavailableTitle: "મૂલ્યાંકન લિંક ઉપલબ્ધ નથી",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ જોખમ યોગ્યતા પ્રશ્નાવલી અને પરિણામી ઉદાહરણાત્મક એસેટ-એલોકેશન વિભાજન માત્ર AMFI/SEBI ધોરણો હેઠળ મ્યુચ્યુઅલ ફંડ વિતરણના પ્રાસંગિક માર્ગદર્શન તરીકે આપવામાં આવ્યું છે—તે સશુલ્ક નાણાકીય આયોજન કે ગેરંટીકૃત વળતરનો અંદાજ નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const RiskAssessment = () => {
  const { token } = useParams();
  const { request } = useApi();

  const [loadingInvite, setLoadingInvite] = useState(true);
  const [inviteError, setInviteError] = useState("");
  const [inviteData, setInviteData] = useState(null);

  const [lang, setLang] = usePublicLang();
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  const labels = PUBLIC_LABELS[lang] || PUBLIC_LABELS.en;

  useEffect(() => {
    let isMounted = true;
    const fetchInvite = async () => {
      try {
        const res = await request(`/risk-invites/public/${token}`, "GET");
        if (isMounted && res?.success) {
          setInviteData(res.data);
          if (res.data.lang) setLang(res.data.lang);
          if (res.data.status === "completed" && res.data.resultSnapshot) {
            setSubmittedResult(res.data.resultSnapshot);
            if (res.data.resultSnapshot.answers) {
              setAnswers(res.data.resultSnapshot.answers);
            }
          }
        }
      } catch (err) {
        if (isMounted) {
          setInviteError(err.message || "Unable to load assessment form.");
        }
      } finally {
        if (isMounted) setLoadingInvite(false);
      }
    };
    fetchInvite();
    return () => {
      isMounted = false;
    };
  }, [token, request]);

  const assessment = useMemo(
    () => calculateRiskAssessment(answers, lang),
    [answers, lang]
  );

  const progressPct =
    assessment.totalQuestions > 0
      ? Math.round((assessment.answeredCount / assessment.totalQuestions) * 100)
      : 0;

  const handleSelectOption = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!assessment.isComplete) {
      const rem = assessment.totalQuestions - assessment.answeredCount;
      toast.error(
        `Please answer ${rem} remaining question${rem > 1 ? "s" : ""}.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        riskProfile: assessment.tier.baseRiskProfile,
        riskTier: assessment.tier.key,
        riskScore: assessment.compositeScore,
        capacityScore: assessment.capacityScore,
        toleranceScore: assessment.toleranceScore,
        overrideApplied: assessment.overrideApplied,
        overrideReason: assessment.overrideReason,
        answers
      };

      const res = await request(
        `/risk-invites/public/${token}/submit`,
        "POST",
        payload
      );

      if (res?.success) {
        setSubmittedResult(res.data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit assessment.");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    `Hello Udaybhai, I just completed my Investor Risk Suitability Profile (${
      assessment?.tier?.title?.en || ""
    }) with Dalal Investments and would like to discuss my mutual fund goals.`
  )}`;

  const mayfairStyles = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

      .mayfair-assessment {
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        font-variant-numeric: lining-nums tabular-nums;
      }
      .mayfair-assessment .font-serif {
        font-family: 'Lora', Georgia, serif;
        font-weight: 600;
        letter-spacing: -0.015em;
        font-variant-numeric: lining-nums;
      }
      .mayfair-assessment .font-sans {
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        font-variant-numeric: lining-nums tabular-nums;
      }
    `}</style>
  );

  if (loadingInvite) {
    return (
      <div className="mayfair-assessment min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] flex flex-col items-center justify-center p-6">
        {mayfairStyles}
        <Loader2 className="w-7 h-7 text-emerald-800 dark:text-amber-400 animate-spin mb-3" />
        <p className="font-sans text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
          {labels.loadingText}
        </p>
      </div>
    );
  }

  if (inviteError) {
    return (
      <div className="mayfair-assessment min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col">
        {mayfairStyles}
        <Navbar lang={lang} setLang={setLang} />
        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="max-w-md w-full bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
              {labels.unavailableTitle}
            </h2>
            <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {inviteError}
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1120] dark:bg-white text-white dark:text-slate-950 font-sans text-xs font-semibold"
              >
                <span>{labels.homeBtn}</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </main>
        <Footer disclaimer={labels.disclaimer} maxWidthClass="max-w-[1440px]" />
      </div>
    );
  }

  return (
    <div className="mayfair-assessment min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-hidden transition-colors duration-300">
      {mayfairStyles}

      <Navbar lang={lang} setLang={setLang} />

      {/* ================================================================= */}
      {/* 1. CLEAN EDITORIAL MASTHEAD                                       */}
      {/* ================================================================= */}
      <section className="border-b border-slate-200/90 dark:border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-5 sm:pt-12 sm:pb-10 lg:pt-14 lg:pb-12">
          <div className="flex items-center gap-2 sm:gap-2.5 mb-2.5 sm:mb-4">
            <span className="h-[1.5px] w-5 sm:w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
            <span className="font-sans text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-wider sm:tracking-widest text-amber-800 dark:text-amber-300">
              {labels.eyebrow}
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <div>
              <h1 className="font-serif text-[1.9rem] sm:text-5xl text-slate-950 dark:text-slate-100 leading-[1.12]">
                {labels.headlineStart}
                <span>{labels.headlineItalic}</span>
              </h1>

              {inviteData?.investorName && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10">
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {labels.greeting}:
                  </span>
                  <span className="font-serif text-sm sm:text-base text-slate-950 dark:text-white">
                    {inviteData.investorName}
                  </span>
                </div>
              )}

              <p className="mt-4 font-sans text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
                {labels.instructions}
              </p>
            </div>

            {!submittedResult && (
              <div className="lg:w-64 shrink-0 p-4 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between font-sans text-xs mb-2">
                  <span className="font-semibold text-slate-500 dark:text-zinc-400">
                    {labels.progressLabel}
                  </span>
                  <span className="font-bold text-slate-950 dark:text-white">
                    {assessment.answeredCount}/{assessment.totalQuestions}{" "}
                    {labels.completedCount}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 dark:bg-amber-400 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. ASSESSMENT QUESTIONNAIRE OR COMPLETED RESULT LEDGER              */}
      {/* ================================================================= */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-14">
        {submittedResult ? (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl p-6 sm:p-10 space-y-7">
              <div className="flex items-start gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
                <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-300 block mb-1">
                    {labels.thankYouBadge}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-white">
                    {labels.thankYouTitle}
                  </h2>
                  <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 mt-1.5 leading-relaxed">
                    {labels.thankYouSub}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="p-5 sm:p-6 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400 block">
                    {labels.assignedProfile}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span className="font-serif text-2xl text-slate-950 dark:text-white">
                      {assessment.tier.title[lang] || assessment.tier.title.en}
                    </span>
                  </div>
                  <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed pt-1">
                    {assessment.tier.summary[lang] ||
                      assessment.tier.summary.en}
                  </p>
                </div>

                <div className="p-5 sm:p-6 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0D12] border border-slate-200 dark:border-white/10 space-y-3.5">
                  <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-slate-500 dark:text-zinc-400 block">
                    {labels.allocationTitle}
                  </span>
                  <div className="space-y-2.5">
                    {assessment.tier.allocation.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between font-sans text-xs sm:text-sm"
                      >
                        <span className="flex items-center gap-2.5 font-medium text-slate-700 dark:text-zinc-300">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name[lang] || item.name.en}
                        </span>
                        <span className="font-bold text-slate-950 dark:text-white">
                          {item.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="font-sans text-[11px] text-slate-500 dark:text-zinc-400 pt-2.5 border-t border-slate-200/80 dark:border-white/10 leading-relaxed">
                    {labels.allocationNote}
                  </p>
                </div>
              </div>

              {/* Next Step Strip */}
              <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-lg text-slate-950 dark:text-white">
                    {labels.nextStepsTitle}
                  </h3>
                  <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 mt-0.5">
                    {labels.nextStepsDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-sans text-xs font-semibold transition-colors"
                  >
                    <PhoneCall size={14} />
                    <span>{labels.whatsappBtn}</span>
                  </a>
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-white/5 font-sans text-xs font-semibold transition-colors"
                  >
                    <span>{labels.homeBtn}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
            {/* 10 Questions */}
            <div className="divide-y divide-slate-200 dark:divide-white/10 px-4 sm:px-9">
              {RISK_QUESTIONS.map((q, qIdx) => {
                const selectedVal = answers[q.id];
                return (
                  <div key={q.id} className="py-4 sm:py-8">
                    <div className="flex items-start gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                      <span className="font-serif italic font-normal text-sm sm:text-base text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
                        {String(qIdx + 1).padStart(2, "0")}.
                      </span>
                      <h3 className="font-serif text-[15px] sm:text-xl text-slate-950 dark:text-white leading-snug">
                        {q.text[lang] || q.text.en}
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 sm:pl-7">
                      {q.options.map((opt) => {
                        const isSelected = selectedVal === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleSelectOption(q.id, opt.value)}
                            className={`w-full text-left px-3.5 py-2.5 sm:px-4 sm:py-3.5 rounded-xl border font-sans text-xs sm:text-[13px] flex items-start justify-between gap-3 transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#0B1120] border-[#0B1120] text-white dark:bg-amber-500/15 dark:border-amber-400/50 dark:text-amber-200 font-semibold"
                                : "bg-[#FAF9F6] dark:bg-[#0B0D12] hover:bg-slate-100/80 dark:hover:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 font-medium"
                            }`}
                          >
                            <span className="leading-relaxed">
                              {opt.label[lang] || opt.label.en}
                            </span>
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
                                isSelected
                                  ? "border-white bg-white text-slate-950 dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950"
                                  : "border-slate-300 dark:border-zinc-600"
                              }`}
                            >
                              {isSelected && (
                                <Check className="w-3 h-3" strokeWidth={3} />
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

            {/* Submit Bar */}
            <div className="p-4 sm:px-9 sm:py-6 bg-[#FAF9F6] dark:bg-[#0B0D12] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="font-sans text-xs font-medium text-slate-600 dark:text-zinc-400">
                {assessment.answeredCount} / {assessment.totalQuestions}{" "}
                {labels.completedCount}
              </span>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || !assessment.isComplete}
                className="px-5 py-2.5 sm:px-7 sm:py-3.5 rounded-xl font-sans text-xs sm:text-sm font-semibold bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer"
              >
                <span>
                  {submitting ? labels.submittingBtn : labels.submitBtn}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ================================================================= */}
      {/* SEBI / AMFI COMPLIANCE FOOTER                                     */}
      {/* ================================================================= */}
      <Footer disclaimer={labels.disclaimer} maxWidthClass="max-w-[1440px]" />

      <SeoHead
        title="Investor Risk Suitability Profile | Dalal Investments (ARN-6217)"
        description={labels.instructions}
        robots="noindex, nofollow"
        lang={lang}
      />
    </div>
  );
};

export default RiskAssessment;