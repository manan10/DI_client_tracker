import React, { useEffect } from "react";
import ExpenseTrackerNavbar from "../components/ExpenseTrackerNavbar";
import Settings from "../../../shared/pages/Settings";
import "../styles/theme.css";

const ExpenseSettings = () => {
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--exp-bg)] text-[var(--exp-ink)] selection:bg-[var(--exp-accent-glow)] pb-20 lg:pb-0">
      <ExpenseTrackerNavbar />
      <Settings mode="expense" hideTopBar={true} />
    </div>
  );
};

export default ExpenseSettings;
