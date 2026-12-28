import React, { useState } from "react";
import {
  Calculator,
  Megaphone,
  ShieldCheck,
  FileCheck2,
  Compass,
} from "lucide-react";

import WorkspaceShell from "../../../shared/components/WorkspaceShell";
import Calculators from "../components/Tools/Calculators";
import MarketingHub from "../components/Tools/MarketingHub";
import RiskProfiler from "../components/Tools/RiskProfiler";
import KycChecklists from "../components/Tools/KycChecklists";

const Tools = () => {
  const [activeTab, setActiveTab] = useState("calculators");

  const tabs = [
    {
      id: "calculators",
      name: "Calculators",
      mobileName: "Calculators",
      subtitle: "SIP, SWP, Lumpsum & Tax",
      icon: Calculator,
    },
    {
      id: "risk-profiler",
      name: "Risk Profiler",
      mobileName: "Risk Profile",
      subtitle: "SEBI Suitability & Audit",
      icon: ShieldCheck,
    },
    {
      id: "marketing",
      name: "Marketing & Pitch",
      mobileName: "Marketing",
      subtitle: "WhatsApp Pitches & Playbook",
      icon: Megaphone,
    },
    {
      id: "kyc-checklists",
      name: "KYC & Checklists",
      mobileName: "KYC Docs",
      subtitle: "EN/HI/GU Onboarding Lists",
      icon: FileCheck2,
    },
  ];

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="tools-root w-full overflow-x-clip bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .tools-root,
        .tools-root *,
        .sora-font {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .tools-root .font-mono,
        .tools-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      {/* MOBILE-FIRST ADVISORY TOOLS SHELL (< lg) */}
      <div className="lg:hidden min-h-[calc(100dvh-4rem)] pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
        {/* Compact Page Title Row */}
        <div className="px-4 pt-4 pb-1.5 flex items-baseline justify-between gap-3 select-none">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Advisory Tools
          </h1>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400 truncate">
            {currentTab.subtitle}
          </span>
        </div>

        {/* Sticky 4-Tab Switcher */}
        <div className="sticky top-16 sm:top-[68px] z-20 bg-white/95 dark:bg-[#0D1017]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.06] px-4 py-2 select-none">
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all touch-manipulation active:scale-95 cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-white/[0.1]"
                      : "text-slate-500 dark:text-slate-400 border border-transparent"
                  }`}
                >
                  <Icon
                    size={15}
                    strokeWidth={isActive ? 2.3 : 1.9}
                    className={
                      isActive
                        ? "text-sky-700 dark:text-sky-400"
                        : "text-slate-400"
                    }
                  />
                  <span className="text-[10px] font-semibold mt-1 leading-none truncate max-w-full">
                    {tab.mobileName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 pt-3.5">
          {activeTab === "calculators" && <Calculators />}
          {activeTab === "risk-profiler" && <RiskProfiler />}
          {activeTab === "marketing" && <MarketingHub />}
          {activeTab === "kyc-checklists" && <KycChecklists />}
        </div>
      </div>

      {/* DESKTOP WORKSPACE (>= lg) */}
      <div className="hidden lg:block">
        <WorkspaceShell
          navbar={null}
          badge="Advisory Workspace"
          badgeIcon={Compass}
          title="Advisory"
          accent="Tools"
          description="Run client wealth calculators, assess investor risk profiles, build pitches, and share multilingual KYC document checklists."
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        >
          {activeTab === "calculators" && <Calculators />}
          {activeTab === "risk-profiler" && <RiskProfiler />}
          {activeTab === "marketing" && <MarketingHub />}
          {activeTab === "kyc-checklists" && <KycChecklists />}
        </WorkspaceShell>
      </div>
    </div>
  );
};

export default Tools;