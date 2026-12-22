// src/apps/recipes/components/Recipies/BanquetMenuView.jsx
import React from "react";
import { Clock, Flame, Play, ChevronDown, ChevronUp } from "lucide-react";
import {
  slugifySection,
  getDishSubtext,
  formatDurationCompact,
  renderDietaryCodes,
} from "./recipeMenuUtils";

const BanquetMenuView = ({
  groupedSections,
  collapsedSections,
  onToggleSection,
  onOpenDetails,
  onOpenCookMode,
}) => {
  return (
    <div className="border-2 border-[var(--chef-border-strong)] p-1 bg-[var(--chef-bg)] shadow-xs">
      <div className="border border-[var(--chef-border)] px-3.5 py-5 sm:px-6 sm:py-7 lg:px-8 space-y-7">
        {groupedSections.map(({ groupName, items }) => {
          const isCollapsed = Boolean(collapsedSections[groupName]);

          return (
            <section
              id={slugifySection(groupName)}
              key={groupName}
              className="scroll-mt-14 space-y-4"
            >
              {/* Compact Centered Royal Section Header */}
              <button
                type="button"
                onClick={() => onToggleSection(groupName)}
                className="w-full relative flex items-center justify-center cursor-pointer group"
              >
                <div className="w-full h-[1px] bg-[var(--chef-border)]" />
                <div className="px-4 sm:px-6 bg-[var(--chef-bg)] shrink-0 text-center">
                  <span className="block text-[var(--chef-accent-text)] text-[9px] tracking-[0.3em] leading-none mb-1">
                    ✦ ✦ ✦
                  </span>
                  <div className="flex items-center justify-center gap-1.5">
                    <h2 className="font-sans font-[1000] uppercase tracking-tighter text-lg sm:text-2xl text-[var(--chef-ink)] group-hover:text-[var(--chef-accent-text)] transition-colors leading-none">
                      {groupName}
                    </h2>
                    <span className="text-[10px] font-mono font-bold text-[var(--chef-ink-muted)] tabular-nums">
                      ({items.length})
                    </span>
                    {isCollapsed ? (
                      <ChevronDown
                        size={13}
                        className="text-[var(--chef-accent-text)]"
                      />
                    ) : (
                      <ChevronUp size={13} className="text-[var(--chef-ink-muted)]" />
                    )}
                  </div>
                </div>
                <div className="w-full h-[1px] bg-[var(--chef-border)]" />
              </button>

              {/* High-Density Symmetrical Dish Grid */}
              {!isCollapsed && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-7 gap-y-4">
                  {items.map((item) => (
                    <article
                      key={item._id}
                      onClick={() => onOpenDetails(item._id)}
                      className="group text-center flex flex-col items-center justify-between px-2 py-1.5 border-b border-[var(--chef-border)] cursor-pointer hover:bg-[var(--chef-accent-glow)] transition-colors"
                    >
                      <div className="w-full flex flex-col items-center">
                        <div className="inline-flex items-center justify-center gap-1 max-w-full">
                          <h3 className="font-sans font-[1000] uppercase tracking-tighter text-sm sm:text-[15px] text-[var(--chef-ink)] group-hover:text-[var(--chef-accent-text)] transition-colors leading-tight truncate">
                            {item.title}
                          </h3>
                          <span className="shrink-0">
                            {renderDietaryCodes(item)}
                          </span>
                          {item.video?.embedUrl && (
                            <Play
                              size={9}
                              fill="currentColor"
                              className="text-rose-500 shrink-0"
                            />
                          )}
                        </div>

                        <p className="text-[11px] font-mono text-[var(--chef-ink-muted)] mt-0.5 max-w-sm leading-snug line-clamp-1">
                          {getDishSubtext(item)}
                        </p>
                      </div>

                      <div className="mt-1.5 inline-flex items-center justify-center gap-2 text-[10px] font-mono">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)] border border-[var(--chef-border)] font-extrabold tabular-nums">
                          <Clock
                            size={9}
                            className="text-[var(--chef-accent-text)]"
                          />
                          {formatDurationCompact(item)}
                        </span>

                        <span className="text-[var(--chef-border)]">
                          •
                        </span>

                        <span className="font-bold uppercase text-[var(--chef-ink-muted)]">
                          {item.difficulty || "Medium"}
                        </span>

                        <span className="text-[var(--chef-border)]">
                          •
                        </span>

                        <button
                          type="button"
                          onClick={(e) => onOpenCookMode(e, item._id)}
                          className="inline-flex items-center gap-0.5 font-extrabold uppercase text-[var(--chef-accent-text)] hover:text-[var(--chef-ink)] underline cursor-pointer"
                        >
                          <Flame size={9} />
                          <span>Cook</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default BanquetMenuView;