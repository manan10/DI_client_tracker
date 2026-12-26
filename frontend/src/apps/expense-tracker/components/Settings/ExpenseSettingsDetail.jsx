import React from "react";
import ExpenseWalletManager from "./ExpenseWalletManager";
import ExpenseMonthlyRefill from "./ExpenseMonthlyRefill";
import ExpenseCategories from "./ExpenseCategories";
import ExpenseBiometrics from "./ExpenseBiometrics";
import ExpenseUsers from "./ExpenseUsers";

const ExpenseSettingsDetail = ({
  selectedSetting,
  isAdmin,
  wallets,
  loadInitialData,
  handlePocketRefill,
  loading,
}) => {
  if (!selectedSetting) return null;

  if (selectedSetting.adminOnly && !isAdmin) {
    return (
      <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] py-12 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
        Admin access required.
      </div>
    );
  }

  switch (selectedSetting.id) {
    case "exp-wallets":
      return (
        <ExpenseWalletManager wallets={wallets} onUpdate={loadInitialData} />
      );
    case "exp-categories":
      return <ExpenseCategories />;
    case "exp-cycle":
      return (
        <ExpenseMonthlyRefill
          wallets={wallets}
          onRefill={handlePocketRefill}
          loading={loading}
        />
      );
    case "gen-team":
      return <ExpenseUsers />;
    case "gen-device":
      return <ExpenseBiometrics />;
    default:
      return null;
  }
};

export default ExpenseSettingsDetail;
