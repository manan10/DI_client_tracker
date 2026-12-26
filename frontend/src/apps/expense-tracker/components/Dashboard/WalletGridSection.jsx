import React, { useMemo, useState } from "react";
import {
  Building2,
  QrCode,
  Archive,
  Filter,
  X,
} from "lucide-react";

const formatINR = (amount = 0) => {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(
    amount || 0
  );
};

// Normalizes wallet casing cleanly while preserving acronyms like UPI / HDFC / SBI / ICICI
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

const shortWalletName = (name = "") => {
  const clean = formatWalletTitle(name);
  return clean.replace(/'s\s+Wallet/i, "").replace(/\s+Wallet/i, "");
};

const WalletGridSection = ({
  cashWallets = [],
  virtualWallets = [],
  totalCash = 0,
  selectedWalletId = null,
  onCardClick,
  onFilterWallet,
}) => {
  const [activeTab, setActiveTab] = useState("CASH");
  const [showAllMobile, setShowAllMobile] = useState(false);

  // 1. Separate Primary Drawer from Regular Cash Wallets
  const { drawerWallet, regularCashWallets } = useMemo(() => {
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

      if (isDrawer && !drawer) {
        drawer = w;
      } else {
        others.push(w);
      }
    });

    if (!drawer && others.length > 0) {
      drawer = others.shift();
    }

    return { drawerWallet: drawer, regularCashWallets: others };
  }, [cashWallets]);

  // 2. Classify & Sort Virtual Wallets (UPI vs Bank)
  const { upiWallets, bankWallets } = useMemo(() => {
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

      if (isUpi) {
        upi.push({ ...w, channelKind: "UPI" });
      } else {
        banks.push({ ...w, channelKind: "BANK" });
      }
    });

    upi.sort((a, b) => (a.walletName || "").localeCompare(b.walletName || ""));
    banks.sort((a, b) => (a.walletName || "").localeCompare(b.walletName || ""));

    return { upiWallets: upi, bankWallets: banks };
  }, [virtualWallets]);

  const cashCount = (drawerWallet ? 1 : 0) + regularCashWallets.length;
  const digitalCount = upiWallets.length + bankWallets.length;
  const totalCount = cashCount + digitalCount;

  const showCash = activeTab === "CASH";
  const showDigital = activeTab === "DIGITAL";
  const digitalCombined = [...upiWallets, ...bankWallets];

  const computedTotalCash =
    totalCash ||
    cashWallets.reduce((sum, item) => sum + (Number(item.balance) || 0), 0);

  const drawerSharePct =
    drawerWallet && computedTotalCash > 0
      ? Math.round(((drawerWallet.balance || 0) / computedTotalCash) * 100)
      : 0;

  const isDrawerFiltered =
    drawerWallet && selectedWalletId === drawerWallet._id;

  const mobileWallets = useMemo(() => {
    const items = [];
    if (showCash && drawerWallet) {
      items.push({ wallet: drawerWallet, kind: "PRIMARY", sharePct: drawerSharePct });
    }
    if (showCash) {
      regularCashWallets.forEach((w) => {
        const sharePct =
          computedTotalCash > 0
            ? Math.round(((w.balance || 0) / computedTotalCash) * 100)
            : 0;
        items.push({ wallet: w, kind: "CASH", sharePct });
      });
    }
    if (showDigital) {
      upiWallets.forEach((w) => items.push({ wallet: w, kind: "UPI", sharePct: 0 }));
      bankWallets.forEach((w) => items.push({ wallet: w, kind: "BANK", sharePct: 0 }));
    }
    return items;
  }, [
    showCash,
    showDigital,
    drawerWallet,
    drawerSharePct,
    regularCashWallets,
    computedTotalCash,
    upiWallets,
    bankWallets,
  ]);

  return (
    <aside
      style={{ fontFamily: "'Nunito Sans', sans-serif" }}
      className="w-full flex flex-col gap-3.5 relative z-10 select-none min-w-0"
    >
      {/* ─────────────────────────────────────────────────────────────
          1. CLEAN SECTION HEADER & UNDERLINE TABS
         ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--exp-border)]">
        <div className="flex items-center gap-2 min-w-0 pb-2">
          <h2 className="text-[13px] font-bold text-[var(--exp-ink)] truncate">
            Wallets
          </h2>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {[
            { id: "CASH", label: "Cash", count: cashCount },
            { id: "DIGITAL", label: "Digital", count: digitalCount },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-2 text-[12px] inline-flex items-center gap-1.5 transition-colors cursor-pointer touch-manipulation ${
                  isActive
                    ? "font-bold text-[var(--exp-ink)]"
                    : "font-medium text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10.5px] tabular-nums px-1.5 py-0.5 rounded-md leading-none ${
                    isActive
                      ? "bg-[var(--exp-accent-glow)] text-[var(--exp-accent-text)] font-bold"
                      : "bg-[var(--exp-surface-alt)] text-[var(--exp-ink-muted)] font-semibold"
                  }`}
                >
                  {tab.count}
                </span>
                {isActive && (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-[var(--exp-accent)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2A. MOBILE COMPACT INLINE PILLS (< lg)
         ───────────────────────────────────────────────────────────── */}
      <div className="lg:hidden flex flex-col gap-2">
        {mobileWallets.length > 0 ? (
          <>
            <div className="flex flex-wrap gap-1.5">
              {(showAllMobile || mobileWallets.length <= 8
                ? mobileWallets
                : mobileWallets.slice(0, 8)
              ).map(({ wallet: w, kind }) => {
                const displayName = formatWalletTitle(w.walletName);
                const isFiltered = selectedWalletId === w._id;
                const isCash = kind === "PRIMARY" || kind === "CASH";

                return (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer touch-manipulation ${
                      isFiltered
                        ? "bg-[var(--exp-accent-glow)] border-[var(--exp-accent)] text-[var(--exp-accent-text)]"
                        : "bg-[var(--exp-surface)] border-[var(--exp-border)] text-[var(--exp-ink)] active:bg-[var(--exp-surface-alt)]/60"
                    }`}
                  >
                    <span className="text-[12px] font-medium truncate max-w-[130px]">
                      {displayName}
                    </span>
                    {isCash && (
                      <span className="text-[12px] font-bold tabular-nums">
                        ₹{formatINR(w.balance)}
                      </span>
                    )}
                    {isFiltered && (
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onFilterWallet(w);
                        }}
                        aria-label={`Clear filter for ${displayName}`}
                        className="ml-0.5 text-[var(--exp-accent-text)]"
                      >
                        <X size={12} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {mobileWallets.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllMobile((prev) => !prev)}
                className="self-start text-[11.5px] font-semibold text-[var(--exp-ink-muted)] hover:text-[var(--exp-ink)] transition-colors cursor-pointer touch-manipulation"
              >
                {showAllMobile
                  ? "Show fewer"
                  : `+${mobileWallets.length - 8} more`}
              </button>
            )}
          </>
        ) : (
          <div className="rounded-lg py-4 px-4 text-center text-xs font-medium text-[var(--exp-ink-muted)] bg-[var(--exp-surface)] border border-[var(--exp-border)]">
            No accounts in this category.
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2B. DESKTOP MONOGRAM DOCK (lg+)
         ───────────────────────────────────────────────────────────── */}
      <div className="hidden lg:block pt-1">
        {showCash && (
          <div className="grid grid-cols-6 xl:grid-cols-8 gap-3">
            {[
              ...(drawerWallet ? [{ ...drawerWallet, isPrimary: true }] : []),
              ...regularCashWallets,
            ].map((w) => {
              const isFiltered = selectedWalletId === w._id;
              const label = shortWalletName(w.walletName);
              return (
                <button
                  key={w._id}
                  type="button"
                  onClick={() => onCardClick(w)}
                  className="flex flex-col items-center gap-1.5 group cursor-pointer min-w-0 py-1"
                >
                  <span
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                      isFiltered
                        ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] ring-2 ring-[var(--exp-accent)] ring-offset-2 ring-offset-[var(--exp-bg)]"
                        : w.isPrimary
                        ? "bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/30 text-[var(--exp-accent-text)] group-hover:scale-105"
                        : "bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] group-hover:border-[var(--exp-ink-muted)]/40 group-active:scale-95"
                    }`}
                  >
                    {w.isPrimary ? (
                      <Archive size={18} />
                    ) : (
                      <span className="text-sm font-bold">
                        {label.charAt(0).toUpperCase() || "W"}
                      </span>
                    )}
                  </span>
                  <span className="text-[12px] font-semibold text-[var(--exp-ink)] truncate w-full text-center">
                    {label}
                  </span>
                  <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] tabular-nums leading-none">
                    ₹{formatINR(w.balance)}
                  </span>
                </button>
              );
            })}

            {!drawerWallet && regularCashWallets.length === 0 && (
              <div className="col-span-full py-8 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
                No cash wallets configured yet.
              </div>
            )}
          </div>
        )}

        {showDigital && (
          <div className="grid grid-cols-6 xl:grid-cols-8 gap-3">
            {digitalCombined.length > 0 ? (
              digitalCombined.map((w) => {
                const isUpi = w.channelKind === "UPI";
                const isFiltered = selectedWalletId === w._id;
                const label = shortWalletName(w.walletName);
                return (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => onCardClick(w)}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer min-w-0 py-1"
                  >
                    <span
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
                        isFiltered
                          ? "bg-[var(--exp-accent)] text-[var(--exp-ink-inverse)] ring-2 ring-[var(--exp-accent)] ring-offset-2 ring-offset-[var(--exp-bg)]"
                          : "bg-[var(--exp-surface)] border border-[var(--exp-border)] text-[var(--exp-ink)] group-hover:border-[var(--exp-ink-muted)]/40 group-active:scale-95"
                      }`}
                    >
                      {isUpi ? <QrCode size={17} /> : <Building2 size={17} />}
                    </span>
                    <span className="text-[12px] font-semibold text-[var(--exp-ink)] truncate w-full text-center">
                      {label}
                    </span>
                    <span className="text-[10.5px] font-medium text-[var(--exp-ink-muted)] leading-none">
                      {isUpi ? "UPI" : "Bank"}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="col-span-full py-8 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
                No UPI or Bank channels added yet.
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

export default WalletGridSection;