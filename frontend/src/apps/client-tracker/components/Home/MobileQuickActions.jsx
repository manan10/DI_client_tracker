import React, { useState, useEffect } from "react";
import {
  Plus,
  MessageSquarePlus,
  FilePlus2,
  ListTodo,
  ChevronRight,
} from "lucide-react";

const MobileQuickActions = ({
  onOpenInteraction,
  onOpenSubmission,
  onOpenTask,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleAction = (cb) => {
    setIsOpen(false);
    setTimeout(() => {
      if (cb) cb();
    }, 120);
  };

  return (
    <div className="lg:hidden">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-950/45 dark:bg-slate-950/70 backdrop-blur-xs transition-all duration-200 z-30 ${
          isOpen
            ? "opacity-100 pointer-events-auto visible"
            : "opacity-0 pointer-events-none invisible"
        }`}
        onClick={() => setIsOpen(false)}
      />

      {/* Thumb-Zone Anchor above Mobile Bottom Nav */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end select-none pointer-events-none">
        {/* Command Sheet */}
        <div
          className={`mb-3 w-68 bg-white dark:bg-[#161B24] border border-slate-200/90 dark:border-white/[0.12] rounded-2xl shadow-2xl origin-bottom-right transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
            isOpen
              ? "scale-100 opacity-100 translate-y-0 pointer-events-auto visible"
              : "scale-90 opacity-0 translate-y-3 pointer-events-none invisible"
          }`}
        >
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-white/[0.08] bg-slate-50/80 dark:bg-white/[0.03]">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-slate-400">
              Quick Actions
            </span>
          </div>

          <div className="p-2 space-y-1">
            <button
              type="button"
              onClick={() => handleAction(onOpenInteraction)}
              className="w-full flex items-center gap-3 p-3 rounded-xl active:bg-sky-50 dark:active:bg-sky-500/15 active:scale-[0.98] transition-all touch-manipulation cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-sky-600/10 dark:bg-sky-500/15 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
                <MessageSquarePlus size={18} strokeWidth={2.2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Log Interaction
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Call, meeting or WhatsApp
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleAction(onOpenSubmission)}
              className="w-full flex items-center gap-3 p-3 rounded-xl active:bg-slate-100 dark:active:bg-white/[0.06] active:scale-[0.98] transition-all touch-manipulation cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600/10 dark:bg-emerald-500/15 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                <FilePlus2 size={18} strokeWidth={2.2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  New Submission
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Record transaction order
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => handleAction(onOpenTask)}
              className="w-full flex items-center gap-3 p-3 rounded-xl active:bg-slate-100 dark:active:bg-white/[0.06] active:scale-[0.98] transition-all touch-manipulation cursor-pointer text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/15 flex items-center justify-center text-indigo-700 dark:text-indigo-400 shrink-0">
                <ListTodo size={18} strokeWidth={2.2} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Add Task
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Create operations ticket
                </div>
              </div>
              <ChevronRight size={15} className="text-slate-400 shrink-0" />
            </button>
          </div>
        </div>

        {/* Master FAB */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close quick actions" : "Open quick actions"}
          aria-expanded={isOpen}
          className={`pointer-events-auto flex items-center justify-center w-13 h-13 rounded-full ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] dark:shadow-[0_8px_22px_rgba(14,165,233,0.3)] transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 touch-manipulation cursor-pointer outline-none ${
            isOpen
              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 rotate-45"
              : "bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950"
          }`}
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
};

export default MobileQuickActions;
