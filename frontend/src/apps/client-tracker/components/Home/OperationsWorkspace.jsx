import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Check,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Briefcase,
  Activity,
  ListTodo,
} from "lucide-react";
import {
  SectionHeader,
  toTitleCase,
  getInitials,
  formatAUM,
  getSubmissionStatusMeta,
  getChannelMeta,
  getFollowUpDateMeta,
  getTaskStatusMeta,
} from "./homeUtils";

const OperationsWorkspace = ({
  isLoading,
  stats,
  submissionStats,
  interactions,
  followUps,
  overdueCount,
  activeTasks,
  inProgressCount,
  onOpenInteraction,
  onOpenSubmission,
  onCompleteFollowUp,
}) => {
  const navigate = useNavigate();
  const [activityFilter, setActivityFilter] = useState("All");

  const filteredInteractions = useMemo(
    () =>
      activityFilter === "All"
        ? interactions
        : interactions.filter((i) => i.type === activityFilter),
    [interactions, activityFilter]
  );

  return (
    <div className="w-[66%] bg-white dark:bg-[#0D1017] px-10 py-8 space-y-8 border-r border-slate-200/90 dark:border-white/[0.08]">
      {/* Balanced 4-Metric KPI Strip */}
      <section className="grid grid-cols-4 gap-3.5">
        <div
          onClick={() => navigate("/tasks")}
          className="group p-4 rounded-[4px] border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#121620] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Submissions
            </span>
            <Briefcase size={14} className="text-sky-600 dark:text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2.5">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {submissionStats.count}
            </span>
            {submissionStats.totalAmount > 0 && (
              <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                {formatAUM(submissionStats.totalAmount)}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Active orders in flight
          </p>
        </div>

        <div
          onClick={onOpenInteraction}
          className="group p-4 rounded-[4px] border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#121620] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Touchpoints
            </span>
            <Activity
              size={14}
              className="text-emerald-600 dark:text-emerald-400"
            />
          </div>
          <div className="flex items-baseline gap-2 mt-2.5">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {stats.totalInteractions.toLocaleString("en-IN")}
            </span>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              +{interactions.length} recent
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Click to log new call
          </p>
        </div>

        <div className="p-4 rounded-[4px] border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#121620] shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Follow-Ups
            </span>
            <Clock size={14} className="text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2 mt-2.5">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {followUps.length}
            </span>
            {overdueCount > 0 ? (
              <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                {overdueCount} overdue
              </span>
            ) : (
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                On schedule
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 truncate">
            {followUps.length > 0
              ? `Next: ${toTitleCase(followUps[0]?.client?.name) || "Client"}`
              : "All caught up"}
          </p>
        </div>

        <div
          onClick={() => navigate("/tasks")}
          className="group p-4 rounded-[4px] border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#121620] shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Open Tasks
            </span>
            <ListTodo
              size={14}
              className="text-indigo-600 dark:text-indigo-400"
            />
          </div>
          <div className="flex items-baseline gap-2 mt-2.5">
            <span className="font-mono tabular-nums text-2xl font-bold text-slate-900 dark:text-white">
              {activeTasks.length}
            </span>
            <span className="font-mono text-[11px] text-indigo-700 dark:text-indigo-300">
              {inProgressCount} active
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Operations taskboard
          </p>
        </div>
      </section>

      {/* PRIORITY ROW: Active Submissions & Recent Activity */}
      <div className="grid grid-cols-12 gap-9 items-start">
        {/* Active Submissions */}
        <section className="col-span-6 space-y-1">
          <SectionHeader
            title="Active Submissions"
            meta={
              submissionStats.totalAmount > 0
                ? `${submissionStats.count} · ${formatAUM(
                    submissionStats.totalAmount
                  )}`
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
              {submissionStats.recent.slice(0, 5).map((sub) => {
                const name =
                  toTitleCase(sub.client?.name || sub.clientName) ||
                  "Client Submission";
                const clientId =
                  sub.client?._id ||
                  (typeof sub.client === "string" ? sub.client : null);
                const statusMeta = getSubmissionStatusMeta(sub.status);

                return (
                  <div
                    key={sub._id}
                    onClick={() => navigate("/tasks")}
                    className="group flex items-center justify-between gap-3 py-3 border-l-2 border-l-transparent hover:border-l-sky-600 hover:bg-slate-50/90 dark:hover:bg-white/[0.025] px-2.5 -mx-2.5 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[3px] bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-[10px] font-bold text-slate-700 dark:text-slate-200 shrink-0 group-hover:border-sky-300 dark:group-hover:border-sky-500/40 transition-colors">
                        {getInitials(name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors truncate">
                            {name}
                          </span>
                          {clientId && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/client/${clientId}`);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 rounded-[2px] text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-opacity cursor-pointer shrink-0"
                              title="Open client profile"
                            >
                              <ArrowUpRight size={12} />
                            </button>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                          {sub.schemeName || sub.type || "Transaction"}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span className="font-mono tabular-nums text-[13px] font-bold text-slate-900 dark:text-white">
                        {sub.amount > 0
                          ? `₹${Number(sub.amount).toLocaleString("en-IN")}`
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

        {/* Recent Client Activity */}
        <section className="col-span-6 space-y-1">
          <SectionHeader
            title="Recent Client Activity"
            meta={`${stats.totalInteractions.toLocaleString("en-IN")} total`}
          />

          <div>
            <div className="flex items-center gap-4 py-2.5 border-b border-slate-100 dark:border-white/[0.06] overflow-x-auto no-scrollbar">
              {["All", "In-Person", "Call", "WhatsApp", "Email"].map((type) => (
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
              ))}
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
                {filteredInteractions.slice(0, 5).map((item) => {
                  const channel = getChannelMeta(item.type);
                  const clientId =
                    item.client?._id ||
                    (typeof item.client === "string" ? item.client : null);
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
                          <span className="text-[13px] font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors truncate">
                            {toTitleCase(item.client?.name) || "Unknown Client"}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400 shrink-0">
                            {item.type}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">
                          {new Date(item.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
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
      </div>

      {/* SECONDARY ROW: Pending Follow-Ups & Open Tasks */}
      <div className="grid grid-cols-12 gap-9 items-start pt-6 border-t border-slate-200/80 dark:border-white/[0.08]">
        {/* Pending Follow-Ups */}
        <section className="col-span-6 space-y-1">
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
              {followUps.slice(0, 5).map((item) => {
                const clientName =
                  toTitleCase(item.client?.name) || "Unknown Client";
                const clientId =
                  item.client?._id ||
                  (typeof item.client === "string" ? item.client : null);
                const dateMeta = getFollowUpDateMeta(item.followUpDate);

                return (
                  <div
                    key={item._id}
                    onClick={() => clientId && navigate(`/client/${clientId}`)}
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
                      onClick={(e) => onCompleteFollowUp(e, item._id)}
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

        {/* Open Operations Tasks */}
        <section className="col-span-6 space-y-1">
          <SectionHeader
            title="Open Operations Tasks"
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
              {activeTasks.slice(0, 5).map((task) => {
                const meta = getTaskStatusMeta(task.status);
                return (
                  <div
                    key={task._id}
                    onClick={() => navigate("/tasks")}
                    className="flex items-center justify-between gap-3 py-3 border-l-2 border-l-transparent hover:border-l-indigo-500 hover:bg-slate-50/90 dark:hover:bg-white/[0.025] px-2.5 -mx-2.5 transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`w-1.5 h-1.5 shrink-0 ${meta.dot}`} />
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
      </div>
    </div>
  );
};

export default OperationsWorkspace;