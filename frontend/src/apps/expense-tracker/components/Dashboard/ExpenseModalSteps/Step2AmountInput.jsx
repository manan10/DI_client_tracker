import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const QUICK_AMOUNTS = [50, 100, 500, 1000];

const formatINR = (val) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Number(val) || 0
  );

export const Step2AmountInput = ({
  isEditMode,
  currentWallet,
  expenseData,
  setExpenseData,
  amountInputRef,
  formatDisplayAmount,
  handleAmountChange,
  onPrev,
  onNext,
}) => {
  const expenseAmount = Number(expenseData.amount || 0);

  const handleAddQuickAmount = (delta) => {
    if (!setExpenseData) return;
    const next = expenseAmount + delta;
    setExpenseData((prev) => ({ ...prev, amount: String(next) }));
  };

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-150">
      <div className="flex items-center gap-2.5 mb-2">
        <button
          type="button"
          onClick={onPrev}
          className="p-1.5 -ml-1 text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)]/60 transition-colors outline-none rounded-lg cursor-pointer"
          title="Back to Wallet Selection"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex flex-col min-w-0">
          <h2 className="text-lg font-bold tracking-tight text-[var(--exp-ink)] leading-tight">
            Expense Amount
          </h2>
          <p className="text-[11px] font-bold text-[var(--exp-accent-text)] uppercase tracking-wider truncate mt-0.5">
            From: {currentWallet?.walletName}
          </p>
        </div>
      </div>

      {/* Hero Amount Input + Quick-Add Chips */}
      <div className="rounded-xl bg-[var(--exp-bg)] border border-[var(--exp-border)] p-5 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-2xl font-bold text-[var(--exp-ink-muted)]">
            ₹
          </span>
          <input
            ref={amountInputRef}
            type="text"
            inputMode="numeric"
            placeholder="0"
            className="w-48 bg-transparent text-center text-4xl font-extrabold tracking-tight tabular-nums text-[var(--exp-ink)] outline-none placeholder:text-[var(--exp-ink-muted)]/35"
            value={formatDisplayAmount(expenseData.amount)}
            onChange={handleAmountChange}
            onWheel={(e) => e.target.blur()}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
              } else if (e.key === "Enter" && expenseAmount > 0) {
                e.preventDefault();
                onNext();
              } else if (
                e.key === "Backspace" &&
                !expenseData.amount &&
                !isEditMode
              ) {
                onPrev();
              }
            }}
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 flex-wrap">
          {QUICK_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleAddQuickAmount(amt)}
              className="px-3 py-1.5 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[11.5px] font-bold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:border-[var(--exp-ink)]/30 active:scale-95 transition-all cursor-pointer touch-manipulation tabular-nums"
            >
              +₹{formatINR(amt)}
            </button>
          ))}
          {expenseAmount > 0 && (
            <button
              type="button"
              onClick={() =>
                setExpenseData((prev) => ({ ...prev, amount: "" }))
              }
              className="px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold text-rose-700 hover:bg-rose-700/10 transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="pt-1">
        <button
          type="button"
          disabled={!expenseData.amount || expenseAmount <= 0}
          onClick={onNext}
          className="w-full h-12 bg-[var(--exp-ink)] hover:opacity-90 text-[var(--exp-ink-inverse)] rounded-xl font-bold uppercase text-xs tracking-wider flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-30 transition-all shadow-xs outline-none cursor-pointer"
        >
          {isEditMode ? "Update Details" : "Proceed"}{" "}
          <ArrowRight size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};
