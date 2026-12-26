import React from "react";
import {
  CreditCard,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Wallet,
  TrendingDown,
  TrendingUp,
  Tag,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
} from "lucide-react";
import * as LucideIcons from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.abs(amount || 0)
  );
};

const toProperCase = (str = "") => {
  if (!str) return "";
  return String(str)
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const IconRenderer = ({ iconName, className = "" }) => {
  const IconComponent = LucideIcons[iconName] || CreditCard;
  return <IconComponent size={14} className={className} />;
};

const DesktopLedgerTable = ({
  recentHistory = [],
  wallets = [],
  expandedId,
  toggleRow,
}) => {
  return (
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="hidden lg:flex flex-col w-full overflow-hidden rounded-xl border border-[var(--exp-border)] bg-[var(--exp-surface)]"
    >
      {/* ── Table Header Strip ── */}
      <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[var(--exp-border)] text-[var(--exp-ink-muted)] select-none text-[10.5px] font-bold uppercase tracking-wider bg-[var(--exp-bg)]/60">
        <div className="col-span-2">Date</div>
        <div className="col-span-4">Details</div>
        <div className="col-span-3">Account</div>
        <div className="col-span-3 text-right pr-4">Amount</div>
      </div>

      {/* ── Continuous Row Feed ── */}
      <div className="flex flex-col divide-y divide-[var(--exp-border-subtle)]/70">
        {recentHistory.map((item) => {
          const isExpanded = expandedId === item._id;
          const isPopulated = item.category && typeof item.category === "object";
          const rawCategory = isPopulated
            ? item.category.label
            : item.category || "General";
          const rawSubCategory = item.subCategory || "General Expense";

          const categoryLabel = toProperCase(rawCategory);
          const descLower = (item.description || "").toLowerCase();
          const isSystem =
            String(rawCategory).toUpperCase() === "SYSTEM" ||
            Boolean(item.targetWallet) ||
            descLower.includes("internal transfer") ||
            descLower.includes("reconciliation sync") ||
            descLower.includes("top-up allocated");

          const displayTitle = isSystem
            ? descLower.includes("reconciliation")
              ? "Balance Sync"
              : descLower.includes("top-up")
              ? "Drawer Allocation"
              : "Internal Transfer"
            : toProperCase(rawSubCategory);

          const categoryIcon = isPopulated ? item.category.icon : "CreditCard";

          const sourceWallet = wallets?.find(
            (w) => w._id === (item.sourceWallet?._id || item.sourceWallet)
          );
          const sourceName = sourceWallet?.walletName || "Direct Spend";

          const targetWallet = wallets?.find(
            (w) => w._id === (item.targetWallet?._id || item.targetWallet)
          );
          const targetName = targetWallet?.walletName;

          const isDebit = item.type === "DEBIT" || (!item.type && !item.isTopUp);
          const isTransfer = Boolean(item.targetWallet);

          const txDate = new Date(item.date);
          const dayStr = txDate.getDate().toString().padStart(2, "0");
          const monthStr = txDate
            .toLocaleDateString("en-IN", { month: "short" })
            .toUpperCase();
          const yearStr = txDate.getFullYear();
          const timeStr = txDate.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          });

          const beforeSource =
            item.balanceBefore !== undefined
              ? item.balanceBefore
              : sourceWallet
              ? sourceWallet.balance + (isDebit ? item.amount : -item.amount)
              : null;
          const afterSource =
            item.balanceAfter !== undefined
              ? item.balanceAfter
              : sourceWallet?.balance;

          return (
            <div
              key={item._id}
              className={`group relative flex flex-col transition-colors duration-150 select-none ${
                isExpanded
                  ? "bg-[var(--exp-surface-alt)]/45"
                  : "hover:bg-[var(--exp-surface-alt)]/35"
              }`}
            >
              {/* Main Interactive Row */}
              <div
                onClick={() => toggleRow(item._id)}
                className="grid grid-cols-12 gap-4 items-center px-5 py-3 cursor-pointer min-h-[56px]"
              >
                {/* 1. Date & Time Column */}
                <div className="col-span-2 flex flex-col min-w-0">
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs font-semibold text-[var(--exp-ink)] tabular-nums">
                      {dayStr} {monthStr}
                    </span>
                    <span className="text-[11px] text-[var(--exp-ink-muted)] font-medium tabular-nums">
                      {yearStr}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] mt-0.5 tabular-nums">
                    {timeStr}
                  </span>
                </div>

                {/* 2. Expense / Item Column */}
                <div className="col-span-4 flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 border ${
                      isSystem
                        ? "bg-[var(--exp-bg)] border-[var(--exp-border)] text-[var(--exp-ink-muted)]"
                        : isDebit
                        ? "bg-[var(--exp-bg)] border-[var(--exp-border)] text-[var(--exp-ink)]"
                        : "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)]"
                    }`}
                  >
                    {isSystem ? (
                      <ArrowLeftRight size={14} />
                    ) : (
                      <IconRenderer iconName={categoryIcon} />
                    )}
                  </div>

                  <div className="flex flex-col justify-center min-w-0 flex-1">
                    <span className="font-semibold tracking-tight text-[13.5px] leading-snug text-[var(--exp-ink)] truncate">
                      {displayTitle}
                    </span>
                    <span className="text-[11.5px] text-[var(--exp-ink-muted)] leading-snug truncate mt-0.5">
                      {!isSystem ? categoryLabel : "System"}
                      {item.description ? ` · ${item.description}` : ""}
                    </span>
                  </div>
                </div>

                {/* 3. Account Column */}
                <div className="col-span-3 flex items-center min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap text-[12px] font-medium text-[var(--exp-ink)]">
                    <span className="truncate max-w-36">{sourceName}</span>
                    {targetWallet && (
                      <>
                        <ArrowRight
                          size={12}
                          className="text-[var(--exp-ink-muted)] shrink-0"
                        />
                        <span className="truncate max-w-36 text-[var(--exp-accent-text)] font-semibold">
                          {targetName}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* 4. Amount Column */}
                <div className="col-span-3 flex items-center justify-end gap-2 pl-1 whitespace-nowrap">
                  <span
                    className={`font-semibold text-[14px] tabular-nums tracking-tight ${
                      isDebit
                        ? "text-rose-700"
                        : "text-[var(--exp-accent-text)]"
                    }`}
                  >
                    ₹{formatINR(item.amount)}
                  </span>

                  <div className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 transition-opacity p-1 shrink-0">
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </div>
                </div>
              </div>

              {/* ── Clean Minimal Detail Drawer ── */}
              {isExpanded && (
                <div className="px-5 pb-3.5 pt-0 animate-in fade-in duration-100">
                  <div className="rounded-lg bg-[var(--exp-bg)]/70 border border-[var(--exp-border)] px-4 py-3 grid grid-cols-12 gap-4 text-xs">
                    <div className="col-span-5 flex flex-col gap-0.5 min-w-0">
                      <span className="text-[10.5px] font-semibold text-[var(--exp-ink-muted)]">
                        {item.description ? "Note" : "Category"}
                      </span>
                      <span className="font-medium text-[var(--exp-ink)] break-words">
                        {item.description || categoryLabel}
                      </span>
                    </div>

                    <div className="col-span-4 flex flex-col gap-0.5 min-w-0">
                      <span className="text-[10.5px] font-semibold text-[var(--exp-ink-muted)]">
                        Balance
                      </span>
                      <span className="font-semibold text-[var(--exp-ink)] tabular-nums">
                        {beforeSource !== null
                          ? `₹${formatINR(beforeSource)} → ₹${formatINR(
                              afterSource ?? item.amount
                            )}`
                          : `₹${formatINR(afterSource ?? item.amount)}`}
                      </span>
                    </div>

                    <div className="col-span-3 flex flex-col gap-0.5 text-right min-w-0">
                      <span className="text-[10.5px] font-semibold text-[var(--exp-ink-muted)]">
                        Type
                      </span>
                      <span className="font-medium text-[var(--exp-ink)]">
                        {isTransfer
                          ? "Internal Transfer"
                          : isSystem
                          ? "Balance Adjustment"
                          : isDebit
                          ? "Expense"
                          : "Top-up"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DesktopLedgerTable;