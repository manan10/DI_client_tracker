import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import {
  Plus,
  MessageSquarePlus,
  FilePlus2,
  ListTodo,
  Check,
  ArrowUpRight,
  Clock,
  X,
  CheckCircle2,
  Briefcase,
  Activity,
  ChevronRight,
  PieChart,
} from "lucide-react";
import {
  SectionHeader,
  toTitleCase,
  getInitials,
  formatAUM,
  TIER_STYLES,
  getSubmissionStatusMeta,
  getChannelMeta,
  getFollowUpDateMeta,
  getTaskStatusMeta,
} from "./homeUtils";

const MobileWorkspace = ({
  isLoading,
  stats,
  wealthInsights,
  submissionStats,
  interactions,
  followUps,
  overdueCount,
  activeTasks,
  quickLinks,
  onOpenInteraction,
  onOpenSubmission,
  onOpenTask,
  onCompleteFollowUp,
  onQuickLogForClient,
}) => {
  const navigate = useNavigate();
  const [mobileTab, setMobileTab] = useState("orders");
  const [activityFilter, setActivityFilter] = useState("All");
  const [mobileInspectItem, setMobileInspectItem] = useState(null);

  const filteredInteractions = useMemo(
    () =>
      activityFilter === "All"
        ? interactions
        : interactions.filter((i) => i.type === activityFilter),
    [interactions, activityFilter]
  );

  const mobileTabs = [
    {
      id: "orders",
      label: "Orders",
      count: submissionStats.count,
      icon: Briefcase,
    },
    {
      id: "followups",
      label: "Due",
      count: followUps.length,
      alert: overdueCount > 0,
      icon: Clock,
    },
    {
      id: "activity",
      label: "Activity",
      count: null,
      icon: Activity,
    },
    {
      id: "tasks",
      label: "Tasks",
      count: activeTasks.length,
      icon: ListTodo,
    },
    {
      id: "book",
      label: "Book",
      count: null,
      icon: PieChart,
    },
  ];

  return (
    <>
      <div className="lg:hidden px-4 sm:px-6 pt-5 pb-28 space-y-4">
        {/* 1. Managed Book & Operational Summary Card */}
        <div className="bg-[#F6F8FA] dark:bg-[#121620] border border-slate-200/90 dark:border-white/[0.08] rounded-[4px] p-4 space-y-3.5 shadow-2xs">
          <div
            onClick={() => navigate("/directory")}
            className="flex items-start justify-between gap-3 cursor-pointer"
          >
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-slate-400 block">
                Total Managed AUM
              </span>
              <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5 block">
                {isLoading ? "—" : formatAUM(stats.totalAUM)}
              </span>
            </div>

            <div className="text-right">
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                Directory <ArrowUpRight size={12} />
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                {stats.totalFamilies}F · {stats.totalClients}C
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] divide-x divide-slate-200/80 dark:divide-white/[0.08] text-center">
            <div className="pr-2">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white block">
                {formatAUM(wealthInsights.avgFamilyAUM)}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Avg / Family
              </span>
            </div>
            <div className="px-2">
              <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400 block">
                {submissionStats.totalAmount > 0
                  ? formatAUM(submissionStats.totalAmount)
                  : `${submissionStats.count}`}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Pipeline ({submissionStats.count})
              </span>
            </div>
            <div className="pl-2">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white block">
                {stats.totalInteractions.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Touchpoints
              </span>
            </div>
          </div>
        </div>

        {/* 2. Primary Thumb-Reach Action Bar (3 Balanced Triggers) */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onOpenInteraction}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-xs font-semibold shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <MessageSquarePlus size={14} strokeWidth={2.2} />
            <span>Log Call</span>
          </button>

          <button
            type="button"
            onClick={onOpenSubmission}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#141821] text-slate-800 dark:text-slate-100 text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer"
          >
            <FilePlus2
              size={14}
              className="text-sky-700 dark:text-sky-400 shrink-0"
            />
            <span>Submission</span>
          </button>

          <button
            type="button"
            onClick={onOpenTask}
            className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] border border-slate-200/90 dark:border-white/[0.1] bg-white dark:bg-[#141821] text-slate-800 dark:text-slate-100 text-xs font-semibold active:scale-[0.98] transition-all cursor-pointer"
          >
            <ListTodo
              size={14}
              className="text-indigo-600 dark:text-indigo-400 shrink-0"
            />
            <span>Task</span>
          </button>
        </div>

        {/* 3. Zero-Scroll Equal-Width 5-Tab Segmented Switcher */}
        <div className="space-y-4 pt-1">
          <div className="grid grid-cols-5 gap-1 p-1 rounded-[4px] bg-slate-100 dark:bg-[#121620] border border-slate-200/80 dark:border-white/[0.08]">
            {mobileTabs.map((t) => {
              const Icon = t.icon;
              const isActive = mobileTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setMobileTab(t.id)}
                  className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-[3px] transition-all cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-[#1B2230] text-slate-900 dark:text-white shadow-2xs border border-slate-200/70 dark:border-white/[0.1]"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent"
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <Icon
                      size={14}
                      strokeWidth={isActive ? 2.3 : 1.9}
                      className={
                        isActive
                          ? "text-sky-700 dark:text-sky-400"
                          : "text-slate-400"
                      }
                    />
                    {t.alert && (
                      <span className="absolute -top-0.5 -right-1.5 w-1.5 h-1.5 rounded-full bg-rose-500" />
                    )}
                  </div>
                  <span className="text-[10px] font-semibold mt-1 leading-none truncate max-w-full">
                    {t.label}
                  </span>
                  {t.count !== null && (
                    <span
                      className={`font-mono text-[9px] mt-0.5 leading-none ${
                        t.alert
                          ? "text-rose-600 dark:text-rose-400 font-bold"
                          : isActive
                          ? "text-sky-700 dark:text-sky-400 font-semibold"
                          : "text-slate-400"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Tab Workspace */}
          <div>
            {mobileTab === "orders" && (
              <section>
                <SectionHeader
                  title="Active Submissions"
                  meta={
                    submissionStats.totalAmount > 0
                      ? formatAUM(submissionStats.totalAmount)
                      : `${submissionStats.count}`
                  }
                  actionLabel="Operations"
                  onAction={() => navigate("/tasks")}
                />
                {isLoading ? (
                  <div className="py-4 space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-12 bg-slate-100 dark:bg-white/[0.04] animate-pulse"
                      />
                    ))}
                  </div>
                ) : submissionStats.recent.length === 0 ? (
                  <div className="py-8 flex items-center justify-between text-xs text-slate-400">
                    <span>No active submissions in pipeline.</span>
                    <button
                      type="button"
                      onClick={onOpenSubmission}
                      className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      <Plus size={13} />
                      New Submission
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {submissionStats.recent.slice(0, 6).map((sub) => {
                      const name =
                        toTitleCase(sub.client?.name || sub.clientName) ||
                        "Client Submission";
                      const statusMeta = getSubmissionStatusMeta(sub.status);
                      return (
                        <div
                          key={sub._id}
                          onClick={() => navigate("/tasks")}
                          className="group flex items-center justify-between gap-3 py-3 border-l-2 border-l-transparent hover:border-l-sky-600 hover:bg-slate-50/90 dark:hover:bg-white/[0.025] px-2.5 -mx-2.5 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-[3px] bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0">
                              {getInitials(name)}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[13px] font-semibold text-slate-900 dark:text-white block truncate">
                                {name}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                                {sub.schemeName || sub.type || "Transaction"}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0 flex flex-col items-end gap-1">
                            <span className="font-mono tabular-nums text-[13px] font-bold text-slate-900 dark:text-white">
                              {sub.amount > 0
                                ? `₹${Number(sub.amount).toLocaleString(
                                    "en-IN"
                                  )}`
                                : sub.type || "Order"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-[2px] border font-mono text-[9px] font-semibold uppercase ${statusMeta.badge}`}
                            >
                              <span className={`w-1 h-1 ${statusMeta.dot}`} />
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {mobileTab === "followups" && (
              <section>
                <SectionHeader
                  title="Pending Follow-Ups"
                  meta={`${followUps.length} due`}
                />
                {isLoading ? (
                  <div className="py-4 space-y-2.5">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="h-12 bg-slate-100 dark:bg-white/[0.04] animate-pulse"
                      />
                    ))}
                  </div>
                ) : followUps.length === 0 ? (
                  <div className="py-8 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <CheckCircle2
                      size={15}
                      className="text-emerald-600 dark:text-emerald-400 shrink-0"
                    />
                    <span>All follow-ups cleared.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {followUps.slice(0, 6).map((item) => {
                      const clientName =
                        toTitleCase(item.client?.name) || "Unknown Client";
                      const clientId =
                        item.client?._id ||
                        (typeof item.client === "string" ? item.client : null);
                      const dateMeta = getFollowUpDateMeta(item.followUpDate);

                      return (
                        <div
                          key={item._id}
                          onClick={() =>
                            setMobileInspectItem({
                              title: clientName,
                              date: item.followUpDate,
                              summary: item.summary || "Scheduled follow-up",
                              id: item._id,
                              clientId,
                            })
                          }
                          className="group flex items-start justify-between gap-3 py-3 border-l-2 border-l-transparent hover:border-l-amber-500 hover:bg-slate-50/90 dark:hover:bg-white/[0.025] px-2.5 -mx-2.5 transition-all cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                                {clientName}
                              </span>
                              <span
                                className={`font-mono text-[10px] font-semibold px-1.5 py-0.2 rounded-[2px] border ${
                                  dateMeta.tone === "overdue"
                                    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                                    : dateMeta.tone === "today"
                                    ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                                    : "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300"
                                }`}
                              >
                                {dateMeta.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                              {item.summary || "Scheduled follow-up"}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              onCompleteFollowUp(e, item._id);
                              setMobileInspectItem(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#161B24] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors shrink-0 cursor-pointer"
                            title="Mark complete"
                          >
                            <Check size={12} strokeWidth={2.4} />
                            <span>Done</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {mobileTab === "activity" && (
              <section>
                <SectionHeader
                  title="Recent Activity"
                  meta={`${stats.totalInteractions.toLocaleString("en-IN")} logs`}
                />
                <div>
                  <div className="flex items-center gap-4 py-2.5 border-b border-slate-100 dark:border-white/[0.06] overflow-x-auto no-scrollbar">
                    {["All", "In-Person", "Call", "WhatsApp", "Email"].map(
                      (type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setActivityFilter(type)}
                          className={`text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                            activityFilter === type
                              ? "text-sky-700 dark:text-sky-400 underline underline-offset-4"
                              : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          }`}
                        >
                          {type}
                        </button>
                      )
                    )}
                  </div>

                  {isLoading ? (
                    <div className="py-4 space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="h-11 bg-slate-100 dark:bg-white/[0.04] animate-pulse"
                        />
                      ))}
                    </div>
                  ) : filteredInteractions.length === 0 ? (
                    <p className="py-8 text-xs text-slate-400">
                      No interactions for this filter.
                    </p>
                  ) : (
                    <div className="relative pl-5 ml-2.5 mt-4 border-l border-slate-200 dark:border-white/[0.1] space-y-4">
                      {filteredInteractions.slice(0, 6).map((item) => {
                        const channel = getChannelMeta(item.type);
                        const clientId =
                          item.client?._id ||
                          (typeof item.client === "string"
                            ? item.client
                            : null);
                        return (
                          <div
                            key={item._id}
                            onClick={() =>
                              clientId && navigate(`/client/${clientId}`)
                            }
                            className="relative group cursor-pointer"
                          >
                            <span
                              className={`absolute -left-[29px] top-0.5 w-5 h-5 rounded-[3px] border flex items-center justify-center ${channel.nodeCls}`}
                            >
                              {channel.icon}
                            </span>

                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">
                                  {toTitleCase(item.client?.name) ||
                                    "Unknown Client"}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400 shrink-0">
                                  {item.type}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                {new Date(item.date).toLocaleDateString(
                                  "en-IN",
                                  { day: "2-digit", month: "short" }
                                )}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mt-0.5">
                              {item.summary}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            )}

            {mobileTab === "tasks" && (
              <section>
                <SectionHeader
                  title="Open Tasks"
                  meta={`${activeTasks.length}`}
                  actionLabel="Taskboard"
                  onAction={() => navigate("/tasks")}
                />
                {activeTasks.length === 0 ? (
                  <p className="py-8 text-xs text-slate-400">
                    No open operations tasks.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {activeTasks.slice(0, 6).map((task) => {
                      const meta = getTaskStatusMeta(task.status);
                      return (
                        <div
                          key={task._id}
                          onClick={() => navigate("/tasks")}
                          className="flex items-center justify-between gap-3 py-3 border-l-2 border-l-transparent hover:border-l-indigo-500 hover:bg-slate-50/90 dark:hover:bg-white/[0.025] px-2.5 -mx-2.5 transition-all cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-1.5 h-1.5 shrink-0 ${meta.dot}`}
                            />
                            <div className="min-w-0">
                              <span className="text-[13px] font-semibold text-slate-900 dark:text-white block truncate">
                                {task.title}
                              </span>
                              <span className="text-[11px] text-slate-400 block truncate mt-0.5">
                                {task.client?.name
                                  ? toTitleCase(task.client.name)
                                  : "Internal Operations"}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] border shrink-0 ${meta.pill}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {mobileTab === "book" && (
              <div className="space-y-6">
                {wealthInsights.totalTiered > 0 && (
                  <section className="space-y-2">
                    <SectionHeader
                      title="AUM by Tier"
                      meta={`${wealthInsights.totalTiered} accounts`}
                    />
                    <div className="w-full" style={{ height: 115 }}>
                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                        minWidth={0}
                      >
                        <BarChart
                          data={wealthInsights.tierChartData}
                          margin={{ top: 6, right: 4, left: -24, bottom: 0 }}
                          barSize={22}
                        >
                          <XAxis
                            dataKey="tier"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 10,
                              fill: "#64748b",
                              fontFamily: "monospace",
                            }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fontSize: 9,
                              fill: "#94a3b8",
                              fontFamily: "monospace",
                            }}
                            tickFormatter={(v) => `${v}Cr`}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(148,163,184,0.1)" }}
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0].payload;
                              return (
                                <div className="bg-slate-900 text-white px-2.5 py-1.5 border border-slate-700 rounded-[2px] text-[11px] shadow-md">
                                  <div className="font-semibold">{d.tier}</div>
                                  <div className="font-mono text-sky-300">
                                    {formatAUM(d.rawAum)} · {d.clients} clients
                                  </div>
                                </div>
                              );
                            }}
                          />
                          <Bar dataKey="aumCr" radius={[2, 2, 0, 0]}>
                            {wealthInsights.tierChartData.map((entry) => (
                              <Cell key={entry.tier} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                )}

                <section>
                  <SectionHeader
                    title="Key Accounts"
                    meta="Top 6"
                    actionLabel="Directory"
                    onAction={() => navigate("/directory")}
                  />
                  {wealthInsights.topClients.length === 0 ? (
                    <p className="py-6 text-xs text-slate-400">
                      No client AUM data available.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                      {wealthInsights.topClients.map((client) => {
                        const tier =
                          TIER_STYLES[client.category] || TIER_STYLES.Silver;
                        const relPct = Math.max(
                          6,
                          Math.round(
                            ((client.aum || 0) / wealthInsights.maxClientAUM) *
                              100
                          )
                        );
                        return (
                          <div
                            key={client._id}
                            onClick={() => navigate(`/client/${client._id}`)}
                            className="flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-7 h-7 rounded-[2px] border flex items-center justify-center text-[10px] font-semibold shrink-0 ${tier.avatar}`}
                              >
                                {getInitials(client.name)}
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs font-semibold text-slate-900 dark:text-white block truncate">
                                  {toTitleCase(client.name)}
                                </span>
                                <span className="font-mono text-[10px] text-slate-400 block truncate">
                                  {client.pan || client.category}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <div className="text-right">
                                <span className="font-mono tabular-nums text-xs font-semibold text-slate-900 dark:text-white block">
                                  {formatAUM(client.aum)}
                                </span>
                                <div className="w-14 h-[2px] bg-slate-200/80 dark:bg-white/[0.08] mt-1 ml-auto">
                                  <div
                                    className={`h-full ${tier.bar}`}
                                    style={{ width: `${relPct}%` }}
                                  />
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => onQuickLogForClient(e, client)}
                                className="p-1 rounded-[2px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#161B24] text-slate-500"
                              >
                                <MessageSquarePlus size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="space-y-2.5">
                  <SectionHeader title="Desk Modules" />
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    {quickLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={item.onClick}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[3px] border border-slate-200/90 dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-[#121620] text-xs font-medium text-slate-700 dark:text-slate-200 text-left active:scale-[0.98] transition-transform cursor-pointer"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Icon
                              size={13}
                              className="text-sky-700 dark:text-sky-400 shrink-0"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ChevronRight
                            size={12}
                            className="text-slate-400 shrink-0"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Follow-Up Bottom Sheet */}
      {mobileInspectItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 lg:hidden">
          <div
            className="fixed inset-0"
            onClick={() => setMobileInspectItem(null)}
          />
          <div className="relative z-10 w-full bg-white dark:bg-[#121620] border-t border-slate-200 dark:border-white/[0.1] p-5 pb-8 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono text-amber-700 dark:text-amber-300">
                  Follow-up ·{" "}
                  {new Date(mobileInspectItem.date).toLocaleDateString(
                    "en-IN",
                    { day: "2-digit", month: "short", year: "numeric" }
                  )}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {mobileInspectItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileInspectItem(null)}
                className="p-1.5 rounded-[2px] bg-slate-100 dark:bg-white/[0.06] text-slate-500"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-white/[0.03] p-3.5 rounded-[2px] border border-slate-200/80 dark:border-white/[0.06]">
              {mobileInspectItem.summary}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileInspectItem.clientId && (
                <button
                  type="button"
                  onClick={() => {
                    const id = mobileInspectItem.clientId;
                    setMobileInspectItem(null);
                    navigate(`/client/${id}`);
                  }}
                  className="py-2.5 px-4 rounded-[3px] bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white text-xs font-semibold"
                >
                  Open Client
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  onCompleteFollowUp(e, mobileInspectItem.id);
                  setMobileInspectItem(null);
                }}
                className="py-2.5 px-4 rounded-[3px] bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Check size={14} strokeWidth={2.4} />
                <span>Mark Done</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileWorkspace;