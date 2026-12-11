import React from "react";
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
import { ArrowUpRight, MessageSquarePlus } from "lucide-react";
import {
  SectionHeader,
  toTitleCase,
  getInitials,
  formatAUM,
  TIER_STYLES,
} from "./homeUtils";

const BookOverviewRail = ({
  isLoading,
  stats,
  wealthInsights,
  onQuickLogForClient,
}) => {
  const navigate = useNavigate();

  return (
    <aside className="w-[34%] bg-[#F6F8FA] dark:bg-[#121620] px-8 py-8 space-y-7">
      {/* Managed Book Summary */}
      <section className="p-5 rounded-[4px] bg-white dark:bg-[#161B26] border border-slate-200/90 dark:border-white/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
        <div
          onClick={() => navigate("/directory")}
          className="flex items-start justify-between gap-3 cursor-pointer group"
        >
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400">
              Total Managed AUM
            </span>
            <p className="font-mono tabular-nums text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
              {isLoading ? "—" : formatAUM(stats.totalAUM)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400 mt-1">
            Directory <ArrowUpRight size={12} />
          </span>
        </div>

        <div className="grid grid-cols-3 pt-3 border-t border-slate-100 dark:border-white/[0.06] text-xs">
          <div>
            <span className="font-mono font-bold text-slate-900 dark:text-white block">
              {stats.totalFamilies.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-slate-400">Families</span>
          </div>
          <div>
            <span className="font-mono font-bold text-slate-900 dark:text-white block">
              {stats.totalClients.toLocaleString("en-IN")}
            </span>
            <span className="text-[10px] text-slate-400">Clients</span>
          </div>
          <div>
            <span className="font-mono font-bold text-sky-700 dark:text-sky-400 block">
              {formatAUM(wealthInsights.avgFamilyAUM)}
            </span>
            <span className="text-[10px] text-slate-400">Avg / Family</span>
          </div>
        </div>
      </section>

      {/* AUM by Tier Chart */}
      {wealthInsights.totalTiered > 0 && (
        <section className="space-y-2 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
          <SectionHeader
            title="AUM by Tier"
            meta={`${wealthInsights.totalTiered} accounts`}
          />
          <div className="w-full" style={{ height: 118 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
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

      {/* Key Accounts */}
      <section className="space-y-1">
        <SectionHeader
          title="Key Accounts"
          meta="Top 6"
          actionLabel="View all"
          onAction={() => navigate("/directory")}
        />

        {isLoading ? (
          <div className="py-4 space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-10 bg-slate-200/60 dark:bg-white/[0.04] animate-pulse"
              />
            ))}
          </div>
        ) : wealthInsights.topClients.length === 0 ? (
          <p className="py-6 text-xs text-slate-400">
            No client AUM data available.
          </p>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {wealthInsights.topClients.map((client) => {
              const tier = TIER_STYLES[client.category] || TIER_STYLES.Silver;
              const relPct = Math.max(
                6,
                Math.round(
                  ((client.aum || 0) / wealthInsights.maxClientAUM) * 100
                )
              );
              return (
                <div
                  key={client._id}
                  onClick={() => navigate(`/client/${client._id}`)}
                  className="group flex items-center justify-between gap-3 py-2.5 hover:bg-white/80 dark:hover:bg-white/[0.03] px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-[2px] border flex items-center justify-center text-[10px] font-semibold shrink-0 ${tier.avatar}`}
                    >
                      {getInitials(client.name)}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors block truncate">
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
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-[2px] border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#161B24] text-slate-500 hover:text-sky-700 dark:hover:text-sky-400 transition-all cursor-pointer"
                      title={`Log interaction for ${toTitleCase(client.name)}`}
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
    </aside>
  );
};

export default BookOverviewRail;