import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import UniversalSearch from "./UniversalSearch";
import {
  MessageSquarePlus,
  FilePlus2,
  ListTodo,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const HomeHeader = ({
  firstName,
  isTallyOnline,
  isRefreshing,
  onRefresh,
  onOpenInteraction,
  onOpenSubmission,
  onOpenTask,
  quickLinks = [],
}) => {
  const navigate = useNavigate();

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    []
  );

  return (
    <header className="border-b border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0D1017]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10 py-5 lg:py-6 space-y-4">
        {/* Primary Command Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={() =>
                    navigate("/accounts", { state: { activeTab: "audit" } })
                  }
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors cursor-pointer"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isTallyOnline ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  <span>Tally {isTallyOnline ? "Live" : "Offline"}</span>
                </button>
                <span>·</span>
                <span className="truncate">{todayFormatted}</span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white mt-0.5 leading-snug">
                {firstName ? (
                  <>
                    {getGreeting()},{" "}
                    <span className="font-normal text-sky-700 dark:text-sky-400">
                      {firstName}
                    </span>
                  </>
                ) : (
                  "Advisory Workspace"
                )}
              </h1>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              className="lg:hidden p-2 rounded-[3px] border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#141821] text-slate-500 dark:text-slate-300 hover:border-sky-400 hover:text-sky-700 transition-colors cursor-pointer shrink-0"
              title="Refresh workspace"
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? "animate-spin text-sky-500" : ""}
              />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 lg:shrink-0">
            <div className="w-full sm:w-80 xl:w-96 min-w-0">
              <UniversalSearch />
            </div>

            <div className="hidden lg:flex items-center gap-1.5">
              <button
                  type="button"
                  onClick={onOpenInteraction}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-[3px] bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                >
                  <MessageSquarePlus size={14} strokeWidth={2} />
                  <span>Log Interaction</span>
                </button>

              <button
                type="button"
                onClick={onOpenSubmission}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[3px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#141821] hover:border-slate-400 dark:hover:border-white/25 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                title="New Submission"
              >
                <FilePlus2
                  size={14}
                  className="text-sky-700 dark:text-sky-400"
                />
                <span>New Submission</span>
              </button>

              <button
                type="button"
                onClick={onOpenTask}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[3px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#141821] hover:border-slate-400 dark:hover:border-white/25 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                title="New Task"
              >
                <ListTodo
                  size={14}
                  className="text-sky-700 dark:text-sky-400"
                />
                <span>Add Task</span>
              </button>

              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex p-2.5 rounded-[3px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#141821] text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                title="Refresh workspace"
              >
                <RefreshCw
                  size={13}
                  className={isRefreshing ? "animate-spin text-sky-500" : ""}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Desk Quick Links Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center gap-3">
          <span className="hidden sm:inline text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-400 shrink-0">
            Quick Links
          </span>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[3px] border border-slate-200/85 dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-[#121620] hover:border-sky-400/70 dark:hover:border-sky-500/40 hover:bg-sky-50/40 dark:hover:bg-sky-500/10 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Icon
                    size={12.5}
                    className="text-slate-400 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors shrink-0"
                  />
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                  <ArrowUpRight
                    size={11}
                    className="text-slate-300 dark:text-slate-600 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};

export default HomeHeader;