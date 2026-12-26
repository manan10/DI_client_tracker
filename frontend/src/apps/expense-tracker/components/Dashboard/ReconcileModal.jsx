import React, { useState, useEffect, useRef } from "react";
import { X, Scale, AlertCircle, RefreshCw } from "lucide-react";

const formatDisplayAmount = (val) => {
  if (val === "" || val === undefined) return "";
  const number = String(val).replace(/[^0-9]/g, "");
  return new Intl.NumberFormat("en-IN").format(number);
};

const ReconcileModal = ({ isOpen, setOpen, wallet, onSubmit, loading }) => {
  const [actualAmount, setActualAmount] = useState(
    String(wallet?.balance ?? 0)
  );
  const [localError, setLocalError] = useState("");
  const amountInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      if (window.innerWidth >= 768 && amountInputRef.current) {
        amountInputRef.current.focus();
      }
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !wallet) return null;

  const handleClose = () => {
    if (loading) return;
    setOpen(false);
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

  return (
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 text-left"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-[var(--exp-surface)] rounded-t-2xl sm:rounded-xl shadow-xl flex flex-col overflow-hidden border-t sm:border border-[var(--exp-border)] z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* COMMAND HEADER */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--exp-border)] bg-[var(--exp-bg)]/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-700/10 flex items-center justify-center text-amber-700">
              <Scale size={14} strokeWidth={2.2} />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink)]">
              Reconcile Cash
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 hover:bg-[var(--exp-surface-alt)] rounded-lg transition-colors text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] outline-none cursor-pointer"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {localError && (
            <div className="flex items-start gap-2 p-3 bg-rose-700/10 border border-rose-700/20 rounded-lg">
              <AlertCircle size={14} className="text-rose-700 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-rose-700 leading-snug">
                {localError}
              </p>
            </div>
          )}

          <div className="text-left space-y-0.5">
            <h2 className="text-base font-bold tracking-tight text-[var(--exp-ink)] truncate">
              {wallet.walletName}
            </h2>
            <p className="text-[11.5px] font-medium text-[var(--exp-ink-muted)]">
              Ledger Balance:{" "}
              <span className="font-bold tabular-nums text-[var(--exp-ink)]">
                ₹{currentBalance.toLocaleString("en-IN")}
              </span>
            </p>
          </div>

          <div className="relative border-b border-[var(--exp-border)] focus-within:border-[var(--exp-accent)] transition-colors pt-4">
            <p className="text-[10.5px] font-bold text-[var(--exp-ink-muted)] uppercase tracking-wider absolute top-0 left-0">
              Actual Physical Balance
            </p>
            <span className="absolute left-0 bottom-2.5 text-2xl font-bold text-[var(--exp-ink-muted)]">
              ₹
            </span>
            <input
              ref={amountInputRef}
              type="text"
              inputMode="numeric"
              className="w-full bg-transparent pb-2.5 pl-6 text-3xl font-bold tabular-nums text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]/40"
              value={formatDisplayAmount(actualAmount)}
              onChange={handleAmountChange}
              placeholder="0"
            />
          </div>

          {/* Dynamic Difference Display */}
          <div
            className={`flex items-center justify-between p-3.5 rounded-lg border transition-all ${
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
                ? `-₹${Math.abs(difference).toLocaleString("en-IN")}`
                : `+₹${Math.abs(difference).toLocaleString("en-IN")}`}
            </span>
          </div>

          <button
            type="button"
            disabled={loading || isBalanced || actualAmount === ""}
            onClick={handleFinalSubmit}
            className="w-full bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] h-10.5 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-40 outline-none transition-all cursor-pointer"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>Save Adjustment</span>
                <RefreshCw size={13} strokeWidth={2.2} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReconcileModal;
