import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
  TrendingUp,
  Wallet,
  Scale,
  ArrowDownCircle,
  Layers,
  Compass,
  Clock,
  Shield,
  CreditCard,
  Landmark,
  Coins,
  ShieldAlert,
  X,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import Logo from "../../../../assets/logo_nobrand.png";
import TabHeader from "../../../../shared/components/TabHeader";
import { useApi } from "../../../../shared/hooks/useApi";
import { generateBrandedPngCard } from "./calculators/exportBrandedCard";
import { printClientIllustration } from "./calculators/printClientIllustration";
import CalculatorExportHeader from "./calculators/CalculatorExportHeader";

import SipCalculator from "./calculators/SipCalculator";
import LumpsumCalculator from "./calculators/LumpsumCalculator";
import CapitalDeploymentCalculator from "./calculators/CapitalDeploymentCalculator";
import GoalPlannerCalculator from "./calculators/GoalPlannerCalculator";
import SipSwpCalculator from "./calculators/SipSwpCalculator";
import SwpCalculator from "./calculators/SwpCalculator";
import EmergencyFundCalculator from "./calculators/EmergencyFundCalculator";
import EmiCalculator from "./calculators/EmiCalculator";
import DelayCostCalculator from "./calculators/DelayCostCalculator";
import InsuranceCalculator from "./calculators/InsuranceCalculator";
import CapitalGainsCalculator from "./calculators/CapitalGainsCalculator";
import TaxEstimatorCalculator from "./calculators/TaxEstimatorCalculator";

const CALCULATOR_CATALOG = [
  // 1. WEALTH CREATION (4)
  {
    id: "sip",
    category: "wealth",
    name: "SIP Calculator",
    shortDesc: "Monthly SIP & Step-Up SIP",
    subtitle: "Project long-term wealth creation through disciplined monthly SIPs and yearly step-ups.",
    icon: TrendingUp,
    component: SipCalculator,
    badgeClass:
      "bg-sky-50 text-sky-600 border border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600",
    hoverBorder: "hover:border-sky-400 dark:hover:border-sky-400/60",
  },
  {
    id: "lumpsum",
    category: "wealth",
    name: "Lumpsum Calculator",
    shortDesc: "One-time MF vs FD",
    subtitle: "Compare one-time mutual fund compounding against post-tax bank fixed deposits.",
    icon: Wallet,
    component: LumpsumCalculator,
    badgeClass:
      "bg-cyan-50 text-cyan-700 border border-cyan-200/80 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-400/30 group-hover:bg-cyan-600 group-hover:text-white group-hover:border-cyan-600",
    hoverBorder: "hover:border-cyan-400 dark:hover:border-cyan-400/60",
  },
  {
    id: "capital-deployment",
    category: "wealth",
    name: "Capital Deployment",
    shortDesc: "Lumpsum vs STP vs SIP",
    subtitle:
      "Compare deploying idle cash today via Day-1 Lumpsum, Liquid-to-Equity STP, or Bank-Account SIP.",
    icon: Scale,
    component: CapitalDeploymentCalculator,
    badgeClass:
      "bg-emerald-50 text-emerald-600 border border-emerald-200/80 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600",
    hoverBorder: "hover:border-emerald-400 dark:hover:border-emerald-400/60",
  },
  {
    id: "goals",
    category: "wealth",
    name: "Life Goals & Target",
    shortDesc: "Target corpus, education, home",
    subtitle:
      "Reverse-calculate the exact monthly SIP for round target corpuses or inflation-adjusted life goals.",
    icon: Compass,
    component: GoalPlannerCalculator,
    badgeClass:
      "bg-violet-50 text-violet-600 border border-violet-200/80 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-400/30 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600",
    hoverBorder: "hover:border-violet-400 dark:hover:border-violet-400/60",
  },

  // 2. RETIREMENT & CASHFLOW (4)
  {
    id: "sip-swp",
    category: "cashflow",
    name: "Retirement (Build + SWP)",
    shortDesc: "SIP / Lumpsum → Monthly SWP",
    subtitle:
      "Model a complete 2-phase retirement journey: build corpus via SIP & Lumpsum, then draw monthly pension via SWP.",
    icon: Layers,
    component: SipSwpCalculator,
    badgeClass:
      "bg-purple-50 text-purple-600 border border-purple-200/80 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-400/30 group-hover:bg-purple-600 group-hover:text-white group-hover:border-purple-600",
    hoverBorder: "hover:border-purple-400 dark:hover:border-purple-400/60",
  },
  {
    id: "swp",
    category: "cashflow",
    name: "SWP Cashflow",
    shortDesc: "Immediate monthly pension",
    subtitle: "Plan regular monthly retirement cashflows from an existing lumpsum and check corpus longevity.",
    icon: ArrowDownCircle,
    component: SwpCalculator,
    badgeClass:
      "bg-orange-50 text-orange-600 border border-orange-200/80 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-400/30 group-hover:bg-orange-600 group-hover:text-white group-hover:border-orange-600",
    hoverBorder: "hover:border-orange-400 dark:hover:border-orange-400/60",
  },
  {
    id: "emergency",
    category: "cashflow",
    name: "Emergency Fund",
    shortDesc: "Liquidity & buffer check",
    subtitle: "Calculate ideal liquidity buffer (3–12 months expenses & EMIs) and check cash reserves.",
    icon: ShieldAlert,
    component: EmergencyFundCalculator,
    badgeClass:
      "bg-red-50 text-red-600 border border-red-200/80 dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/30 group-hover:bg-red-600 group-hover:text-white group-hover:border-red-600",
    hoverBorder: "hover:border-red-400 dark:hover:border-red-400/60",
  },
  {
    id: "emi",
    category: "cashflow",
    name: "Loan EMI",
    shortDesc: "EMI & SIP interest offset",
    subtitle: "Calculate monthly loan EMIs and see how a parallel SIP recovers your interest.",
    icon: CreditCard,
    component: EmiCalculator,
    badgeClass:
      "bg-fuchsia-50 text-fuchsia-600 border border-fuchsia-200/80 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-400/30 group-hover:bg-fuchsia-600 group-hover:text-white group-hover:border-fuchsia-600",
    hoverBorder: "hover:border-fuchsia-400 dark:hover:border-fuchsia-400/60",
  },

  // 3. ADVISORY, RISK & TAX (4)
  {
    id: "delay",
    category: "advisory",
    name: "Cost of Delay",
    shortDesc: "Impact of starting late",
    subtitle: "See the exact wealth impact of postponing your investment start date.",
    icon: Clock,
    component: DelayCostCalculator,
    badgeClass:
      "bg-amber-50 text-amber-600 border border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600",
    hoverBorder: "hover:border-amber-400 dark:hover:border-amber-400/60",
  },
  {
    id: "insurance",
    category: "advisory",
    name: "Life Insurance",
    shortDesc: "Term cover (HLV)",
    subtitle: "Determine adequate term insurance cover based on income, loans, and goals.",
    icon: Shield,
    component: InsuranceCalculator,
    badgeClass:
      "bg-sky-50 text-sky-600 border border-sky-200/80 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/30 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600",
    hoverBorder: "hover:border-sky-400 dark:hover:border-sky-400/60",
  },
  {
    id: "capital-gains",
    category: "advisory",
    name: "MF Capital Gains",
    shortDesc: "LTCG / STCG & harvesting",
    subtitle: "Calculate mutual fund LTCG / STCG tax liability and check ₹1.25L tax-free profit harvesting.",
    icon: Coins,
    component: CapitalGainsCalculator,
    badgeClass:
      "bg-amber-50 text-amber-600 border border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600",
    hoverBorder: "hover:border-amber-400 dark:hover:border-amber-400/60",
  },
  {
    id: "tax",
    category: "advisory",
    name: "Tax Estimator",
    shortDesc: "FY 26–27 New vs Old",
    subtitle: "Quick side-by-side comparison of New vs. Old Income Tax Regimes.",
    icon: Landmark,
    component: TaxEstimatorCalculator,
    badgeClass:
      "bg-teal-50 text-teal-600 border border-teal-200/80 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-400/30 group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600",
    hoverBorder: "hover:border-teal-400 dark:hover:border-teal-400/60",
  },
];

const SIDEBAR_GROUPS = [
  {
    id: "wealth",
    label: "Wealth Creation",
    icon: TrendingUp,
    badgeBg:
      "bg-sky-100/90 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-300/80 dark:border-sky-400/35",
  },
  {
    id: "cashflow",
    label: "Retirement & Cashflow",
    icon: Layers,
    badgeBg:
      "bg-indigo-100/90 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-300/80 dark:border-indigo-400/35",
  },
  {
    id: "advisory",
    label: "Advisory, Risk & Tax",
    icon: Shield,
    badgeBg:
      "bg-amber-100/90 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300/80 dark:border-amber-400/35",
  },
];

const Calculators = () => {
  const [mobileHubView, setMobileHubView] = useState(true);
  const [hubSearch, setHubSearch] = useState("");
  const [selectedMode, setSelectedMode] = useState("sip");

  const [clientName, setClientName] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [crmClients, setCrmClients] = useState([]);

  const [lang, setLang] = useState("en");
  const [copied, setCopied] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const { request } = useApi();

  const [sharePayload, setSharePayload] = useState({
    title: "Monthly SIP & Step-Up Wealth Plan",
    subtitle: "",
    whatsappText: "",
    takeaway: "",
    assumptions: [],
    highlights: [],
    milestones: [],
    insights: [],
    fullTable: null,
    printChart: null,
    printExtraNote: "",
    disclaimer:
      "Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
  });

  useEffect(() => {
    let active = true;
    const loadClients = async () => {
      try {
        const res = await request("/clients/");
        if (active && res?.success) {
          setCrmClients(res.data || []);
        }
      } catch (err) {
        console.error("CRM client auto-fill fetch skipped:", err);
      }
    };
    loadClients();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectCalculator = (modeId, { fromMobileTile = false } = {}) => {
    setSelectedMode(modeId);
    if (fromMobileTile) {
      setMobileHubView(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSummaryChange = useCallback((payload) => {
    setSharePayload(payload);
  }, []);

  const currentCalcObj =
    CALCULATOR_CATALOG.find((c) => c.id === selectedMode) || CALCULATOR_CATALOG[0];

  const ActiveCalculatorComponent = currentCalcObj.component;
  const isShareReady = Boolean(sharePayload.whatsappText);

  const handleCopyWhatsApp = async () => {
    if (!sharePayload.whatsappText) return;
    try {
      await navigator.clipboard.writeText(sharePayload.whatsappText);
      setCopied(true);
      toast.success("Client summary copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy text. Please try again.");
    }
  };

  const handleOpenWhatsApp = () => {
    if (!sharePayload.whatsappText) return;
    const encoded = encodeURIComponent(sharePayload.whatsappText);
    const rawPhone = (selectedClient?.phone || "").replace(/\D/g, "");
    const phonePrefix =
      rawPhone.length === 10 ? `91${rawPhone}` : rawPhone.length > 10 ? rawPhone : "";
    const waUrl = phonePrefix
      ? `https://wa.me/${phonePrefix}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadPngCard = async () => {
    if (!isShareReady) return;
    setExportingPng(true);
    try {
      const dataUrl = await generateBrandedPngCard({
        logoSrc: Logo,
        clientName,
        sharePayload,
      });
      const link = document.createElement("a");
      const safeSlug = (clientName.trim() || currentCalcObj.id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      link.download = `Dalal-Investments-${safeSlug}.png`;
      link.href = dataUrl;
      link.click();
      toast.success("Branded PNG card downloaded! Ready to attach on WhatsApp.");
    } catch (err) {
      console.error("PNG card generation error:", err);
      toast.error("Could not generate PNG card.");
    } finally {
      setExportingPng(false);
    }
  };

  const handlePrintClientSheet = () => {
    const resolvedLogoUrl = new URL(Logo, window.location.origin).href;
    const opened = printClientIllustration({
      logoUrl: resolvedLogoUrl,
      clientName,
      sharePayload,
    });
    if (!opened) {
      toast.error("Please allow popups to generate the PDF illustration.");
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = hubSearch.trim().toLowerCase();
    if (!q) return CALCULATOR_CATALOG;
    return CALCULATOR_CATALOG.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q)
    );
  }, [hubSearch]);

  return (
    <div className="calculators-sora-root w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        .calculators-sora-root,
        .calculators-sora-root h1,
        .calculators-sora-root h2,
        .calculators-sora-root h3,
        .calculators-sora-root p,
        .calculators-sora-root span,
        .calculators-sora-root button,
        .calculators-sora-root input,
        .calculators-sora-root label {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className={mobileHubView ? "mb-6" : "hidden lg:block lg:mb-6"}>
        <TabHeader
          kicker="Client Planning & Modeling"
          title="Financial"
          accent="Calculators"
          description="Run SIP, Lumpsum, Capital Deployment, Retirement SWP, goal planning, loan EMI, and tax projections with instant WhatsApp, PNG, and PDF exports."
          actions={
            mobileHubView ? (
              <div className="relative w-full sm:w-72 lg:hidden">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={hubSearch}
                  onChange={(e) => setHubSearch(e.target.value)}
                  placeholder="Search calculators..."
                  className="w-full pl-9 pr-8 py-2 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] focus:border-sky-600 dark:focus:border-sky-400 text-xs font-medium text-slate-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 outline-none shadow-2xs"
                />
                {hubSearch && (
                  <button
                    type="button"
                    onClick={() => setHubSearch("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ) : null
          }
        />
      </div>

      {/* MOBILE / TABLET (< lg): 2-STEP TILE DIRECTORY */}
      {mobileHubView && (
        <div className="lg:hidden space-y-7">
          {SIDEBAR_GROUPS.map((group) => {
            const items = filteredCatalog.filter((c) => c.category === group.id);
            if (items.length === 0) return null;
            const GroupIcon = group.icon;

            return (
              <section key={group.id} className="space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-300/80 dark:border-white/[0.08]">
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${group.badgeBg}`}>
                    <GroupIcon size={13} strokeWidth={2.2} />
                  </div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                    {group.label}
                  </h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5">
                  {items.map((calc) => {
                    const Icon = calc.icon;
                    return (
                      <button
                        key={calc.id}
                        type="button"
                        onClick={() => handleSelectCalculator(calc.id, { fromMobileTile: true })}
                        className={`group bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-300/85 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] ${calc.hoverBorder} dark:hover:from-[#1F1F26] dark:hover:to-[#151519] dark:hover:border-white/[0.22] rounded-lg px-3.5 py-4.5 sm:px-4 sm:py-5 shadow-2xs hover:shadow-sm transition-all duration-150 cursor-pointer flex flex-col items-center text-center active:scale-[0.98]`}
                      >
                        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-md ${calc.badgeClass} flex items-center justify-center mb-2.5 sm:mb-3 transition-colors duration-150`}>
                          <Icon size={20} strokeWidth={2} />
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                          {calc.name}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1 line-clamp-1 leading-tight">
                          {calc.shortDesc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* WORKSPACE STAGE */}
      <div className={`${mobileHubView ? "hidden lg:flex" : "flex"} flex-col lg:flex-row gap-6 items-start w-full`}>
        {/* LEFT SIDEBAR RAIL (Desktop >= lg only) */}
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 shrink-0 bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg p-3 shadow-2xs space-y-5 sticky top-24">
          {SIDEBAR_GROUPS.map((group) => {
            const items = CALCULATOR_CATALOG.filter((c) => c.category === group.id);
            return (
              <div key={group.id} className="space-y-1">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400">
                  {group.label}
                </div>
                <div className="flex flex-col gap-1">
                  {items.map((calc) => {
                    const Icon = calc.icon;
                    const isSelected = selectedMode === calc.id;
                    return (
                      <button
                        key={calc.id}
                        type="button"
                        onClick={() => handleSelectCalculator(calc.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-xs font-semibold transition-all cursor-pointer outline-none ${
                          isSelected
                            ? "bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-200 border border-sky-300/80 dark:border-sky-400/35 shadow-2xs"
                            : "text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-50 dark:hover:bg-white/[0.04] border border-transparent"
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "bg-sky-600 dark:bg-sky-500 text-white"
                              : "bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400"
                          }`}
                        >
                          <Icon size={13} strokeWidth={2.2} />
                        </div>
                        <span className="truncate">{calc.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* RIGHT PRIMARY CALCULATOR WORKSPACE */}
        <div className="flex-1 min-w-0 w-full bg-transparent lg:bg-white dark:lg:bg-gradient-to-b dark:lg:from-[#1A1A1F] dark:lg:to-[#121215] border-0 lg:border border-slate-200 dark:border-white/[0.11] rounded-none lg:rounded-xl shadow-none lg:shadow-2xs dark:lg:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)]">
          <CalculatorExportHeader
            currentCalcObj={currentCalcObj}
            isShareReady={isShareReady}
            exportingPng={exportingPng}
            onDownloadPngCard={handleDownloadPngCard}
            copied={copied}
            onCopyWhatsApp={handleCopyWhatsApp}
            onOpenWhatsApp={handleOpenWhatsApp}
            onPrintClientSheet={handlePrintClientSheet}
            onBackToHub={() => setMobileHubView(true)}
            crmClients={crmClients}
            clientName={clientName}
            setClientName={setClientName}
            selectedClient={selectedClient}
            setSelectedClient={setSelectedClient}
            lang={lang}
            setLang={setLang}
          />

          <div className="pt-5 lg:p-6">
            <ActiveCalculatorComponent
              clientName={clientName}
              selectedClient={selectedClient}
              lang={lang}
              onSummaryChange={handleSummaryChange}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculators;