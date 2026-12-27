import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  ReceiptIndianRupee,
  ArrowDownToLine,
  ArrowRightLeft,
  RefreshCw,
  ChevronRight,
  Wallet,
  Landmark,
  Smartphone,
  ShieldCheck,
  Filter,
} from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount || 0
  );
};

const WalletActionModal = ({
  isOpen,
  onClose,
  wallet,
  onOpenExpense,
  onOpenTopUp,
  onOpenTransfer,
  onOpenReconcile,
  isFiltered = false,
  onToggleFilter,
}) => {
  const isCash = !wallet?.isVirtual;

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Keyboard accessibility shortcuts
  useEffect(() => {
    if (!isOpen || !wallet) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "1" || e.key.toLowerCase() === "e") {
        e.preventDefault();
        onClose();
        if (onOpenExpense) onOpenExpense(wallet);
      } else if (e.key === "2" || e.key.toLowerCase() === "t") {
        e.preventDefault();
        onClose();
        if (onOpenTopUp) onOpenTopUp(wallet);
      } else if (e.key === "3" || e.key.toLowerCase() === "f") {
        e.preventDefault();
        onClose();
        if (onOpenTransfer) onOpenTransfer(wallet);
      } else if ((e.key === "4" || e.key.toLowerCase() === "r") && isCash) {
        e.preventDefault();
        onClose();
        if (onOpenReconcile) onOpenReconcile(wallet);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    wallet,
    isCash,
    onClose,
    onOpenExpense,
    onOpenTopUp,
    onOpenTransfer,
    onOpenReconcile,
  ]);

  if (!isOpen || !wallet) return null;

  const handleAction = (callback) => {
    if (callback) {
      onClose();
      callback(wallet);
    }
  };

  return createPortal(
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      {/* Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full sm:max-w-md bg-[var(--exp-surface)] border-t sm:border border-[var(--exp-border)] rounded-t-2xl sm:rounded-xl shadow-xl overflow-hidden z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header Strip */}
        <div className="px-5 py-4 border-b border-[var(--exp-border)] bg-[var(--exp-bg)]/50 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-9 h-9 rounded-lg bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] flex items-center justify-center shrink-0">
              {isCash ? (
                wallet.isGeneralPool ? (
                  <Landmark size={17} />
                ) : (
                  <Wallet size={17} />
                )
              ) : (
                <Smartphone size={17} />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-accent-text)]">
                {isCash ? "Cash Wallet" : "Digital Channel"}
              </span>
              <h3 className="text-[15px] font-bold tracking-tight text-[var(--exp-ink)] truncate leading-tight">
                {wallet.walletName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors cursor-pointer outline-none"
            aria-label="Close action menu"
          >
            <X size={17} />
          </button>
        </div>

        {/* Balance Status Banner */}
        <div className="px-5 py-3 bg-[var(--exp-surface)] border-b border-[var(--exp-border-subtle)]/70 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)]">
            Current Balance
          </span>
          <span className="text-lg font-bold tabular-nums tracking-tight text-[var(--exp-ink)]">
            {isCash ? `₹${formatINR(wallet.balance)}` : "Linked"}
          </span>
        </div>

        {/* Action Menu List */}
        <div className="p-2.5 flex flex-col gap-0.5" role="menu">
          {/* Action 1: Expense */}
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(onOpenExpense)}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--exp-surface-alt)]/60 transition-colors text-left cursor-pointer group outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-rose-700/10 text-rose-700 flex items-center justify-center shrink-0">
              <ReceiptIndianRupee size={17} strokeWidth={2.1} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block">
                Add Expense
              </span>
              <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Record direct spending from this account
              </div>
            </div>
            <ChevronRight
              size={15}
              className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </button>

          {/* Action 2: Top-Up */}
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(onOpenTopUp)}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--exp-surface-alt)]/60 transition-colors text-left cursor-pointer group outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] flex items-center justify-center shrink-0">
              <ArrowDownToLine size={17} strokeWidth={2.1} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block">
                Top-Up Wallet
              </span>
              <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Deposit or allocate funds into account
              </div>
            </div>
            <ChevronRight
              size={15}
              className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </button>

          {/* Action 3: Transfer */}
          <button
            type="button"
            role="menuitem"
            onClick={() => handleAction(onOpenTransfer)}
            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--exp-surface-alt)]/60 transition-colors text-left cursor-pointer group outline-none"
          >
            <div className="w-9 h-9 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center shrink-0">
              <ArrowRightLeft size={16} strokeWidth={2.1} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block">
                Internal Transfer
              </span>
              <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
                Move funds between cash wallets
              </div>
            </div>
            <ChevronRight
              size={15}
              className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
            />
          </button>

          {/* Action 4: Reconcile */}
          {isCash ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onOpenReconcile)}
              className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--exp-surface-alt)]/60 transition-colors text-left cursor-pointer group outline-none"
            >
              <div className="w-9 h-9 rounded-lg bg-amber-700/10 text-amber-700 flex items-center justify-center shrink-0">
                <RefreshCw size={16} strokeWidth={2.1} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block">
                  Reconcile Cash
                </span>
                <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
                  Audit physical cash and log adjustments
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
              />
            </button>
          ) : null}

          {/* Action 5: Filter Transactions */}
          {onToggleFilter && (
            <button
              type="button"
              role="menuitem"
              onClick={() => handleAction(onToggleFilter)}
              className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-left cursor-pointer group outline-none ${
                isFiltered
                  ? "bg-[var(--exp-accent-glow)]"
                  : "hover:bg-[var(--exp-surface-alt)]/60"
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  isFiltered
                    ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)]"
                    : "bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)]"
                }`}
              >
                <Filter size={16} strokeWidth={2.1} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block">
                  {isFiltered ? "Clear Transaction Filter" : "Filter Transactions"}
                </span>
                <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
                  {isFiltered
                    ? "Show all recent transactions on Home"
                    : "Show only recent entries for this account"}
                </div>
              </div>
              <ChevronRight
                size={15}
                className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity"
              />
            </button>
          )}

          {!isCash && (
            <div className="mx-1 my-1 p-3 bg-[#FAF9F6] dark:bg-[#16181C] rounded-xl flex items-center gap-2.5 text-stone-500 dark:text-stone-400 border border-stone-200/70 dark:border-white/[0.06]">
              <ShieldCheck
                size={16}
                className="text-emerald-700 dark:text-[#68C19D] shrink-0"
              />
              <span className="text-[11px] font-medium">
                Digital channel tracked directly in ledger.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default WalletActionModal;
