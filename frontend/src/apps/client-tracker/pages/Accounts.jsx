import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Wallet, PieChart, FileText, ShieldCheck, Landmark } from "lucide-react";
import { toast } from "sonner";

import WorkspaceShell from "../../../shared/components/WorkspaceShell";
import AccountBalances from "../components/Accounts/AccountBalances";
import Commissions from "../components/Accounts/Commissions";
import AuditManager from "../components/Accounts/AuditManager";
import Insurance from "../components/Accounts/Insurance";
import AccessDenied from "../components/Shared/AccessDenied";
import { useAuth } from "../../../shared/hooks/useAuth";

const Accounts = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || "balances"
  );

  const tabs = [
    {
      id: "balances",
      name: "Account Balances",
      mobileName: "Balances",
      subtitle: "Bank & Cash Ledgers",
      icon: Wallet,
      isLocked: false,
    },
    {
      id: "insurance",
      name: "Insurance",
      mobileName: "Insurance",
      subtitle: "Policies & Renewals",
      icon: ShieldCheck,
      isLocked: false,
    },
    {
      id: "commissions",
      name: "Commissions",
      mobileName: "Commissions",
      subtitle: "Trail & Brokerage Payouts",
      icon: PieChart,
      isLocked: false,
    },
    {
      id: "audit",
      name: "Tally Zone",
      mobileName: "Tally",
      subtitle: "Voucher & Ledger Sync",
      icon: FileText,
      isLocked: false,
    },
  ];

  const handleTabChange = (tabId, tabObj) => {
    if (tabObj?.isLocked) {
      toast.info("Tally Sync module is currently in final audit.", {
        description:
          "This feature will be enabled following system verification.",
      });
      return;
    }
    setActiveTab(tabId);
  };

  if (user && !user.isAdmin) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 transition-colors duration-300">
        <AccessDenied />
      </div>
    );
  }

  const currentTab = tabs.find((t) => t.id === activeTab) || tabs[0];

  return (
    <div className="accounts-root w-full overflow-x-clip bg-white dark:bg-[#0D1017] text-slate-900 dark:text-slate-100">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .accounts-root,
        .accounts-root *,
        .sora-font {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .accounts-root .font-mono,
        .accounts-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      {/* MOBILE-FIRST ACCOUNTING HUB (< lg) */}
      <div className="lg:hidden min-h-[calc(100dvh-4rem)] pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {/* Compact Page Title Row */}
        <div className="px-4 pt-4 pb-1.5 flex items-baseline justify-between gap-3 select-none">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            Accounting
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
                  onClick={() => handleTabChange(tab.id, tab)}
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
          {activeTab === "balances" && <AccountBalances />}
          {activeTab === "commissions" && <Commissions />}
          {activeTab === "audit" && <AuditManager />}
          {activeTab === "insurance" && <Insurance />}
        </div>
      </div>

      {/* DESKTOP WORKSPACE (>= lg) */}
      <div className="hidden lg:block">
        <WorkspaceShell
          navbar={null}
          badge="Finance & Treasury"
          badgeIcon={Landmark}
          title="Accounting"
          accent="Hub"
          description="Track account balances, manage commissions, and access insurance and audit tools from one centralized hub."
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        >
          {activeTab === "balances" && <AccountBalances />}
          {activeTab === "commissions" && <Commissions />}
          {activeTab === "audit" && <AuditManager />}
          {activeTab === "insurance" && <Insurance />}
        </WorkspaceShell>
      </div>
    </div>
  );
};

export default Accounts;