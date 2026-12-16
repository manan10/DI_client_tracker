import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Users,
  CheckCircle2,
  Clock,
  ChevronRight,
  ChevronDown,
  FileCheck2,
  Star,
  User,
  ArrowUpRight
} from "lucide-react";
import { RISK_QUESTIONS } from "../../../../../shared/utils/riskProfiler/riskQuestions";

const TIER_STYLES = {
  Conservative:
    "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-400/20",
  "Moderately Conservative":
    "bg-teal-50 text-teal-700 border-teal-200/80 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-400/20",
  Moderate:
    "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-400/20",
  Growth:
    "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-400/20",
  Aggressive:
    "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-400/20"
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
  if (!dateVal) return "--";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "--";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "2-digit"
  });
};

const FamilyRiskRow = ({
  family,
  index,
  onSelectClientForAssessment,
  onViewClientReport
}) => {
  const [isManuallyToggled, setIsManuallyToggled] = useState(false);
  const isExpanded = family.shouldAutoExpand
    ? !isManuallyToggled
    : isManuallyToggled;

  const head = family.head;
  const hasMultiple = family.members.length > 1;
  const assessed = isClientAssessed(head);
  const hasReport = hasFullSavedAnswers(head);
  const tier = head.riskTier || head.riskProfile || "Moderate";
  const tierClass =
    TIER_STYLES[tier] ||
    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/[0.06] dark:text-zinc-300 dark:border-white/[0.12]";

  const isEven = index % 2 === 0;
  const baseBg = isEven
    ? "bg-white dark:bg-transparent"
    : "bg-slate-50/40 dark:bg-white/[0.02]";

  return (
    <>
      <tr
        className={`transition-colors group border-b border-slate-200 dark:border-white/[0.06] hover:bg-sky-50/40 dark:hover:bg-white/[0.04] ${baseBg}`}
      >
        {/* Client / Family Name */}
        <td className="px-4 py-3 align-middle">
          <div className="flex items-center gap-2.5">
            {hasMultiple ? (
              <button
                type="button"
                onClick={() => setIsManuallyToggled((v) => !v)}
                className="p-1 hover:bg-sky-100/70 dark:hover:bg-sky-500/15 rounded-md text-sky-600 dark:text-sky-300 transition-colors shrink-0 cursor-pointer"
                title={isExpanded ? "Collapse members" : "Expand family members"}
              >
                {isExpanded ? (
                  <ChevronDown size={14} strokeWidth={2.4} />
                ) : (
                  <ChevronRight size={14} strokeWidth={2.4} />
                )}
              </button>
            ) : (
              <div className="w-6 shrink-0" />
            )}

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-semibold text-slate-900 dark:text-zinc-100 truncate">
                  {head.name}
                </span>
                {hasMultiple ? (
                  <span className="text-[10px] bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 px-1.5 py-0.5 rounded-md font-semibold border border-sky-200/70 dark:border-sky-400/20 shrink-0">
                    {family.members.length} MEMBERS
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-100 dark:bg-[#16161A] text-slate-500 dark:text-zinc-400 px-1.5 py-0.5 rounded-md font-medium border border-slate-200/70 dark:border-white/[0.08] shrink-0">
                    INDIV
                  </span>
                )}
              </div>
              <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-400 tracking-wider uppercase mt-0.5">
                {head.pan || "NO PAN"}
              </span>
            </div>
          </div>
        </td>

        {/* Risk Status */}
        <td className="px-4 py-3 align-middle whitespace-nowrap">
          <div className="flex flex-col gap-0.5">
            {assessed ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 size={13} className="shrink-0" />
                <span>Assessed</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
                <Clock size={13} className="shrink-0" />
                <span>Pending</span>
              </span>
            )}
            {hasMultiple && (
              <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-400">
                Family: {family.assessedCount}/{family.members.length} done
              </span>
            )}
          </div>
        </td>

        {/* Risk Profile */}
        <td className="px-4 py-3 align-middle whitespace-nowrap">
          {assessed ? (
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${tierClass}`}
            >
              {tier}
            </span>
          ) : (
            <span className="text-xs text-slate-400 dark:text-zinc-500">--</span>
          )}
        </td>

        {/* Score */}
        <td className="px-4 py-3 align-middle whitespace-nowrap">
          {typeof head.riskScore === "number" ? (
            <span className="text-xs font-bold font-mono text-slate-900 dark:text-zinc-100 tabular-nums">
              {head.riskScore}/100
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-400 dark:text-zinc-500">
              --
            </span>
          )}
        </td>

        {/* Assessed On */}
        <td className="px-4 py-3 align-middle whitespace-nowrap">
          <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 tabular-nums">
            {assessed ? formatDate(head.riskAssessedAt) : "--"}
          </span>
        </td>

        {/* Actions */}
        <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
          <div className="inline-flex items-center justify-end gap-1.5">
            {hasReport && onViewClientReport && (
              <button
                type="button"
                onClick={() => onViewClientReport(head)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16161A] hover:border-sky-400 dark:hover:bg-[#1D1D23] text-[11px] font-semibold text-sky-700 dark:text-sky-300 transition-colors cursor-pointer"
                title="View saved risk report"
              >
                <FileCheck2 size={12} />
                <span>Report</span>
              </button>
            )}

            {onSelectClientForAssessment && (
              <button
                type="button"
                onClick={() => onSelectClientForAssessment(head)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16161A] hover:border-sky-400 hover:text-sky-600 dark:hover:bg-[#1D1D23] dark:hover:text-sky-300 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <span>{assessed ? "Reassess" : "Assess"}</span>
                <ArrowUpRight size={12} />
              </button>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded Family Members */}
      {isExpanded &&
        family.members.map((member) => {
          const isActuallyHead = member._id === head._id;
          const mAssessed = isClientAssessed(member);
          const mHasReport = hasFullSavedAnswers(member);
          const mTier = member.riskTier || member.riskProfile || "Moderate";
          const mTierClass =
            TIER_STYLES[mTier] ||
            "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/[0.06] dark:text-zinc-300 dark:border-white/[0.12]";

          return (
            <tr
              key={member._id}
              className="transition-colors border-b border-slate-200/80 dark:border-white/[0.06] hover:bg-sky-50/40 dark:hover:bg-white/[0.04] bg-slate-50/80 dark:bg-[#09090B]/70"
            >
              <td className="px-4 py-2.5 pl-16 relative align-middle">
                <div className="absolute left-11 top-0 bottom-0 w-0.5 bg-sky-500/40" />
                <div className="flex items-center gap-2">
                  {isActuallyHead ? (
                    <Star
                      size={12}
                      className="text-sky-500 fill-sky-500 shrink-0"
                    />
                  ) : (
                    <User
                      size={12}
                      className="text-slate-400 dark:text-zinc-400 shrink-0"
                    />
                  )}
                  <span className="text-xs font-semibold text-slate-700 dark:text-zinc-100">
                    {member.name}
                  </span>
                  <span className="text-[9px] font-semibold text-slate-500 dark:text-zinc-400 px-1.5 py-0.5 rounded-md bg-white dark:bg-[#16161A] border border-slate-200/80 dark:border-white/[0.08]">
                    {isActuallyHead ? "Head" : "Member"}
                  </span>
                </div>
                <p className="text-[10px] font-mono text-slate-400 dark:text-zinc-400 pl-5 mt-0.5">
                  {member.pan || "NO PAN"}
                </p>
              </td>

              <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                {mAssessed ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 size={12} />
                    Done
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    <Clock size={12} />
                    Pending
                  </span>
                )}
              </td>

              <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                {mAssessed ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${mTierClass}`}
                  >
                    {mTier}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-zinc-500">
                    --
                  </span>
                )}
              </td>

              <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                {typeof member.riskScore === "number" ? (
                  <span className="text-xs font-semibold font-mono text-slate-800 dark:text-zinc-100 tabular-nums">
                    {member.riskScore}/100
                  </span>
                ) : (
                  <span className="text-xs font-mono text-slate-400 dark:text-zinc-500">
                    --
                  </span>
                )}
              </td>

              <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                  {mAssessed ? formatDate(member.riskAssessedAt) : "--"}
                </span>
              </td>

              <td className="px-4 py-2.5 text-right align-middle whitespace-nowrap">
                <div className="inline-flex items-center justify-end gap-1.5">
                  {mHasReport && onViewClientReport && (
                    <button
                      type="button"
                      onClick={() => onViewClientReport(member)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16161A] hover:border-sky-400 text-[11px] font-semibold text-sky-700 dark:text-sky-300 transition-colors cursor-pointer"
                    >
                      <FileCheck2 size={11} />
                      <span>Report</span>
                    </button>
                  )}
                  {onSelectClientForAssessment && (
                    <button
                      type="button"
                      onClick={() => onSelectClientForAssessment(member)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16161A] hover:border-sky-400 hover:text-sky-600 text-[11px] font-semibold text-slate-700 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <span>{mAssessed ? "Reassess" : "Assess"}</span>
                    </button>
                  )}
                </div>
              </td>
            </tr>
          );
        })}
    </>
  );
};

const ClientRiskDirectory = ({
  clients = [],
  onSelectClientForAssessment,
  onViewClientReport
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tierFilter, setTierFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(30);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, tierFilter, recordsPerPage]);

  const summary = useMemo(() => {
    let assessed = 0;
    clients.forEach((c) => {
      if (isClientAssessed(c)) assessed += 1;
    });
    return {
      total: clients.length,
      assessed,
      pending: clients.length - assessed
    };
  }, [clients]);

  // Group all clients by familyId first, then filter families cleanly
  const filteredFamilies = useMemo(() => {
    const groupMap = new Map();

    clients.forEach((client) => {
      const rawFam = client.familyId?.trim();
      const key = rawFam ? `fam:${rawFam.toLowerCase()}` : `ind:${client._id}`;
      if (!groupMap.has(key)) {
        groupMap.set(key, []);
      }
      groupMap.get(key).push(client);
    });

    const q = searchQuery.trim().toLowerCase();
    const result = [];

    groupMap.forEach((members, key) => {
      members.sort((a, b) => {
        if (a.isFamilyHead !== b.isFamilyHead) return a.isFamilyHead ? -1 : 1;
        return (a.name || "").localeCompare(b.name || "");
      });

      const head = members.find((m) => m.isFamilyHead) || members[0];
      const assessedCount = members.filter(isClientAssessed).length;

      // Filter check against any member in the family
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "assessed" && assessedCount > 0) ||
        (statusFilter === "pending" && assessedCount < members.length);

      if (!matchesStatus) return;

      const matchesTier =
        tierFilter === "all" ||
        members.some((m) => {
          if (!isClientAssessed(m)) return false;
          return (m.riskTier || m.riskProfile || "Moderate") === tierFilter;
        });

      if (!matchesTier) return;

      const matchesQuery =
        !q ||
        members.some(
          (m) =>
            m.name?.toLowerCase().includes(q) ||
            m.pan?.toLowerCase().includes(q)
        );

      if (!matchesQuery) return;

      const nonHeadMatched =
        Boolean(q) &&
        members.some(
          (m) =>
            m._id !== head._id &&
            (m.name?.toLowerCase().includes(q) ||
              m.pan?.toLowerCase().includes(q))
        );

      result.push({
        key,
        head,
        members,
        assessedCount,
        shouldAutoExpand: nonHeadMatched
      });
    });

    result.sort((a, b) =>
      (a.head?.name || "").localeCompare(b.head?.name || "")
    );
    return result;
  }, [clients, searchQuery, statusFilter, tierFilter]);

  const totalRecords = filteredFamilies.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / recordsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const indexOfFirstRecord = (safePage - 1) * recordsPerPage;
  const indexOfLastRecord = indexOfFirstRecord + recordsPerPage;
  const currentRecords = filteredFamilies.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-200 w-full min-w-0">
      {/* Filter Toolbar (matching DirectoryFilters clean unboxed look) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 lg:max-w-md min-w-0">
          <Search
            size={15}
            className="text-sky-600 dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client or family member by name or PAN..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] text-xs font-medium text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Pills */}
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#16161A] p-0.5 border border-slate-200 dark:border-white/[0.08]">
            {[
              { id: "all", label: `All (${summary.total})` },
              { id: "assessed", label: `Assessed (${summary.assessed})` },
              { id: "pending", label: `Pending (${summary.pending})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-white dark:bg-[#222228] text-sky-700 dark:text-sky-300 shadow-2xs"
                    : "text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Risk Profile Select */}
          <div className="relative">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="appearance-none bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.12] rounded-lg px-3 py-1.5 pr-8 text-xs font-semibold text-slate-700 dark:text-zinc-200 outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Risk Profiles</option>
              <option value="Conservative">Conservative</option>
              <option value="Moderately Conservative">Moderately Conservative</option>
              <option value="Moderate">Moderate</option>
              <option value="Growth">Growth</option>
              <option value="Aggressive">Aggressive</option>
            </select>
            <ChevronDown
              size={13}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Unified Client Table Container (matching ClientTableContainer.jsx) */}
      <div className="w-full md:bg-white md:dark:bg-gradient-to-b md:dark:from-[#1A1A1F] md:dark:to-[#121215] md:border md:border-slate-200 md:dark:border-white/[0.11] rounded-lg overflow-hidden flex flex-col gap-2.5 md:gap-0 shadow-2xs">
        {/* Mobile Cards (< md) */}
        <div className="md:hidden flex flex-col gap-2 w-full">
          {currentRecords.map((family) => {
            const head = family.head;
            const assessed = isClientAssessed(head);
            const tier = head.riskTier || head.riskProfile || "Moderate";
            const tierClass =
              TIER_STYLES[tier] ||
              "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/[0.06] dark:text-zinc-300";

            return (
              <div
                key={`mob-${family.key}`}
                className="p-3 rounded-lg bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.1] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 truncate">
                      {head.name}
                    </p>
                    <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
                      {head.pan || "NO PAN"} •{" "}
                      {family.members.length > 1
                        ? `${family.members.length} Members (${family.assessedCount}/${family.members.length} done)`
                        : "Individual"}
                    </p>
                  </div>
                  {assessed ? (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 ${tierClass}`}
                    >
                      {tier}
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-amber-600 shrink-0">
                      Pending
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-white/[0.06] text-[11px]">
                  <span className="font-mono text-slate-500 dark:text-zinc-400">
                    {assessed
                      ? `Score: ${head.riskScore ?? "--"}/100 • ${formatDate(head.riskAssessedAt)}`
                      : "Not assessed yet"}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectClientForAssessment?.(head)}
                    className="font-semibold text-sky-600 dark:text-sky-400 cursor-pointer"
                  >
                    {assessed ? "Reassess →" : "Assess →"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block w-full overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse min-w-full">
            <thead className="bg-slate-50/90 dark:bg-white/[0.025] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400 border-b border-slate-200 dark:border-white/[0.08]">
              <tr>
                <th className="px-4 py-3 font-semibold text-xs">
                  Client / Family Name
                </th>
                <th className="px-4 py-3 font-semibold text-xs">Risk Status</th>
                <th className="px-4 py-3 font-semibold text-xs">Risk Profile</th>
                <th className="px-4 py-3 font-semibold text-xs">Score</th>
                <th className="px-4 py-3 font-semibold text-xs">Assessed On</th>
                <th className="px-4 py-3 font-semibold text-xs text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {currentRecords.map((family, index) => (
                <FamilyRiskRow
                  key={family.key}
                  family={family}
                  index={index}
                  onSelectClientForAssessment={onSelectClientForAssessment}
                  onViewClientReport={onViewClientReport}
                />
              ))}

              {currentRecords.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-8 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="p-3 rounded-md bg-slate-50 dark:bg-[#16161A] border border-slate-200/80 dark:border-white/[0.08] text-slate-400 dark:text-zinc-400 mb-3">
                        <Users size={24} strokeWidth={1.75} />
                      </div>
                      <p className="text-xs font-semibold text-slate-600 dark:text-zinc-200">
                        No matching clients found
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 mt-1">
                        Try clearing your search or switching risk filters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer (matching ClientTableContainer.jsx) */}
        <div className="flex flex-col sm:flex-row justify-between items-center px-3.5 sm:px-4 py-2.5 sm:py-3 bg-white dark:bg-[#16161A] md:bg-slate-50/90 md:dark:bg-white/[0.025] border border-slate-200 dark:border-white/[0.08] md:border-0 md:border-t rounded-lg md:rounded-none gap-2.5 mt-auto">
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                <span className="font-semibold font-mono text-slate-900 dark:text-zinc-100">
                  {totalRecords > 0 ? indexOfFirstRecord + 1 : 0}
                </span>
                –
                <span className="font-semibold font-mono text-slate-900 dark:text-zinc-100">
                  {Math.min(indexOfLastRecord, totalRecords)}
                </span>{" "}
                of{" "}
                <span className="font-semibold font-mono text-slate-900 dark:text-zinc-100">
                  {totalRecords}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                Show:
              </span>
              <div className="relative">
                <select
                  value={recordsPerPage}
                  onChange={(e) => {
                    setRecordsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] rounded-md px-2.5 py-1 pr-7 text-xs font-semibold font-mono text-slate-800 dark:text-zinc-100 outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value={10}>10</option>
                  <option value={30}>30</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                  <ChevronDown size={12} strokeWidth={2.2} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className="px-3 py-1.5 text-xs font-semibold rounded-md border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#16161A] hover:border-slate-300 text-slate-700 dark:text-zinc-300 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <div className="flex items-center px-3 py-1.5 bg-white dark:bg-[#09090B] rounded-md border border-slate-200 dark:border-white/[0.08] font-mono text-xs font-semibold text-slate-700 dark:text-zinc-200">
              Page {safePage} of {totalPages}
            </div>

            <button
              type="button"
              disabled={indexOfLastRecord >= totalRecords}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-md disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientRiskDirectory;
