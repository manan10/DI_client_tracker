import React from "react";
import AppNavbar from "../../../shared/components/navbar/AppNavbar";
import Settings from "../../../shared/pages/Settings"
import "../styles/theme.css";

const ExpenseSettings = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--exp-bg)] text-[var(--exp-ink)] selection:bg-[var(--exp-accent-glow)]">
      <AppNavbar appId="EXPENSE_TRACKER" />
      <Settings mode="expense" hideTopBar={true} />
    </div>
  );
};

export default ExpenseSettings;