import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Users,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Play,
  Crown
} from "lucide-react";
import { RISK_QUESTIONS } from "./riskQuestions";

const TIER_STYLES = {
  Conservative:
    "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25",
  "Moderately Conservative":
    "bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-200/80 dark:border-teal-500/25",
  Moderate:
    "bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25",
  Growth:
    "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25",
  Aggressive:
    "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25"
};

const isClientAssessed = (client) =>
  Boolean(
    client?.riskAssessedAt ||
      typeof client?.riskScore === "number" ||
      (client?.riskAssessment?.answers &&
        Object.keys(client.riskAssessment.answers).length > 0)
  );

const hasFullSavedAnswers = (client) =>
  Boolean(
    client?.riskAssessment?.answers &&
      Object.keys(client.riskAssessment.answers).length === RISK_QUESTIONS.length
  );

const formatDate = (dateVal) => {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const ClientRiskDirectory = ({
  clients = [],
  onSelectClientForAssessment,
  onViewClientReport
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | assessed | pending
  const [tierFilter, setTierFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset pagination when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, tierFilter, pageSize]);

  // Overall stats across all clients
  const summary = useMemo(() => {
    let assessed = 0;
    const familyKeys = new Set();
    clients.forEach((c) => {
      if (isClientAssessed(c)) assessed += 1;
      if (c.familyId?.trim()) familyKeys.add(c.familyId.trim().toLowerCase());
    });
    return {
      total: clients.length,
      assessed,
      pending: clients.length - assessed,
      families: familyKeys.size
    };
  }, [clients]);

  // Filter clients then group by familyId (unassigned clients stay as individual groups)
  const familyGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matchingClients = clients.filter((c) => {
      const assessed = isClientAssessed(c);
      if (statusFilter === "assessed" && !assessed) return false;
      if (statusFilter === "pending" && assessed) return false;

      const resolvedTier = c.riskTier || c.riskProfile || "Moderate";
      if (tierFilter !== "all") {
        if (!assessed || resolvedTier !== tierFilter) return false;
      }

      if (!q) return true;
      return (
        c.name?.toLowerCase().includes(q) ||
        c.pan?.toLowerCase().includes(q) ||
        c.familyId?.toLowerCase().includes(q)
      );
    });

    const groupMap = new Map();

    matchingClients.forEach((client) => {
      const rawFam = client.familyId?.trim();
      const groupKey = rawFam ? `fam:${rawFam.toLowerCase()}` : `ind:${client._id}`;

      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, {
          key: groupKey,
          familyId: rawFam || null,
          members: []
        });
      }
      groupMap.get(groupKey).members.push(client);
    });

    const groups = Array.from(groupMap.values()).map((g) => {
      // Family head first, then alphabetical
      g.members.sort((a, b) => {
        if (a.isFamilyHead !== b.isFamilyHead) return a.isFamilyHead ? -1 : 1;
        return (a.name || "").localeCompare(b.name || "");
      });

      const head = g.members.find((m) => m.isFamilyHead) || g.members[0];
      const assessedCount = g.members.filter(isClientAssessed).length;

      return {
        ...g,
        label: g.familyId
          ? `${head?.name || g.familyId} Family`
          : head?.name || "Individual",
        assessedCount
      };
    });

    // Multi-member / named families first, then alphabetical by label
    groups.sort((a, b) => {
      const aHasFam = Boolean(a.familyId);
      const bHasFam = Boolean(b.familyId);
      if (aHasFam !== bHasFam) return aHasFam ? -1 : 1;
      return a.label.localeCompare(b.label);
    });

    return groups;
  }, [clients, searchQuery, statusFilter, tierFilter]);

  const totalGroups = familyGroups.length;
  const totalPages = Math.max(1, Math.ceil(totalGroups / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedGroups = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return familyGroups.slice(start, start + pageSize);
  }, [familyGroups, safePage, pageSize]);

  const totalFilteredClients = useMemo(
    () => familyGroups.reduce((acc, g) => acc + g.members.length, 0),
    [familyGroups]
  );

  return (
    <section className="space-y-3 pt-2">
      {/* Header & Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200">
            Client Risk Profiling Directory (By Family)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] tabular-nums">
            {summary.total} Clients
          </span>
          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25 tabular-nums">
            {summary.assessed} Assessed
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/25 tabular-nums">
            {summary.pending} Pending
          </span>
          {summary.families > 0 && (
            <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-500/25 tabular-nums">
              {summary.families} Families
            </span>
          )}
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, PAN, or Family ID..."
            className="w-full pl-8 pr-3 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter Pills */}
          <div className="inline-flex rounded-md bg-slate-100 dark:bg-[#16161A] p-0.5 border border-slate-200 dark:border-white/[0.08]">
            {[
              { id: "all", label: "All" },
              { id: "assessed", label: "Done" },
              { id: "pending", label: "Not Done" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-white dark:bg-[#222228] text-sky-700 dark:text-sky-300 shadow-2xs"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tier Filter */}
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-[11px] font-semibold text-slate-700 dark:text-zinc-200 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="all">All Risk Profiles</option>
            <option value="Conservative">Conservative</option>
            <option value="Moderately Conservative">Moderately Conservative</option>
            <option value="Moderate">Moderate</option>
            <option value="Growth">Growth</option>
            <option value="Aggressive">Aggressive</option>
          </select>

          {/* Page Size */}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-2 py-1.5 rounded-md bg-white dark:bg-[#09090B] border border-slate-300 dark:border-white/[0.12] text-[11px] font-semibold text-slate-700 dark:text-zinc-200 focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>
      </div>

      {/* Dense Family-Grouped Table */}
      <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/90 dark:bg-[#09090B] border-b border-slate-200 dark:border-white/[0.08] text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                <th className="py-2 px-3.5">Client / Family Member</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Risk Profile</th>
                <th className="py-2 px-3">Score</th>
                <th className="py-2 px-3">Assessed On</th>
                <th className="py-2 px-3.5 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-xs">
              {paginatedGroups.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-xs text-slate-500 dark:text-zinc-400"
                  >
                    No clients match the selected risk profiling filters.
                  </td>
                </tr>
              ) : (
                paginatedGroups.map((group) => (
                  <React.Fragment key={group.key}>
                    {/* Family Group Header Row */}
                    {group.familyId && (
                      <tr className="bg-slate-50/70 dark:bg-white/[0.025] border-t border-slate-200/80 dark:border-white/[0.07]">
                        <td colSpan={6} className="py-1.5 px-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-slate-800 dark:text-zinc-100">
                                {group.label}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-white dark:bg-[#09090B] text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/[0.08]">
                                {group.familyId}
                              </span>
                            </div>

                            <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 tabular-nums">
                              {group.assessedCount}/{group.members.length} Assessed
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}

                    {/* Member Rows */}
                    {group.members.map((client) => {
                      const assessed = isClientAssessed(client);
                      const hasReport = hasFullSavedAnswers(client);
                      const tier = client.riskTier || client.riskProfile || "Moderate";
                      const tierClass =
                        TIER_STYLES[tier] ||
                        "bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/[0.1]";

                      return (
                        <tr
                          key={client._id}
                          className="hover:bg-sky-50/40 dark:hover:bg-white/[0.03] transition-colors"
                        >
                          {/* Client Name & PAN */}
                          <td className={`py-2 px-3.5 ${group.familyId ? "pl-6" : ""}`}>
                            <div className="flex items-center gap-1.5 min-w-0">
                              {client.isFamilyHead && (
                                <Crown
                                  className="w-3 h-3 text-amber-500 shrink-0"
                                  title="Family Head"
                                />
                              )}
                              <span className="font-semibold text-slate-900 dark:text-zinc-100 truncate">
                                {client.name}
                              </span>
                              {client.pan && (
                                <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500 shrink-0">
                                  ({client.pan})
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Done / Not Done */}
                          <td className="py-2 px-3 whitespace-nowrap">
                            {assessed ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/25">
                                <CheckCircle2 className="w-3 h-3" />
                                Done
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/25">
                                <Clock className="w-3 h-3" />
                                Pending
                              </span>
                            )}
                          </td>

                          {/* Risk Profile / Tier */}
                          <td className="py-2 px-3 whitespace-nowrap">
                            {assessed ? (
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${tierClass}`}
                              >
                                {tier}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                                —
                              </span>
                            )}
                          </td>

                          {/* Score */}
                          <td className="py-2 px-3 whitespace-nowrap tabular-nums">
                            {typeof client.riskScore === "number" ? (
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 dark:text-zinc-100">
                                  {client.riskScore}/100
                                </span>
                                {client.riskAssessment?.capacityScore != null &&
                                  client.riskAssessment?.toleranceScore != null && (
                                    <span className="hidden xl:inline text-[10px] text-slate-400 dark:text-zinc-500">
                                      (C:{client.riskAssessment.capacityScore} · T:
                                      {client.riskAssessment.toleranceScore})
                                    </span>
                                  )}
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                                —
                              </span>
                            )}
                          </td>

                          {/* Assessed Date */}
                          <td className="py-2 px-3 whitespace-nowrap text-[11px] text-slate-600 dark:text-zinc-300 tabular-nums">
                            {assessed ? formatDate(client.riskAssessedAt) : "—"}
                          </td>

                          {/* Action */}
                          <td className="py-2 px-3.5 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {hasReport && onViewClientReport && (
                                <button
                                  type="button"
                                  onClick={() => onViewClientReport(client)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-slate-100 hover:bg-sky-50 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-sky-700 dark:text-sky-300 border border-slate-200 dark:border-white/[0.08] transition-colors cursor-pointer"
                                  title="View Saved Risk Report"
                                >
                                  <FileCheck2 className="w-3 h-3" />
                                  <span>Report</span>
                                </button>
                              )}

                              {onSelectClientForAssessment && (
                                <button
                                  type="button"
                                  onClick={() => onSelectClientForAssessment(client)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-white hover:bg-sky-600 hover:text-white dark:bg-[#09090B] dark:hover:bg-sky-500 text-slate-700 dark:text-zinc-200 border border-slate-200 dark:border-white/[0.1] transition-colors cursor-pointer"
                                  title={assessed ? "Reassess Client" : "Start Risk Profiling"}
                                >
                                  <Play className="w-2.5 h-2.5" />
                                  <span>{assessed ? "Reassess" : "Profile"}</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-3.5 py-2.5 bg-slate-50/80 dark:bg-[#09090B] border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
          <span className="tabular-nums">
            Showing{" "}
            <strong className="text-slate-800 dark:text-zinc-200">
              {totalGroups === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, totalGroups)}
            </strong>{" "}
            of <strong className="text-slate-800 dark:text-zinc-200">{totalGroups}</strong>{" "}
            groups ({totalFilteredClients} clients)
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-sky-400"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <span className="px-2 font-semibold tabular-nums text-slate-700 dark:text-zinc-300">
              Page {safePage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-sky-400"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ClientRiskDirectory;
