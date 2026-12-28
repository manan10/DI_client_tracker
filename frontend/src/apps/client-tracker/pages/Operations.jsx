import React, { useState } from "react";
import { Kanban, Send, FileText, Layers } from "lucide-react";
import { toast } from "sonner";

import WorkspaceShell from "../../../shared/components/WorkspaceShell";
import OperationsDashboard from "../components/Operations/TaskBoard";
import Submissions from "../components/Operations/Submissions";
import FormsVault from "../components/Operations/FormsVault";

const Operations = () => {
  const [activeTab, setActiveTab] = useState("submissions");

  const tabs = [
    {
      id: "submissions",
      name: "Submissions",
      mobileName: "Submissions",
      subtitle: "Fulfillment Queue",
      icon: Send,
      isLocked: false,
    },
    {
      id: "dashboard",
      name: "Task Board",
      mobileName: "Tasks",
      subtitle: "Team Action Items",
      icon: Kanban,
      isLocked: false,
    },
    {
      id: "forms",
      name: "Forms Vault",
      mobileName: "Forms",
      subtitle: "KYC & Mandate PDFs",
      icon: FileText,
      isLocked: false,
    }
  ];

  const handleTabChange = (tabId, tabObj) => {
    if (tabObj?.isLocked) {
      toast.info("Audit Vault is currently restricted.", {
        description: "This module requires Senior Partner authorization.",
      });
      return;
    }
    setActiveTab(tabId);
  };

  return (
    <div className="ops-root w-full overflow-x-clip bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .ops-root,
        .ops-root *,
        .sora-font {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .ops-root .font-mono,
        .ops-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      {/* MOBILE-FIRST OPERATIONS SHELL (< lg) */}
      <div className="lg:hidden min-h-[calc(100dvh-4rem)]">
        {/* Compact Page Title Row */}
        {(() => {
          const currentTab =
            tabs.find((t) => t.id === activeTab) || tabs[0];
          return (
            <div className="px-4 pt-4 pb-1.5 flex items-baseline justify-between gap-3 select-none">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Operations
              </h1>
              <span className="text-[11px] font-medium text-slate-400 dark:text-slate-400">
                {currentTab.subtitle}
              </span>
            </div>
          );
        })()}

        {/* Sticky 3-Tab Switcher */}
        <div className="sticky top-16 sm:top-[68px] z-20 bg-white/95 dark:bg-[#0D1017]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.06] px-4 py-2 select-none">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id, tab)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all touch-manipulation active:scale-95 cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-white/[0.1]"
                      : "text-slate-500 dark:text-slate-400 border border-transparent"
                  }`}
                >
                  <Icon
                    size={14}
                    strokeWidth={isActive ? 2.3 : 1.9}
                    className={
                      isActive
                        ? "text-sky-700 dark:text-sky-400"
                        : "text-slate-400"
                    }
                  />
                  <span>{tab.mobileName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {activeTab === "submissions" && <Submissions />}
          {activeTab === "dashboard" && <OperationsDashboard />}
          {activeTab === "forms" && <FormsVault />}
        </div>
      </div>

      {/* DESKTOP WORKSPACE (>= lg) */}
      <div className="hidden lg:block">
        <WorkspaceShell
          navbar={null}
          badge="Operations Desk"
          badgeIcon={Layers}
          title="Operations"
          accent="Center"
          description="Manage submission fulfillment, track operational tasks, and access regulatory forms from one centralized hub."
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        >
          {activeTab === "submissions" && <Submissions />}
          {activeTab === "dashboard" && <OperationsDashboard />}
          {activeTab === "forms" && <FormsVault />}
        </WorkspaceShell>
      </div>
    </div>
  );
};

export default Operations;