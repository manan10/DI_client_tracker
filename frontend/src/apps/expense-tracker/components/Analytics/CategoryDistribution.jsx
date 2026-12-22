import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS_PER_PAGE = 6;

const PROGRESS_TONES = [
  "bg-emerald-700 dark:bg-[#4EA885]",
  "bg-emerald-600/85 dark:bg-[#68C19D]",
  "bg-stone-700 dark:bg-stone-400",
  "bg-amber-700/85 dark:bg-amber-400/80",
  "bg-rose-700/85 dark:bg-[#E88D96]",
  "bg-stone-500 dark:bg-stone-500",
];

const CategoryDistribution = ({
  categories = [],
  totalSpend = 0,
  categoryPage = 1,
  onPageChange,
  onSelectCategory,
  formatINR,
}) => {
  const totalCategories = categories.length;
  const totalPages = Math.ceil(totalCategories / ITEMS_PER_PAGE);
  const startIndex = (categoryPage - 1) * ITEMS_PER_PAGE;
  const paginatedCategories = categories.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  return (
    <div className="w-full flex flex-col min-w-0">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--exp-border)] mb-3.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1 h-3.5 rounded-full bg-[var(--exp-accent)] shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--exp-ink)] truncate">
              Spending by Category
            </h3>
          </div>
        </div>

        <span
          style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--exp-surface-alt)] text-[var(--exp-ink)] shrink-0"
        >
          {totalCategories > 0
            ? `${startIndex + 1}–${Math.min(
                startIndex + ITEMS_PER_PAGE,
                totalCategories
              )} of ${totalCategories}`
            : "0"}
        </span>
      </div>

      {/* Editorial Sheet */}
      <div className="-mx-4 sm:mx-0 sm:w-full flex-1 flex flex-col justify-between rounded-none sm:rounded-2xl bg-[var(--exp-surface)] border-y border-x-0 sm:border border-[var(--exp-border)] sm:shadow-2xs overflow-hidden">
        {categories.length === 0 ? (
          <div className="py-16 text-center text-xs font-medium text-[var(--exp-ink-muted)]">
            No expenses recorded in any category for this month.
          </div>
        ) : (
          <div className="divide-y divide-[var(--exp-border-subtle)]">
            {paginatedCategories.map((cat, idx) => {
              const percentage =
                totalSpend > 0
                  ? ((cat.amount / totalSpend) * 100).toFixed(1)
                  : "0.0";
              const trackTone =
                PROGRESS_TONES[(startIndex + idx) % PROGRESS_TONES.length];

              return (
                <div
                  key={cat.category || idx}
                  onClick={() => onSelectCategory(cat.category)}
                  className="px-4 sm:px-5 py-3.5 group cursor-pointer hover:bg-[var(--exp-surface-alt)]/50 transition-colors min-w-0"
                >
                  <div className="flex justify-between items-baseline mb-2 min-w-0">
                    <span
                      style={{ fontFamily: "'Lora', serif" }}
                      className="text-sm font-bold text-[var(--exp-ink)] group-hover:text-[var(--exp-accent-text)] transition-colors truncate pr-4"
                    >
                      {cat.category}
                    </span>

                    <div
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      className="text-right flex items-baseline gap-3 shrink-0"
                    >
                      <span className="text-sm font-bold text-[var(--exp-ink)] tabular-nums tracking-tight">
                        ₹{formatINR(cat.amount)}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--exp-ink-muted)] w-11 text-right tabular-nums">
                        {percentage}%
                      </span>
                    </div>
                  </div>

                  {/* Clean progress indicator */}
                  <div className="h-1.5 w-full bg-[var(--exp-surface-alt)] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${trackTone} rounded-full transition-all duration-700 ease-out`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-[var(--exp-surface)] border-t border-[var(--exp-border)]">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, categoryPage - 1))}
              disabled={categoryPage === 1}
              aria-label="Previous Page"
              className="p-1.5 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-accent-text)] hover:bg-[var(--exp-surface-alt)] disabled:opacity-25 transition-colors cursor-pointer outline-none"
            >
              <ChevronLeft size={16} strokeWidth={2.5} />
            </button>

            <span
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              className="text-[11px] font-bold text-[var(--exp-ink-muted)] uppercase tracking-wider"
            >
              Page {categoryPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                onPageChange(Math.min(totalPages, categoryPage + 1))
              }
              disabled={categoryPage === totalPages}
              aria-label="Next Page"
              className="p-1.5 rounded-lg text-[var(--exp-ink-muted)] hover:text-[var(--exp-accent-text)] hover:bg-[var(--exp-surface-alt)] disabled:opacity-25 transition-colors cursor-pointer outline-none"
            >
              <ChevronRight size={16} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDistribution;
