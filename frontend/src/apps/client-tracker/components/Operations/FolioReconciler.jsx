import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Database,
  XCircle,
  Files,
  CheckSquare,
  XSquare,
  Activity,
  KeySquare,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { useApi } from "../../../../shared/hooks/useApi";

const FolioReconciler = () => {
  const { request, loading } = useApi();

  const [camsFile, setCamsFile] = useState(null);
  const [weFiles, setWeFiles] = useState([]);
  const [amcSheetName, setAmcSheetName] = useState("");

  const [missingData, setMissingData] = useState(null);
  const [matchedData, setMatchedData] = useState(null);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState("missing");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handleCamsFileChange = (e) => {
    const file = e.target.files[0];
    if (
      file &&
      (file.name.endsWith(".xlsx") ||
        file.name.endsWith(".xls") ||
        file.name.endsWith(".csv"))
    ) {
      setCamsFile(file);
      clearResults();
    } else {
      toast.error("Please upload a valid Excel or CSV file for CAMS/KARVY.");
    }
  };

  const handleWeFilesChange = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(
      (f) =>
        f.name.endsWith(".xlsx") ||
        f.name.endsWith(".xls") ||
        f.name.endsWith(".csv"),
    );
    if (validFiles.length > 0) {
      setWeFiles(validFiles);
      clearResults();
    }
  };

  const clearResults = () => {
    setMissingData(null);
    setMatchedData(null);
    setStats(null);
    setSearchTerm("");
    setSortConfig({ key: null, direction: "asc" });
    setActiveTab("missing");
  };

  const handleReconcile = async () => {
    if (!camsFile || weFiles.length === 0) {
      toast.error("Please upload files to begin.");
      return;
    }
    if (!amcSheetName.trim()) {
      toast.error("Please specify the target CAMS/KARVY Sheet Name.");
      return;
    }

    const formData = new FormData();
    formData.append("camsFile", camsFile);
    formData.append("amcSheetName", amcSheetName.trim());
    weFiles.forEach((file) => formData.append("wealthEliteFiles", file));

    try {
      const response = await request("/folios/reconcile", "POST", formData);
      setMissingData(response.missingFolios);
      setMatchedData(response.matchedFolios);
      setStats(response.stats);

      if (response.missingFolios.length === 0) {
        toast.success(
          `Perfect Match! ${response.matchedFolios.length} unique folios verified.`,
        );
        setActiveTab("matched");
      } else {
        toast.warning(
          `Identified ${response.missingFolios.length} missing folios.`,
        );
        setActiveTab("missing");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Processing error encountered.");
    }
  };

  const resetTool = () => {
    setCamsFile(null);
    setWeFiles([]);
    setAmcSheetName("");
    clearResults();
  };

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key)
      return <ArrowUpDown className="w-3.5 h-3.5 ml-1 opacity-50" />;
    return sortConfig.direction === "asc" ? (
      <ArrowUp className="w-3.5 h-3.5 ml-1 text-emerald-500" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 ml-1 text-emerald-500" />
    );
  };

  // ==========================================
  // EXPORT ENGINE: SMART FORMATTING (NO HEADERS)
  // ==========================================
  const exportToCamsFormat = () => {
    if (!missingData || missingData.length === 0) {
      toast.error("No missing data to export.");
      return;
    }

    const camsHeaders = stats?.cams?.camsHeaders;
    const camsConstants = stats?.cams?.constants || {};

    if (!camsHeaders || camsHeaders.length === 0) {
      toast.error("Could not retrieve original format headers. Export failed.");
      return;
    }

    const norm = (str) =>
      String(str || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    // Enhanced fuzzy matching to accommodate both CAMS and KARVY template structures
    const colIndexes = {
      folio: camsHeaders.findIndex(
        (h) => norm(h).includes("folio") && !norm(h).includes("portfolio"),
      ),
      name: camsHeaders.findIndex(
        (h) => norm(h).includes("invname") || norm(h).includes("investor"),
      ),
      pan: camsHeaders.findIndex((h) => norm(h).includes("pan")),
      email: camsHeaders.findIndex((h) => norm(h).includes("email")),
      mobile: camsHeaders.findIndex((h) => norm(h).includes("mobile")),
      amcCode: camsHeaders.findIndex(
        (h) => norm(h).includes("amccode") || norm(h).includes("productcode"),
      ),
      amcName: camsHeaders.findIndex(
        (h) => norm(h).includes("amcname") || norm(h) === "fund",
      ),
      brokerCode: camsHeaders.findIndex(
        (h) => norm(h).includes("brokercode") || norm(h).includes("arn"),
      ),
    };

    // Start with an empty array. NO HEADERS ALLOWED.
    const exportData = [];

    missingData.forEach((row) => {
      const newRow = new Array(camsHeaders.length).fill("");

      // Map Dynamic Client Data
      if (colIndexes.folio !== -1)
        newRow[colIndexes.folio] = row.folio !== "-" ? row.folio : "";
      if (colIndexes.name !== -1)
        newRow[colIndexes.name] = row.name !== "-" ? row.name : "";
      if (colIndexes.pan !== -1)
        newRow[colIndexes.pan] = row.pan !== "-" ? row.pan : "";
      if (colIndexes.email !== -1)
        newRow[colIndexes.email] = row.email !== "-" ? row.email : "";
      if (colIndexes.mobile !== -1)
        newRow[colIndexes.mobile] = row.mobile !== "-" ? row.mobile : "";

      // Map Static Template Constants
      if (colIndexes.amcCode !== -1)
        newRow[colIndexes.amcCode] = camsConstants.amcCode || "";
      if (colIndexes.amcName !== -1)
        newRow[colIndexes.amcName] = camsConstants.amcName || "";
      if (colIndexes.brokerCode !== -1)
        newRow[colIndexes.brokerCode] = camsConstants.brokerCode || "";

      exportData.push(newRow);
    });

    // Generate and download the header-less file
    const worksheet = XLSX.utils.aoa_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      amcSheetName || "Missing_Folios",
    );
    XLSX.writeFile(
      workbook,
      `Copy_Ready_Folios_${amcSheetName || "Target"}.xlsx`,
    );

    toast.success(
      "Ready! You can copy the entire file and paste directly at the bottom of your original sheet.",
    );
  };

  const processedTableData = useMemo(() => {
    let rawDataset = activeTab === "missing" ? missingData : matchedData;
    if (!rawDataset) return [];

    if (searchTerm.trim() !== "") {
      const query = searchTerm.toLowerCase().trim();
      rawDataset = rawDataset.filter(
        (item) =>
          String(item.folio).toLowerCase().includes(query) ||
          String(item.name).toLowerCase().includes(query) ||
          String(item.pan).toLowerCase().includes(query) ||
          String(item.email).toLowerCase().includes(query) ||
          String(item.mobile).toLowerCase().includes(query),
      );
    }

    if (sortConfig.key) {
      rawDataset = [...rawDataset].sort((a, b) => {
        const valA = String(a[sortConfig.key] || "").toLowerCase();
        const valB = String(b[sortConfig.key] || "").toLowerCase();
        if (valA < valB) return sortConfig.direction === "asc" ? -1 : 1;
        if (valA > valB) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return rawDataset;
  }, [missingData, matchedData, activeTab, searchTerm, sortConfig]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Layout */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-500/10 rounded-lg">
            <Database className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
              Master Folio Reconciler
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Identify missing folios by checking Combined WE exports against a
              targeted CAMS/KARVY sheet.
            </p>
          </div>
        </div>
        {(camsFile || weFiles.length > 0 || stats) && (
          <button
            onClick={resetTool}
            className="flex items-center space-x-1 text-slate-500 dark:text-zinc-400 hover:text-rose-500 transition-colors"
          >
            <XCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Reset</span>
          </button>
        )}
      </div>

      {/* Target AMC Input */}
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-6 shadow-sm">
        <label className="block text-sm font-semibold text-slate-900 dark:text-zinc-100 mb-2 items-center space-x-2">
          <KeySquare className="w-4 h-4 text-emerald-500" />
          <span>Target Target Sheet Name (AMC)</span>
        </label>
        <input
          type="text"
          value={amcSheetName}
          onChange={(e) => setAmcSheetName(e.target.value)}
          placeholder="e.g. ICICI, HDFC, TATA..."
          className="w-full md:w-1/2 p-3 bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      {/* Upload Zone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${weFiles.length > 0 ? "border-emerald-500 bg-emerald-50 dark:border-emerald-400/35 dark:bg-emerald-400/[0.08]" : "border-slate-300 dark:border-white/[0.11] dark:bg-[#111114] hover:border-emerald-400 dark:hover:border-white/[0.22]"}`}
        >
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            multiple
            onChange={handleWeFilesChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center space-y-3 pointer-events-none">
            {weFiles.length > 0 ? (
              <Files className="w-10 h-10 text-emerald-500" />
            ) : (
              <Upload className="w-10 h-10 text-slate-400 dark:text-zinc-500" />
            )}
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-zinc-100">
                Combined Wealth Elite Data
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                {weFiles.length > 0
                  ? `${weFiles.length} file(s) selected`
                  : "Upload WE exports"}
              </p>
            </div>
          </div>
        </div>

        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${camsFile ? "border-emerald-500 bg-emerald-50 dark:border-emerald-400/35 dark:bg-emerald-400/[0.08]" : "border-slate-300 dark:border-white/[0.11] dark:bg-[#111114] hover:border-emerald-400 dark:hover:border-white/[0.22]"}`}
        >
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleCamsFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center space-y-3 pointer-events-none">
            {camsFile ? (
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            ) : (
              <Upload className="w-10 h-10 text-slate-400 dark:text-zinc-500" />
            )}
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-zinc-100">
                CAMS/KARVY Master Report
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                {camsFile ? camsFile.name : "Upload Master Report"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Run Button Layout */}
      <div className="bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-zinc-400">
          <Activity className="w-4 h-4 text-emerald-500" />
          <span>
            Automatically maps matched PANs to your Client CRM Database to
            enrich email & mobile records.
          </span>
        </div>
        <button
          onClick={handleReconcile}
          disabled={
            !camsFile || weFiles.length === 0 || !amcSheetName.trim() || loading
          }
          className="flex items-center space-x-2 bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 px-6 py-2.5 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50 transition-all justify-center w-full sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing DB Lookup...</span>
            </>
          ) : (
            <>
              <FileSpreadsheet className="w-5 h-5" />
              <span>Run Reconciliation</span>
            </>
          )}
        </button>
      </div>

      {/* Core Statistics & Analytical Data Grids */}
      {stats && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-5">
              <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-4">
                Wealth Elite Configuration Pool
              </h3>
              <div className="space-y-3 max-h-32 overflow-y-auto pr-2">
                {stats.wealthElite.map((f, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-slate-50 dark:bg-[#111114] border border-transparent dark:border-white/[0.08] p-2.5 rounded-lg text-sm"
                  >
                    <span className="font-medium text-slate-700 dark:text-zinc-300 truncate pr-4">
                      {f.fileName}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-300 bg-slate-200 dark:bg-white/[0.04] px-2 py-0.5 rounded">
                      {f.rawRowsParsed} Rows
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.08] flex justify-between text-sm">
                <span className="font-bold text-slate-700 dark:text-zinc-300">
                  Unified WE Unique Count
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.overall.totalWeUniqueCombined} Folios
                </span>
              </div>
            </div>

            <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-4">
                  CAMS/KARVY Target Filter
                </h3>
                <div className="bg-slate-50 dark:bg-[#111114] border border-transparent dark:border-white/[0.08] p-3 rounded-lg text-sm flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-700 dark:text-zinc-300 truncate max-w-xs">
                      {stats.cams.fileName}
                    </p>
                    <p className="text-xs text-rose-500 font-semibold mt-1">
                      Target Sheet: {stats.cams.sheetTargeted}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-300 px-2.5 py-1 rounded">
                    → {stats.cams.uniqueFolios} Unique
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Data Table Shell Component */}
          <div className="border border-slate-200 dark:border-white/[0.11] rounded-xl overflow-hidden bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] shadow-sm dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)]">
            {/* Tab Headers and Search Toolbar Control Section */}
            <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center bg-slate-50 dark:bg-white/[0.025] border-b border-slate-200 dark:border-white/[0.08] p-2 gap-2">
              <div className="flex bg-slate-200/60 dark:bg-[#09090B] rounded-lg p-1 space-x-1">
                <button
                  onClick={() => {
                    setActiveTab("missing");
                    setSearchTerm("");
                  }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${activeTab === "missing" ? "bg-white dark:bg-[#16161A] shadow text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-100"}`}
                >
                  <XSquare className="w-3.5 h-3.5" />
                  <span>Missing from Target ({missingData.length})</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("matched");
                    setSearchTerm("");
                  }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${activeTab === "matched" ? "bg-white dark:bg-[#16161A] shadow text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-100"}`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Matched ({matchedData.length})</span>
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <div className="relative flex-1 lg:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                </div>

                {/* EXPORT BUTTON FOR MISSING TAB */}
                {activeTab === "missing" && missingData.length > 0 && (
                  <button
                    onClick={exportToCamsFormat}
                    className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Copy-Ready Export</span>
                    <span className="sm:hidden">Export</span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Dynamic Grid Matrix Body */}
            {processedTableData.length > 0 ? (
              <div className="overflow-x-auto max-h-112.5">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 bg-slate-100 dark:bg-[#111114] dark:text-zinc-400 sticky top-0 shadow-sm z-10 border-b border-slate-200 dark:border-white/[0.08]">
                    <tr>
                      <th
                        onClick={() => requestSort("folio")}
                        className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-200 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center">
                          Folio No. {renderSortIcon("folio")}
                        </div>
                      </th>
                      <th
                        onClick={() => requestSort("name")}
                        className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-200 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center">
                          Client Name {renderSortIcon("name")}
                        </div>
                      </th>
                      <th
                        onClick={() => requestSort("pan")}
                        className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-200 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center">
                          PAN {renderSortIcon("pan")}
                        </div>
                      </th>
                      <th
                        onClick={() => requestSort("email")}
                        className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-200 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center">
                          Email Address {renderSortIcon("email")}
                        </div>
                      </th>
                      <th
                        onClick={() => requestSort("mobile")}
                        className="px-6 py-3 whitespace-nowrap cursor-pointer hover:bg-slate-200 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center">
                          Mobile No. {renderSortIcon("mobile")}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    {processedTableData.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className="bg-white dark:bg-transparent hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors"
                      >
                        <td className="px-6 py-3.5 whitespace-nowrap font-medium text-slate-900 dark:text-zinc-100">
                          {row.folio}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-slate-700 dark:text-zinc-300">
                          {row.name}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-slate-700 dark:text-zinc-300 tracking-wider uppercase font-mono text-xs">
                          {row.pan}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-slate-600 dark:text-zinc-400 text-xs">
                          {row.email}
                        </td>
                        <td className="px-6 py-3.5 whitespace-nowrap text-slate-600 dark:text-zinc-400 font-mono text-xs">
                          {row.mobile}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-16 text-center text-slate-400">
                <p className="text-sm font-medium">
                  No records found matching your current parameters.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FolioReconciler;
