import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigationType } from "react-router-dom";
import {
  CalendarCheck,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  PhoneCall,
  Layers,
  ShieldCheck,
  TrendingUp,
  Clock,
  Scale,
  Landmark
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScrambleText from "../components/ScrambleText";
import { usePublicLang } from "../hooks/usePublicLang";
import SeoHead from "../../../shared/components/SeoHead";

const SERVICES_SCROLL_KEY = "dalal_services_scroll_y";

const useInView = (threshold = 0.12) => {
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
        if (Number.isNaN(num)) return <span key={idx}>{char}</span>;
        return (
          <span key={idx} className="relative inline-block h-[1.15em] overflow-hidden leading-[1.15em]">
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

const AccordionBody = ({ isOpen, children }) => (
  <div
    className={`grid transition-all ease-out ${
      isOpen
        ? "grid-rows-[1fr] opacity-100 duration-220"
        : "grid-rows-[0fr] opacity-0 duration-140"
    }`}
  >
    <div className="overflow-hidden">{children}</div>
  </div>
);

const DepthCarousel = ({ items, renderItem, className = "" }) => {
  const containerRef = useRef(null);
  const touchStartXRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [pullX, setPullX] = useState(0);
  const [isPulling, setIsPulling] = useState(false);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let closest = 0;
    let minDist = Infinity;
    Array.from(el.children).forEach((child, idx) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(center - childCenter);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setActiveIdx(closest);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    setIsPulling(true);
  };

  const handleTouchMove = (e) => {
    const el = containerRef.current;
    if (!el) return;
    const deltaX = e.touches[0].clientX - touchStartXRef.current;
    const atStart = el.scrollLeft <= 1 && deltaX > 0;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 && deltaX < 0;
    if (atStart || atEnd) {
      setPullX(Math.max(-36, Math.min(36, deltaX * 0.28)));
    } else if (pullX !== 0) {
      setPullX(0);
    }
  };

  const handleTouchEnd = () => {
    setIsPulling(false);
    setPullX(0);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: `translateX(${pullX}px)`,
        transition: isPulling ? "none" : "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)"
      }}
      className={`flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 sm:px-8 pb-2 no-scrollbar ${className}`}
    >
      {items.map((item, idx) => renderItem(item, idx, activeIdx === idx))}
    </div>
  );
};

const PRODUCT_ICONS = [TrendingUp, Layers, Landmark, Scale, ShieldCheck, Clock];

const COPY = {
  en: {
    eyebrow: "Mutual Fund Distribution Services",
    headlineStart: "Comprehensive Mutual Fund Support for ",
    headlineItalic: "Every Family Goal",
    subheadline:
      "Clear, transparent Regular Plan mutual fund distribution, goal-based structuring, folio reviews, and ongoing servicing—led by Uday Ashokbhai Dalal (ARN-6217) in Surat.",
    primaryCta: "Book a Portfolio Review",
    toolsCta: "Open Calculators",

    pillarsEyebrow: "Practice Areas",
    pillarsHeadingStart: "Our 6 Core ",
    pillarsHeadingItalic: "Services",
    pillarsHint: "Select any service in the left rail to inspect its overview and key advantages.",

    services: [
      {
        id: "goal-based",
        num: "01",
        tag: "Milestones",
        title: "Goal-Based Investing",
        shortDesc:
          "Align SIPs, Step-Up SIPs, and lumpsums with specific family milestones and timelines.",
        eyebrow: "01 • Goal-Based Investing",
        headingStart: "Why Goal-Based Mutual Fund ",
        headingItalic: "Investing Works",
        paras: [
          "Goal-based investing anchors every mutual fund scheme to a specific family milestone—such as a child's higher education, home purchase, or long-term wealth creation—rather than reacting to daily market news.",
          "Instead of chasing last year's top-performing fund, we map your timeline, inflation impact, and risk comfort first, then combine SIPs, Step-Up SIPs, or lumpsums to stay on track as life evolves."
        ],
        ctaLabel: "Open Goal Calculators",
        to: "/investor-tools",
        items: [
          {
            title: "Clarity & Purpose",
            desc: "Each SIP and lumpsum investment is linked to a defined goal and timeline, so you always know what your money is working toward."
          },
          {
            title: "Professional Management & Diversification",
            desc: "Mutual funds pool money across dozens of companies and sectors managed by experienced fund teams, reducing single-stock risk."
          },
          {
            title: "Rupee Cost Averaging & Discipline",
            desc: "Monthly SIPs automatically buy more units when markets dip and fewer when markets rise—building long-term discipline without timing the market."
          },
          {
            title: "Liquidity & Flexibility",
            desc: "Open-ended mutual funds allow you to pause, step up, or redeem units as your cashflow changes, with proceeds credited directly to your bank account."
          },
          {
            title: "Tax Efficiency",
            desc: "Mutual funds generally trigger capital gains tax only upon redemption (not annually while compounding), helping long-term compounding work more smoothly."
          }
        ]
      },
      {
        id: "portfolio-review",
        num: "02",
        tag: "Folio Health",
        title: "Portfolio Review",
        shortDesc:
          "Identify scheme overlap, consolidate scattered folios, and align holdings with your goals.",
        eyebrow: "02 • Portfolio Review",
        headingStart: "Bring Order & Clarity to ",
        headingItalic: "Existing Holdings",
        paras: [
          "Over the years, many families accumulate scattered mutual fund folios across apps, agents, and banks—often holding 12 to 20 schemes that quietly overlap in the same stocks.",
          "Our structured portfolio review gives you a calm, objective snapshot of where your money currently sits, what is duplicated, and whether your asset mix still fits your family's timeline."
        ],
        ctaLabel: "Request Folio Review",
        to: "/contact",
        items: [
          {
            title: "Scheme Overlap Check",
            desc: "Spot when multiple equity funds hold the same underlying large-cap stocks so you do not inadvertently over-concentrate your portfolio."
          },
          {
            title: "Consolidation of Scattered Folios",
            desc: "Bring fragmented family investments together into a cleaner, easier-to-track structure across fewer folios and fund houses."
          },
          {
            title: "Asset Allocation Drift",
            desc: "Check whether market rallies or corrections have pushed your equity-to-debt ratio beyond your intended comfort zone."
          },
          {
            title: "Nomination & KYC Audit",
            desc: "Verify that nominee details, bank accounts, email/mobile updates, and tax statuses are current across every family folio."
          },
          {
            title: "Zero-Obligation Assessment",
            desc: "We review existing Regular or Direct holdings purchased elsewhere with complete transparency and zero pressure."
          }
        ]
      },
      {
        id: "retirement-swp",
        num: "03",
        tag: "Regular Cashflow",
        title: "Retirement & SWP Structuring",
        shortDesc:
          "Build a retirement corpus and transition into regular monthly SWP cashflow.",
        eyebrow: "03 • Retirement & SWP Structuring",
        headingStart: "Structuring Steady ",
        headingItalic: "Post-Retirement Cashflow",
        paras: [
          "Retirement shifts your priority from building a corpus to drawing a predictable, inflation-aware monthly income without depleting your savings too early.",
          "Through Systematic Withdrawal Plans (SWP) layered over hybrid or debt-oriented mutual fund portfolios, we help structure monthly household cashflows tailored to your retirement timeline."
        ],
        ctaLabel: "Try SWP Calculator",
        to: "/investor-tools",
        items: [
          {
            title: "Predictable Monthly Withdrawals",
            desc: "Set a fixed monthly or quarterly SWP payout directly into your registered bank account—like a self-funded pension."
          },
          {
            title: "Inflation-Aware Corpus Planning",
            desc: "Account for rising living and healthcare expenses over a 20–30 year retirement horizon so your purchasing power stays protected."
          },
          {
            title: "Tax-Efficient Withdrawal Structure",
            desc: "Unlike interest payouts that are fully taxable each year, each SWP withdrawal consists of both principal and gain—so tax applies only to the gain portion."
          },
          {
            title: "Buffer & Bucket Approach",
            desc: "Keep near-term household cashflow needs in lower-volatility liquid/debt buckets while long-term reserves remain invested for growth."
          },
          {
            title: "Flexible Adjustments Anytime",
            desc: "Modify, pause, or step up your monthly withdrawal amount whenever your household cashflow needs change."
          }
        ]
      },
      {
        id: "lumpsum-stp",
        num: "04",
        tag: "Capital Deployment",
        title: "Lumpsum & STP Solutions",
        shortDesc:
          "Deploy one-time funds systematically to manage market timing risk.",
        eyebrow: "04 • Lumpsum & STP Solutions",
        headingStart: "Thoughtful Deployment of ",
        headingItalic: "One-Time Capital",
        paras: [
          "Receiving a large sum—such as an annual bonus, FD maturity, property sale, or business surplus—often brings hesitation: 'Should I invest it all today, or wait for a market dip?'",
          "We help you structure one-time capital across suitable liquid, debt, hybrid, or equity mutual funds—or stagger entry smoothly using a Systematic Transfer Plan (STP)."
        ],
        ctaLabel: "Discuss Deployment",
        to: "/contact",
        items: [
          {
            title: "Systematic Transfer Plans (STP)",
            desc: "Park your lumpsum in a liquid or ultra-short debt fund and transfer a fixed amount weekly or monthly into your target equity/hybrid fund."
          },
          {
            title: "Reduces Market-Timing Anxiety",
            desc: "Staggered deployment helps average out purchase NAVs over several months rather than betting everything on a single market day."
          },
          {
            title: "Idle Cash Keeps Working",
            desc: "While waiting to move into equity, the uninvested portion sits inside a debt/liquid mutual fund rather than remaining idle in a savings account."
          },
          {
            title: "Business Treasury & Surplus Reserves",
            desc: "Short-term surplus liquidity for business owners and HUFs can be parked in low-duration debt categories aligned with upcoming cash needs."
          },
          {
            title: "Flexible Exit & Rebalancing",
            desc: "Adjust transfer amounts, duration, or stop an STP anytime as your cashflow or market comfort evolves."
          }
        ]
      },
      {
        id: "nri-huf",
        num: "05",
        tag: "Family & NRI Desk",
        title: "NRI, HUF & Family Folio Support",
        shortDesc:
          "Operational assistance for NRE/NRO folios, HUF accounts, and minor investments.",
        eyebrow: "05 • NRI, HUF & Family Folio Support",
        headingStart: "Specialized Desk for ",
        headingItalic: "Families, HUFs & NRIs",
        paras: [
          "Managing mutual fund investments across non-resident statuses, Hindu Undivided Families (HUFs), or minor accounts involves extra compliance paperwork that DIY apps rarely explain clearly.",
          "Our dedicated family and NRI desk handles operational coordination with RTAs (CAMS/KFintech) and AMCs so every family member's folio stays compliant and accessible."
        ],
        ctaLabel: "Speak With Our Desk",
        to: "/contact",
        items: [
          {
            title: "NRE & NRO Mutual Fund Folios",
            desc: "Guidance on setting up and transacting through repatriable (NRE) and non-repatriable (NRO) accounts across supporting AMCs."
          },
          {
            title: "FATCA & CRS Compliance",
            desc: "Step-by-step assistance with mandatory tax residency declarations and status updates when moving abroad or returning to India."
          },
          {
            title: "HUF Folio Setup & Servicing",
            desc: "Operational support for opening and managing Hindu Undivided Family mutual fund folios using the HUF PAN and bank account."
          },
          {
            title: "Minor Account Management",
            desc: "Start investments in a child's name through a natural guardian, plus smooth transition support when the minor turns 18."
          },
          {
            title: "India-Based Family Coordination",
            desc: "A single responsive point of contact in Surat to coordinate with parents, spouses, or chartered accountants in India."
          }
        ]
      },
      {
        id: "kyc-servicing",
        num: "06",
        tag: "Ongoing Servicing",
        title: "KYC, Mandate & Transmission Support",
        shortDesc:
          "Hands-on paperwork help for KYC, bank mandates, nominations, and claims.",
        eyebrow: "06 • KYC, Mandate & Transmission Support",
        headingStart: "Hands-On Help When ",
        headingItalic: "Paperwork Matters Most",
        paras: [
          "Investing is only half the journey—keeping folios updated over 10, 20, or 30 years requires dependable back-office support that automated ticket queues cannot replace.",
          "We assist investors and their families directly with routine updates as well as sensitive documentation like unit transmissions and claim settlements."
        ],
        ctaLabel: "Get Servicing Help",
        to: "/contact",
        items: [
          {
            title: "Fresh KYC & Re-KYC Updates",
            desc: "Assistance resolving 'KYC On-Hold' or 'Registered' statuses so your transactions and redemptions are never unexpectedly blocked."
          },
          {
            title: "Bank Account & Mandate Changes",
            desc: "Smoothly add, update, or replace default bank accounts and SIP auto-debit mandates (eNACH / OTM) across RTAs."
          },
          {
            title: "Nomination Updates & Opt-In",
            desc: "Ensure every folio carries updated nominee records (single or multiple nominees with percentage shares) to simplify future continuity."
          },
          {
            title: "Minor-to-Major Transitions",
            desc: "Complete the transition paperwork, signature verification, and bank mandate updates cleanly once a minor investor turns 18."
          },
          {
            title: "Transmission & Claim Documentation",
            desc: "Compassionate, step-by-step operational assistance for legal heirs and nominees handling mutual fund unit transmission."
          }
        ]
      }
    ],

    // Mutual Fund Product Categories
    productsEyebrow: "Mutual Fund Universe",
    productsHeadingStart: "Types of Mutual Fund ",
    productsHeadingItalic: "Products We Distribute",
    productsSub:
      "As an AMFI-Registered Mutual Fund Distributor (ARN-6217), we distribute Regular Plans across 25+ Asset Management Companies (AMCs), spanning these primary categories:",
    products: [
      {
        title: "Equity Mutual Funds",
        horizon: "5+ Years",
        risk: "Moderately High – High",
        desc: "Large-Cap, Flexi-Cap, Mid-Cap, Small-Cap, and Large & Mid-Cap funds designed for long-term wealth creation and beating inflation."
      },
      {
        title: "Hybrid & Multi-Asset Funds",
        horizon: "3–5+ Years",
        risk: "Moderate",
        desc: "Balanced Advantage (BAF), Aggressive Hybrid, Equity Savings, and Multi-Asset funds that blend equity, debt, and gold to cushion market swings."
      },
      {
        title: "Debt & Liquid Funds",
        horizon: "Days – 3 Years",
        risk: "Low – Moderate",
        desc: "Liquid, Ultra-Short, Short-Duration, and Corporate Bond funds suited for emergency reserves, business treasury, and near-term goals."
      },
      {
        title: "Index Funds & Passive Options",
        horizon: "5+ Years",
        risk: "Moderately High",
        desc: "Broad-market index funds (such as Nifty 50 / Nifty 500) that mirror benchmark indices with low portfolio turnover."
      },
      {
        title: "Tax-Saving (ELSS) Funds",
        horizon: "3-Yr Lock-In (5+ Ideal)",
        risk: "High",
        desc: "Equity-Linked Savings Schemes with a statutory 3-year lock-in period, eligible for deduction under Section 80C (Old Tax Regime)."
      },
      {
        title: "SWP & Income Structures",
        horizon: "5–20+ Years",
        risk: "Moderate",
        desc: "Systematic Withdrawal Plans structured over hybrid or debt-oriented portfolios to generate regular monthly household cashflow."
      }
    ],

    processEyebrow: "How We Work",
    processHeadingStart: "Simple, Transparent ",
    processHeadingItalic: "Onboarding",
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

    faqEyebrow: "Frequently Asked Questions",
    faqHeadingStart: "Common Questions From ",
    faqHeadingItalic: "Investors",
    faqs: [
      {
        q: "Is my money deposited with Dalal Investments?",
        a: "No. Your investment goes directly from your bank account to the respective Asset Management Company (AMC) such as SBI, HDFC, ICICI Prudential, Nippon India, etc., and units are allotted strictly in your own name and PAN."
      },
      {
        q: "How is Dalal Investments compensated for its services?",
        a: "As an AMFI-Registered Mutual Fund Distributor (ARN-6217), we distribute Regular Plans of mutual funds and receive trail commissions directly from the Asset Management Companies (AMCs). We do not charge investors any separate consultation, onboarding, or advisory fee."
      },
      {
        q: "Can you review mutual funds I already bought elsewhere or on DIY apps?",
        a: "Yes. You can book a 15-minute portfolio review with us. We review your existing folios for scheme overlap, asset allocation drift, and goal alignment with zero obligation."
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
    ctaTitleStart: "Ready to review your family's ",
    ctaTitleItalic: "mutual fund folios?",
    ctaSub:
      "Schedule a 15-minute introductory call or send a quick message on WhatsApp.",
    ctaPrimary: "Book a Portfolio Review",
    ctaSecondary: "Chat on WhatsApp",
    disclaimer:
      "Statutory Disclosure: Mutual Fund investments are subject to market risks, read all scheme related documents carefully. The NAVs of the schemes may go up or down depending upon the factors and forces affecting the securities market including the fluctuations in the interest rates. Past performance of the sponsors/AMC/Mutual Fund does not guarantee future performance of the schemes. All figures, return rates, examples, and projections shown on this website are purely hypothetical and arithmetic illustrations for investor education and planning purposes only—they do not represent actual scheme performance or assured outcomes. Dalal Investments (Uday Ashokbhai Dalal) is an AMFI-Registered Mutual Fund Distributor (ARN-6217) distributing Regular Plans of mutual funds and earns trail commissions from Asset Management Companies (AMCs). We do not charge investors any separate fee for distribution or incidental guidance, nor do we assure or guarantee returns."
  },
  hi: {
    eyebrow: "म्यूचुअल फंड डिस्ट्रीब्यूशन सेवाएं",
    headlineStart: "हर पारिवारिक लक्ष्य के लिए ",
    headlineItalic: "संपूर्ण म्यूचुअल फंड सहायता",
    subheadline:
      "सरल, पारदर्शी रेगुलर प्लान म्यूचुअल फंड डिस्ट्रीब्यूशन, लक्ष्य-आधारित संरचना, फोलियो समीक्षा और निरंतर सेवा—उदय अशोकभाई दलाल (ARN-6217), सूरत के नेतृत्व में।",
    primaryCta: "पोर्टफोलियो समीक्षा बुक करें",
    toolsCta: "कैलकुलेटर खोलें",
    pillarsEyebrow: "कार्य क्षेत्र",
    pillarsHeadingStart: "हमारी 6 प्रमुख ",
    pillarsHeadingItalic: "सेवाएं",
    pillarsHint: "विवरण और मुख्य लाभ देखने के लिए बाईं ओर से किसी भी सेवा का चयन करें।",
    services: [
      {
        id: "goal-based",
        num: "01",
        tag: "लक्ष्य",
        title: "लक्ष्य-आधारित निवेश",
        shortDesc:
          "SIP, स्टेप-अप SIP और एकमुश्त निवेश को पारिवारिक लक्ष्यों और समय-सीमा से जोड़ें।",
        eyebrow: "01 • लक्ष्य-आधारित निवेश",
        headingStart: "लक्ष्य-आधारित म्यूचुअल फंड निवेश ",
        headingItalic: "क्यों प्रभावी होता है",
        paras: [
          "लक्ष्य-आधारित निवेश प्रत्येक म्यूचुअल फंड स्कीम को दैनिक बाजार खबरों के बजाय आपके परिवार के किसी विशेष लक्ष्य—जैसे बच्चों की उच्च शिक्षा, घर या दीर्घकालिक संपत्ति निर्माण—से जोड़ता है।",
          "पिछले साल के शीर्ष फंड के पीछे भागने के बजाय हम पहले आपकी समय-सीमा, महंगाई और जोखिम क्षमता को समझते हैं, फिर SIP और एकमुश्त निवेश को संयोजित करते हैं।"
        ],
        ctaLabel: "कैलकुलेटर खोलें",
        to: "/investor-tools",
        items: [
          {
            title: "स्पष्टता और उद्देश्य",
            desc: "प्रत्येक SIP और एकमुश्त निवेश एक स्पष्ट लक्ष्य और समय-सीमा से जुड़ा होता है।"
          },
          {
            title: "पेशेवर प्रबंधन और विविधीकरण",
            desc: "अनुभवी फंड टीमों द्वारा कई कंपनियों और क्षेत्रों में निवेश करने से किसी एक शेयर का जोखिम कम होता है।"
          },
          {
            title: "रुपया कॉस्ट एवरेजिंग और अनुशासन",
            desc: "मासिक SIP बाजार गिरने पर अधिक और बढ़ने पर कम यूनिट खरीदती है—जिससे दीर्घकालिक अनुशासन बनता है।"
          },
          {
            title: "तरलता और लचीलापन",
            desc: "ओपन-एंडेड फंड्स में आप जरूरत के अनुसार SIP रोक, बढ़ा या रिडीम कर सकते हैं।"
          },
          {
            title: "कर दक्षता (Tax Efficiency)",
            desc: "आमतौर पर कैपिटल गेन्स टैक्स केवल यूनिट बेचने पर ही लगता है, जिससे दीर्घकालिक कंपाउंडिंग सुचारु रहती है।"
          }
        ]
      },
      {
        id: "portfolio-review",
        num: "02",
        tag: "फोलियो स्वास्थ्य",
        title: "पोर्टफोलियो समीक्षा",
        shortDesc:
          "दोहराव वाली स्कीमों की पहचान करें, बिखरे फोलियो को व्यवस्थित करें और लक्ष्यों से जोड़ें।",
        eyebrow: "02 • पोर्टफोलियो समीक्षा",
        headingStart: "मौजूदा होल्डिंग्स में ",
        headingItalic: "स्पष्टता और संतुलन लाएं",
        paras: [
          "कई वर्षों में परिवारों के पास अलग-अलग ऐप्स और बैंकों में बिखरे हुए फोलियो जमा हो जाते हैं, जिनमें अक्सर एक ही तरह के शेयरों वाली स्कीमें दोहराई जाती हैं।",
          "हमारी पोर्टफोलियो समीक्षा आपको बिना किसी दबाव के स्पष्ट स्थिति दिखाती है कि आपका पैसा कहां लगा है और उसमें क्या सुधार संभव है।"
        ],
        ctaLabel: "समीक्षा का अनुरोध करें",
        to: "/contact",
        items: [
          {
            title: "स्कीम ओवरलैप जांच",
            desc: "पहचानें कि किन फंड्स में एक ही तरह के प्रमुख शेयर बार-बार दोहराए जा रहे हैं।"
          },
          {
            title: "बिखरे फोलियो का एकीकरण",
            desc: "पारिवारिक निवेश को कम और आसानी से ट्रैक किए जाने वाले फोलियो में व्यवस्थित करें।"
          },
          {
            title: "एसेट एलोकेशन संतुलन",
            desc: "जांचें कि बाजार की तेजी या गिरावट से आपका इक्विटी-डेट अनुपात आपकी जोखिम क्षमता से बाहर तो नहीं चला गया।"
          },
          {
            title: "नॉमिनेशन और KYC ऑडिट",
            desc: "सुनिश्चित करें कि प्रत्येक फोलियो में नॉमिनी, बैंक और संपर्क विवरण अपडेट हैं।"
          },
          {
            title: "बिना किसी बाध्यता के समीक्षा",
            desc: "कहीं और से लिए गए रेगुलर या डायरेक्ट फंड्स की निष्पक्ष समीक्षा।"
          }
        ]
      },
      {
        id: "retirement-swp",
        num: "03",
        tag: "नियमित कैशफ्लो",
        title: "रिटायरमेंट और SWP संरचना",
        shortDesc:
          "रिटायरमेंट पूंजी बनाएं और नियमित मासिक SWP कैशफ्लो में सुगम बदलाव करें।",
        eyebrow: "03 • रिटायरमेंट और SWP संरचना",
        headingStart: "रिटायरमेंट के बाद ",
        headingItalic: "नियमित मासिक कैशफ्लो",
        paras: [
          "रिटायरमेंट में प्राथमिकता पूंजी निर्माण से बदलकर महंगाई को ध्यान में रखते हुए नियमित मासिक आय बनाने की हो जाती है।",
          "हाइब्रिड या डेट-आधारित म्यूचुअल फंड पोर्टफोलियो पर सिस्टमैटिक विड्रॉल प्लान (SWP) के माध्यम से हम आपकी जरूरतों के अनुसार मासिक कैशफ्लो संरचना तैयार करते हैं।"
        ],
        ctaLabel: "SWP कैलकुलेटर आज़माएं",
        to: "/investor-tools",
        items: [
          {
            title: "नियमित मासिक निकासी",
            desc: "एक स्व-निर्मित पेंशन की तरह सीधे आपके बैंक खाते में निश्चित मासिक या त्रैमासिक भुगतान।"
          },
          {
            title: "महंगाई-आधारित योजना",
            desc: "20–30 वर्षों की सेवानिवृत्ति अवधि में बढ़ते जीवन-यापन और स्वास्थ्य खर्चों का ध्यान।"
          },
          {
            title: "कर-कुशल निकासी",
            desc: "SWP में हर निकासी में मूलधन और लाभ दोनों शामिल होते हैं, इसलिए टैक्स केवल लाभ के हिस्से पर लगता है।"
          },
          {
            title: "बकेट और बफर दृष्टिकोण",
            desc: "निकट अवधि के खर्च कम उतार-चढ़ाव वाले डेट/लिक्विड फंड में और दीर्घकालिक पूंजी ग्रोथ में रखें।"
          },
          {
            title: "कभी भी बदलाव की सुविधा",
            desc: "जरूरत के अनुसार मासिक निकासी राशि बढ़ाएं, घटाएं या रोकें।"
          }
        ]
      },
      {
        id: "lumpsum-stp",
        num: "04",
        tag: "पूंजी निवेश",
        title: "एकमुश्त और STP समाधान",
        shortDesc:
          "बाजार टाइमिंग जोखिम को कम करने के लिए बड़ी राशि को व्यवस्थित रूप से निवेश करें।",
        eyebrow: "04 • एकमुश्त और STP समाधान",
        headingStart: "एकमुश्त पूंजी का ",
        headingItalic: "समझदारी भरा निवेश",
        paras: [
          "बोनस, FD मैच्योरिटी या व्यापारिक सरप्लस जैसी बड़ी राशि मिलने पर अक्सर यह संदेह रहता है कि सब कुछ आज निवेश करें या गिरावट का इंतजार करें।",
          "सिस्टमैटिक ट्रांसफर प्लान (STP) के माध्यम से आप राशि को चरणबद्ध तरीके से इक्विटी/हाइब्रिड फंड्स में स्थानांतरित कर सकते हैं।"
        ],
        ctaLabel: "हमसे चर्चा करें",
        to: "/contact",
        items: [
          {
            title: "सिस्टमैटिक ट्रांसफर प्लान (STP)",
            desc: "लिक्विड या अल्ट्रा-शॉर्ट डेट फंड में राशि रखकर हर सप्ताह या महीने निश्चित रकम इक्विटी/हाइब्रिड फंड में भेजें।"
          },
          {
            title: "बाजार टाइमिंग की चिंता से मुक्ति",
            desc: "चरणबद्ध निवेश से खरीद मूल्य औसत रहता है।"
          },
          {
            title: "निष्क्रिय पूंजी का सदुपयोग",
            desc: "ट्रांसफर की प्रतीक्षा के दौरान शेष राशि डेट/लिक्विड फंड में बनी रहती है।"
          },
          {
            title: "बिजनेस ट्रेजरी और सरप्लस",
            desc: "व्यापारियों और HUF के लिए निकट अवधि की अतिरिक्त पूंजी का सुरक्षित प्रबंधन।"
          },
          {
            title: "पूर्ण लचीलापन",
            desc: "किसी भी समय ट्रांसफर राशि या अवधि को समायोजित करें।"
          }
        ]
      },
      {
        id: "nri-huf",
        num: "05",
        tag: "फैमिली और NRI डेस्क",
        title: "NRI, HUF और पारिवारिक फोलियो सहायता",
        shortDesc:
          "NRE/NRO फोलियो, HUF खाते और माइनर निवेश के लिए संपूर्ण परिचालन सहायता।",
        eyebrow: "05 • NRI, HUF और पारिवारिक फोलियो सहायता",
        headingStart: "परिवारों, HUF और NRIs के लिए ",
        headingItalic: "समर्पित डेस्क",
        paras: [
          "NRI, HUF और माइनर खातों में अतिरिक्त अनुपालन दस्तावेज़ शामिल होते हैं जिन्हें स्व-सेवा ऐप्स ठीक से नहीं संभाल पाते।",
          "हमारी डेस्क CAMS/KFintech और AMCs के साथ समन्वय कर आपके सभी पारिवारिक फोलियो को सुव्यवस्थित और अनुपालन में रखती है।"
        ],
        ctaLabel: "हमारी टीम से बात करें",
        to: "/contact",
        items: [
          {
            title: "NRE और NRO म्यूचुअल फंड फोलियो",
            desc: "समर्थक AMCs में रिपैट्रिएबल और नॉन-रिपैट्रिएबल निवेश में सहयोग।"
          },
          {
            title: "FATCA और CRS अनुपालन",
            desc: "विदेश प्रवास या भारत वापसी के समय आवश्यक कर-निवास घोषणा और स्टेटस अपडेट।"
          },
          {
            title: "HUF फोलियो संचालन",
            desc: "HUF PAN और बैंक खाते के साथ फोलियो खोलने व संचालन में सहायता।"
          },
          {
            title: "माइनर अकाउंट प्रबंधन",
            desc: "अभिभावक के माध्यम से बच्चे के नाम निवेश और 18 वर्ष के बाद मेजर रूपांतरण सहायता।"
          },
          {
            title: "भारत स्थित परिवार से समन्वय",
            desc: "सूरत में एक विश्वसनीय संपर्क बिंदु।"
          }
        ]
      },
      {
        id: "kyc-servicing",
        num: "06",
        tag: "निरंतर सेवा",
        title: "KYC, मैंडेट और ट्रांसमिशन सहायता",
        shortDesc:
          "KYC, बैंक मैंडेट, नॉमिनेशन और यूनिट ट्रांसमिशन के लिए प्रत्यक्ष कागज़ी सहायता।",
        eyebrow: "06 • KYC, मैंडेट और ट्रांसमिशन सहायता",
        headingStart: "जब दस्तावेज़ सबसे अधिक ",
        headingItalic: "मायने रखते हैं",
        paras: [
          "10, 20 या 30 वर्षों तक फोलियो को अपडेट रखने के लिए विश्वसनीय बैक-ऑफिस सहायता आवश्यक है।",
          "हम नियमित अपडेट से लेकर संवेदनशील ट्रांसमिशन और क्लेम दस्तावेज़ीकरण तक परिवारों की सीधी मदद करते हैं।"
        ],
        ctaLabel: "सहायता प्राप्त करें",
        to: "/contact",
        items: [
          {
            title: "फ्रेश KYC और Re-KYC अपडेट",
            desc: "KYC On-Hold समस्याओं का समाधान ताकि लेनदेन कभी न रुकें।"
          },
          {
            title: "बैंक खाता और मैंडेट परिवर्तन",
            desc: "डिफ़ॉल्ट बैंक खाते और SIP ऑटो-डेबिट मैंडेट (eNACH/OTM) को आसानी से अपडेट करें।"
          },
          {
            title: "नॉमिनेशन अपडेट",
            desc: "प्रत्येक फोलियो में सही नॉमिनी विवरण सुनिश्चित करें।"
          },
          {
            title: "माइनर-टू-मेजर रूपांतरण",
            desc: "निवेशक के 18 वर्ष का होने पर सभी आवश्यक दस्तावेज़ पूरे करने में सहयोग।"
          },
          {
            title: "ट्रांसमिशन और क्लेम सहायता",
            desc: "उत्तराधिकारियों और नॉमिनी के लिए यूनिट ट्रांसमिशन प्रक्रिया में संवेदनशील और चरणबद्ध मार्गदर्शन।"
          }
        ]
      }
    ],
    productsEyebrow: "म्यूचुअल फंड उत्पाद",
    productsHeadingStart: "म्यूचुअल फंड की प्रमुख ",
    productsHeadingItalic: "श्रेणियां जो हम वितरित करते हैं",
    productsSub:
      "AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) के रूप में हम 25+ एसेट मैनेजमेंट कंपनियों (AMCs) के रेगुलर प्लान वितरित करते हैं:",
    products: [
      {
        title: "इक्विटी म्यूचुअल फंड्स",
        horizon: "5+ वर्ष",
        risk: "मध्यम उच्च – उच्च",
        desc: "दीर्घकालिक संपत्ति निर्माण और महंगाई को मात देने के लिए लार्ज-कैप, फ्लेक्सी-कैप, मिड-कैप और स्मॉल-कैप फंड्स।"
      },
      {
        title: "हाइब्रिड और मल्टी-एसेट फंड्स",
        horizon: "3–5+ वर्ष",
        risk: "मध्यम",
        desc: "बैलेंस्ड एडवांटेज (BAF), एग्रेसिव हाइब्रिड और मल्टी-एसेट फंड्स जो इक्विटी, डेट और गोल्ड का संतुलन रखते हैं।"
      },
      {
        title: "डेट और लिक्विड फंड्स",
        horizon: "कुछ दिन – 3 वर्ष",
        risk: "कम – मध्यम",
        desc: "आपातकालीन निधि, व्यापारिक पूंजी और निकट अवधि के लक्ष्यों के लिए लिक्विड, अल्ट्रा-शॉर्ट और कॉर्पोरेट बॉन्ड फंड्स।"
      },
      {
        title: "इंडेक्स फंड्स और पैसिव विकल्प",
        horizon: "5+ वर्ष",
        risk: "मध्यम उच्च",
        desc: "कम टर्नओवर के साथ प्रमुख सूचकांकों (जैसे निफ्टी 50 / निफ्टी 500) का अनुसरण करने वाले फंड्स।"
      },
      {
        title: "टैक्स-सेविंग (ELSS) फंड्स",
        horizon: "3-वर्ष लॉक-इन",
        risk: "उच्च",
        desc: "3 वर्ष के वैधानिक लॉक-इन वाले इक्विटी-लिंक्ड सेविंग्स स्कीम (पुरानी कर व्यवस्था में धारा 80C के अंतर्गत योग्य)।"
      },
      {
        title: "SWP और आय संरचनाएं",
        horizon: "5–20+ वर्ष",
        risk: "मध्यम",
        desc: "नियमित मासिक घरेलू कैशफ्लो के लिए हाइब्रिड या डेट-आधारित पोर्टफोलियो पर सिस्टमैटिक विड्रॉल प्लान।"
      }
    ],
    processEyebrow: "हम कैसे काम करते हैं",
    processHeadingStart: "सरल और पारदर्शी ",
    processHeadingItalic: "ऑनबोर्डिंग",
    steps: [
      {
        step: "01",
        title: "15-मिनट प्रारंभिक चर्चा",
        desc: "फोन, WhatsApp या सूरत में व्यक्तिगत रूप से उदयभाई के साथ अपनी वर्तमान होल्डिंग्स, पारिवारिक लक्ष्यों और समय-सीमा को साझा करें।"
      },
      {
        step: "02",
        title: "रिस्क प्रोफाइल और स्कीम चयन",
        desc: "आपकी जोखिम क्षमता और लक्ष्य अवधि के आधार पर हम उपयुक्त रेगुलर प्लान म्यूचुअल फंड स्कीमें प्रस्तुत करते हैं।"
      },
      {
        step: "03",
        title: "पेपरलेस निष्पादन और निरंतर सेवा",
        desc: "सीधे अपने फोलियो में KYC और लेनदेन पूरा करें—नियमित पोर्टफोलियो समीक्षा और परिचालन सहायता के साथ।"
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
    faqEyebrow: "अक्सर पूछे जाने वाले प्रश्न",
    faqHeadingStart: "निवेशकों के ",
    faqHeadingItalic: "सामान्य प्रश्न",
    faqs: [
      {
        q: "क्या मेरा पैसा दलाल इन्वेस्टमेंट्स के पास जमा होता है?",
        a: "नहीं। आपका निवेश सीधे आपके बैंक खाते से संबंधित एसेट मैनेजमेंट कंपनी (जैसे SBI, HDFC, ICICI Prudential, Nippon India आदि) में जाता है और यूनिट्स सीधे आपके नाम और PAN पर आवंटित होती हैं।"
      },
      {
        q: "दलाल इन्वेस्टमेंट्स को अपनी सेवाओं के लिए पारिश्रमिक कैसे मिलता है?",
        a: "एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) के रूप में हम म्यूचुअल फंड के रेगुलर प्लान वितरित करते हैं और सीधे AMC से ट्रेल कमीशन प्राप्त करते हैं। हम निवेशकों से कोई अलग परामर्श या सेवा शुल्क नहीं लेते हैं।"
      },
      {
        q: "क्या आप उन म्यूचुअल फंड्स की समीक्षा कर सकते हैं जो मैंने कहीं और या ऐप्स पर खरीदे हैं?",
        a: "जी हां। आप हमारे साथ 15-मिनट पोर्टफोलियो समीक्षा बुक कर सकते हैं। हम बिना किसी बाध्यता के आपके मौजूदा फोलियो की समीक्षा करते हैं।"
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
    ctaTitleItalic: "म्यूचुअल फंड फोलियो की समीक्षा के लिए तैयार हैं?",
    ctaSub:
      "15-मिनट प्रारंभिक चर्चा बुक करें या WhatsApp पर संदेश भेजें।",
    ctaPrimary: "पोर्टफोलियो समीक्षा बुक करें",
    ctaSecondary: "WhatsApp पर बात करें",
    disclaimer:
      "वैधानिक प्रकटीकरण: म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन हैं, योजना से जुड़े सभी दस्तावेजों को ध्यान से पढ़ें। प्रतिभूति बाजार को प्रभावित करने वाले कारकों और ब्याज दरों में उतार-चढ़ाव के आधार पर योजनाओं के NAV ऊपर या नीचे जा सकते हैं। प्रायोजकों/AMC/म्यूचुअल फंड का पिछला प्रदर्शन योजनाओं के भविष्य के प्रदर्शन की गारंटी नहीं देता है। इस वेबसाइट पर दिखाए गए सभी आंकड़े, रिटर्न दरें, उदाहरण और अनुमान केवल निवेशक शिक्षा के उद्देश्य से काल्पनिक और गणितीय चित्रण (illustrations) हैं—ये वास्तविक योजना प्रदर्शन या सुनिश्चित परिणामों का प्रतिनिधित्व नहीं करते हैं। दलाल इन्वेस्टमेंट्स (उदय अशोकभाई दलाल) एक AMFI-पंजीकृत म्यूचुअल फंड डिस्ट्रीब्यूटर (ARN-6217) है जो म्यूचुअल फंड के रेगुलर प्लान वितरित करता है और एसेट मैनेजमेंट कंपनियों (AMCs) से ट्रेल कमीशन प्राप्त करता है। हम निवेशकों से वितरण या प्रासंगिक मार्गदर्शन के लिए कोई अलग शुल्क नहीं लेते हैं, और न ही रिटर्न का आश्वासन या गारंटी देते हैं।"
  },
  gu: {
    eyebrow: "મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન સેવાઓ",
    headlineStart: "દરેક પારિવારિક ધ્યેય માટે ",
    headlineItalic: "સંપૂર્ણ મ્યુચ્યુઅલ ફંડ સહાય",
    subheadline:
      "સરળ, પારદર્શક રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુશન, ધ્યેય-આધારિત માળખું, ફોલિયો રિવ્યુ અને સતત સેવા—ઉદય અશોકભાઈ દલાલ (ARN-6217), સુરતના નેતૃત્વમાં.",
    primaryCta: "પોર્ટફોલિયો રિવ્યુ બુક કરો",
    toolsCta: "કેલ્ક્યુલેટર ખોલો",
    pillarsEyebrow: "કાર્યક્ષેત્રો",
    pillarsHeadingStart: "અમારી 6 મુખ્ય ",
    pillarsHeadingItalic: "સેવાઓ",
    pillarsHint: "વિગતો અને મુખ્ય ફાયદા જોવા માટે ડાબી બાજુથી કોઈપણ સેવા પસંદ કરો.",
    services: [
      {
        id: "goal-based",
        num: "01",
        tag: "ધ્યેયો",
        title: "ધ્યેય-આધારિત રોકાણ",
        shortDesc:
          "SIP, સ્ટેપ-અપ SIP અને એકસાથે કરેલા રોકાણને પારિવારિક ધ્યેયો અને સમયમર્યાદા સાથે જોડો.",
        eyebrow: "01 • ધ્યેય-આધારિત રોકાણ",
        headingStart: "ધ્યેય-આધારિત મ્યુચ્યુઅલ ફંડ રોકાણ ",
        headingItalic: "કેમ અસરકારક છે",
        paras: [
          "ધ્યેય-આધારિત રોકાણ દરેક મ્યુચ્યુઅલ ફંડ સ્કીમને દૈનિક બજારના સમાચારોને બદલે તમારા પરિવારના ચોક્કસ લક્ષ્ય—જેમ કે બાળકનું ઉચ્ચ શિક્ષણ, ઘર અથવા લાંબા ગાળાના સંપત્તિ સર્જન—સાથે જોડે છે.",
          "ગયા વર્ષના ટોપ ફંડ પાછળ દોડવાને બદલે અમે પહેલા તમારી સમયમર્યાદા, મોંઘવારી અને જોખમ ક્ષમતા સમજીએ છીએ અને પછી SIP તથા એકસાથે રોકાણને ગોઠવીએ છીએ."
        ],
        ctaLabel: "કેલ્ક્યુલેટર ખોલો",
        to: "/investor-tools",
        items: [
          {
            title: "સ્પષ્ટતા અને હેતુ",
            desc: "દરેક SIP અને એકસાથે કરેલું રોકાણ ચોક્કસ ધ્યેય અને સમયમર્યાદા સાથે જોડાયેલું હોય છે."
          },
          {
            title: "વ્યાવસાયિક સંચાલન અને વિવિધતા",
            desc: "અનુભવી ફંડ ટીમો દ્વારા અનેક કંપનીઓ અને ક્ષેત્રોમાં રોકાણથી એક જ શેરનું જોખમ ઘટે છે."
          },
          {
            title: "રૂપી કોસ્ટ એવરેજિંગ અને શિસ્ત",
            desc: "માસિક SIP બજાર ઘટે ત્યારે વધુ અને વધે ત્યારે ઓછા યુનિટ ખરીદે છે—જે લાંબા ગાળાની શિસ્ત બનાવે છે."
          },
          {
            title: "તરલતા અને લવચીકતા",
            desc: "ઓપન-એન્ડેડ ફંડ્સમાં તમે જરૂરિયાત મુજબ SIP થોભાવી, વધારી અથવા રિડીમ કરી શકો છો."
          },
          {
            title: "ટેક્સ કાર્યક્ષમતા",
            desc: "સામાન્ય રીતે કેપિટલ ગેઇન્સ ટેક્સ ફક્ત યુનિટ વેચતી વખતે જ લાગે છે, જેથી લાંબા ગાળાનું કમ્પાઉન્ડિંગ સરળ રહે છે."
          }
        ]
      },
      {
        id: "portfolio-review",
        num: "02",
        tag: "ફોલિયો હેલ્થ",
        title: "પોર્ટફોલિયો રિવ્યુ",
        shortDesc:
          "ઓવરલેપ થતી સ્કીમ્સ ઓળખો, વિખરાયેલા ફોલિયોને એકત્રિત કરો અને ધ્યેયો સાથે જોડો.",
        eyebrow: "02 • પોર્ટફોલિયો રિવ્યુ",
        headingStart: "વર્તમાન હોલ્ડિંગ્સમાં ",
        headingItalic: "સ્પષ્ટતા અને સંતુલન લાવો",
        paras: [
          "કેટલાક વર્ષોમાં પરિવારો પાસે અલગ-અલગ એપ્સ અને બેંકોમાં વિખરાયેલા ફોલિયો ભેગા થઈ જાય છે, જેમાં ઘણીવાર સમાન શેરો ધરાવતી સ્કીમ્સ ઓવરલેપ થાય છે.",
          "અમારી પોર્ટફોલિયો સમીક્ષા તમને કોઈપણ દબાણ વગર સ્પષ્ટ ચિત્ર આપે છે કે તમારા પૈસા ક્યાં રોકાયેલા છે અને તેમાં કયા સુધારા યોગ્ય છે."
        ],
        ctaLabel: "રિવ્યુ માટે વિનંતી કરો",
        to: "/contact",
        items: [
          {
            title: "સ્કીમ ઓવરલેપ તપાસ",
            desc: "ઓળખો કે કયા ફંડ્સમાં સમાન મોટા શેરો વારંવાર સામેલ છે."
          },
          {
            title: "વિખરાયેલા ફોલિયોનું એકીકરણ",
            desc: "પારિવારિક રોકાણને ઓછા અને સરળતાથી ટ્રેક કરી શકાય તેવા ફોલિયોમાં ગોઠવો."
          },
          {
            title: "એસેટ એલોકેશન સંતુલન",
            desc: "તપાસો કે બજારની વધઘટથી તમારો ઇક્વિટી-ડેટ રેશિયો તમારી જોખમ ક્ષમતાથી બહાર તો નથી ગયો."
          },
          {
            title: "નોમિનેશન અને KYC ઓડિટ",
            desc: "ખાતરી કરો કે દરેક ફોલિયોમાં નોમિની, બેંક અને સંપર્ક વિગતો અપડેટ છે."
          },
          {
            title: "કોઈપણ બંધન વગરની સમીક્ષા",
            desc: "અન્ય જગ્યાએથી લીધેલા રેગ્યુલર કે ડાયરેક્ટ ફંડ્સની નિષ્પક્ષ સમીક્ષા."
          }
        ]
      },
      {
        id: "retirement-swp",
        num: "03",
        tag: "નિયમિત કેશફ્લો",
        title: "રિટાયરમેન્ટ અને SWP માળખું",
        shortDesc:
          "રિટાયરમેન્ટ ભંડોળ બનાવો અને નિયમિત માસિક SWP કેશફ્લોમાં સરળ સંક્રમણ કરો.",
        eyebrow: "03 • રિટાયરમેન્ટ અને SWP માળખું",
        headingStart: "નિવૃત્તિ પછી ",
        headingItalic: "નિયમિત માસિક કેશફ્લો",
        paras: [
          "નિવૃત્તિમાં પ્રાથમિકતા મૂડી નિર્માણથી બદલાઈને મોંઘવારીને ધ્યાનમાં રાખીને નિયમિત માસિક આવક મેળવવાની થઈ જાય છે.",
          "હાઇબ્રિડ અથવા ડેટ-આધારિત મ્યુચ્યુઅલ ફંડ પોર્ટફોલિયો પર સિસ્ટમેટિક વિડ્રોઅલ પ્લાન (SWP) દ્વારા અમે તમારી જરૂરિયાત મુજબ માસિક કેશફ્લો માળખું તૈયાર કરીએ છીએ."
        ],
        ctaLabel: "SWP કેલ્ક્યુલેટર જુઓ",
        to: "/investor-tools",
        items: [
          {
            title: "નિયમિત માસિક ઉપાડ",
            desc: "સ્વ-નિર્મિત પેન્શનની જેમ સીધા તમારા બેંક ખાતામાં નિશ્ચિત માસિક કે ત્રિમાસિક ચુકવણી."
          },
          {
            title: "મોંઘવારી-આધારિત આયોજન",
            desc: "20–30 વર્ષના નિવૃત્તિ ગાળામાં વધતા જીવનખર્ચ અને આરોગ્ય ખર્ચનું ધ્યાન."
          },
          {
            title: "ટેક્સ-કાર્યક્ષમ ઉપાડ",
            desc: "SWP માં દરેક ઉપાડમાં મૂળધન અને નફો બંને હોય છે, તેથી ટેક્સ ફક્ત નફાના ભાગ પર જ લાગે છે."
          },
          {
            title: "બકેટ અને બફર અભિગમ",
            desc: "નજીકના ખર્ચ ઓછા જોખમવાળા ડેટ/લિક્વિડ ફંડમાં અને લાંબા ગાળાની મૂડી ગ્રોથમાં રાખો."
          },
          {
            title: "ગમે ત્યારે ફેરફારની સુવિધા",
            desc: "જરૂરિયાત મુજબ માસિક ઉપાડની રકમ વધારો, ઘટાડો અથવા થોભાવો."
          }
        ]
      },
      {
        id: "lumpsum-stp",
        num: "04",
        tag: "મૂડી રોકાણ",
        title: "એકસાથે રોકાણ અને STP",
        shortDesc:
          "બજાર ટાઇમિંગ જોખમ ઘટાડવા માટે મોટી રકમને તબક્કાવાર રોકો.",
        eyebrow: "04 • એકસાથે રોકાણ અને STP",
        headingStart: "એકસાથે મૂડીનું ",
        headingItalic: "સમજદારીભર્યું રોકાણ",
        paras: [
          "બોનસ, FD પાકતી મુદત કે બિઝનેસ સરપ્લસ જેવી મોટી રકમ આવે ત્યારે ઘણીવાર મૂંઝવણ રહે છે કે બધું આજે રોકવું કે બજાર ઘટવાની રાહ જોવી.",
          "સિસ્ટમેટિક ટ્રાન્સફર પ્લાન (STP) દ્વારા તમે રકમને તબક્કાવાર ઇક્વિટી/હાઇબ્રિડ ફંડ્સમાં ટ્રાન્સફર કરી શકો છો."
        ],
        ctaLabel: "અમારી સાથે ચર્ચા કરો",
        to: "/contact",
        items: [
          {
            title: "સિસ્ટમેટિક ટ્રાન્સફર પ્લાન (STP)",
            desc: "લિક્વિડ કે અલ્ટ્રા-શોર્ટ ડેટ ફંડમાં રકમ રાખીને દર અઠવાડિયે કે મહિને નિશ્ચિત રકમ ઇક્વિટી/હાઇબ્રિડ ફંડમાં મોકલો."
          },
          {
            title: "બજાર ટાઇમિંગની ચિંતા ઘટાડે છે",
            desc: "તબક્કાવાર રોકાણથી ખરીદી NAV સરેરાશ રહે છે."
          },
          {
            title: "નિષ્ક્રિય રકમનો સદુપયોગ",
            desc: "ટ્રાન્સફરની રાહ દરમિયાન બાકીની રકમ ડેટ/લિક્વિડ ફંડમાં કાર્યરત રહે છે."
          },
          {
            title: "બિઝનેસ ટ્રેઝરી અને સરપ્લસ",
            desc: "બિઝનેસ ઓનર્સ અને HUF માટે ટૂંકા ગાળાની વધારાની મૂડીનું સુવ્યવસ્થિત સંચાલન."
          },
          {
            title: "સંપૂર્ણ લવચીકતા",
            desc: "ગમે ત્યારે ટ્રાન્સફર રકમ અથવા અવધિમાં ફેરફાર કરો."
          }
        ]
      },
      {
        id: "nri-huf",
        num: "05",
        tag: "ફેમિલી અને NRI ડેસ્ક",
        title: "NRI, HUF અને પારિવારિક ફોલિયો સહાય",
        shortDesc:
          "NRE/NRO ફોલિયો, HUF ખાતા અને માઈનોર રોકાણ માટે સંપૂર્ણ સહાય.",
        eyebrow: "05 • NRI, HUF અને પારિવારિક ફોલિયો સહાય",
        headingStart: "પરિવારો, HUF અને NRIs માટે ",
        headingItalic: "સમર્પિત ડેસ્ક",
        paras: [
          "NRI, HUF અને માઈનોર ખાતાઓમાં વધારાના અનુપાલન દસ્તાવેજો સામેલ હોય છે જે DIY એપ્સ યોગ્ય રીતે સમજાવી શકતી નથી.",
          "અમારી ડેસ્ક CAMS/KFintech અને AMCs સાથે સંકલન કરીને તમારા તમામ પારિવારિક ફોલિયોને સુવ્યવસ્થિત રાખે છે."
        ],
        ctaLabel: "અમારી ડેસ્ક સાથે વાત કરો",
        to: "/contact",
        items: [
          {
            title: "NRE અને NRO મ્યુચ્યુઅલ ફંડ ફોલિયો",
            desc: "સમર્થક AMCs માં રિપેટ્રિએબલ અને નોન-રિપેટ્રિએબલ રોકાણમાં સહાય."
          },
          {
            title: "FATCA અને CRS અનુપાલન",
            desc: "વિદેશ સ્થળાંતર અથવા ભારત પરત ફરતી વખતે જરૂરી ડિક્લેરેશન અને સ્ટેટસ અપડેટ."
          },
          {
            title: "HUF ફોલિયો સંચાલન",
            desc: "HUF PAN અને બેંક ખાતા સાથે ફોલિયો ખોલવા અને સંચાલનમાં સહાય."
          },
          {
            title: "માઈનોર એકાઉન્ટ મેનેજમેન્ટ",
            desc: "વાલી દ્વારા બાળકના નામે રોકાણ અને 18 વર્ષ પછી મેજર ટ્રાન્ઝિશન સહાય."
          },
          {
            title: "ભારત સ્થિત પરિવાર સાથે સંકલન",
            desc: "સુરતમાં એક વિશ્વસનીય સંપર્ક બિંદુ."
          }
        ]
      },
      {
        id: "kyc-servicing",
        num: "06",
        tag: "સતત સેવા",
        title: "KYC, મેન્ડેટ અને ટ્રાન્સમિશન સહાય",
        shortDesc:
          "KYC, બેંક મેન્ડેટ, નોમિનેશન અને યુનિટ ટ્રાન્સમિશન માટે સીધી દસ્તાવેજી સહાય.",
        eyebrow: "06 • KYC, મેન્ડેટ અને ટ્રાન્સમિશન સહાય",
        headingStart: "જ્યારે દસ્તાવેજો સૌથી વધુ ",
        headingItalic: "મહત્વના હોય છે",
        paras: [
          "10, 20 કે 30 વર્ષ સુધી ફોલિયો અપડેટ રાખવા માટે વિશ્વસનીય બેક-ઓફિસ સપોર્ટ જરૂરી છે.",
          "અમે નિયમિત અપડેટથી લઈને સંવેદનશીલ ટ્રાન્સમિશન અને ક્લેમ દસ્તાવેજો સુધી પરિવારોને સીધી મદદ કરીએ છીએ."
        ],
        ctaLabel: "સહાય મેળવો",
        to: "/contact",
        items: [
          {
            title: "ફ્રેશ KYC અને Re-KYC અપડેટ",
            desc: "KYC On-Hold સમસ્યાઓનો ઉકેલ જેથી વ્યવહારો અટકે નહીં."
          },
          {
            title: "બેંક ખાતું અને મેન્ડેટ ફેરફાર",
            desc: "ડિફોલ્ટ બેંક ખાતા અને SIP ઓટો-ડેબિટ મેન્ડેટ (eNACH/OTM) સરળતાથી અપડેટ કરો."
          },
          {
            title: "નોમિનેશન અપડેટ",
            desc: "દરેક ફોલિયોમાં યોગ્ય નોમિની વિગતો સુનિશ્ચિત કરો."
          },
          {
            title: "માઈનોર-ટુ-મેજર પ્રક્રિયા",
            desc: "રોકાણકાર 18 વર્ષના થાય ત્યારે જરૂરી તમામ દસ્તાવેજો પૂર્ણ કરવામાં સહાય."
          },
          {
            title: "ટ્રાન્સમિશન અને ક્લેમ સહાય",
            desc: "વારસદારો અને નોમિની માટે યુનિટ ટ્રાન્સમિશન પ્રક્રિયામાં સંવેદનશીલ અને તબક્કાવાર માર્ગદર્શન."
          }
        ]
      }
    ],
    productsEyebrow: "મ્યુચ્યુઅલ ફંડ પ્રોડક્ટ્સ",
    productsHeadingStart: "મ્યુચ્યુઅલ ફંડની મુખ્ય ",
    productsHeadingItalic: "શ્રેણીઓ જેનું અમે વિતરણ કરીએ છીએ",
    productsSub:
      "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) તરીકે અમે 25+ એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) ના રેગ્યુલર પ્લાનનું વિતરણ કરીએ છીએ:",
    products: [
      {
        title: "ઇક્વિટી મ્યુચ્યુઅલ ફંડ્સ",
        horizon: "5+ વર્ષ",
        risk: "મધ્યમ ઉચ્ચ – ઉચ્ચ",
        desc: "લાંબા ગાળાના સંપત્તિ સર્જન અને મોંઘવારીને હરાવવા માટે લાર્જ-કેપ, ફ્લેક્સી-કેપ, મિડ-કેપ અને સ્મોલ-કેપ ફંડ્સ."
      },
      {
        title: "હાઇબ્રિડ અને મલ્ટી-એસેટ ફંડ્સ",
        horizon: "3–5+ વર્ષ",
        risk: "મધ્યમ",
        desc: "બેલેન્સ્ડ એડવાન્ટેજ (BAF), એગ્રેસિવ હાઇબ્રિડ અને મલ્ટી-એસેટ ફંડ્સ જે ઇક્વિટી, ડેટ અને ગોલ્ડનું સંતુલન જાળવે છે."
      },
      {
        title: "ડેટ અને લિક્વિડ ફંડ્સ",
        horizon: "થોડા દિવસો – 3 વર્ષ",
        risk: "ઓછું – મધ્યમ",
        desc: "ઇમરજન્સી ફંડ, બિઝનેસ ટ્રેઝરી અને ટૂંકા ગાળાના ધ્યેયો માટે લિક્વિડ, અલ્ટ્રા-શોર્ટ અને કોર્પોરેટ બોન્ડ ફંડ્સ."
      },
      {
        title: "ઇન્ડેક્સ ફંડ્સ અને પેસિવ વિકલ્પો",
        horizon: "5+ વર્ષ",
        risk: "મધ્યમ ઉચ્ચ",
        desc: "ઓછા ટર્નઓવર સાથે મુખ્ય ઇન્ડેક્સ (જેમ કે નિફ્ટી 50 / નિફ્ટી 500) ને અનુસરતા ફંડ્સ."
      },
      {
        title: "ટેક્સ-સેવિંગ (ELSS) ફંડ્સ",
        horizon: "3-વર્ષ લોક-ઇન",
        risk: "ઉચ્ચ",
        desc: "3 વર્ષના વૈધાનિક લોક-ઇન સાથેની ઇક્વિટી-લિંક્ડ સેવિંગ્સ સ્કીમ (જૂની કર વ્યવસ્થામાં કલમ 80C હેઠળ પાત્ર)."
      },
      {
        title: "SWP અને આવક માળખાં",
        horizon: "5–20+ વર્ષ",
        risk: "મધ્યમ",
        desc: "નિયમિત માસિક ઘરેલું કેશફ્લો માટે હાઇબ્રિડ અથવા ડેટ-આધારિત પોર્ટફોલિયો પર સિસ્ટમેટિક વિડ્રોઅલ પ્લાન."
      }
    ],
    processEyebrow: "અમે કેવી રીતે કામ કરીએ છીએ",
    processHeadingStart: "સરળ અને પારદર્શક ",
    processHeadingItalic: "ઓનબોર્ડિંગ",
    steps: [
      {
        step: "01",
        title: "15-મિનિટ પ્રારંભિક ચર્ચા",
        desc: "ફોન, WhatsApp અથવા સુરતમાં રૂબરૂ ઉદયભાઈ સાથે તમારી વર્તમાન હોલ્ડિંગ્સ, પારિવારિક ધ્યેયો અને સમયમર્યાદા શેર કરો."
      },
      {
        step: "02",
        title: "રિસ્ક પ્રોફાઇલ અને સ્કીમ પસંદગી",
        desc: "તમારી જોખમ ક્ષમતા અને ધ્યેયની અવધિ મુજબ અમે યોગ્ય રેગ્યુલર પ્લાન મ્યુચ્યુઅલ ફંડ સ્કીમ્સ રજૂ કરીએ છીએ."
      },
      {
        step: "03",
        title: "પેપરલેસ અમલીકરણ અને સતત સેવા",
        desc: "સીધા તમારા પોતાના ફોલિયોમાં KYC અને વ્યવહારો પૂર્ણ કરો—નિયમિત પોર્ટફોલિયો રિવ્યુ અને ઓપરેશનલ સપોર્ટ સાથે."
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
        desc: "લિક્વિડ, ડેટ, હાઇબ્રિડ અને ઇક્વિટી મ્યુચ્યુઅલ ફંડ શ્રેણીઓમાં વધારાની મૂડીનું શિસ્તબદ્ધ રોકાણ."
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
    faqEyebrow: "વારંવાર પૂછાતા પ્રશ્નો",
    faqHeadingStart: "રોકાણકારોના ",
    faqHeadingItalic: "સામાન્ય પ્રશ્નો",
    faqs: [
      {
        q: "શું મારા પૈસા દલાલ ઇન્વેસ્ટમેન્ટ્સ પાસે જમા થાય છે?",
        a: "ના. તમારું રોકાણ સીધું તમારા બેંક ખાતામાંથી સંબંધિત એસેટ મેનેજમેન્ટ કંપની (જેમ કે SBI, HDFC, ICICI Prudential, Nippon India વગેરે) માં જાય છે અને યુનિટ્સ સીધા તમારા નામ અને PAN પર ફાળવવામાં આવે છે."
      },
      {
        q: "દલાલ ઇન્વેસ્ટમેન્ટ્સને તેની સેવાઓ માટે વળતર કેવી રીતે મળે છે?",
        a: "AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) તરીકે અમે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરીએ છીએ અને સીધા AMC પાસેથી ટ્રેલ કમિશન મેળવીએ છીએ. અમે રોકાણકારો પાસેથી કોઈ અલગ ફી લેતા નથી."
      },
      {
        q: "શું તમે મેં અન્ય જગ્યાએ કે એપ્સ પર ખરીદેલા મ્યુચ્યુઅલ ફંડ્સની સમીક્ષા કરી શકો છો?",
        a: "હા. તમે અમારી સાથે 15-મિનિટ પોર્ટફોલિયો રિવ્યુ બુક કરી શકો છો. અમે કોઈપણ બંધન વગર તમારા વર્તમાન ફોલિયોની સમીક્ષા કરીએ છીએ."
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
    ctaTitleItalic: "મ્યુચ્યુઅલ ફંડ ફોલિયોની સમીક્ષા માટે તૈયાર છો?",
    ctaSub:
      "15-મિનિટ પ્રારંભિક ચર્ચા બુક કરો અથવા WhatsApp પર મેસેજ મોકલો.",
    ctaPrimary: "પોર્ટફોલિયો રિવ્યુ બુક કરો",
    ctaSecondary: "WhatsApp પર વાત કરો",
    disclaimer:
      "વૈધાનિક જાહેરાત: મ્યુચ્યુઅલ ફંડ રોકાણો બજારના જોખમોને આધીન છે, યોજના સંબંધિત તમામ દસ્તાવેજો કાળજીપૂર્વક વાંચો. વ્યાજ દરોમાં થતી વધઘટ સહિત સિક્યોરિટીઝ માર્કેટને અસર કરતા પરિબળોને આધારે યોજનાઓના NAV વધી કે ઘટી શકે છે. સ્પોન્સર્સ/AMC/મ્યુચ્યુઅલ ફંડનું ભૂતકાળનું પ્રદર્શન યોજનાઓના ભવિષ્યના પ્રદર્શનની ખાતરી આપતું નથી. આ વેબસાઇટ પર દર્શાવેલ તમામ આંકડા, વળતરના દરો, ઉદાહરણો અને અંદાજો માત્ર રોકાણકાર શિક્ષણના હેતુથી કાલ્પનિક અને ગાણિતિક ચિત્રણ (illustrations) છે—તે વાસ્તવિક સ્કીમ પ્રદર્શન કે ખાતરીપૂર્વકના પરિણામો દર્શાવતા નથી. દલાલ ઇન્વેસ્ટમેન્ટ્સ (ઉદય અશોકભાઈ દલાલ) એ AMFI-રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર (ARN-6217) છે જે મ્યુચ્યુઅલ ફંડના રેગ્યુલર પ્લાનનું વિતરણ કરે છે અને એસેટ મેનેજમેન્ટ કંપનીઓ (AMCs) પાસેથી ટ્રેલ કમિશન મેળવે છે. અમે રોકાણકારો પાસેથી વિતરણ કે પ્રાસંગિક માર્ગદર્શન માટે કોઈ અલગ ફી લેતા નથી, કે વળતરની ખાતરી આપતા નથી."
  }
};

const Services = () => {
  const navType = useNavigationType();
  const [lang, setLang] = usePublicLang();

  // Desktop (Option 1): Left Side Rail + Right Stage
  const [activeServiceId, setActiveServiceId] = useState("goal-based");
  const [openDesktopIdx, setOpenDesktopIdx] = useState(0);

  // Mobile/Tablet (Option 2): Alternating Chapters with independent accordions
  const [openMobileMap, setOpenMobileMap] = useState({ "goal-based": 0 });

  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [stageFading, setStageFading] = useState(false);

  const [productsRef, productsInView] = useInView(0.1);
  const [stepsRef, stepsInView] = useInView(0.1);
  const [tracksRef, tracksInView] = useInView(0.1);

  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] dark:focus-visible:ring-offset-[#09090B]";

  // Preserve scroll position only on browser Back/Forward (POP); fresh tab clicks start at top
  useEffect(() => {
    if (navType === "POP") {
      const savedY = sessionStorage.getItem(SERVICES_SCROLL_KEY);
      if (savedY) {
        const y = parseInt(savedY, 10);
        if (!Number.isNaN(y) && y > 0) {
          requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
        }
      }
    }
    const handleScroll = () => {
      sessionStorage.setItem(SERVICES_SCROLL_KEY, String(window.scrollY));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      sessionStorage.setItem(SERVICES_SCROLL_KEY, String(window.scrollY));
      window.removeEventListener("scroll", handleScroll);
    };
  }, [navType]);

  const t = COPY[lang] || COPY.en;
  const activeService =
    t.services.find((s) => s.id === activeServiceId) || t.services[0];

  const handleSelectDesktopService = (id) => {
    if (id === activeServiceId) return;
    setStageFading(true);
    setTimeout(() => {
      setActiveServiceId(id);
      setOpenDesktopIdx(0);
      setStageFading(false);
    }, 130);
  };

  const toggleMobileAccordion = (serviceId, idx) => {
    setOpenMobileMap((prev) => ({
      ...prev,
      [serviceId]: prev[serviceId] === idx ? -1 : idx
    }));
  };

  const whatsappUrl = `https://wa.me/919898065499?text=${encodeURIComponent(
    "Hello Udaybhai, I visited the Dalal Investments services page and would like to discuss mutual fund investments."
  )}`;

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://dalal-investment.vercel.app";

  return (
    <div className="mayfair-services min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-clip transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');

        .mayfair-services {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          font-variant-numeric: lining-nums tabular-nums;
        }
        .mayfair-services .font-serif {
          font-family: 'Lora', Georgia, serif;
          font-weight: 600;
          letter-spacing: -0.015em;
          font-variant-numeric: lining-nums;
        }
        .mayfair-services .font-sans {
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

      <Navbar lang={lang} setLang={setLang} />

      {/* ================================================================= */}
      {/* MOBILE / TABLET NATIVE VIEW (< lg)                                */}
      {/* ================================================================= */}
      <main className="lg:hidden flex-1 w-full">
        {/* 1. COMPACT EDITORIAL HEADER */}
        <section className="px-4 sm:px-8 pt-7 pb-7 border-b border-slate-200/90 dark:border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-[1.5px] w-5 bg-amber-600 dark:bg-amber-400 shrink-0" />
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 leading-snug">
              <ScrambleText text={t.eyebrow} lang={lang} />
            </span>
          </div>

          <h1 className="font-serif text-[1.9rem] sm:text-4xl text-slate-950 dark:text-slate-100 leading-[1.12]">
            <ScrambleText text={t.headlineStart} lang={lang} />
            <span>
              <ScrambleText text={t.headlineItalic} lang={lang} />
            </span>
          </h1>

          <p className="mt-3 font-sans text-[13.5px] sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed max-w-prose">
            <ScrambleText text={t.subheadline} lang={lang} />
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/contact"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
            >
              <CalendarCheck size={14} />
              <span>{t.primaryCta}</span>
            </Link>
            <Link
              to="/investor-tools"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-[#111318] dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/15 text-slate-800 dark:text-zinc-200 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
            >
              <Calculator size={14} />
              <span>{t.toolsCta}</span>
            </Link>
          </div>
        </section>

        {/* 2. CORE SERVICES: HORIZONTAL PILL TABS + ACTIVE STAGE */}
        <section className="py-8 border-b border-slate-200/90 dark:border-white/10">
          <div className="px-4 sm:px-8 mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-1">
              {t.pillarsEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.pillarsHeadingStart}
              {t.pillarsHeadingItalic}
            </h2>
          </div>

          {/* Scrollable Service Selector Pills */}
          <div className="flex gap-2 overflow-x-auto px-4 sm:px-8 pb-3 no-scrollbar">
            {t.services.map((svc) => {
              const isSelected = svc.id === activeService.id;
              return (
                <button
                  key={`mob-tab-${svc.id}`}
                  type="button"
                  onClick={() => handleSelectDesktopService(svc.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-full border font-sans text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#0B1120] text-white border-[#0B1120] dark:bg-white dark:text-slate-950 dark:border-white"
                      : "bg-white dark:bg-[#111318] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10"
                  }`}
                >
                  <span className="mr-1.5 opacity-65">{svc.num}</span>
                  <span>{svc.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Service Card (Crossfade + Blur + Smooth Accordion) */}
          <div className="px-4 sm:px-8 mt-2">
            <div
              className={`p-5 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-2xs space-y-5 transition-all duration-200 ease-out ${
                stageFading ? "opacity-0 blur-[3px] scale-[0.99]" : "opacity-100 blur-0 scale-100"
              }`}
            >
              <div className="space-y-2.5">
                <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block">
                  {activeService.eyebrow}
                </span>
                <h3 className="font-serif text-xl text-slate-950 dark:text-slate-100 leading-snug">
                  {activeService.headingStart}
                  <span>{activeService.headingItalic}</span>
                </h3>
                <div className="space-y-2">
                  {activeService.paras.map((p, i) => (
                    <p
                      key={i}
                      className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose"
                    >
                      {p}
                    </p>
                  ))}
                </div>
                <div className="pt-1">
                  <Link
                    to={activeService.to}
                    className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400 hover:underline rounded-sm ${focusRingClass}`}
                  >
                    <span>{activeService.ctaLabel}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
                {activeService.items.map((adv, idx) => {
                  const isOpen = openDesktopIdx === idx;
                  return (
                    <div key={idx} className="py-3">
                      <button
                        type="button"
                        onClick={() => setOpenDesktopIdx(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className={`w-full flex items-center justify-between gap-3 text-left cursor-pointer rounded-md ${focusRingClass}`}
                      >
                        <span className="font-serif text-[15px] text-slate-950 dark:text-white">
                          {adv.title}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen
                              ? "rotate-180 text-emerald-700 dark:text-emerald-400"
                              : ""
                          }`}
                        />
                      </button>
                      <AccordionBody isOpen={isOpen}>
                        <p className="mt-2 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                          {adv.desc}
                        </p>
                      </AccordionBody>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. PRODUCT CATEGORIES (HORIZONTAL SNAP CAROUSEL) */}
        <section className="py-8 border-b border-slate-200/90 dark:border-white/10 bg-[#F3F1EC] dark:bg-[#0E1015]">
          <div className="px-4 sm:px-8 mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-1">
              {t.productsEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.productsHeadingStart}
              {t.productsHeadingItalic}
            </h2>
            <p className="mt-1.5 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              {t.productsSub}
            </p>
          </div>

          <DepthCarousel
            items={t.products}
            renderItem={(prod, idx, isFocused) => {
              const Icon = PRODUCT_ICONS[idx % PRODUCT_ICONS.length];
              return (
                <div
                  key={`mob-prod-${idx}`}
                  className={`w-[80%] sm:w-[55%] shrink-0 snap-center p-4 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 flex flex-col gap-2.5 shadow-2xs transition-all duration-300 ease-out ${
                    isFocused ? "scale-100 opacity-100" : "scale-[0.95] opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-emerald-800 dark:text-emerald-400">
                      <Icon size={16} strokeWidth={1.8} />
                    </span>
                    <span className="font-sans text-[10.5px] font-semibold text-slate-500 dark:text-zinc-400">
                      {prod.horizon}
                    </span>
                  </div>
                  <h3 className="font-serif text-base text-slate-950 dark:text-white leading-snug">
                    {prod.title}
                  </h3>
                  <p className="font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                    {prod.desc}
                  </p>
                  <p className="mt-auto pt-2 border-t border-slate-100 dark:border-white/10 font-sans text-[10.5px] font-medium text-amber-800 dark:text-amber-300">
                    Typical Volatility: {prod.risk}
                  </p>
                </div>
              );
            }}
          />
        </section>

        {/* 4. 3-STEP ONBOARDING TIMELINE */}
        <section className="px-4 sm:px-8 py-8 border-b border-slate-200/90 dark:border-white/10">
          <div className="mb-5">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-1">
              {t.processEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.processHeadingStart}
              {t.processHeadingItalic}
            </h2>
          </div>

          <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-white/10">
            {t.steps.map((item) => (
              <div key={`mob-svc-step-${item.step}`} className="relative">
                <span className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#FAF9F6] dark:bg-[#09090B] border border-amber-600/50 dark:border-amber-400/50 flex items-center justify-center font-sans text-[9px] font-bold text-amber-800 dark:text-amber-300">
                  {item.step}
                </span>
                <h3 className="font-serif text-base text-slate-950 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="mt-1 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WHO WE SERVE (COMPACT 2-COL / STACKED CARDS) */}
        <section className="px-4 sm:px-8 py-8 border-b border-slate-200/90 dark:border-white/10 bg-[#F3F1EC] dark:bg-[#0E1015]">
          <div className="mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-1">
              {t.whoWeServeEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.whoWeServeHeadingStart}
              {t.whoWeServeHeadingItalic}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {t.clientTracks.map((track) => (
              <div
                key={`mob-track-${track.num}`}
                className="p-4 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200/90 dark:border-white/10 shadow-2xs"
              >
                <span className="font-sans text-[10.5px] font-semibold tracking-wider text-amber-700 dark:text-amber-400 block mb-1">
                  {track.num}
                </span>
                <h3 className="font-serif text-base text-slate-950 dark:text-white leading-snug">
                  {track.title}
                </h3>
                <p className="mt-1.5 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {track.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. MFD VS DIY APPS COMPARISON (SWIPEABLE CARDS) */}
        <section className="py-8 border-b border-slate-200/90 dark:border-white/10">
          <div className="px-4 sm:px-8 mb-4">
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-1">
              {t.comparisonEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.comparisonHeadingStart}
              {t.comparisonHeadingItalic}
            </h2>
            <p className="mt-1.5 font-sans text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              {t.comparisonSub}
            </p>
          </div>

          <DepthCarousel
            items={t.comparisonRows}
            renderItem={(row, idx, isFocused) => (
              <div
                key={`mob-cmp-${idx}`}
                className={`w-[84%] sm:w-[60%] shrink-0 snap-center p-4 rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 space-y-3 shadow-2xs transition-all duration-300 ease-out ${
                  isFocused ? "scale-100 opacity-100" : "scale-[0.95] opacity-75"
                }`}
              >
                <span className="font-serif text-base text-slate-950 dark:text-white block border-b border-slate-100 dark:border-white/10 pb-2">
                  {row.aspect}
                </span>
                <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/[0.06] border border-emerald-200/70 dark:border-emerald-500/20 p-2.5">
                  <CheckCircle2
                    size={14}
                    className="text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 animate-checkmark-draw"
                  />
                  <div>
                    <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block">
                      Dalal Investments (Regular Plan)
                    </span>
                    <p className="font-sans text-xs text-slate-800 dark:text-zinc-200 leading-relaxed mt-0.5">
                      {row.mfd}
                    </p>
                  </div>
                </div>
                <div className="pt-1 px-1">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 block">
                    Self-Service / DIY Apps
                  </span>
                  <p className="font-sans text-xs text-slate-500 dark:text-zinc-400 leading-relaxed mt-0.5">
                    {row.diy}
                  </p>
                </div>
              </div>
            )}
          />
        </section>

        {/* 7. FAQ ACCORDION & CLOSING CTA */}
        <section className="px-4 sm:px-8 py-8 space-y-6">
          <div>
            <span className="font-sans text-[10.5px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-1">
              {t.faqEyebrow}
            </span>
            <h2 className="font-serif text-2xl text-slate-950 dark:text-slate-100">
              {t.faqHeadingStart}
              {t.faqHeadingItalic}
            </h2>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 divide-y divide-slate-200/80 dark:divide-white/10 px-4 shadow-2xs">
            {t.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={`mob-faq-${idx}`} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className={`w-full flex items-center justify-between gap-3 text-left cursor-pointer rounded-md ${focusRingClass}`}
                  >
                    <span className="font-serif text-[15px] text-slate-950 dark:text-white leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-[#0F5288] dark:text-amber-400"
                          : ""
                      }`}
                    />
                  </button>
                  <AccordionBody isOpen={isOpen}>
                    <p className="mt-2 font-sans text-xs text-slate-600 dark:text-zinc-300 leading-relaxed max-w-prose">
                      {faq.a}
                    </p>
                  </AccordionBody>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-[#111827] dark:bg-[#111318] border border-slate-800 dark:border-white/10 p-5 text-white space-y-4">
            <div>
              <h3 className="font-serif text-xl text-white leading-snug">
                {t.ctaTitleStart}
                {t.ctaTitleItalic}
              </h3>
              <p className="mt-1.5 font-sans text-xs text-slate-300 leading-relaxed">
                {t.ctaSub}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs font-semibold transition-colors"
              >
                <CalendarCheck size={14} />
                <span>{t.ctaPrimary}</span>
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-sans text-xs font-semibold transition-colors"
              >
                <PhoneCall size={14} />
                <span>{t.ctaSecondary}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================= */}
      {/* DESKTOP VIEW (>= lg) — UNCHANGED                                  */}
      {/* ================================================================= */}
      <main className="hidden lg:block flex-1 w-full">
        {/* ================================================================= */}
        {/* 1. EDITORIAL HEADER                                               */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-16 sm:pb-14 lg:pt-20 lg:pb-16">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="h-[1.5px] w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300">
                <ScrambleText text={t.eyebrow} lang={lang} />
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] text-slate-950 dark:text-slate-100 leading-[1.12] max-w-4xl">
              <ScrambleText text={t.headlineStart} lang={lang} />
              <span>
                <ScrambleText text={t.headlineItalic} lang={lang} />
              </span>
            </h1>

            <p className="mt-5 font-sans text-sm sm:text-base lg:text-lg text-slate-600 dark:text-zinc-300 max-w-prose leading-relaxed">
              <ScrambleText text={t.subheadline} lang={lang} />
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B1120] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
              >
                <CalendarCheck size={15} />
                <span>{t.primaryCta}</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                to="/investor-tools"
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-50 dark:bg-[#111318] dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/15 text-slate-800 dark:text-zinc-200 font-sans text-xs sm:text-sm font-semibold active:scale-[0.97] transition-all ${focusRingClass}`}
              >
                <Calculator size={15} />
                <span>{t.toolsCta}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2A. DESKTOP (>= lg): OPTION 1 — LEFT SIDE RAIL + RIGHT STAGE      */}
        {/* ================================================================= */}
        <section className="hidden lg:block border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-12 py-20">
            <div className="max-w-2xl mb-10">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-amber-800 dark:text-amber-300 block mb-2">
                {t.pillarsEyebrow}
              </span>
              <h2 className="font-serif text-4xl text-slate-950 dark:text-slate-100">
                {t.pillarsHeadingStart}
                {t.pillarsHeadingItalic}
              </h2>
              <p className="mt-2 font-sans text-sm text-slate-500 dark:text-zinc-400">
                {t.pillarsHint}
              </p>
            </div>

            <div className="grid grid-cols-12 gap-12 items-start">
              {/* Left Sticky Rail */}
              <nav
                aria-label="Core Services Index"
                className="col-span-4 sticky top-24 border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10"
              >
                {t.services.map((svc) => {
                  const isSelected = svc.id === activeService.id;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleSelectDesktopService(svc.id)}
                      className={`w-full text-left py-4 pl-4 pr-3 transition-all duration-200 cursor-pointer flex items-start gap-3 border-l-2 ${
                        isSelected
                          ? "border-emerald-700 dark:border-emerald-400 bg-white/80 dark:bg-white/[0.03]"
                          : "border-transparent hover:border-slate-300 dark:hover:border-white/20 hover:bg-white/40 dark:hover:bg-white/[0.015]"
                      }`}
                    >
                      <span
                        className={`font-sans text-xs font-semibold tracking-wider pt-0.5 shrink-0 ${
                          isSelected
                            ? "text-emerald-800 dark:text-emerald-400"
                            : "text-amber-700/80 dark:text-amber-400/80"
                        }`}
                      >
                        {svc.num}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`font-serif text-lg block leading-snug ${
                            isSelected
                              ? "text-slate-950 dark:text-white"
                              : "text-slate-700 dark:text-zinc-300"
                          }`}
                        >
                          {svc.title}
                        </span>
                        <span className="font-sans text-[11px] text-slate-500 dark:text-zinc-400 block mt-0.5 truncate">
                          {svc.tag}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Right Stage: Live Overview + Accordion (Crossfade with Blur) */}
              <div
                className={`col-span-8 p-10 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 shadow-2xs space-y-8 transition-all duration-200 ease-out ${
                  stageFading ? "opacity-0 blur-[4px] scale-[0.99]" : "opacity-100 blur-0 scale-100"
                }`}
              >
                <div className="space-y-4">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block">
                    {activeService.eyebrow}
                  </span>
                  <h3 className="font-serif text-4xl text-slate-950 dark:text-slate-100 leading-tight">
                    {activeService.headingStart}
                    <span>{activeService.headingItalic}</span>
                  </h3>
                  <div className="space-y-3 pt-1">
                    {activeService.paras.map((p, i) => (
                      <p
                        key={i}
                        className="font-sans text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose"
                      >
                        {p}
                      </p>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Link
                      to={activeService.to}
                      className={`inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400 hover:underline rounded-sm ${focusRingClass}`}
                    >
                      <span>{activeService.ctaLabel}</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>

                {/* Accordion */}
                <div className="border-t border-slate-200 dark:border-white/10 divide-y divide-slate-200 dark:divide-white/10">
                  {activeService.items.map((adv, idx) => {
                    const isOpen = openDesktopIdx === idx;
                    return (
                      <div key={idx} className="py-4">
                        <button
                          type="button"
                          onClick={() => setOpenDesktopIdx(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                          className={`w-full flex items-center justify-between gap-4 text-left cursor-pointer group rounded-md ${focusRingClass}`}
                        >
                          <span className="font-serif text-lg text-slate-950 dark:text-white group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors">
                            {adv.title}
                          </span>
                          <ChevronDown
                            size={17}
                            className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                              isOpen
                                ? "rotate-180 text-emerald-700 dark:text-emerald-400"
                                : ""
                            }`}
                          />
                        </button>
                        <AccordionBody isOpen={isOpen}>
                          <p className="mt-2.5 font-sans text-sm text-slate-600 dark:text-zinc-400 leading-relaxed pr-6 max-w-prose">
                            {adv.desc}
                          </p>
                        </AccordionBody>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2B. MOBILE/TABLET (< lg): OPTION 2 — ALTERNATING CHAPTERS         */}
        {/* ================================================================= */}
        <section className="lg:hidden border-b border-slate-200/90 dark:border-white/10">
          {t.services.map((svc, sIdx) => {
            const isWarm = sIdx % 2 === 1;
            const openIdx = openMobileMap[svc.id] ?? -1;

            return (
              <div
                key={`mobile-${svc.id}`}
                className={`border-b border-slate-200/90 dark:border-white/10 last:border-b-0 ${
                  isWarm
                    ? "bg-[#F3F1EC] dark:bg-[#0E1015]"
                    : "bg-[#FAF9F6] dark:bg-[#09090B]"
                }`}
              >
                <div className="px-4 sm:px-8 py-10 sm:py-12 space-y-6">
                  <div className="space-y-3">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block">
                      {svc.eyebrow}
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl text-slate-950 dark:text-slate-100 leading-tight">
                      {svc.headingStart}
                      <span>{svc.headingItalic}</span>
                    </h2>
                    <div className="space-y-2.5 pt-1">
                      {svc.paras.map((p, i) => (
                        <p
                          key={i}
                          className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed"
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                    <div className="pt-1">
                      <Link
                        to={svc.to}
                        className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#0F5288] dark:text-sky-400 hover:underline"
                      >
                        <span>{svc.ctaLabel}</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>

                  {/* Accordion */}
                  <div className="border-t border-slate-300/80 dark:border-white/10 divide-y divide-slate-300/80 dark:divide-white/10">
                    {svc.items.map((adv, idx) => {
                      const isOpen = openIdx === idx;
                      return (
                        <div key={idx} className="py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleMobileAccordion(svc.id, idx)}
                            className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                          >
                            <span className="font-serif text-base text-slate-950 dark:text-white group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors">
                              {adv.title}
                            </span>
                            <ChevronDown
                              size={16}
                              className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                                isOpen
                                  ? "rotate-180 text-emerald-700 dark:text-emerald-400"
                                  : ""
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <p className="mt-2 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed pr-4">
                              {adv.desc}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* ================================================================= */}
        {/* 3. MUTUAL FUND PRODUCT CATEGORIES (WARM BAND, STAGGERED)          */}
        {/* ================================================================= */}
        <section
          ref={productsRef}
          className="border-b border-slate-200/90 dark:border-white/10 bg-[#F3F1EC] dark:bg-[#0E1015]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-3xl mb-8 sm:mb-12">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-2">
                <ScrambleText text={t.productsEyebrow} lang={lang} />
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                <ScrambleText text={t.productsHeadingStart} lang={lang} />
                <ScrambleText text={t.productsHeadingItalic} lang={lang} />
              </h2>
              <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                <ScrambleText text={t.productsSub} lang={lang} />
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {t.products.map((prod, idx) => {
                const Icon = PRODUCT_ICONS[idx % PRODUCT_ICONS.length];
                return (
                  <div
                    key={idx}
                    style={{ transitionDelay: `${Math.min(idx * 40, 200)}ms` }}
                    className={`p-6 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 flex flex-col gap-3 shadow-2xs transition-all duration-500 ease-out motion-reduce:transition-none ${
                      productsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="p-2 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-emerald-800 dark:text-emerald-400">
                        <Icon size={18} strokeWidth={1.8} />
                      </span>
                      <span className="font-sans text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                        {prod.horizon}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg sm:text-xl text-slate-950 dark:text-white leading-snug">
                      {prod.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                      {prod.desc}
                    </p>
                    <p className="mt-auto pt-2 border-t border-slate-100 dark:border-white/10 font-sans text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      Typical Volatility: {prod.risk}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. 3-STEP ONBOARDING PROCESS (ODOMETER + STAGGER)                 */}
        {/* ================================================================= */}
        <section
          ref={stepsRef}
          className="border-b border-slate-200/90 dark:border-white/10"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-2xl mb-10 sm:mb-12">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-emerald-400 block mb-2">
                <ScrambleText text={t.processEyebrow} lang={lang} />
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                <ScrambleText text={t.processHeadingStart} lang={lang} />
                <ScrambleText text={t.processHeadingItalic} lang={lang} />
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 border-t border-slate-200 dark:border-white/10 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/10">
              {t.steps.map((item, idx) => (
                <div
                  key={item.step}
                  style={{ transitionDelay: `${idx * 50}ms` }}
                  className={`py-6 sm:py-8 transition-all duration-500 ease-out motion-reduce:transition-none ${
                    stepsInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                  } ${
                    idx === 0
                      ? "md:pr-8 lg:pr-10"
                      : idx === 1
                      ? "md:px-8 lg:px-10"
                      : "md:pl-8 lg:pl-10"
                  }`}
                >
                  <span className="font-serif italic font-normal text-base text-amber-700 dark:text-amber-400 block mb-3">
                    <NumberOdometer value={item.step} active={stepsInView} />.
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 5. WHO WE SERVE (WARM BAND, 2x2 ARCHITECTURAL INDEX)              */}
        {/* ================================================================= */}
        <section
          ref={tracksRef}
          className="border-b border-slate-200/90 dark:border-white/10 bg-[#F3F1EC] dark:bg-[#0E1015]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
            <div className="max-w-2xl mb-8 sm:mb-12">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-widest text-[#0F5288] dark:text-sky-400 block mb-2">
                <ScrambleText text={t.whoWeServeEyebrow} lang={lang} />
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-slate-950 dark:text-slate-100">
                <ScrambleText text={t.whoWeServeHeadingStart} lang={lang} />
                <ScrambleText text={t.whoWeServeHeadingItalic} lang={lang} />
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-slate-300/80 dark:border-white/10">
              {t.clientTracks.map((track, idx) => (
                <div
                  key={track.num}
                  style={{ transitionDelay: `${idx * 45}ms` }}
                  className={`py-6 sm:py-8 border-b border-slate-300/80 dark:border-white/10 transition-all duration-500 ease-out motion-reduce:transition-none ${
                    tracksInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                  } ${
                    idx % 2 === 0
                      ? "md:pr-8 lg:pr-12 md:border-r md:border-slate-300/80 md:dark:border-white/10"
                      : "md:pl-8 lg:pl-12"
                  }`}
                >
                  <span className="font-sans text-xs font-semibold tracking-wider text-amber-700 dark:text-amber-400 block mb-2.5">
                    <NumberOdometer value={track.num} active={tracksInView} />
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white leading-snug">
                    {track.title}
                  </h3>
                  <p className="mt-2.5 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed max-w-prose">
                    {track.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 6. MFD VS DIY APPS COMPARISON                                     */}
        {/* ================================================================= */}
        <section className="border-b border-slate-200/90 dark:border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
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

            <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#111318] divide-y divide-slate-200 dark:divide-white/10 shadow-2xs">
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

                  <div className="lg:col-span-5 flex items-start gap-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-500/[0.05] border border-emerald-200/60 dark:border-emerald-500/15 p-3">
                    <CheckCircle2
                      size={16}
                      className="text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 animate-checkmark-draw"
                    />
                    <div>
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block mb-0.5">
                        Dalal Investments (Regular Plan)
                      </span>
                      <p className="font-sans text-xs sm:text-sm text-slate-800 dark:text-zinc-200 leading-relaxed">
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
        {/* 7. INVESTOR FAQ ACCORDION & CLOSING STRIP                         */}
        {/* ================================================================= */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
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
                    aria-expanded={isOpen}
                    className={`w-full flex items-center justify-between gap-4 text-left cursor-pointer group rounded-md ${focusRingClass}`}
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

                  <AccordionBody isOpen={isOpen}>
                    <p className="mt-3 font-sans text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed pr-6 max-w-prose">
                      {faq.a}
                    </p>
                  </AccordionBody>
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
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-100 text-slate-950 font-sans text-xs sm:text-sm font-semibold transition-colors"
              >
                <CalendarCheck size={16} />
                <span>{t.ctaPrimary}</span>
                <ArrowRight size={15} />
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-sans text-xs sm:text-sm font-semibold transition-colors"
              >
                <PhoneCall size={15} />
                <span>{t.ctaSecondary}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer disclaimer={t.disclaimer} maxWidthClass="max-w-[1440px]" />

      <SeoHead
        title="Mutual Fund Distribution Services in Surat | Goal-Based Investing, Portfolio Review, SWP & NRI • Dalal Investments"
        description={t.subheadline}
        canonicalUrl={`${origin}/services`}
        lang={lang}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Service",
              name: "Mutual Fund Distribution Services",
              provider: {
                "@type": "FinancialService",
                name: "Dalal Investments",
                telephone: "+91-98980-65499"
              },
              areaServed: "IN",
              description: t.subheadline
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

export default Services;