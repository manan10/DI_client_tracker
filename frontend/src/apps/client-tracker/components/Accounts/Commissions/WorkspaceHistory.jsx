import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  History,
  RefreshCw,
  FileSpreadsheet,
} from "lucide-react";
import { toast } from "sonner";
import HistoryRow from "./HistoryRow";
import { useApi } from "../../../../../shared/hooks/useApi";

const WorkspaceHistory = ({ arnId, fiscalYear }) => {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { request, loading: apiLoading } = useApi();
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!arnId) return;
    setIsSyncing(true);
    try {
      const json = await request(
        `/commissions/history/${arnId}?fiscalYear=${fiscalYear}`,
      );
      setHistory(json.success ? json.data : []);
    } catch (err) {
      if (err.response?.status === 404) setHistory([]);
      else toast.error("Failed to load history entries");
    } finally {
      setIsSyncing(false);
    }
  }, [arnId, fiscalYear, request]);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      if (active) await fetchHistory();
    };
    loadData();
    return () => {
      active = false;
    };
  }, [fetchHistory]);

  const filteredHistory = history.filter((item) =>
    item.accountingMonth?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const isLoading = isSyncing || apiLoading;

  if (isLoading && history.length === 0) {
    return (
      <div className="space-y-3 mt-4">
        <div className="h-10 bg-slate-100 dark:bg-[#16161A] rounded-lg animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="animate-pulse h-14 bg-slate-50 dark:bg-[#111114] rounded-lg border border-slate-200/80 dark:border-white/[0.08]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      {/* 1. Header & Search Toolstrip */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <History size={16} strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="sora-font text-xs sm:text-sm font-bold text-slate-900 dark:text-zinc-100">
                Monthly{" "}
                <span className="font-normal text-sky-600 dark:text-sky-300">
                  History
                </span>
              </h4>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-[#16161A] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.09]">
                FY {fiscalYear}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
              {filteredHistory.length} saved{" "}
              {filteredHistory.length === 1 ? "month" : "months"}
            </p>
          </div>
        </div>

        {/* Search Field & Refresh */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              size={14}
            />
            <input
              type="text"
              placeholder="Search month (YYYY-MM)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50/80 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg py-2 pl-9 pr-3 text-xs font-mono text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400 transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={fetchHistory}
            disabled={isLoading}
            className="p-2 rounded-lg bg-slate-50 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:bg-[#1D1D23] dark:hover:border-white/[0.18] text-slate-500 dark:text-zinc-300 hover:text-sky-600 dark:hover:text-sky-300 transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
            title="Refresh History"
          >
            <RefreshCw
              size={15}
              className={isLoading ? "animate-spin text-sky-500" : ""}
            />
          </button>
        </div>
      </div>

      {/* 2. History Table */}
      <div className="bg-white dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] rounded-lg overflow-hidden">
        {filteredHistory.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] flex items-center justify-center text-slate-400 mb-2.5">
              <FileSpreadsheet size={18} />
            </div>
            <p className="text-xs font-bold tracking-tight text-slate-800 dark:text-zinc-200">
              No Records Found
            </p>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm">
              {searchTerm
                ? `No entries match "${searchTerm}" for FY ${fiscalYear}.`
                : `No commission entries logged yet for FY ${fiscalYear}.`}
            </p>
          </div>
        ) : (
          <>
            {/* MOBILE CARD LIST (< lg) */}
            <div className="lg:hidden divide-y divide-slate-100 dark:divide-white/[0.06]">
              {filteredHistory.map((row) => (
                <div key={row._id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 truncate">
                      {row.accountingMonth || "—"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums mt-0.5">
                      {(row.entries || []).length} AMCs •{" "}
                      <span className="text-sky-600 dark:text-sky-400 font-semibold">
                        {row.status || "LOGGED"}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                      ₹
                      {new Intl.NumberFormat("en-IN", {
                        maximumFractionDigits: 0,
                      }).format(Math.round(row.totalAmount || 0))}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* DESKTOP TABLE (lg+) */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-170">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-white/[0.025] border-b border-slate-200 dark:border-white/[0.08] text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    <th className="px-5 py-3.5">Month</th>
                    <th className="px-5 py-3.5 text-center">AMC Breakdown</th>
                    <th className="px-5 py-3.5 text-right">Net Commission</th>
                    <th className="px-5 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
                  {filteredHistory.map((row) => (
                    <HistoryRow
                      key={row._id}
                      row={row}
                      onDeleteSuccess={fetchHistory}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default WorkspaceHistory;