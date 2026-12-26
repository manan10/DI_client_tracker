import React from "react";
import {
  CreditCard,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Clock,
  Wallet,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  CheckCircle2,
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
  return <IconComponent size={15} className={className} />;
};

const MobileLedgerFeed = ({
  groupedMobileTransactions = [],
  wallets = [],
  expandedId,
  toggleRow,
}) => {
  return (
    <div
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="lg:hidden flex flex-col space-y-5 w-full min-w-0 max-w-full"
    >
      {groupedMobileTransactions.map((group, groupIdx) => {
        return (
          <div key={groupIdx} className="flex flex-col w-full min-w-0">
            {/* ── Borderless Feed Date Header ── */}
            <div className="px-0.5 pb-1.5 border-b border-[var(--exp-border)]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                {group.header}
              </span>
            </div>

            {/* ── Borderless Feed Rows (Cash App / Splitwise Style) ── */}
            <div className="w-full divide-y divide-[var(--exp-border-subtle)]/75">
              {group.items.map((item) => {
                const isExpanded = expandedId === item._id;
                const isPopulated =
                  item.category && typeof item.category === "object";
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

                const categoryIcon = isPopulated
                  ? item.category.icon
                  : "CreditCard";

                const sourceWallet = wallets?.find(
                  (w) => w._id === (item.sourceWallet?._id || item.sourceWallet)
                );
                const sourceName = sourceWallet?.walletName || "Direct Spend";

                const targetWallet = wallets?.find(
                  (w) => w._id === (item.targetWallet?._id || item.targetWallet)
                );
                const targetName = targetWallet?.walletName;

                const isDebit =
                  item.type === "DEBIT" || (!item.type && !item.isTopUp);
                const isTransfer = Boolean(item.targetWallet);

                const txDate = new Date(item.date);
                const timeStr = txDate.toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                });

                const beforeSource =
                  item.balanceBefore !== undefined
                    ? item.balanceBefore
                    : sourceWallet
                    ? sourceWallet.balance +
                      (isDebit ? item.amount : -item.amount)
                    : null;
                const afterSource =
                  item.balanceAfter !== undefined
                    ? item.balanceAfter
                    : sourceWallet?.balance;

                return (
                  <div
                    key={item._id}
                    className={`group relative flex flex-col transition-colors duration-150 select-none w-full min-w-0 ${
                      isExpanded
                        ? "bg-[var(--exp-surface-alt)]/45"
                        : "active:bg-[var(--exp-surface-alt)]/40"
                    }`}
                  >
                    {/* ── Clean Borderless Feed Row ── */}
                    <div
                      onClick={() => toggleRow(item._id)}
                      className="py-3 px-0.5 flex items-start justify-between gap-3 cursor-pointer touch-manipulation w-full min-w-0"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 ${
                            isSystem
                              ? "bg-[var(--exp-surface)] border-[var(--exp-border)] text-[var(--exp-ink-muted)]"
                              : isDebit
                              ? "bg-[var(--exp-surface)] border-[var(--exp-border)] text-[var(--exp-ink)]"
                              : "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)]"
                          }`}
                        >
                          {isSystem ? (
                            <ArrowLeftRight size={15} />
                          ) : (
                            <IconRenderer iconName={categoryIcon} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span className="text-[14px] font-semibold tracking-tight text-[var(--exp-ink)] leading-snug block break-words">
                            {displayTitle}
                          </span>
                          {item.description && (
                            <span className="text-[12px] text-[var(--exp-ink-muted)] leading-snug block mt-0.5 break-words">
                              {item.description}
                            </span>
                          )}
                          <div className="text-[11px] font-medium text-[var(--exp-ink-muted)]/85 mt-1">
                            <span>{sourceName}</span>
                            {targetWallet && <span> → {targetName}</span>}
                            <span> · {timeStr}</span>
                          </div>
                        </div>
                      </div>

                      {/* Clean Right-Aligned Amount */}
                      <div className="shrink-0 text-right pl-2 pt-0.5">
                        <span
                          className={`text-[14px] font-semibold tabular-nums tracking-tight block leading-none ${
                            isDebit
                              ? "text-rose-700"
                              : "text-[var(--exp-accent-text)]"
                          }`}
                        >
                          ₹{formatINR(item.amount)}
                        </span>
                      </div>
                    </div>

                    {/* ── Clean Structured Detail Drawer ── */}
                    {isExpanded && (
                      <div className="pb-3 pt-0.5 w-full min-w-0 animate-in fade-in duration-100">
                        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] px-3.5 py-1 divide-y divide-[var(--exp-border-subtle)]/70 text-[12px]">
                          {item.description && (
                            <div className="py-2.5 flex items-start justify-between gap-4">
                              <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)] shrink-0">
                                Note
                              </span>
                              <span className="text-[12px] font-medium text-[var(--exp-ink)] text-right break-words">
                                {item.description}
                              </span>
                            </div>
                          )}

                          <div className="py-2.5 flex items-center justify-between gap-4">
                            <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)]">
                              Type
                            </span>
                            <span className="font-semibold text-[var(--exp-ink)]">
                              {isTransfer
                                ? "Internal Transfer"
                                : isSystem
                                ? "Balance Adjustment"
                                : isDebit
                                ? `Expense · ${categoryLabel}`
                                : "Top-up"}
                            </span>
                          </div>

                          <div className="py-2.5 flex items-center justify-between gap-4">
                            <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)]">
                              Account
                            </span>
                            <span className="font-semibold text-[var(--exp-ink)] text-right">
                              {sourceName}
                              {targetName ? ` → ${targetName}` : ""}
                            </span>
                          </div>

                          <div className="py-2.5 flex items-center justify-between gap-4">
                            <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)]">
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

                          <div className="py-2.5 flex items-center justify-between gap-4">
                            <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)]">
                              Time
                            </span>
                            <span className="font-medium text-[var(--exp-ink-muted)] tabular-nums">
                              {timeStr}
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
      })}
    </div>
  );
};

export default MobileLedgerFeed;