import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ArrowUpRight,
  Plus,
  ArrowDownLeft,
  ArrowRightLeft,
  ChevronDown,
  Archive,
  QrCode,
  Building2,
  Filter,
  X,
  Search,
  SlidersHorizontal,
} from "lucide-react";

const formatINR = (amount = 0) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount || 0
  );

const formatCompactINR = (amount = 0) => {
  const n = Number(amount) || 0;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1).replace(/\.0$/, "")}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `₹${formatINR(n)}`;
};

const formatWalletTitle = (name = "") => {
  if (!name) return "";
  const acronyms = new Set([
    "UPI",
    "HDFC",
    "SBI",
    "ICICI",
    "IDFC",
    "KOTAK",
    "AXIS",
    "ATM",
  ]);
  return String(name)
    .trim()
    .split(/\s+/)
    .map((word) => {
      const upper = word.toUpperCase();
      if (acronyms.has(upper)) return upper;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
};

const shortName = (name = "") => {
  const clean = formatWalletTitle(name);
  return clean.replace(/'s\s+Wallet/i, "").replace(/\s+Wallet/i, "");
};

const BAR_COLORS = [
  "#15803D", // Emerald
  "#1C1917", // Ink
  "#0F766E", // Teal
  "#78716C", // Stone
  "#A8A29E", // Warm Grey
  "#047857", // Deep Sage
];

const MobileAccountsShowcase = ({
  mode = "BAR",
  wallets = [],
  cashWallets = [],
  virtualWallets = [],
  totalCash = 0,
  monthlyTotal = 0,
  todaySpend = 0,
  currentMonthName = "",
  shortMonthName = "",
  filteredWalletId = null,
  onCardClick,
  onFilterWallet,
  onClearFilter,
  onQuickExpense,
  onQuickTopUp,
  onQuickTransfer,
}) => {
  const [accountTab, setAccountTab] = useState("CASH");
  const [selectedBarWalletId, setSelectedBarWalletId] = useState(null);
  const [deckTab, setDeckTab] = useState("OVERVIEW");
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [switcherSearch, setSwitcherSearch] = useState("");

  const { drawerWallet, regularCashWallets, upiWallets, bankWallets } =
    useMemo(() => {
      let drawer = null;
      const others = [];
      cashWallets.forEach((w) => {
        const name = (w.walletName || "").toLowerCase();
        const isDrawer =
          w.isGeneralPool ||
          name.includes("drawer") ||
          name.includes("tijori") ||
          name.includes("cash box") ||
          name.includes("safe");
        if (isDrawer && !drawer) drawer = w;
        else others.push(w);
      });
      if (!drawer && others.length > 0) drawer = others.shift();

      const upiKeywords = [
        "upi",
        "gpay",
        "google pay",
        "phonepe",
        "paytm",
        "cred",
        "bhim",
        "amazon pay",
      ];
      const upi = [];
      const banks = [];
      virtualWallets.forEach((w) => {
        const name = (w.walletName || "").toLowerCase();
        const isUpi =
          w.type === "UPI" ||
          w.category === "UPI" ||
          upiKeywords.some((k) => name.includes(k));
        if (isUpi) upi.push({ ...w, channelKind: "UPI" });
        else banks.push({ ...w, channelKind: "BANK" });
      });

      return {
        drawerWallet: drawer,
        regularCashWallets: others,
        upiWallets: upi,
        bankWallets: banks,
      };
    }, [cashWallets, virtualWallets]);

  const orderedCash = useMemo(
    () => [
      ...(drawerWallet ? [{ ...drawerWallet, isPrimary: true }] : []),
      ...regularCashWallets,
    ],
    [drawerWallet, regularCashWallets]
  );

  const digitalList = useMemo(
    () => [...upiWallets, ...bankWallets],
    [upiWallets, bankWallets]
  );

  const activeBarWallet = useMemo(() => {
    const id = selectedBarWalletId || filteredWalletId || orderedCash[0]?._id;
    return orderedCash.find((w) => w._id === id) || orderedCash[0] || null;
  }, [selectedBarWalletId, filteredWalletId, orderedCash]);

  const activeSwitcherWallet = useMemo(
    () => wallets.find((w) => w._id === filteredWalletId) || null,
    [wallets, filteredWalletId]
  );

  const renderStandardHero = () => (
    <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--exp-border-subtle)]/70">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--exp-ink-muted)]">
          <CalendarDays size={13} className="text-[var(--exp-accent-text)]" />
          <span>{currentMonthName}</span>
        </span>
        <Link
          to="/expenses/analytics"
          className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--exp-accent-text)]"
        >
          <span>Insights</span>
          <ArrowUpRight size={13} strokeWidth={2.2} />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 items-start">
        <div className="min-w-0">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
            Cash in hand
          </span>
          <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block truncate">
            ₹{formatINR(totalCash)}
          </span>
        </div>

        <div className="min-w-0 pl-3 border-l border-[var(--exp-border-subtle)]/70">
          <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
            Spent ({shortMonthName})
          </span>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums truncate">
              ₹{formatINR(monthlyTotal)}
            </span>
            {todaySpend > 0 && (
              <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] tabular-nums truncate">
                · ₹{formatINR(todaySpend)} today
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onQuickExpense}
          className="h-9.5 px-3 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <Plus size={15} strokeWidth={2.4} />
          <span>Spend</span>
        </button>
        <button
          type="button"
          onClick={onQuickTopUp}
          className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <ArrowDownLeft size={15} strokeWidth={2} />
          <span>Top Up</span>
        </button>
        <button
          type="button"
          onClick={onQuickTransfer}
          className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-[0.98] transition-transform cursor-pointer touch-manipulation"
        >
          <ArrowRightLeft size={14} strokeWidth={2} />
          <span>Transfer</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="lg:hidden flex flex-col gap-4">
      {/* ================================================================= */}
      {/* MODE 1: PROPORTIONAL TREASURY BAR                                 */}
      {/* ================================================================= */}
      {mode === "BAR" && (
        <>
          {renderStandardHero()}

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[var(--exp-ink)]">
                Treasury Split
              </span>
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--exp-surface-alt)]">
                {[
                  { id: "CASH", label: `Cash (${orderedCash.length})` },
                  { id: "DIGITAL", label: `Digital (${digitalList.length})` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccountTab(t.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      accountTab === t.id
                        ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] shadow-2xs"
                        : "text-[var(--exp-ink-muted)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {accountTab === "CASH" ? (
              <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-3.5 flex flex-col gap-3">
                {/* Proportional Segmented Bar */}
                <div className="h-3 w-full rounded-md overflow-hidden flex gap-0.5 bg-[var(--exp-surface-alt)]">
                  {orderedCash.map((w, idx) => {
                    const pct =
                      totalCash > 0
                        ? ((Number(w.balance) || 0) / totalCash) * 100
                        : 0;
                    const isActive = activeBarWallet?._id === w._id;
                    return (
                      <button
                        key={w._id}
                        type="button"
                        onClick={() => setSelectedBarWalletId(w._id)}
                        style={{
                          width: `${Math.max(pct, 5)}%`,
                          backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                        }}
                        className={`h-full transition-opacity cursor-pointer ${
                          isActive ? "opacity-100" : "opacity-55 hover:opacity-85"
                        }`}
                        aria-label={formatWalletTitle(w.walletName)}
                      />
                    );
                  })}
                </div>

                {/* Compact Legend Dots */}
                <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                  {orderedCash.map((w, idx) => {
                    const isActive = activeBarWallet?._id === w._id;
                    return (
                      <button
                        key={w._id}
                        type="button"
                        onClick={() => setSelectedBarWalletId(w._id)}
                        className={`inline-flex items-center gap-1.5 text-[11.5px] cursor-pointer ${
                          isActive
                            ? "font-bold text-[var(--exp-ink)]"
                            : "font-medium text-[var(--exp-ink-muted)]"
                        }`}
                      >
                        <span
                          style={{
                            backgroundColor:
                              BAR_COLORS[idx % BAR_COLORS.length],
                          }}
                          className="w-2 h-2 rounded-xs shrink-0"
                        />
                        <span>{shortName(w.walletName)}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Wallet Inspector */}
                {activeBarWallet && (
                  <div className="pt-2.5 border-t border-[var(--exp-border-subtle)]/70 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[13px] font-bold text-[var(--exp-ink)] truncate block">
                        {formatWalletTitle(activeBarWallet.walletName)}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] tabular-nums">
                        ₹{formatINR(activeBarWallet.balance)} ·{" "}
                        {totalCash > 0
                          ? Math.round(
                              ((activeBarWallet.balance || 0) / totalCash) * 100
                            )
                          : 0}
                        % of cash
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onFilterWallet(activeBarWallet)}
                        className={`h-7.5 px-2.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                          filteredWalletId === activeBarWallet._id
                            ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)]"
                            : "bg-[var(--exp-surface-alt)] text-[var(--exp-ink)]"
                        }`}
                      >
                        {filteredWalletId === activeBarWallet._id
                          ? "Filtered ×"
                          : "Filter"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCardClick(activeBarWallet)}
                        className="h-7.5 px-2.5 rounded-md bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-[11px] font-semibold cursor-pointer"
                      >
                        Actions
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {digitalList.map((w) => (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className="rounded-lg px-3 py-2.5 bg-[var(--exp-surface)] border border-[var(--exp-border)] flex items-center gap-2 text-left cursor-pointer"
                  >
                    {w.channelKind === "UPI" ? (
                      <QrCode size={14} className="text-[var(--exp-accent-text)]" />
                    ) : (
                      <Building2 size={14} className="text-[var(--exp-accent-text)]" />
                    )}
                    <span className="text-[12.5px] font-semibold truncate">
                      {formatWalletTitle(w.walletName)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ================================================================= */}
      {/* MODE 2: HOUSEHOLD MONOGRAM DOCK                                   */}
      {/* ================================================================= */}
      {mode === "DOCK" && (
        <>
          {renderStandardHero()}

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--exp-border)]">
              <span className="text-[13px] font-bold text-[var(--exp-ink)] pb-2">
                Wallets
              </span>
              <div className="flex items-center gap-4">
                {[
                  { id: "CASH", label: "Cash", count: orderedCash.length },
                  { id: "DIGITAL", label: "Digital", count: digitalList.length },
                ].map((t) => {
                  const isActive = accountTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAccountTab(t.id)}
                      className={`relative pb-2 text-[12px] inline-flex items-center gap-1.5 transition-colors cursor-pointer touch-manipulation ${
                        isActive
                          ? "font-bold text-[var(--exp-ink)]"
                          : "font-medium text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)]"
                      }`}
                    >
                      <span>{t.label}</span>
                      <span
                        className={`text-[10.5px] tabular-nums px-1.5 py-0.5 rounded-md leading-none ${
                          isActive
                            ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] font-bold"
                            : "bg-[var(--exp-surface-alt)] text-[var(--exp-ink-muted)] font-semibold"
                        }`}
                      >
                        {t.count}
                      </span>
                      {isActive && (
                        <span className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-[var(--exp-accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {(accountTab === "CASH" ? orderedCash : digitalList).map((w) => {
                const isFiltered = filteredWalletId === w._id;
                const label = shortName(w.walletName);
                const isCash = accountTab === "CASH";
                return (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className="flex flex-col items-center gap-1 group cursor-pointer touch-manipulation min-w-0"
                  >
                    <span
                      className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                        isFiltered
                          ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] ring-2 ring-[var(--exp-accent)] ring-offset-2 ring-offset-[var(--exp-bg)]"
                          : w.isPrimary
                          ? "bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/30 text-[var(--exp-accent-text)]"
                          : "bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] group-active:scale-95"
                      }`}
                    >
                      {w.isPrimary ? (
                        <Archive size={17} />
                      ) : w.channelKind === "UPI" ? (
                        <QrCode size={16} />
                      ) : w.channelKind === "BANK" ? (
                        <Building2 size={16} />
                      ) : (
                        <span className="text-sm font-bold">
                          {label.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--exp-ink)] truncate w-full text-center">
                      {label}
                    </span>
                    {isCash && (
                      <span className="text-[10px] font-medium text-[var(--exp-ink-muted)] tabular-nums leading-none">
                        {formatCompactINR(w.balance)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ================================================================= */}
      {/* MODE 3: REVOLUT-STYLE HERO ACCOUNT SWITCHER                       */}
      {/* ================================================================= */}
      {mode === "SWITCHER" && (
        <>
          <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--exp-border-subtle)]/70">
              <button
                type="button"
                onClick={() => {
                  setSwitcherSearch("");
                  setIsSwitcherOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--exp-surface-alt)] text-[12px] font-bold text-[var(--exp-ink)] cursor-pointer touch-manipulation"
              >
                <span>
                  {activeSwitcherWallet
                    ? formatWalletTitle(activeSwitcherWallet.walletName)
                    : `All Cash (${orderedCash.length})`}
                </span>
                <ChevronDown size={13} />
              </button>

              {activeSwitcherWallet ? (
                <button
                  type="button"
                  onClick={() => onCardClick(activeSwitcherWallet)}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--exp-accent-text)] cursor-pointer"
                >
                  <SlidersHorizontal size={12} />
                  <span>Manage</span>
                </button>
              ) : (
                <Link
                  to="/expenses/analytics"
                  className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--exp-accent-text)]"
                >
                  <span>Insights</span>
                  <ArrowUpRight size={13} />
                </Link>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 items-start">
              <div className="min-w-0">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                  {activeSwitcherWallet ? "Account balance" : "Cash in hand"}
                </span>
                <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block truncate">
                  {activeSwitcherWallet?.isVirtual
                    ? "Digital"
                    : `₹${formatINR(
                        activeSwitcherWallet
                          ? activeSwitcherWallet.balance
                          : totalCash
                      )}`}
                </span>
              </div>

              <div className="min-w-0 pl-3 border-l border-[var(--exp-border-subtle)]/70">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                  Spent ({shortMonthName})
                </span>
                <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block truncate">
                  ₹{formatINR(monthlyTotal)}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onQuickExpense}
                className="h-9.5 px-3 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <Plus size={15} strokeWidth={2.4} />
                <span>Spend</span>
              </button>
              <button
                type="button"
                onClick={onQuickTopUp}
                className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <ArrowDownLeft size={15} strokeWidth={2} />
                <span>Top Up</span>
              </button>
              <button
                type="button"
                onClick={onQuickTransfer}
                className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
              >
                <ArrowRightLeft size={14} strokeWidth={2} />
                <span>Transfer</span>
              </button>
            </div>
          </div>

          {isSwitcherOpen && (
            <div
              className="fixed inset-0 z-50 bg-stone-950/40 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setIsSwitcherOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg bg-[var(--exp-surface)] border-t border-[var(--exp-border)] rounded-t-xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl"
              >
                <div className="px-4 py-3 border-b border-[var(--exp-border)] flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--exp-ink)]">
                    Switch Account View
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSwitcherOpen(false)}
                    className="p-1 text-[var(--exp-ink-muted)] cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="px-4 py-2.5 border-b border-[var(--exp-border-subtle)] bg-[var(--exp-bg)]/60">
                  <div className="relative flex items-center">
                    <Search
                      size={14}
                      className="absolute left-3 text-[var(--exp-ink-muted)]"
                    />
                    <input
                      type="text"
                      value={switcherSearch}
                      onChange={(e) => setSwitcherSearch(e.target.value)}
                      placeholder="Search accounts..."
                      className="w-full h-9 pl-8.5 pr-3 rounded-lg bg-[var(--exp-surface)] border border-[var(--exp-border)] text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-y-auto p-3 space-y-1.5 pb-8">
                  <button
                    type="button"
                    onClick={() => {
                      onClearFilter();
                      setIsSwitcherOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between text-left cursor-pointer ${
                      !filteredWalletId
                        ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] font-bold"
                        : "hover:bg-[var(--exp-surface-alt)]/60 font-semibold"
                    }`}
                  >
                    <span className="text-[13px]">All Cash Accounts</span>
                    <span className="text-[13px] tabular-nums">
                      ₹{formatINR(totalCash)}
                    </span>
                  </button>

                  {wallets
                    .filter(
                      (w) =>
                        !switcherSearch.trim() ||
                        (w.walletName || "")
                          .toLowerCase()
                          .includes(switcherSearch.trim().toLowerCase())
                    )
                    .map((w) => (
                      <button
                        key={w._id}
                        type="button"
                        onClick={() => {
                          if (filteredWalletId !== w._id) onFilterWallet(w);
                          setIsSwitcherOpen(false);
                        }}
                        className={`w-full px-3 py-2.5 rounded-lg flex items-center justify-between text-left cursor-pointer ${
                          filteredWalletId === w._id
                            ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] font-bold"
                            : "hover:bg-[var(--exp-surface-alt)]/60 font-semibold"
                        }`}
                      >
                        <span className="text-[13px]">
                          {formatWalletTitle(w.walletName)}
                        </span>
                        <span className="text-[12.5px] tabular-nums text-[var(--exp-ink-muted)]">
                          {w.isVirtual ? "Digital" : `₹${formatINR(w.balance)}`}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ================================================================= */}
      {/* MODE 4: INTERACTIVE HERO CARD DECK                                */}
      {/* ================================================================= */}
      {mode === "DECK" && (
        <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden">
          {/* Deck Interior */}
          <div className="p-4">
            {deckTab === "OVERVIEW" && (
              <>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--exp-border-subtle)]/70">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--exp-ink-muted)]">
                    <CalendarDays
                      size={13}
                      className="text-[var(--exp-accent-text)]"
                    />
                    <span>{currentMonthName}</span>
                  </span>
                  <Link
                    to="/expenses/analytics"
                    className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[var(--exp-accent-text)]"
                  >
                    <span>Insights</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 items-start">
                  <div>
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                      Cash in hand
                    </span>
                    <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block">
                      ₹{formatINR(totalCash)}
                    </span>
                  </div>
                  <div className="pl-3 border-l border-[var(--exp-border-subtle)]/70">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--exp-ink-muted)] block">
                      Spent ({shortMonthName})
                    </span>
                    <span className="mt-1 text-[26px] font-bold tracking-tight leading-none text-[var(--exp-ink)] tabular-nums block">
                      ₹{formatINR(monthlyTotal)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={onQuickExpense}
                    className="h-9.5 px-3 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <Plus size={15} strokeWidth={2.4} />
                    <span>Spend</span>
                  </button>
                  <button
                    type="button"
                    onClick={onQuickTopUp}
                    className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <ArrowDownLeft size={15} strokeWidth={2} />
                    <span>Top Up</span>
                  </button>
                  <button
                    type="button"
                    onClick={onQuickTransfer}
                    className="h-9.5 px-3 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] text-[var(--exp-ink)] flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
                  >
                    <ArrowRightLeft size={14} strokeWidth={2} />
                    <span>Transfer</span>
                  </button>
                </div>
              </>
            )}

            {deckTab === "CASH" && (
              <div className="grid grid-cols-2 gap-2">
                {orderedCash.map((w) => (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className="px-3 py-2 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] flex flex-col gap-1 text-left cursor-pointer"
                  >
                    <span className="text-[12px] font-semibold text-[var(--exp-ink-muted)] truncate">
                      {formatWalletTitle(w.walletName)}
                    </span>
                    <span className="text-[14.5px] font-bold text-[var(--exp-ink)] tabular-nums">
                      ₹{formatINR(w.balance)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {deckTab === "DIGITAL" && (
              <div className="grid grid-cols-2 gap-2">
                {digitalList.map((w) => (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className="px-3 py-2.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] flex items-center gap-2 text-left cursor-pointer"
                  >
                    {w.channelKind === "UPI" ? (
                      <QrCode size={14} className="text-[var(--exp-accent-text)]" />
                    ) : (
                      <Building2 size={14} className="text-[var(--exp-accent-text)]" />
                    )}
                    <span className="text-[12.5px] font-semibold truncate">
                      {formatWalletTitle(w.walletName)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Folder Tabs Along Bottom of Hero Card */}
          <div className="grid grid-cols-3 border-t border-[var(--exp-border)] bg-[var(--exp-bg)]/60 divide-x divide-[var(--exp-border)]">
            {[
              { id: "OVERVIEW", label: "Overview" },
              { id: "CASH", label: `Cash (${orderedCash.length})` },
              { id: "DIGITAL", label: `Digital (${digitalList.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDeckTab(t.id)}
                className={`py-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  deckTab === t.id
                    ? "bg-[var(--exp-surface)] text-[var(--exp-ink)] font-bold"
                    : "text-[var(--exp-ink-muted)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileAccountsShowcase;
