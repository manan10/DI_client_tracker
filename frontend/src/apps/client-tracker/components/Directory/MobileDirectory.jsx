import React, { useState, useMemo } from "react";
import {
  Search,
  X,
  SlidersHorizontal,
  UserPlus,
  Phone,
  MessageCircle,
  MessageSquarePlus,
  ChevronRight,
  ChevronDown,
  Users,
  Download,
  MoreHorizontal,
  ArrowUpDown,
  Check,
  AlertTriangle,
} from "lucide-react";
import { toTitleCase, getInitials, formatAUM, TIER_STYLES } from "../Home/homeUtils";
import { useVisualViewportModal } from "../../../../shared/hooks/useVisualViewportModal";

const TIERS = ["All", "Diamond", "Gold", "Silver", "Bronze"];

const SORT_OPTIONS = [
  { id: "aum-desc", key: "aum", direction: "desc", label: "Highest AUM" },
  { id: "aum-asc", key: "aum", direction: "asc", label: "Lowest AUM" },
  { id: "name-asc", key: "name", direction: "asc", label: "Name (A–Z)" },
  {
    id: "latestUpdate-asc",
    key: "latestUpdate",
    direction: "asc",
    label: "Quietest First",
  },
];

const QUICK_CHIPS = [
  { id: "all", label: "All" },
  { id: "attention", label: "Quiet > 90d" },
  { id: "families", label: "Families" },
  { id: "individuals", label: "Individuals" },
  { id: "incomplete", label: "Missing Info" },
];

const MobileDirectory = ({
  allFamilies,
  filteredFamilies,
  loading,
  searchTerm,
  filterTier,
  quickFilter,
  sortConfig,
  counts,
  onSearchChange,
  onTierChange,
  onQuickFilterChange,
  onSortChange,
  onClientClick,
  onQuickLog,
  onOpenCreate,
  onExportCsv,
}) => {
  const [visibleCount, setVisibleCount] = useState(25);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [actionClient, setActionClient] = useState(null);

  const { containerStyle: filterContainerStyle, sheetStyle: filterSheetStyle } =
    useVisualViewportModal(isFilterSheetOpen);
  const { containerStyle: actionContainerStyle, sheetStyle: actionSheetStyle } =
    useVisualViewportModal(Boolean(actionClient));

  const bookStats = useMemo(() => {
    const totalAum = allFamilies.reduce(
      (sum, f) => sum + (Number(f.familyAum) || 0),
      0
    );
    const tierBuckets = {
      Diamond: { count: 0, aum: 0 },
      Gold: { count: 0, aum: 0 },
      Silver: { count: 0, aum: 0 },
      Bronze: { count: 0, aum: 0 },
    };
    allFamilies.forEach((f) => {
      const cat = f.category || "Bronze";
      if (tierBuckets[cat]) {
        tierBuckets[cat].count += 1;
        tierBuckets[cat].aum += Number(f.familyAum) || 0;
      }
    });
    return { totalAum, tierBuckets };
  }, [allFamilies]);

  const activeFilterCount =
    (filterTier !== "All" ? 1 : 0) +
    (sortConfig.key !== "aum" || sortConfig.direction !== "desc" ? 1 : 0);

  const visibleFamilies = useMemo(
    () => filteredFamilies.slice(0, visibleCount),
    [filteredFamilies, visibleCount]
  );

  const getPhoneMeta = (client) => {
    const raw = client?.contactDetails?.phoneNo;
    const digits = raw && raw !== "N/A" ? raw.replace(/\D/g, "") : "";
    const valid = digits.length >= 10;
    const wa = digits.length === 10 ? `91${digits}` : digits;
    return { raw, digits, valid, wa };
  };

  return (
    <div className="lg:hidden min-h-[calc(100dvh-4rem)] pb-[calc(7.5rem+env(safe-area-inset-bottom))]">
      {/* Sticky Top Search & Quick Filter Bar */}
      <div className="sticky top-16 sm:top-[68px] z-20 bg-white/95 dark:bg-[#0D1017]/95 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.06] px-4 pt-3 pb-2.5 space-y-2.5">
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
                onSearchChange(e.target.value);
                setVisibleCount(25);
              }}
              placeholder="Search client, PAN, or phone..."
              className="w-full h-10 pl-9.5 pr-9 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#181E2B] focus:border-sky-500 transition-colors"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-slate-400 active:scale-90 touch-manipulation cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterSheetOpen(true)}
            aria-label="Filter and sort clients"
            className={`relative w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 touch-manipulation active:scale-95 transition-all cursor-pointer ${
              activeFilterCount > 0
                ? "bg-sky-50 dark:bg-sky-500/15 border-sky-300 dark:border-sky-500/40 text-sky-700 dark:text-sky-300"
                : "bg-[#F6F8FA] dark:bg-[#121620] border-slate-200/90 dark:border-white/[0.08] text-slate-600 dark:text-slate-300"
            }`}
          >
            <SlidersHorizontal size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-sky-600 dark:bg-sky-400" />
            )}
          </button>
        </div>

        {/* Single-Line Horizontal Quick Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar select-none">
          {QUICK_CHIPS.map((chip) => {
            const active = quickFilter === chip.id;
            const count = counts[chip.id] ?? 0;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  onQuickFilterChange(chip.id);
                  setVisibleCount(25);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all touch-manipulation active:scale-95 cursor-pointer ${
                  active
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-2xs"
                    : "bg-[#F6F8FA] dark:bg-[#121620] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/[0.08]"
                }`}
              >
                <span>{chip.label}</span>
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
      </div>

      {/* Main Content */}
      <div className="px-4 pt-3.5 space-y-3.5">
        {/* Compact Book Summary & Always-Visible Tier Strip */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-0.5 select-none">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {filteredFamilies.length}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {filteredFamilies.length === 1 ? "portfolio" : "portfolios"}
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {formatAUM(bookStats.totalAum)}
              </span>
            </div>

            {filterTier !== "All" && (
              <button
                type="button"
                onClick={() => {
                  onTierChange("All");
                  setVisibleCount(25);
                }}
                className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 touch-manipulation cursor-pointer"
              >
                Clear {filterTier}
              </button>
            )}
          </div>

          {/* Proportional Tier Bar */}
          {bookStats.totalAum > 0 && (
            <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-white/[0.06]">
              {["Diamond", "Gold", "Silver", "Bronze"].map((tier) => {
                const pct =
                  (bookStats.tierBuckets[tier].aum / bookStats.totalAum) * 100;
                if (pct <= 0) return null;
                return (
                  <div
                    key={tier}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: TIER_STYLES[tier].hex,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Compact 4-Column Tappable Tier Strip */}
          <div className="grid grid-cols-4 gap-1.5">
            {["Diamond", "Gold", "Silver", "Bronze"].map((tier) => {
              const bucket = bookStats.tierBuckets[tier];
              const isSelected = filterTier === tier;
              const style = TIER_STYLES[tier];
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => {
                    onTierChange(isSelected ? "All" : tier);
                    setVisibleCount(25);
                  }}
                  className={`px-2 py-2 rounded-xl border text-left transition-all touch-manipulation active:scale-[0.97] cursor-pointer ${
                    isSelected
                      ? "bg-sky-50/80 dark:bg-sky-500/15 border-sky-400 dark:border-sky-500/40"
                      : "bg-[#F6F8FA] dark:bg-[#121620] border-slate-200/80 dark:border-white/[0.08]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: style.hex }} />
                    <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 truncate flex-1">
                      {tier}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold tabular-nums text-slate-900 dark:text-white mt-0.5 truncate">
                    {formatAUM(bucket.aum)}
                  </div>
                  <div className="text-[9px] tabular-nums text-slate-400 leading-none mt-0.5">
                    {bucket.count}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Client List */}
        {loading && allFamilies.length === 0 ? (
          <div className="space-y-2.5 pt-1">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-16 rounded-xl bg-slate-100 dark:bg-white/[0.04] animate-pulse"
              />
            ))}
          </div>
        ) : visibleFamilies.length === 0 ? (
          <div className="py-12 px-4 text-center bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08] rounded-xl space-y-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No matching clients
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try clearing your search or switching tier filters.
            </p>
            {(searchTerm || filterTier !== "All" || quickFilter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("");
                  onTierChange("All");
                  onQuickFilterChange("all");
                }}
                className="mt-2 inline-flex items-center px-3.5 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold touch-manipulation active:scale-95 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] rounded-xl px-3.5 divide-y divide-slate-100 dark:divide-white/[0.06] shadow-2xs">
            {visibleFamilies.map((client) => {
              const tier = TIER_STYLES[client.category] || TIER_STYLES.Bronze;
              const memberCount = client.members?.length || 1;
              const displayName = toTitleCase(client.name) || "Unnamed Client";

              return (
                <div
                  key={client._id}
                  onClick={() => onClientClick(client)}
                  className="flex items-center justify-between gap-2.5 py-3 active:bg-slate-50 dark:active:bg-white/[0.04] transition-colors touch-manipulation cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center text-[11px] font-bold shrink-0 ${tier.avatar}`}
                    >
                      {getInitials(client.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                          {displayName}
                        </span>
                        {client.hasMissingInfo && (
                          <AlertTriangle
                            size={12}
                            className="text-amber-500 shrink-0"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        <span>{client.category || "Bronze"}</span>
                        {memberCount > 1 && (
                          <>
                            <span>·</span>
                            <span className="inline-flex items-center gap-0.5">
                              <Users size={10} />
                              {memberCount}
                            </span>
                          </>
                        )}
                        {client.isQuiet && client.daysSinceUpdate != null && (
                          <>
                            <span>·</span>
                            <span className="text-rose-600 dark:text-rose-400 font-semibold tabular-nums">
                              {client.daysSinceUpdate}d quiet
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-[13px] font-bold tabular-nums text-slate-900 dark:text-white block">
                        {formatAUM(client.familyAum)}
                      </span>
                      <span className="text-[10px] tabular-nums text-slate-400 block">
                        {client.pan || "No PAN"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActionClient(client);
                      }}
                      aria-label={`Actions for ${displayName}`}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white active:bg-slate-100 dark:active:bg-white/[0.08] touch-manipulation cursor-pointer"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Load More */}
        {visibleFamilies.length < filteredFamilies.length && (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 30)}
            className="w-full py-3 rounded-xl bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/85 dark:border-white/[0.08] text-xs font-semibold text-sky-700 dark:text-sky-400 active:scale-[0.99] transition-transform touch-manipulation cursor-pointer"
          >
            Load more ({visibleFamilies.length} of {filteredFamilies.length})
          </button>
        )}
      </div>

      {/* Bottom-Right Register Client FAB */}
      <button
        type="button"
        onClick={onOpenCreate}
        aria-label="Register new client"
        className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-40 w-13 h-13 rounded-full bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 text-white dark:text-slate-950 ring-2 ring-white/90 dark:ring-[#0D1017]/90 shadow-[0_8px_22px_rgba(2,132,199,0.38)] flex items-center justify-center active:scale-90 transition-transform touch-manipulation cursor-pointer"
      >
        <UserPlus size={20} strokeWidth={2.3} />
      </button>

      {/* Filter & Sort Bottom Sheet */}
      {isFilterSheetOpen && (
        <div
          style={filterContainerStyle}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            className="fixed inset-0"
            onClick={() => setIsFilterSheetOpen(false)}
          />
          <div
            style={filterSheetStyle}
            className="relative z-10 w-full bg-white dark:bg-[#121620] border-t border-slate-200 dark:border-white/[0.1] rounded-t-2xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5 shadow-2xl animate-in slide-in-from-bottom duration-200 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto" />

            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Filter & Sort
              </h3>
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center text-slate-500 touch-manipulation active:scale-95 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Tier Filter */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Client Tier
              </span>
              <div className="flex flex-wrap gap-2">
                {TIERS.map((tier) => {
                  const active = filterTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        onTierChange(tier);
                        setVisibleCount(25);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all touch-manipulation active:scale-95 cursor-pointer ${
                        active
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sort Order */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ArrowUpDown size={12} /> Sort By
              </span>
              <div className="grid grid-cols-2 gap-2">
                {SORT_OPTIONS.map((opt) => {
                  const active =
                    sortConfig.key === opt.key &&
                    sortConfig.direction === opt.direction;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onSortChange({
                          key: opt.key,
                          direction: opt.direction,
                        })
                      }
                      className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all touch-manipulation active:scale-95 cursor-pointer ${
                        active
                          ? "bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-500/40"
                          : "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border border-transparent"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check size={14} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Export & Done */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onExportCsv();
                  setIsFilterSheetOpen(false);
                }}
                className="py-3 px-4 rounded-xl bg-slate-100 dark:bg-white/[0.08] text-slate-800 dark:text-white text-xs font-semibold flex items-center justify-center gap-1.5 touch-manipulation active:scale-[0.98] cursor-pointer"
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                className="py-3 px-4 rounded-xl bg-sky-600 text-white text-xs font-semibold touch-manipulation active:scale-[0.98] cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Client Quick-Action Bottom Sheet */}
      {actionClient && (
        <div
          style={actionContainerStyle}
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
        >
          <div
            className="fixed inset-0"
            onClick={() => setActionClient(null)}
          />
          <div
            style={actionSheetStyle}
            className="relative z-10 w-full bg-white dark:bg-[#121620] border-t border-slate-200 dark:border-white/[0.1] rounded-t-2xl px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-200 overflow-y-auto"
          >
            <div className="w-10 h-1 bg-slate-300 dark:bg-white/20 rounded-full mx-auto" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                  {toTitleCase(actionClient.name)}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {actionClient.category || "Bronze"} ·{" "}
                  {formatAUM(actionClient.familyAum)}
                  {actionClient.pan ? ` · ${actionClient.pan}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActionClient(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center text-slate-500 shrink-0 touch-manipulation active:scale-95 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {(() => {
              const phone = getPhoneMeta(actionClient);
              return (
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={phone.valid ? `tel:${phone.digits}` : undefined}
                    onClick={(e) => {
                      if (!phone.valid) e.preventDefault();
                      else setActionClient(null);
                    }}
                    className={`py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform ${
                      phone.valid
                        ? "bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white"
                        : "bg-slate-50 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 pointer-events-none"
                    }`}
                  >
                    <Phone size={17} />
                    <span>Call</span>
                  </a>

                  <a
                    href={
                      phone.valid ? `https://wa.me/${phone.wa}` : undefined
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!phone.valid) e.preventDefault();
                      else setActionClient(null);
                    }}
                    className={`py-3 px-2 rounded-xl flex flex-col items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform ${
                      phone.valid
                        ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-slate-50 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 pointer-events-none"
                    }`}
                  >
                    <MessageCircle size={17} />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      const c = actionClient;
                      setActionClient(null);
                      onQuickLog(c);
                    }}
                    className="py-3 px-2 rounded-xl bg-sky-600 text-white flex flex-col items-center justify-center gap-1.5 text-xs font-semibold touch-manipulation active:scale-95 transition-transform cursor-pointer"
                  >
                    <MessageSquarePlus size={17} />
                    <span>Log Touch</span>
                  </button>
                </div>
              );
            })()}

            {/* Family Members Quick Jump */}
            {actionClient.members?.length > 1 && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Family Members ({actionClient.members.length})
                </span>
                <div className="bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] rounded-xl divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {actionClient.members.map((m) => (
                    <button
                      key={m._id}
                      type="button"
                      onClick={() => {
                        setActionClient(null);
                        onClientClick(m);
                      }}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 text-left active:bg-slate-100 dark:active:bg-white/[0.05] touch-manipulation cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white block truncate">
                          {toTitleCase(m.name)}
                        </span>
                        <span className="text-[10px] text-slate-400 tabular-nums">
                          {m.pan || "No PAN"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">
                          {formatAUM(m.aum)}
                        </span>
                        <ChevronRight size={14} className="text-slate-400" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                const c = actionClient;
                setActionClient(null);
                onClientClick(c);
              }}
              className="w-full py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold touch-manipulation active:scale-[0.98] cursor-pointer"
            >
              Open Full Portfolio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileDirectory;
