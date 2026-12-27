import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Check,
  Wallet,
  AlertCircle,
  Archive,
  ChevronRight,
  ChevronLeft,
  Search,
  PenLine,
  Box,
  DownloadCloud,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../../../shared/hooks/useAuth";
import { useVisualViewportModal } from "../../hooks/useVisualViewportModal";

const QUICK_AMOUNTS = [50, 100, 500, 1000];

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(val) || 0
  );

const formatDisplayAmount = (val) => {
  if (!val) return "";
  const number = String(val).replace(/[^0-9]/g, "");
  return number ? new Intl.NumberFormat("en-IN").format(number) : "";
};

const TopUpModalContent = ({
  setOpen,
  wallets = [],
  topUpData,
  setTopUpData,
  onSubmit,
  loading,
}) => {
  const { user } = useAuth();
  const { containerStyle, sheetStyle } = useVisualViewportModal(true);

  const [view, setView] = useState("main"); // "main" | "wallet"
  const [walletSearch, setWalletSearch] = useState("");
  const [localError, setLocalError] = useState("");
  const amountInputRef = useRef(null);

  const cashWallets = useMemo(() => {
    const cash = [...(wallets || []).filter((w) => !w.isVirtual)];
    const drawerIdx = cash.findIndex((w) => {
      const n = (w.walletName || "").toLowerCase();
      return (
        w.isGeneralPool ||
        n.includes("drawer") ||
        n.includes("tijori") ||
        n.includes("cash box") ||
        n.includes("safe")
      );
    });
    if (drawerIdx > 0) {
      const [drawer] = cash.splice(drawerIdx, 1);
      cash.unshift(drawer);
    }
    return cash;
  }, [wallets]);

  // Default to logged-in user's own cash wallet if none pre-selected
  useEffect(() => {
    if (topUpData?.targetWallet || cashWallets.length === 0) return;

    const currentUserId = user?._id || user?.id;
    const firstName = user?.name
      ? user.name.trim().split(/\s+/)[0].toLowerCase()
      : "";

    const owned =
      (currentUserId &&
        cashWallets.find(
          (w) =>
            !w.isGeneralPool &&
            (w.user?._id || w.user)?.toString() === currentUserId.toString()
        )) ||
      (firstName &&
        cashWallets.find(
          (w) =>
            !w.isGeneralPool &&
            (w.walletName || "").toLowerCase().includes(firstName)
        )) ||
      cashWallets[0];

    if (owned?._id) {
      setTopUpData((prev) => ({ ...prev, targetWallet: owned._id }));
    }
  }, [topUpData?.targetWallet, cashWallets, user, setTopUpData]);

  useEffect(() => {
    if (view === "main" && amountInputRef.current && window.innerWidth >= 768) {
      amountInputRef.current.focus();
    }
  }, [view]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) {
        if (view !== "main") setView("main");
        else setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [loading, setOpen, view]);

  const displayedWallets = useMemo(() => {
    const q = walletSearch.trim().toLowerCase();
    if (!q) return cashWallets;
    return cashWallets.filter((w) =>
      (w.walletName || "").toLowerCase().includes(q)
    );
  }, [cashWallets, walletSearch]);

  const currentWallet = wallets.find((w) => w._id === topUpData.targetWallet);
  const isTargetDrawer = Boolean(
    currentWallet?.isGeneralPool ||
      (currentWallet?.walletName || "").toLowerCase().includes("drawer")
  );
  const effectiveIsExternal = isTargetDrawer ? true : Boolean(topUpData.isExternal);
  const topUpAmount = Number(topUpData.amount || 0);
  const canSubmit =
    !loading && topUpAmount > 0 && Boolean(topUpData.targetWallet);

  const handleClose = () => {
    if (!loading) setOpen(false);
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, "");
    setTopUpData((prev) => ({ ...prev, amount: rawValue }));
  };

  const handleAddQuickAmount = (delta) => {
    const next = topUpAmount + delta;
    setTopUpData((prev) => ({ ...prev, amount: String(next) }));
  };

  const handleFinalSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!canSubmit) return;
    setLocalError("");
    try {
      await onSubmit(e);
    } catch (err) {
      setLocalError(err.message || "Transaction failed. Please check funds.");
    }
  };

  const renderWalletIcon = (w) => {
    if (!w) return <Wallet size={16} />;
    const name = (w.walletName || "").toLowerCase();
    if (w.isGeneralPool || name.includes("drawer") || name.includes("tijori")) {
      return <Archive size={16} />;
    }
    return <Wallet size={16} />;
  };

  return createPortal(
    <div
      style={{
        fontFamily: "'Nunito Sans', sans-serif",
        ...containerStyle,
      }}
      className="fixed inset-x-0 top-0 bottom-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal / Bottom Sheet */}
      <div
        style={sheetStyle}
        className="relative w-full max-w-lg bg-[var(--exp-surface)] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col sm:max-h-[85vh] overflow-hidden border-t sm:border border-[var(--exp-border)] z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Mobile Grab Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
          <span className="w-9 h-1 rounded-full bg-[var(--exp-border-subtle)]" />
        </div>

        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--exp-border)]/70 shrink-0">
          {view === "main" ? (
            <span className="text-[13px] font-bold tracking-tight text-[var(--exp-ink)]">
              Top Up Wallet
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setView("main");
                setWalletSearch("");
              }}
              className="inline-flex items-center gap-1.5 -ml-1 text-xs font-bold text-[var(--exp-ink)] hover:text-[var(--exp-accent-text)] transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
              <span>Select Destination Wallet</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 -mr-1 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 transition-colors cursor-pointer outline-none"
            aria-label="Close modal"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        {/* VIEW 1: MAIN FORM */}
        {view === "main" && (
          <form
            onSubmit={handleFinalSubmit}
            className="flex-1 flex flex-col min-h-0"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-4">
              {localError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-700/10 border border-rose-700/20 text-rose-700">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" />
                  <p className="text-xs font-semibold leading-snug">
                    {localError}
                  </p>
                </div>
              )}

              {/* Open Hero Amount */}
              <div className="pt-2 pb-1 text-center">
                <div className="inline-flex items-baseline justify-center gap-0.5">
                  <span className="text-2xl font-bold text-[var(--exp-ink-muted)]">
                    ₹
                  </span>
                  <input
                    ref={amountInputRef}
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formatDisplayAmount(topUpData.amount)}
                    onChange={handleAmountChange}
                    onWheel={(e) => e.target.blur()}
                    style={{
                      width: `${
                        Math.max(
                          (formatDisplayAmount(topUpData.amount) || "0").length,
                          1
                        ) + 0.35
                      }ch`,
                    }}
                    className="min-w-[1.2ch] max-w-[10ch] bg-transparent text-left text-[42px] leading-none font-extrabold tracking-tight tabular-nums text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]/35"
                  />
                </div>

                <div className="mt-3.5 flex items-center justify-center gap-1.5 flex-wrap">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleAddQuickAmount(amt)}
                      className="px-2.5 py-1 rounded-full bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[11px] font-bold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:border-[var(--exp-ink)]/30 active:scale-95 transition-all cursor-pointer touch-manipulation tabular-nums"
                    >
                      +₹{formatINR(amt)}
                    </button>
                  ))}
                  {topUpAmount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTopUpData((prev) => ({ ...prev, amount: "" }))
                      }
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-rose-700 hover:bg-rose-700/10 transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Unified Grouped Details Card */}
              <div className="rounded-2xl border border-[var(--exp-border)] bg-[var(--exp-bg)]/80 divide-y divide-[var(--exp-border-subtle)]/70">
                {/* Row 1: Destination Wallet */}
                <button
                  type="button"
                  onClick={() => {
                    setWalletSearch("");
                    setView("wallet");
                  }}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--exp-surface-alt)]/35 active:bg-[var(--exp-surface-alt)]/55 transition-colors cursor-pointer touch-manipulation rounded-t-2xl"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-accent-text)] flex items-center justify-center shrink-0">
                      {renderWalletIcon(currentWallet)}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                        Destination Wallet
                      </span>
                      <span className="text-[13.5px] font-bold text-[var(--exp-ink)] truncate block">
                        {currentWallet?.walletName || "Select wallet"}
                      </span>
                      {currentWallet && (
                        <span className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums block">
                          Balance: ₹{formatINR(currentWallet.balance)}
                          {topUpAmount > 0 &&
                            ` → ₹${formatINR(
                              (currentWallet.balance || 0) + topUpAmount
                            )}`}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-semibold text-[var(--exp-accent-text)] shrink-0">
                    <span>Change</span>
                    <ChevronRight size={14} />
                  </div>
                </button>

                {/* Row 2: Funding Source */}
                {isTargetDrawer ? (
                  <div className="w-full px-3.5 py-3 flex items-center gap-3 text-left">
                    <span className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)]">
                      <DownloadCloud size={15} />
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                        Funding Source
                      </span>
                      <span className="text-[13.5px] font-bold text-[var(--exp-ink)] truncate block">
                        New Cash
                      </span>
                      <span className="text-[11px] text-[var(--exp-ink-muted)] truncate block">
                        Adds cash directly into {currentWallet?.walletName}
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setTopUpData((prev) => ({
                        ...prev,
                        isExternal: !prev.isExternal,
                      }))
                    }
                    className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--exp-surface-alt)]/35 active:bg-[var(--exp-surface-alt)]/55 transition-colors cursor-pointer touch-manipulation"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                          effectiveIsExternal
                            ? "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)]"
                            : "bg-[var(--exp-surface)] border-[var(--exp-border)] text-[var(--exp-ink)]"
                        }`}
                      >
                        {effectiveIsExternal ? (
                          <DownloadCloud size={15} />
                        ) : (
                          <Box size={15} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                          Funding Source
                        </span>
                        <span className="text-[13.5px] font-bold text-[var(--exp-ink)] truncate block">
                          {effectiveIsExternal
                            ? "Outside / New Cash"
                            : "Allocate from The Drawer"}
                        </span>
                        <span className="text-[11px] text-[var(--exp-ink-muted)] truncate block">
                          {effectiveIsExternal
                            ? "Fresh cash — doesn't deduct from The Drawer"
                            : "Moves cash from The Drawer to this wallet"}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[11px] font-bold text-[var(--exp-accent-text)] shrink-0">
                      Switch
                    </span>
                  </button>
                )}

                <div className="px-3.5 py-3 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink-muted)] flex items-center justify-center shrink-0">
                    <PenLine size={15} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                      Note
                    </span>
                    <input
                      type="text"
                      placeholder="Add a note (optional)"
                      value={topUpData.description || ""}
                      onChange={(e) =>
                        setTopUpData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      className="w-full bg-transparent text-[13px] font-medium text-[var(--exp-ink)] placeholder:text-[var(--exp-ink-muted)]/70 outline-none mt-0.5"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="px-5 py-3.5 border-t border-[var(--exp-border)] bg-[var(--exp-surface)] shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full h-11.5 rounded-xl bg-[var(--exp-accent)] hover:bg-[var(--exp-accent-hover)] text-white font-bold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-35 transition-all cursor-pointer touch-manipulation shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Adding Funds...</span>
                  </>
                ) : (
                  <span>
                    Confirm Top-Up
                    {topUpAmount > 0 ? ` • ₹${formatINR(topUpAmount)}` : ""}
                  </span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* VIEW 2: SLIDE-OVER WALLET PICKER */}
        {view === "wallet" && (
          <div className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-right-4 duration-150">
            <div className="px-5 pt-3.5 pb-2.5 border-b border-[var(--exp-border-subtle)]/70 shrink-0">
              <div className="relative">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--exp-ink-muted)]"
                />
                <input
                  type="text"
                  placeholder="Search wallets..."
                  value={walletSearch}
                  onChange={(e) => setWalletSearch(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] text-xs font-medium text-[var(--exp-ink)] placeholder:text-[var(--exp-ink-muted)]/70 outline-none focus:border-[var(--exp-accent)]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-1.5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              {displayedWallets.length > 0 ? (
                displayedWallets.map((w) => {
                  const selected = topUpData.targetWallet === w._id;
                  return (
                    <button
                      key={w._id}
                      type="button"
                      onClick={() => {
                        setTopUpData((prev) => ({
                          ...prev,
                          targetWallet: w._id,
                        }));
                        setView("main");
                        setWalletSearch("");
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer touch-manipulation ${
                        selected
                          ? "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/35 text-[var(--exp-ink)]"
                          : "bg-[var(--exp-bg)] border-[var(--exp-border)] hover:bg-[var(--exp-surface-alt)]/40 text-[var(--exp-ink)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8.5 h-8.5 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] flex items-center justify-center shrink-0">
                          {renderWalletIcon(w)}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold truncate">
                            {w.walletName}
                          </p>
                          <p className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums">
                            ₹{formatINR(w.balance)}
                          </p>
                        </div>
                      </div>
                      {selected && (
                        <Check
                          size={16}
                          strokeWidth={2.5}
                          className="text-[var(--exp-accent-text)] shrink-0"
                        />
                      )}
                    </button>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-[var(--exp-ink-muted)]">
                  No wallets match "{walletSearch}".
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

const TopUpModal = ({
  isOpen,
  setOpen,
  wallets = [],
  topUpData,
  setTopUpData,
  onSubmit,
  loading,
}) => {
  if (!isOpen) return null;

  return (
    <TopUpModalContent
      key={
        topUpData?.targetWallet
          ? `topup-${topUpData.targetWallet}`
          : "topup-blank"
      }
      setOpen={setOpen}
      wallets={wallets}
      topUpData={topUpData}
      setTopUpData={setTopUpData}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
};

export default TopUpModal;
