import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Scale, AlertCircle, RefreshCw, Loader2 } from "lucide-react";
import { useVisualViewportModal } from "../../hooks/useVisualViewportModal";

const QUICK_DELTAS = [50, 100, 500];

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(val) || 0
  );

const formatDisplayAmount = (val) => {
  if (val === "" || val === undefined) return "";
  const number = String(val).replace(/[^0-9]/g, "");
  return number ? new Intl.NumberFormat("en-IN").format(number) : "";
};

const ReconcileModal = ({ isOpen, setOpen, wallet, onSubmit, loading }) => {
  const { containerStyle, sheetStyle } = useVisualViewportModal(
    Boolean(isOpen && wallet)
  );
  const [actualAmount, setActualAmount] = useState(
    String(wallet?.balance ?? 0)
  );
  const [localError, setLocalError] = useState("");
  const amountInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && window.innerWidth >= 768 && amountInputRef.current) {
      amountInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, setOpen]);

  if (!isOpen || !wallet) return null;

  const handleClose = () => {
    if (!loading) setOpen(false);
  };

  const handleAmountChange = (e) => {
    const rawValue = e.target.value.replace(/[^0-9]/g, "");
    setActualAmount(rawValue);
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    try {
      await onSubmit(wallet._id, actualAmount);
    } catch (err) {
      setLocalError(err.message || "Reconciliation failed.");
    }
  };

  const currentBalance = wallet.balance || 0;
  const newBalance = Number(actualAmount || 0);
  const difference = newBalance - currentBalance;

  const isMissingCash = difference < 0;
  const isBalanced = difference === 0;

  return createPortal(
    <div
      style={{
        fontFamily: "'Nunito Sans', sans-serif",
        ...containerStyle,
      }}
      className="fixed inset-x-0 top-0 bottom-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal / Bottom Sheet */}
      <form
        onSubmit={handleFinalSubmit}
        style={sheetStyle}
        className="relative w-full max-w-md bg-[var(--exp-surface)] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col sm:max-h-[85vh] overflow-hidden border-t sm:border border-[var(--exp-border)] z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200"
      >
        {/* Mobile Grab Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
          <span className="w-9 h-1 rounded-full bg-[var(--exp-border-subtle)]" />
        </div>

        {/* HEADER */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--exp-border)]/70 shrink-0">
          <div className="flex items-center gap-2">
            <Scale size={14} className="text-amber-700" strokeWidth={2.3} />
            <span className="text-[13px] font-bold tracking-tight text-[var(--exp-ink)]">
              Reconcile Cash
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 -mr-1 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 transition-colors cursor-pointer outline-none"
            aria-label="Close modal"
          >
            <X size={16} strokeWidth={2.4} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 space-y-4">
          {localError && (
            <div className="flex items-start gap-2 p-3 bg-rose-700/10 border border-rose-700/20 rounded-xl">
              <AlertCircle size={14} className="text-rose-700 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-rose-700 leading-snug">
                {localError}
              </p>
            </div>
          )}

          {/* Wallet Context */}
          <div className="text-center space-y-0.5">
            <h2 className="text-sm font-bold text-[var(--exp-ink)] truncate">
              {wallet.walletName}
            </h2>
            <p className="text-[11px] font-medium text-[var(--exp-ink-muted)]">
              Ledger Balance:{" "}
              <span className="font-bold tabular-nums text-[var(--exp-ink)]">
                ₹{formatINR(currentBalance)}
              </span>
            </p>
          </div>

          {/* Open Hero Physical Balance Input */}
          <div className="pt-1 pb-1 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block mb-2">
              Actual Physical Balance
            </span>
            <div className="inline-flex items-baseline justify-center gap-0.5">
              <span className="text-2xl font-bold text-[var(--exp-ink-muted)]">
                ₹
              </span>
              <input
                ref={amountInputRef}
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={formatDisplayAmount(actualAmount)}
                onChange={handleAmountChange}
                onWheel={(e) => e.target.blur()}
                style={{
                  width: `${
                    Math.max(
                      (formatDisplayAmount(actualAmount) || "0").length,
                      1
                    ) + 0.35
                  }ch`,
                }}
                className="min-w-[1.2ch] max-w-[10ch] bg-transparent text-left text-[42px] leading-none font-extrabold tracking-tight tabular-nums text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]/35"
              />
            </div>

            <div className="mt-3.5 flex items-center justify-center gap-1.5 flex-wrap">
              {QUICK_DELTAS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setActualAmount(String(newBalance + amt))}
                  className="px-2.5 py-1 rounded-full bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[11px] font-bold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:border-[var(--exp-ink)]/30 active:scale-95 transition-all cursor-pointer touch-manipulation tabular-nums"
                >
                  +₹{formatINR(amt)}
                </button>
              ))}
              {!isBalanced && (
                <button
                  type="button"
                  onClick={() => setActualAmount(String(currentBalance))}
                  className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-[var(--exp-accent-text)] hover:bg-[var(--exp-accent-glow)] transition-colors cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Dynamic Difference Card */}
          <div
            className={`flex items-center justify-between px-4 py-3 rounded-2xl border transition-all ${
              isBalanced
                ? "bg-[var(--exp-bg)] border-[var(--exp-border)]"
                : isMissingCash
                ? "bg-rose-700/[0.06] border-rose-700/20"
                : "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25"
            }`}
          >
            <div className="flex flex-col min-w-0 pr-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                Difference
              </span>
              <span
                className={`text-xs font-semibold truncate mt-0.5 ${
                  isBalanced
                    ? "text-[var(--exp-ink)]"
                    : isMissingCash
                    ? "text-rose-700"
                    : "text-[var(--exp-accent-text)]"
                }`}
              >
                {isBalanced
                  ? "Perfect match"
                  : isMissingCash
                  ? "Funds missing"
                  : "Surplus funds"}
              </span>
            </div>
            <span
              className={`text-[15px] font-bold tabular-nums tracking-tight shrink-0 ${
                isBalanced
                  ? "text-[var(--exp-ink-muted)]"
                  : isMissingCash
                  ? "text-rose-700"
                  : "text-[var(--exp-accent-text)]"
              }`}
            >
              {isBalanced
                ? "₹0"
                : isMissingCash
                ? `-₹${formatINR(Math.abs(difference))}`
                : `+₹${formatINR(Math.abs(difference))}`}
            </span>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--exp-border)] bg-[var(--exp-surface)] shrink-0 pb-[calc(0.875rem+env(safe-area-inset-bottom))]">
          <button
            type="submit"
            disabled={loading || isBalanced || actualAmount === ""}
            className="w-full h-11.5 rounded-xl bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] font-bold text-xs uppercase tracking-[0.14em] flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] disabled:opacity-35 transition-all cursor-pointer touch-manipulation shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Save Adjustment</span>
                <RefreshCw size={13} strokeWidth={2.2} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default ReconcileModal;
