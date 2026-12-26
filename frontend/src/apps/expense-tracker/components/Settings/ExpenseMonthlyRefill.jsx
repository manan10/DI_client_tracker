import React from "react";
import { Loader2, AlertCircle, Archive, Wallet } from "lucide-react";

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.abs(amount || 0)
  );

const ExpenseMonthlyRefill = ({ wallets = [], onRefill, loading }) => {
  const drawer = wallets.find((w) => w.isGeneralPool);
  const recipients = wallets.filter(
    (w) => !w.isGeneralPool && w.targetAllowance > 0
  );
  const totalGivenOut = recipients.reduce(
    (sum, w) => sum + (Number(w.targetAllowance) || 0),
    0
  );
  const drawerRefillAmount = Number(drawer?.targetAllowance || 0);
  const remainingInDrawer = drawerRefillAmount - totalGivenOut;

  return (
    <div className="space-y-5 text-left">
      {/* 3-Metric Summary Card */}
      <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-4 grid grid-cols-3 gap-3">
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
            Drawer Refill
          </span>
          <span className="mt-1 text-[17px] sm:text-[20px] font-bold text-[var(--exp-accent-text)] tabular-nums block truncate">
            ₹{formatINR(drawerRefillAmount)}
          </span>
          <span className="mt-0.5 text-[10.5px] text-[var(--exp-ink-muted)] block truncate">
            {drawer?.walletName || "Primary"}
          </span>
        </div>

        <div className="min-w-0 pl-3 border-l border-[var(--exp-border-subtle)]/70">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
            Allocated
          </span>
          <span className="mt-1 text-[17px] sm:text-[20px] font-bold text-[var(--exp-ink)] tabular-nums block truncate">
            ₹{formatINR(totalGivenOut)}
          </span>
          <span className="mt-0.5 text-[10.5px] text-[var(--exp-ink-muted)] block truncate">
            {recipients.length}{" "}
            {recipients.length === 1 ? "wallet" : "wallets"}
          </span>
        </div>

        <div className="min-w-0 pl-3 border-l border-[var(--exp-border-subtle)]/70">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
            Remaining
          </span>
          <span
            className={`mt-1 text-[17px] sm:text-[20px] font-bold tabular-nums block truncate ${
              remainingInDrawer >= 0
                ? "text-[var(--exp-ink)]"
                : "text-rose-700"
            }`}
          >
            ₹{formatINR(remainingInDrawer)}
          </span>
          <span className="mt-0.5 text-[10.5px] text-[var(--exp-ink-muted)] block truncate">
            {remainingInDrawer >= 0 ? "Surplus" : "Deficit"}
          </span>
        </div>
      </div>

      {/* Step 1: Primary Drawer */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] px-1 block">
          1. Primary Reserve
        </span>
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/30 text-[var(--exp-accent-text)] flex items-center justify-center shrink-0">
              <Archive size={16} />
            </span>
            <div className="min-w-0">
              <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block truncate">
                {drawer?.walletName || "Primary Drawer"}
              </span>
              <span className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums">
                Current: ₹{formatINR(drawer?.balance || 0)}
              </span>
            </div>
          </div>

          <span className="text-[14px] font-bold text-[var(--exp-accent-text)] tabular-nums shrink-0">
            + ₹{formatINR(drawerRefillAmount)}
          </span>
        </div>
      </div>

      {/* Step 2: Member Allocations */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)] px-1 block">
          2. Pocket Allocations
        </span>

        {recipients.length === 0 ? (
          <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] py-8 text-center text-xs text-[var(--exp-ink-muted)]">
            No member wallets have a monthly target set.
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
            {recipients.map((w) => (
              <div
                key={w._id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8.5 h-8.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink-muted)] flex items-center justify-center shrink-0">
                    <Wallet size={15} />
                  </span>
                  <div className="min-w-0">
                    <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] block truncate">
                      {w.walletName}
                    </span>
                    <span className="text-[11px] text-[var(--exp-ink-muted)] tabular-nums">
                      Current: ₹{formatINR(w.balance)}
                    </span>
                  </div>
                </div>

                <span className="text-[14px] font-bold text-[var(--exp-ink)] tabular-nums shrink-0">
                  + ₹{formatINR(w.targetAllowance)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {remainingInDrawer < 0 && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-700/10 border border-rose-700/20 text-rose-700 text-xs font-medium">
          <AlertCircle size={15} className="shrink-0" />
          <span>
            Allocations exceed the Primary Drawer target by ₹
            {formatINR(Math.abs(remainingInDrawer))}.
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={onRefill}
        disabled={loading}
        className="w-full h-10 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition-transform disabled:opacity-50 cursor-pointer touch-manipulation"
      >
        {loading && <Loader2 size={14} className="animate-spin" />}
        <span>Run Monthly Refill</span>
      </button>
    </div>
  );
};

export default ExpenseMonthlyRefill;
