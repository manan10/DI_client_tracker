import React from "react";
import { Lock } from "lucide-react";
import PageHeader from "./Auth/PageHeader";

/**
 * Universal WorkspaceShell Component (Sora Architectural Edition)
 *
 * - Applies Sora technical geometric typography across the entire workspace shell
 * - Breathable Slate-Graphite dark mode (#131720) with lifted #1B212E header
 * - Warm Stone light mode (#F3F5F8) with crisp #FFFFFF elevated header
 * - Clean, flat institutional surfaces without ambient glow effects
 */
const WorkspaceShell = ({
  navbar,
  customHeader,
  title,
  accent,
  description,
  badge,
  badgeIcon: BadgeIcon,
  tabs = [],
  activeTab,
  onTabChange,
  rightSlot,
  mainClassName,
  children,
}) => {
  const hasTabs = Array.isArray(tabs) && tabs.length > 0;
  const hasRightContent = hasTabs || Boolean(rightSlot);

  const desktopDeckCols =
    tabs.length === 2
      ? "grid-cols-2"
      : tabs.length >= 4
      ? "grid-cols-2 xl:grid-cols-4"
      : "grid-cols-3";

  const mobileRailCols =
    tabs.length === 2
      ? "grid-cols-2"
      : tabs.length >= 4
      ? "grid-cols-4"
      : "grid-cols-3";

  return (
    <div className="workspace-sora-shell min-h-screen bg-[#F3F5F8] dark:bg-[#131720] text-slate-900 dark:text-slate-100 transition-colors duration-300 relative overflow-x-hidden">
      {/* Global Sora Font Enforcement for WorkspaceShell (preserving font-mono) */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap');
        .workspace-sora-shell,
        .workspace-sora-shell *:not(.font-mono) {
          font-family: 'Sora', -apple-system, BlinkMacSystemFont, sans-serif;
        }
      `}</style>

      {navbar}

      {/* ===================================================================== */}
      {/* ELEVATED FULL-WIDTH HEADER BAND                                       */}
      {/* ===================================================================== */}
      {customHeader ? (
        customHeader
      ) : (
        <header className="relative bg-white dark:bg-[#1B212E] border-b border-slate-200/90 dark:border-slate-700/80 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.04)] dark:shadow-[0_6px_20px_-8px_rgba(0,0,0,0.35)] transition-colors duration-300">
          <div
            className={`relative z-10 w-full max-w-[1840px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-14 pt-6 ${
              hasTabs ? "pb-0 sm:py-7" : "pb-6 sm:py-7"
            }`}
          >
            <div
              className={
                hasRightContent
                  ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
                  : "w-full"
              }
            >
              {/* Left: Eyebrow Badge + PageHeader */}
              <div className={hasRightContent ? "lg:col-span-5 xl:col-span-5" : "w-full"}>
                {badge && (
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-sky-50 dark:bg-sky-500/15 border border-sky-200/80 dark:border-sky-400/30 text-sky-700 dark:text-sky-300 text-[10px] font-semibold uppercase tracking-widest mb-3">
                    {BadgeIcon && (
                      <BadgeIcon
                        size={11}
                        className="text-sky-600 dark:text-sky-400"
                      />
                    )}
                    <span>{badge}</span>
                  </div>
                )}

                <PageHeader
                  title={title}
                  accent={accent}
                  description={description}
                />
              </div>

              {/* Right Option A: Adaptive Interactive Navigation Deck */}
              {hasTabs && (
                <div
                  className={`hidden sm:grid lg:col-span-7 xl:col-span-7 ${desktopDeckCols} gap-2.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#131720] border border-slate-200/90 dark:border-slate-700/80`}
                >
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    const isLocked = Boolean(tab.isLocked);
                    const Icon = isLocked ? Lock : tab.icon;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => onTabChange?.(tab.id, tab)}
                        className={`p-3 rounded-lg text-left transition-all duration-200 flex flex-col justify-between gap-2 border ${
                          isLocked
                            ? "bg-transparent border-transparent text-slate-400 dark:text-slate-600 opacity-60 cursor-not-allowed"
                            : isActive
                            ? "bg-white border-sky-400/80 shadow-xs dark:bg-[#232A3B] dark:border-sky-400/50 cursor-pointer"
                            : "bg-white/75 hover:bg-white border-slate-200/70 text-slate-600 dark:bg-[#1B212E]/70 dark:hover:bg-[#222938] dark:border-slate-700/60 dark:text-slate-300 cursor-pointer"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors border ${
                              isActive && !isLocked
                                ? "bg-sky-600 text-white border-sky-600 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/40"
                                : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#131720] dark:text-slate-300 dark:border-slate-700"
                            }`}
                          >
                            {Icon && <Icon size={14} strokeWidth={2.2} />}
                          </div>
                          {isActive && !isLocked && (
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div
                            className={`text-xs font-semibold tracking-tight truncate ${
                              isActive && !isLocked
                                ? "text-slate-900 dark:text-white"
                                : "text-slate-700 dark:text-slate-200"
                            }`}
                          >
                            {tab.name}
                          </div>
                          {tab.subtitle && (
                            <div
                              className={`text-[10px] truncate mt-0.5 ${
                                isActive && !isLocked
                                  ? "text-sky-700 dark:text-sky-300 font-medium"
                                  : "text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {tab.subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Right Option B: Custom Header Controls */}
              {!hasTabs && rightSlot && (
                <div className="lg:col-span-7 xl:col-span-7 flex flex-wrap items-center justify-start lg:justify-end gap-3 w-full">
                  {rightSlot}
                </div>
              )}
            </div>

            {/* Mobile: Docked Bottom Tab Rail */}
            {hasTabs && (
              <div
                role="tablist"
                aria-label={`${title} Navigation`}
                className={`sm:hidden grid ${mobileRailCols} w-full mt-5 -mb-px border-t border-slate-200 dark:border-slate-700/80`}
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const isLocked = Boolean(tab.isLocked);
                  const Icon = isLocked ? Lock : tab.icon;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onTabChange?.(tab.id, tab)}
                      className={`
                        relative flex items-center justify-center gap-1.5 py-3 px-1.5 text-[11px] tracking-tight whitespace-nowrap transition-colors duration-200 outline-none border-b-2
                        ${
                          isLocked
                            ? "border-transparent text-slate-400 dark:text-slate-600 opacity-50 cursor-not-allowed"
                            : isActive
                            ? "border-sky-600 dark:border-sky-400 text-slate-950 dark:text-white font-semibold bg-sky-500/[0.06] dark:bg-sky-400/[0.08] cursor-pointer"
                            : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-normal cursor-pointer"
                        }
                      `}
                    >
                      {Icon && (
                        <Icon
                          size={13}
                          strokeWidth={isActive ? 2.4 : 2}
                          className={`shrink-0 ${
                            isActive && !isLocked
                              ? "text-sky-600 dark:text-sky-400"
                              : "text-slate-400 dark:text-slate-400"
                          }`}
                        />
                      )}
                      <span className="truncate">
                        {tab.mobileName || tab.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </header>
      )}

      {/* ===================================================================== */}
      {/* RECESSED WORKSPACE CANVAS                                             */}
      {/* ===================================================================== */}
      <main
        className={
          mainClassName ||
          "w-full max-w-[1640px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-6 sm:py-8 pb-32"
        }
      >
        <div
          key={activeTab || "default"}
          className="animate-in fade-in slide-in-from-bottom-1 duration-200 ease-out w-full min-w-0"
        >
          {children}
        </div>
      </main>
    </div>
  );
};

export default WorkspaceShell;