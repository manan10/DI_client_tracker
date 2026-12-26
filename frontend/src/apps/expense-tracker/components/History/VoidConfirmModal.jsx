import React from "react";
import { AlertTriangle } from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.abs(amount || 0)
  );
};

const VoidConfirmModal = ({ target, onClose, onConfirm }) => {
  if (!target) return null;

  return (
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-stone-950/40 backdrop-blur-[2px] transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-[var(--exp-surface)] rounded-xl border border-[var(--exp-border)] shadow-xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 p-5 text-left">
        <div className="w-9 h-9 rounded-lg bg-rose-700/10 text-rose-700 flex items-center justify-center mb-3">
          <AlertTriangle size={18} strokeWidth={2.2} />
        </div>

        <h3 className="text-base font-bold tracking-tight text-[var(--exp-ink)] mb-1">
          Delete Transaction
        </h3>
        <p className="text-xs font-medium text-[var(--exp-ink-muted)] leading-relaxed mb-4">
          This reverses the entry and updates the connected wallet balance.
        </p>

        <div className="p-3 bg-[var(--exp-bg)] border border-[var(--exp-border)] rounded-lg mb-4">
          <div className="flex justify-between items-baseline mb-0.5 gap-2">
            <span className="text-sm font-semibold text-[var(--exp-ink)] truncate">
              {target.subCategory || target.category?.label || "Transaction"}
            </span>
            <span className="text-sm font-bold text-rose-700 tabular-nums shrink-0">
              ₹{formatINR(target.amount)}
            </span>
          </div>
          <p className="text-[11px] font-medium text-[var(--exp-ink-muted)] truncate">
            {target.sourceWallet?.walletName || "Direct Spend"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9.5 rounded-lg font-semibold text-xs bg-[var(--exp-bg)] border border-[var(--exp-border)] hover:bg-[var(--exp-surface-alt)] text-[var(--exp-ink)] transition-colors cursor-pointer outline-none"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-9.5 rounded-lg font-semibold text-xs bg-rose-700 hover:bg-rose-800 text-white transition-colors cursor-pointer outline-none"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoidConfirmModal;
