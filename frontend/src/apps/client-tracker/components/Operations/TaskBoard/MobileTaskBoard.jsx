import React, { useState, useMemo } from "react";
import {
  Search,
  X,
  Plus,
  Loader2,
  ChevronRight,
  ListTodo,
  ArrowRight,
} from "lucide-react";
import { toTitleCase } from "../../Home/homeUtils";

const STATUS_TABS = [
  { id: "BACKLOG", label: "To Do", next: "IN_PROGRESS", nextLabel: "Start" },
  {
    id: "IN_PROGRESS",
    label: "In Progress",
    next: "PENDING_CLIENT",
    nextLabel: "Wait",
  },
  {
    id: "PENDING_CLIENT",
    label: "Waiting",
    next: "COMPLETED",
    nextLabel: "Done",
  },
  { id: "COMPLETED", label: "Done", next: null, nextLabel: null },
];

const PRIORITY_STYLES = {
  URGENT:
    "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25",
  HIGH: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25",
  MEDIUM:
    "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25",
  LOW: "bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/[0.08]",
};

const MobileTaskBoard = ({
  tasks,
  loading,
  searchTerm,
  setSearchTerm,
  onSelectTask,
  onMoveTask,
  onOpenCreate,
}) => {
  const [activeStatus, setActiveStatus] = useState("BACKLOG");

  const statusCounts = useMemo(() => {
    const map = {
      BACKLOG: 0,
      IN_PROGRESS: 0,
      PENDING_CLIENT: 0,
      COMPLETED: 0,
    };
    tasks.forEach((t) => {
      if (map[t.status] !== undefined) map[t.status] += 1;
    });
    return map;
  }, [tasks]);

  const currentTabMeta =
    STATUS_TABS.find((s) => s.id === activeStatus) || STATUS_TABS[0];

  const visibleTasks = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return tasks.filter((t) => {
      if (t.status !== activeStatus) return false;
      if (!q) return true;
      return (
        t.title?.toLowerCase().includes(q) ||
        t.client?.name?.toLowerCase().includes(q) ||
        t.category?.toLowerCase().includes(q)
      );
    });
  }, [tasks, activeStatus, searchTerm]);

  return (
    <div className="lg:hidden px-4 pt-3.5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] space-y-3.5">
      {/* Search Bar */}
      <div className="relative">
        <Search
          size={15}
          strokeWidth={2.2}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search tasks or client accounts..."
          className="w-full h-10 pl-9.5 pr-9 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#181E2B] focus:border-sky-500 transition-colors"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 active:scale-90 touch-manipulation cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Horizontal Status Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar select-none">
        {STATUS_TABS.map((tab) => {
          const active = activeStatus === tab.id;
          const count = statusCounts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveStatus(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                active
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs"
                  : "bg-[#F6F8FA] dark:bg-[#121620] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`tabular-nums text-[10px] ${
                  active
                    ? "text-slate-300 dark:text-slate-600"
                    : "text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task List */}
      {loading && tasks.length === 0 ? (
        <div className="py-14 flex flex-col items-center justify-center gap-2.5">
          <Loader2
            size={24}
            className="animate-spin text-sky-600 dark:text-sky-400"
          />
          <span className="text-xs font-medium text-slate-400">
            Syncing tasks...
          </span>
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="py-14 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl flex flex-col items-center">
          <ListTodo
            size={26}
            strokeWidth={1.6}
            className="text-slate-400 mb-2.5"
          />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            No {currentTabMeta.label.toLowerCase()} tasks
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Tap + below to create a new operations ticket.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
          {visibleTasks.map((task) => {
            const priorityCls =
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM;
            const clientName = task.client?.name
              ? toTitleCase(task.client.name)
              : "Internal Operations";

            return (
              <div
                key={task._id}
                onClick={() => onSelectTask(task)}
                className="py-3.5 flex items-center justify-between gap-3 active:bg-slate-50 dark:active:bg-white/[0.04] transition-colors touch-manipulation cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-1.5 py-0.5 rounded-[4px] border text-[9px] font-bold uppercase ${priorityCls}`}
                    >
                      {task.priority || "MEDIUM"}
                    </span>
                    {task.category && (
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-slate-100 dark:bg-white/[0.06] text-[9px] font-semibold text-slate-600 dark:text-slate-300">
                        {task.category}
                      </span>
                    )}
                  </div>

                  <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                    {task.title}
                  </p>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {clientName}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {currentTabMeta.next && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveTask(task._id, currentTabMeta.next);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F6F8FA] dark:bg-[#1B2230] border border-slate-200/80 dark:border-white/[0.1] text-[11px] font-semibold text-sky-700 dark:text-sky-400 active:scale-95 transition-transform touch-manipulation cursor-pointer"
                    >
                      <span>{currentTabMeta.nextLabel}</span>
                      <ArrowRight size={11} />
                    </button>
                  )}
                  <ChevronRight
                    size={15}
                    className="text-slate-300 dark:text-slate-600"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom-Right Create Ticket FAB */}
      <button
        type="button"
        onClick={onOpenCreate}
        aria-label="Create ticket"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 rounded-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] flex items-center justify-center active:scale-90 transition-transform touch-manipulation cursor-pointer"
      >
        <Plus size={22} strokeWidth={2.4} />
      </button>
    </div>
  );
};

export default MobileTaskBoard;
