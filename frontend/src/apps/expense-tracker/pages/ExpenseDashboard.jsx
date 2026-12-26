import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useApi } from "../../../shared/hooks/useApi";
import ReconcileModal from "../components/Dashboard/ReconcileModal";
import WalletActionModal from "../components/Dashboard/WalletActionModal";
import WalletGridSection from "../components/Dashboard/WalletGridSection";
import MobileAccountsShowcase from "../components/Dashboard/MobileAccountsShowcase";
import TransactionLedger from "../components/Dashboard/TransactionLedger";
import {
  CalendarDays,
  ArrowUpRight,
  Plus,
  ArrowDownLeft,
  ArrowRightLeft,
} from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount || 0
  );
};

const ExpenseDashboard = () => {
  const { request, loading } = useApi();
  const {
    fetchWallets,
    wallets = [],
    refreshKey = 0,
    setIsExpenseModalOpen,
    setIsTopUpModalOpen,
    setIsTransferModalOpen,
    setExpenseData,
    setTopUpData,
    setTransferData,
  } = useOutletContext() || {};

  const [summary, setSummary] = useState({
    monthlyTotal: 0,
    analytics: { total: 0 },
  });
  const [history, setHistory] = useState([]);

  // Wallet filter state for inspecting last 10 entries of a single wallet
  const [filteredWalletId, setFilteredWalletId] = useState(null);
  const ledgerRef = useRef(null);

  // Active wallet action modal state
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  // Reconciliation modal state
  const [isReconcileModalOpen, setIsReconcileModalOpen] = useState(false);
  const [walletToReconcile, setWalletToReconcile] = useState(null);

  // Load Warm Household Typography Suite (Lora + Nunito Sans + IBM Plex Mono)
  useEffect(() => {
    const linkId = "kharcha-paani-sage-fonts";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600;700&family=Lora:wght@600;700&family=Nunito+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  const currentMonthName = new Date().toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const shortMonthName = new Date().toLocaleDateString("en-IN", {
    month: "short",
  });

  const loadDashboardData = async () => {
    try {
      const [data, historyData] = await Promise.all([
        request("/spending/summary"),
        request("/spending/history/all"),
      ]);
      if (data) {
        setSummary({
          monthlyTotal: data.analytics?.total ?? 0,
          analytics: data.analytics || { total: 0 },
        });
        setHistory(historyData?.data || historyData || []);
        if (fetchWallets) {
          fetchWallets();
        }
      }
    } catch (err) {
      console.error("Dashboard sync failed", err);
    }
  };

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleReconcileSubmit = async (walletId, actualCash) => {
    const res = await request(`/wallets/${walletId}/reconcile`, "POST", {
      actualCash,
    });
    if (res) {
      setIsReconcileModalOpen(false);
      setWalletToReconcile(null);
      if (fetchWallets) await fetchWallets();
      loadDashboardData();
    }
  };

  // Primary card/row click opens WalletActionModal
  const handleCardClick = (wallet) => {
    if (!wallet) return;
    setSelectedWallet(wallet);
    setIsActionModalOpen(true);
  };

  // Explicit "Filter" button toggles filtering the ledger to that wallet's last 10 entries
  const handleFilterWallet = (wallet) => {
    if (!wallet?._id) return;

    setFilteredWalletId((prev) => (prev === wallet._id ? null : wallet._id));
  };

  const handleQuickExpense = () => {
    if (setExpenseData) {
      setExpenseData({
        amount: "",
        category: "",
        description: "",
        sourceWallet: "",
        type: "DEBIT",
      });
    }
    if (setIsExpenseModalOpen) setIsExpenseModalOpen(true);
  };

  const handleQuickTopUp = () => {
    if (setTopUpData) {
      setTopUpData({
        amount: "",
        description: "",
        targetWallet: "",
        isExternal: false,
      });
    }
    if (setIsTopUpModalOpen) setIsTopUpModalOpen(true);
  };

  const handleQuickTransfer = () => {
    if (setTransferData) {
      setTransferData({
        amount: "",
        description: "",
        sourceWallet: "",
        targetWallet: "",
      });
    }
    if (setIsTransferModalOpen) setIsTransferModalOpen(true);
  };

  const handleTriggerAction = (type, wallet) => {
    setIsActionModalOpen(false);
    setSelectedWallet(null);

    if (type === "EXPENSE") {
      if (setExpenseData && wallet?._id) {
        setExpenseData((prev) => ({ ...prev, sourceWallet: wallet._id }));
      }
      if (setIsExpenseModalOpen) setIsExpenseModalOpen(true);
    } else if (type === "TOPUP") {
      if (setTopUpData && wallet?._id) {
        setTopUpData((prev) => ({ ...prev, targetWallet: wallet._id }));
      }
      if (setIsTopUpModalOpen) setIsTopUpModalOpen(true);
    } else if (type === "TRANSFER") {
      if (setTransferData && wallet?._id) {
        setTransferData((prev) => ({ ...prev, sourceWallet: wallet._id }));
      }
      if (setIsTransferModalOpen) setIsTransferModalOpen(true);
    } else if (type === "RECONCILE") {
      setWalletToReconcile(wallet);
      setIsReconcileModalOpen(true);
    }
  };

  const cashWallets = wallets.filter((w) => !w.isVirtual);
  const virtualWallets = wallets.filter((w) => w.isVirtual);
  const totalCash = cashWallets.reduce((acc, curr) => acc + curr.balance, 0);

  const activeFilteredWallet = useMemo(
    () => wallets.find((w) => w._id === filteredWalletId) || null,
    [wallets, filteredWalletId]
  );

  // Show last 10 entries for the selected wallet, or last 15 overall when unfiltered
  const displayedHistory = useMemo(() => {
    if (!filteredWalletId) {
      return history?.slice(0, 15) || [];
    }

    return (history || [])
      .filter((item) => {
        const srcId = item.sourceWallet?._id || item.sourceWallet;
        const tgtId = item.targetWallet?._id || item.targetWallet;
        return srcId === filteredWalletId || tgtId === filteredWalletId;
      })
      .slice(0, 10);
  }, [history, filteredWalletId]);

  const hasMonthlySpend = Number(summary.monthlyTotal) > 0;

  const todaySpend = useMemo(() => {
    const now = new Date();
    return (history || []).reduce((sum, item) => {
      if (!item?.date) return sum;
      const d = new Date(item.date);
      const isToday =
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear();
      if (!isToday) return sum;

      const rawCat =
        item.category && typeof item.category === "object"
          ? item.category.label
          : item.category || "";
      const desc = (item.description || "").toLowerCase();
      const isSystem =
        String(rawCat).toUpperCase() === "SYSTEM" ||
        Boolean(item.targetWallet) ||
        desc.includes("internal transfer") ||
        desc.includes("reconciliation sync") ||
        desc.includes("top-up allocated");
      const isDebit = item.type === "DEBIT" || (!item.type && !item.isTopUp);

      if (isSystem || !isDebit) return sum;
      return sum + Math.abs(Number(item.amount) || 0);
    }, 0);
  }, [history]);

  return (
    <div
      style={{
        fontFamily: "'Nunito Sans', sans-serif",
        "--kp-font-title": "'Lora', serif",
        "--kp-font-body": "'Nunito Sans', sans-serif",
        "--kp-font-mono": "'IBM Plex Mono', monospace",
      }}
      className="min-h-screen bg-[var(--exp-bg)] text-[var(--exp-ink)] selection:bg-[var(--exp-accent-glow)] overflow-x-hidden pb-28 lg:pb-32 relative transition-colors duration-200"
    >
      {/* =================================================================== */}
      {/* MOBILE HOME (HERO + MONOGRAM DOCK) (< lg)                           */}
      {/* =================================================================== */}
      <section className="lg:hidden relative z-10 w-full px-4 pt-3.5">
        <MobileAccountsShowcase
          mode="DOCK"
          wallets={wallets}
          cashWallets={cashWallets}
          virtualWallets={virtualWallets}
          totalCash={totalCash}
          monthlyTotal={summary.monthlyTotal}
          todaySpend={todaySpend}
          currentMonthName={currentMonthName}
          shortMonthName={shortMonthName}
          filteredWalletId={filteredWalletId}
          onCardClick={handleCardClick}
          onFilterWallet={handleFilterWallet}
          onClearFilter={() => setFilteredWalletId(null)}
          onQuickExpense={handleQuickExpense}
          onQuickTopUp={handleQuickTopUp}
          onQuickTransfer={handleQuickTransfer}
        />
      </section>

      {/* =================================================================== */}
      {/* DESKTOP SAAS HEADER BAR (lg+)                                       */}
      {/* =================================================================== */}
      <header className="hidden lg:block relative z-10 w-full bg-[var(--exp-surface)] border-b border-[var(--exp-border)]">
        <div className="w-full max-w-5xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between gap-8">
          {/* Left: Aligned Metrics */}
          <div className="flex items-center gap-10">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                <span>Cash in hand</span>
                <span className="text-[var(--exp-border-subtle)]">•</span>
                <span className="inline-flex items-center gap-1 normal-case tracking-normal font-medium">
                  <CalendarDays
                    size={12}
                    className="text-[var(--exp-accent-text)]"
                  />
                  {currentMonthName}
                </span>
              </div>
              <span className="mt-1 text-[30px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums">
                ₹{formatINR(totalCash)}
              </span>
            </div>

            <div className="w-px h-10 bg-[var(--exp-border)] shrink-0" />

            <div className="flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Spent ({shortMonthName})
              </span>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-[30px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums">
                  ₹{formatINR(summary.monthlyTotal)}
                </span>
                {todaySpend > 0 && (
                  <span className="text-xs font-medium text-[var(--exp-ink-muted)] tabular-nums">
                    · ₹{formatINR(todaySpend)} today
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Unified Quick Actions + Insights */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleQuickExpense}
              className="h-9.5 px-4 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] flex items-center gap-1.5 text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.4} />
              <span>Spend</span>
            </button>

            <button
              type="button"
              onClick={handleQuickTopUp}
              className="h-9.5 px-3.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center gap-1.5 text-xs font-semibold hover:bg-[var(--exp-surface-alt)]/60 active:scale-[0.98] transition-all cursor-pointer"
            >
              <ArrowDownLeft size={15} strokeWidth={2} />
              <span>Top Up</span>
            </button>

            <button
              type="button"
              onClick={handleQuickTransfer}
              className="h-9.5 px-3.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center gap-1.5 text-xs font-semibold hover:bg-[var(--exp-surface-alt)]/60 active:scale-[0.98] transition-all cursor-pointer"
            >
              <ArrowRightLeft size={14} strokeWidth={2} />
              <span>Transfer</span>
            </button>

            <Link
              to="/expenses/analytics"
              className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--exp-accent-text)] hover:text-[var(--exp-accent-hover)] transition-colors"
            >
              <span>Insights</span>
              <ArrowUpRight size={14} strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* WORKSPACE CONTAINER                                                 */}
      {/* =================================================================== */}
      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 lg:pt-7">
        <div className="flex flex-col gap-5 lg:gap-7">
          <div className="hidden lg:block">
            <WalletGridSection
              cashWallets={cashWallets}
              virtualWallets={virtualWallets}
              totalCash={totalCash}
              selectedWalletId={filteredWalletId}
              onCardClick={handleCardClick}
              onFilterWallet={handleFilterWallet}
            />
          </div>

          <div ref={ledgerRef} className="w-full min-w-0 scroll-mt-4">
            <TransactionLedger
              recentHistory={displayedHistory}
              wallets={wallets}
              filteredWallet={activeFilteredWallet}
              onClearFilter={() => setFilteredWalletId(null)}
              onOpenWalletActions={handleCardClick}
            />
          </div>
        </div>
      </main>

      {/* Universal Action Modal */}
      <WalletActionModal
        isOpen={isActionModalOpen}
        onClose={() => {
          setIsActionModalOpen(false);
          setSelectedWallet(null);
        }}
        wallet={selectedWallet}
        wallets={wallets}
        isFiltered={Boolean(
          selectedWallet && filteredWalletId === selectedWallet._id
        )}
        onToggleFilter={() => handleFilterWallet(selectedWallet)}
        onOpenExpense={() => handleTriggerAction("EXPENSE", selectedWallet)}
        onOpenTopUp={() => handleTriggerAction("TOPUP", selectedWallet)}
        onOpenTransfer={() => handleTriggerAction("TRANSFER", selectedWallet)}
        onOpenReconcile={() => handleTriggerAction("RECONCILE", selectedWallet)}
      />

      {/* Reconcile Modal */}
      <ReconcileModal
        key={walletToReconcile?._id || "reconcile-modal"}
        isOpen={isReconcileModalOpen}
        setOpen={setIsReconcileModalOpen}
        wallet={walletToReconcile}
        onSubmit={handleReconcileSubmit}
        loading={loading}
      />
    </div>
  );
};

export default ExpenseDashboard;