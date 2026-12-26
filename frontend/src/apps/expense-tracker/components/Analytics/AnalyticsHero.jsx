import React, { useState } from "react";

const formatINR = (num) => new Intl.NumberFormat("en-IN").format(num || 0);

const AnalyticsHero = ({ data, loading }) => {
  const [mobileTab, setMobileTab] = useState("CASH");

  const physical = (data?.walletWise?.filter((w) => !w.isVirtual) || []).sort(
    (a, b) => b.monthSpend - a.monthSpend
  );

  const digital = (data?.walletWise?.filter((w) => w.isVirtual) || []).sort(
    (a, b) => b.monthSpend - a.monthSpend
  );

  const totalSpend = data?.aggregated?.monthNetSpend || 0;

  const renderWalletList = (list, emptyText) => (
    <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] overflow-hidden divide-y divide-[var(--exp-border-subtle)]/70">
      {list.length === 0 ? (
        <div className="py-10 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
          {emptyText}
        </div>
      ) : (
        list.map((w, i) => {
          const pct =
            totalSpend > 0
              ? ((w.monthSpend / totalSpend) * 100).toFixed(1)
              : "0.0";
          return (
            <div
              key={w._id || i}
              className="px-4 py-3 flex items-center justify-between gap-4 hover:bg-[var(--exp-surface-alt)]/35 transition-colors"
            >
              <div className="flex flex-col min-w-0">
                <span className="text-[13.5px] font-semibold text-[var(--exp-ink)] truncate">
                  {w.name}
                </span>
                <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] capitalize mt-0.5">
                  {w.user || "Personal"}
                </span>
              </div>

              <div className="text-right flex items-baseline gap-2.5 shrink-0">
                <span className="text-[14px] font-bold text-[var(--exp-ink)] tabular-nums">
                  ₹{formatINR(w.monthSpend)}
                </span>
                <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)] w-11 text-right tabular-nums">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div
      className={`w-full min-w-0 transition-opacity duration-200 ${
        loading ? "opacity-50 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* ── MOBILE: TABBED ACCOUNT OUTFLOWS (< lg) ── */}
      <div className="lg:hidden flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--exp-border)]">
          <h2 className="text-[13px] font-bold text-[var(--exp-ink)] pb-2">
            Spend by Account
          </h2>

          <div className="flex items-center gap-4">
            {[
              { id: "CASH", label: "Cash", count: physical.length },
              { id: "DIGITAL", label: "Digital", count: digital.length },
            ].map((t) => {
              const isActive = mobileTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobileTab(t.id)}
                  className={`relative pb-2 text-[12px] inline-flex items-center gap-1.5 transition-colors cursor-pointer touch-manipulation ${
                    isActive
                      ? "font-bold text-[var(--exp-ink)]"
                      : "font-medium text-[var(--exp-ink-muted)]"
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

        {mobileTab === "CASH"
          ? renderWalletList(physical, "No cash spent this month.")
          : renderWalletList(digital, "No online or bank spending this month.")}
      </div>

      {/* ── DESKTOP: SIDE-BY-SIDE ACCOUNT OUTFLOWS (lg+) ── */}
      <div className="hidden lg:grid grid-cols-2 gap-6 items-start">
        <div className="flex flex-col min-w-0">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--exp-border)] mb-3">
            <h3 className="text-[13px] font-bold text-[var(--exp-ink)]">
              Cash Accounts
            </h3>
            <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] tabular-nums">
              {physical.length} accounts
            </span>
          </div>
          {renderWalletList(physical, "No cash spent this month.")}
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--exp-border)] mb-3">
            <h3 className="text-[13px] font-bold text-[var(--exp-ink)]">
              Digital &amp; Bank
            </h3>
            <span className="text-[11px] font-medium text-[var(--exp-ink-muted)] tabular-nums">
              {digital.length} accounts
            </span>
          </div>
          {renderWalletList(digital, "No online or bank spending this month.")}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsHero;
