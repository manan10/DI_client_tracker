import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Wallet as WalletIcon,
  RotateCw,
  FileSpreadsheet,
  ArrowLeft,
  Lock,
  Tags,
  Users,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../shared/hooks/useApi";
import { useAuth } from "../../../shared/hooks/useAuth";
import ExpenseTrackerNavbar from "../components/ExpenseTrackerNavbar";
import ExpenseSettingsDetail from "../components/Settings/ExpenseSettingsDetail";
import "../styles/theme.css";

const ExpenseSettings = () => {
  const { request, loading } = useApi();
  const { user } = useAuth();

  const [activeItem, setActiveItem] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [wallets, setWallets] = useState([]);

  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const res = await request("/spending/summary");
      if (res?.wallets) {
        setWallets(res.wallets);
      }
    } catch (err) {
      console.error("Settings load error:", err);
    } finally {
      setIsInitialLoading(false);
    }
  }, [request]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handlePocketRefill = async () => {
    try {
      await request("/spending/process-allowance", "POST");
      toast.success("Balances Refilled", {
        description: "Monthly limits added successfully.",
      });
      loadInitialData();
    } catch (err) {
      toast.error("Refill Failed", { description: err.message });
    }
  };

  const allCards = useMemo(
    () =>
      [
        {
          id: "exp-wallets",
          label: "Wallets",
          sub: `${wallets.length} active accounts`,
          icon: WalletIcon,
        },
        {
          id: "exp-categories",
          label: "Categories",
          sub: "Manage expense tags & subcategories",
          icon: Tags,
        },
        {
          id: "exp-cycle",
          label: "Monthly Top-Up",
          sub: "Allocate monthly cash pool",
          icon: RotateCw,
        },
        user?.isAdmin && {
          id: "gen-team",
          label: "Users",
          sub: "Manage household & staff access",
          icon: Users,
          adminOnly: true,
        },
        {
          id: "gen-device",
          label: "Biometrics",
          sub: "Passkey & device sign-in",
          icon: Lock,
        },
        {
          id: "exp-export",
          label: "Export Ledger",
          sub: "Excel XLSX export",
          icon: FileSpreadsheet,
          isLocked: true,
        },
      ].filter(Boolean),
    [wallets.length, user?.isAdmin]
  );

  const selectedSetting = allCards.find((c) => c.id === activeItem) || null;

  return (
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="min-h-screen flex flex-col bg-[var(--exp-bg)] text-[var(--exp-ink)] selection:bg-[var(--exp-accent-glow)] pb-24 lg:pb-12"
    >
      <ExpenseTrackerNavbar />

      <main
        key={activeItem || "settings-root"}
        className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-7 space-y-5 kp-page-enter kp-stagger"
      >
        {/* Unified Inline Page Header (Left-Aligned Back + Title) */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--exp-border)]">
          {activeItem ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Back to Settings"
                className="w-8 h-8 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] flex items-center justify-center shrink-0 transition-colors cursor-pointer touch-manipulation"
              >
                <ArrowLeft size={15} />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[var(--exp-ink)] truncate leading-tight">
                  {selectedSetting?.label}
                </h1>
                <p className="text-[11.5px] font-medium text-[var(--exp-ink-muted)] truncate">
                  {selectedSetting?.sub}
                </p>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--exp-ink)] leading-tight">
                Settings
              </h1>
              <p className="hidden sm:block text-xs font-medium text-[var(--exp-ink-muted)] mt-0.5">
                Manage wallets, categories, and account preferences
              </p>
            </div>
          )}
        </div>

        {isInitialLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--exp-border)] border-t-[var(--exp-accent)]" />
            <p className="text-xs font-medium text-[var(--exp-ink-muted)]">
              Loading settings...
            </p>
          </div>
        ) : activeItem ? (
          <ExpenseSettingsDetail
            selectedSetting={selectedSetting}
            isAdmin={user?.isAdmin}
            wallets={wallets}
            loadInitialData={loadInitialData}
            handlePocketRefill={handlePocketRefill}
            loading={loading}
          />
        ) : (
          <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
            {allCards.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={item.isLocked}
                  onClick={() => !item.isLocked && setActiveItem(item.id)}
                  className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors touch-manipulation ${
                    item.isLocked
                      ? "opacity-55 cursor-not-allowed"
                      : "hover:bg-[var(--exp-surface-alt)]/40 active:bg-[var(--exp-surface-alt)]/60 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center shrink-0">
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[14px] font-semibold text-[var(--exp-ink)] block truncate">
                        {item.label}
                      </span>
                      <span className="text-[11.5px] font-medium text-[var(--exp-ink-muted)] block truncate mt-0.5">
                        {item.sub}
                      </span>
                    </div>
                  </div>

                  {item.isLocked ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[var(--exp-surface-alt)] text-[var(--exp-ink-muted)] shrink-0">
                      Soon
                    </span>
                  ) : (
                    <ChevronRight
                      size={16}
                      className="text-[var(--exp-ink-muted)] opacity-60 shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ExpenseSettings;
