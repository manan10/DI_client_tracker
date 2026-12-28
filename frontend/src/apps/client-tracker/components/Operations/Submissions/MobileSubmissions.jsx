import React, { useState, useMemo } from "react";
import {
  Search,
  X,
  FilePlus2,
  Landmark,
  ChevronRight,
} from "lucide-react";
import {
  toTitleCase,
  getInitials,
  getSubmissionStatusMeta,
} from "../../Home/homeUtils";

const CATEGORY_TABS = [
  { id: "PURCHASE_SIP", label: "SIP" },
  { id: "PURCHASE_LUMPSUM", label: "Lumpsum" },
  { id: "REDEMPTION", label: "Redemption" },
  { id: "SWP", label: "SWP" },
  { id: "NON_FINANCIAL", label: "Service" },
];

const formatShortDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const MobileSubmissions = ({
  processedData,
  counts,
  activeCategory,
  setActiveCategory,
  viewMode,
  setViewMode,
  searchTerm,
  setSearchTerm,
  onRowClick,
  onNewClick,
}) => {
  const [visibleCount, setVisibleCount] = useState(20);

  const visibleRows = useMemo(
    () => processedData.slice(0, visibleCount),
    [processedData, visibleCount]
  );

  return (
    <div className="lg:hidden px-4 pt-3.5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] space-y-3.5">
      {/* Search + Active/Finalized Toggle */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            size={15}
            strokeWidth={2.2}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setVisibleCount(20);
            }}
            placeholder="Search client, scheme, folio..."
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

        <div className="inline-flex p-0.5 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] shrink-0 select-none">
          <button
            type="button"
            onClick={() => {
              setViewMode("ACTIVE");
              setVisibleCount(20);
            }}
            className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-all touch-manipulation cursor-pointer ${
              viewMode === "ACTIVE"
                ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-400 shadow-2xs"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("FINALIZED");
              setVisibleCount(20);
            }}
            className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold transition-all touch-manipulation cursor-pointer ${
              viewMode === "FINALIZED"
                ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Done
          </button>
        </div>
      </div>

      {/* Horizontal Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar select-none">
        {CATEGORY_TABS.map((cat) => {
          const active = activeCategory === cat.id;
          const count = counts[cat.id] ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setActiveCategory(cat.id);
                setVisibleCount(20);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                active
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs"
                  : "bg-[#F6F8FA] dark:bg-[#121620] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
              }`}
            >
              <span>{cat.label}</span>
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

      {/* Submissions List */}
      {visibleRows.length === 0 ? (
        <div className="py-14 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl flex flex-col items-center">
          <Landmark
            size={26}
            strokeWidth={1.6}
            className="text-slate-400 mb-2.5"
          />
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            No submissions found
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Switch categories or tap + to create a new submission.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
          {visibleRows.map((sub) => {
            const clientName =
              toTitleCase(sub.client?.name || sub.clientName) ||
              "Client Submission";
            const statusMeta = getSubmissionStatusMeta(sub.status);
            const isOutflow =
              sub.type === "REDEMPTION" || sub.type === "SWP";
            const subtitle =
              sub.schemeName ||
              sub.subType?.replace(/_/g, " ") ||
              "Transaction";

            return (
              <div
                key={sub._id}
                onClick={() => onRowClick(sub._id)}
                className="flex items-center justify-between gap-3 py-3.5 active:bg-slate-50 dark:active:bg-white/[0.04] transition-colors touch-manipulation cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-[11px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
                    {getInitials(clientName)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span className="text-[13px] font-semibold text-slate-900 dark:text-white block truncate">
                      {clientName}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                      {subtitle}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 tabular-nums mt-0.5">
                      <span>{formatShortDate(sub.creationDate || sub.createdAt)}</span>
                      <span>·</span>
                      <span className="truncate">
                        Folio {sub.folioNumber || "New"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right flex flex-col items-end gap-1">
                    <span
                      className={`text-[13px] font-bold tabular-nums ${
                        sub.type === "NON_FINANCIAL"
                          ? "text-sky-700 dark:text-sky-400"
                          : isOutflow
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {sub.type !== "NON_FINANCIAL" && sub.amount > 0
                        ? `₹${Number(sub.amount).toLocaleString("en-IN")}`
                        : "Service"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[4px] border text-[9px] font-semibold uppercase ${statusMeta.badge}`}
                    >
                      <span className={`w-1 h-1 ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                  <ChevronRight size={14} className="text-slate-300 dark:text-slate-600" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More */}
      {visibleRows.length < processedData.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((c) => c + 20)}
          className="w-full py-3 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] text-xs font-semibold text-sky-700 dark:text-sky-400 active:scale-[0.99] transition-transform touch-manipulation cursor-pointer"
        >
          Load more ({visibleRows.length} of {processedData.length})
        </button>
      )}

      {/* Bottom-Right New Submission FAB */}
      <button
        type="button"
        onClick={onNewClick}
        aria-label="New submission"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 rounded-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] flex items-center justify-center active:scale-90 transition-transform touch-manipulation cursor-pointer"
      >
        <FilePlus2 size={20} strokeWidth={2.3} />
      </button>
    </div>
  );
};

export default MobileSubmissions;
