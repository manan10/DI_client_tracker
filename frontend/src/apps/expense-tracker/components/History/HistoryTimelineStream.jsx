import React, { useState } from "react";
import {
  Search,
  CreditCard,
  ArrowRight,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeftRight,
} from "lucide-react";
import * as LucideIcons from "lucide-react";

const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    Math.abs(amount || 0)
  );
};

const toProperCase = (str = "") => {
  if (!str || typeof str !== "string") return "";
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

const HistoryTimelineStream = ({
  loading,
  transactionsCount,
  periodSpent = 0,
  groupedTransactions = [],
  expandedId: controlledExpandedId,
  onToggleRow,
  onEditClick,
  onDeleteClick,
  wallets = [],
  selectedMonthName,
  selectedYear,
}) => {
  const [localExpandedId, setLocalExpandedId] = useState(null);
  const expandedId =
    controlledExpandedId !== undefined ? controlledExpandedId : localExpandedId;

  const toggleRow = (id) => {
    if (onToggleRow) {
      onToggleRow(id);
    } else {
      setLocalExpandedId((prev) => (prev === id ? null : id));
    }
  };

  return (
    <section className="w-full flex flex-col select-none antialiased">
      {/* ── Section Header (Matches Dashboard) ── */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--exp-border)] mb-3">
        <h2 className="text-[13px] font-bold text-[var(--exp-ink)]">
          Transactions
        </h2>
        <span className="text-[11.5px] font-medium text-[var(--exp-ink-muted)] tabular-nums">
          {transactionsCount}{" "}
          {transactionsCount === 1 ? "entry" : "entries"}
          {periodSpent > 0 ? ` · ₹${formatINR(periodSpent)} spent` : ""}
        </span>
      </div>

      {/* ── Feed Content ── */}
      {loading && transactionsCount === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-3 w-full">
          <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--exp-border)] border-t-[var(--exp-accent)]" />
          <p className="text-xs font-medium text-[var(--exp-ink-muted)]">
            Loading transactions...
          </p>
        </div>
      ) : groupedTransactions.length === 0 ? (
        <div className="py-14 flex flex-col items-center justify-center text-center px-4 border border-[var(--exp-border)] rounded-xl bg-[var(--exp-surface)] w-full">
          <div className="w-9 h-9 rounded-lg bg-[var(--exp-surface-alt)] flex items-center justify-center mb-2.5 text-[var(--exp-ink-muted)]">
            <Search size={16} />
          </div>
          <h3 className="text-sm font-bold text-[var(--exp-ink)]">
            No transactions found
          </h3>
          <p className="text-xs text-[var(--exp-ink-muted)] mt-1 max-w-sm">
            No entries match your filters for {selectedMonthName} {selectedYear}.
          </p>
        </div>
      ) : (
        <div className="space-y-6 w-full">
          {groupedTransactions.map((group, groupIdx) => {
            const dayNum = group.header?.dayNumber || "01";
            const monthText =
              group.header?.monthName ||
              selectedMonthName?.slice(0, 3)?.toUpperCase() ||
              "JAN";
            const yearText = group.header?.yearName || selectedYear;
            const dateLabel = group.header?.tag
              ? group.header.tag
              : `${dayNum} ${monthText} ${yearText}`;

            return (
              <div key={groupIdx} className="flex flex-col w-full">
                {/* ── Clean Date Header ── */}
                <div className="px-0.5 pb-1.5 lg:mb-2 border-b lg:border-b-0 border-[var(--exp-border)]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--exp-ink-muted)]">
                    {dateLabel}
                  </span>
                </div>

                {/* ── MOBILE BORDERLESS FEED (< lg) ── */}
                <div className="lg:hidden w-full divide-y divide-[var(--exp-border-subtle)]/75">
                  {group.items.map((item) => {
                    const isExpanded = expandedId === item._id;
                    const isPopulated =
                      item.category && typeof item.category === "object";
                    const rawCategory = isPopulated
                      ? item.category.label
                      : item.category || "General";
                    const rawSubCategory =
                      item.subCategory || "General Expense";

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
                      (w) =>
                        w._id === (item.sourceWallet?._id || item.sourceWallet)
                    );
                    const sourceName =
                      sourceWallet?.walletName || "Direct Spend";

                    const targetWallet = wallets?.find(
                      (w) =>
                        w._id === (item.targetWallet?._id || item.targetWallet)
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
                      <div key={item._id} className="w-full min-w-0">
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
                                  Balance
                                </span>
                                <span className="font-semibold text-[var(--exp-ink)] tabular-nums">
                                  {beforeSource !== null
                                    ? `₹${formatINR(
                                        beforeSource
                                      )} → ₹${formatINR(
                                        afterSource ?? item.amount
                                      )}`
                                    : `₹${formatINR(
                                        afterSource ?? item.amount
                                      )}`}
                                </span>
                              </div>

                              {!isSystem && (
                                <div className="py-2.5 flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => onEditClick(item, e)}
                                    className="px-3 py-1.5 rounded-lg bg-[var(--exp-surface-alt)] text-[var(--exp-ink)] text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Edit3 size={12} />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => onDeleteClick(item, e)}
                                    className="px-3 py-1.5 rounded-lg bg-rose-700/10 text-rose-700 text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Trash2 size={12} />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* ── DESKTOP TABLE (lg+) ── */}
                <div className="hidden lg:flex flex-col w-full overflow-hidden rounded-xl border border-[var(--exp-border)] bg-[var(--exp-surface)]">
                  <div className="grid grid-cols-12 gap-4 px-5 py-2.5 border-b border-[var(--exp-border)] text-[var(--exp-ink-muted)] select-none text-[10.5px] font-bold uppercase tracking-wider bg-[var(--exp-bg)]/60">
                    <div className="col-span-5">Details</div>
                    <div className="col-span-3">Account</div>
                    <div className="col-span-2 text-right">Amount</div>
                    <div className="col-span-2 text-right pr-1">Actions</div>
                  </div>

                  <div className="flex flex-col divide-y divide-[var(--exp-border-subtle)]/70">
                    {group.items.map((item) => {
                      const isExpanded = expandedId === item._id;
                      const isPopulated =
                        item.category && typeof item.category === "object";
                      const rawCategory = isPopulated
                        ? item.category.label
                        : item.category || "General";
                      const rawSubCategory =
                        item.subCategory || "General Expense";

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
                        (w) =>
                          w._id === (item.sourceWallet?._id || item.sourceWallet)
                      );
                      const sourceName =
                        sourceWallet?.walletName || "Direct Spend";

                      const targetWallet = wallets?.find(
                        (w) =>
                          w._id === (item.targetWallet?._id || item.targetWallet)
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
                          className={`group flex flex-col transition-colors ${
                            isExpanded
                              ? "bg-[var(--exp-surface-alt)]/45"
                              : "hover:bg-[var(--exp-surface-alt)]/35"
                          }`}
                        >
                          <div
                            onClick={() => toggleRow(item._id)}
                            className="grid grid-cols-12 gap-4 items-center px-5 py-3 cursor-pointer min-h-[56px]"
                          >
                            <div className="col-span-5 flex items-center gap-3 min-w-0">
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
                                  {item.description
                                    ? ` · ${item.description}`
                                    : ""}
                                  {` · ${timeStr}`}
                                </span>
                              </div>
                            </div>

                            <div className="col-span-3 flex items-center min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap text-[12px] font-medium text-[var(--exp-ink)]">
                                <span className="truncate max-w-36">
                                  {sourceName}
                                </span>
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

                            <div className="col-span-2 text-right whitespace-nowrap">
                              <span
                                className={`font-semibold text-[14px] tabular-nums tracking-tight ${
                                  isDebit
                                    ? "text-rose-700"
                                    : "text-[var(--exp-accent-text)]"
                                }`}
                              >
                                ₹{formatINR(item.amount)}
                              </span>
                            </div>

                            <div className="col-span-2 flex items-center justify-end gap-1">
                              {!isSystem && (
                                <>
                                  <button
                                    type="button"
                                    onClick={(e) => onEditClick(item, e)}
                                    title="Edit entry"
                                    className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] hover:bg-[var(--exp-surface-alt)] transition-colors cursor-pointer"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => onDeleteClick(item, e)}
                                    title="Delete entry"
                                    className="p-1.5 rounded-md text-[var(--exp-ink-muted)] hover:text-rose-700 hover:bg-rose-700/10 transition-colors cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                              <div className="text-[var(--exp-ink-muted)] opacity-50 group-hover:opacity-100 p-1">
                                {isExpanded ? (
                                  <ChevronUp size={14} />
                                ) : (
                                  <ChevronDown size={14} />
                                )}
                              </div>
                            </div>
                          </div>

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
                                      ? `₹${formatINR(
                                          beforeSource
                                        )} → ₹${formatINR(
                                          afterSource ?? item.amount
                                        )}`
                                      : `₹${formatINR(
                                          afterSource ?? item.amount
                                        )}`}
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
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default HistoryTimelineStream;
