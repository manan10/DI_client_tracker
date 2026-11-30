import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowRightLeft,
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

const ArnTransferReconciler = () => {
  const { request, loading } = useApi();

  // Using standard naming for the backend, but conceptually mapping to Old/New ARN
  const [camsFile, setCamsFile] = useState(null); // Transferor (Old ARN) Master File
  const [weFiles, setWeFiles] = useState([]); // Transferee (New ARN) Scheme Files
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
      toast.error(
        "Please upload a valid Excel or CSV file for the Old Master Report.",
      );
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
      toast.error("Please specify the target AMC Sheet Name.");
      return;
    }

    const formData = new FormData();
    formData.append("camsFile", camsFile);
    formData.append("amcSheetName", amcSheetName.trim());

    weFiles.forEach((file) => formData.append("wealthEliteFiles", file));

    try {
      // Hitting the new dedicated Transfer Audit endpoint
      const response = await request(
        "/folios/transfer-audit",
        "POST",
        formData,
      );
      setMissingData(response.missingFolios);
      setMatchedData(response.matchedFolios);
      setStats(response.stats);

      if (response.missingFolios.length === 0) {
        toast.success(
          `100% Transfer Success! All ${response.matchedFolios.length} folios migrated successfully.`,
        );
        setActiveTab("matched");
      } else {
        toast.warning(
          `Identified ${response.missingFolios.length} folios that failed to transfer.`,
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
      <ArrowUp className="w-3.5 h-3.5 ml-1 text-blue-500" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 ml-1 text-blue-500" />
    );
  };

  const exportFailedTransfers = () => {
    if (!missingData || missingData.length === 0) return;

    const exportData = [
      ["Folio No", "Client Name", "PAN", "Email", "Mobile", "AMC"],
    ];

    missingData.forEach((row) => {
      exportData.push([
        row.folio,
        row.name,
        row.pan,
        row.email,
        row.mobile,
        amcSheetName.toUpperCase(),
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Failed_Transfers");
    XLSX.writeFile(workbook, `Failed_Transfers_Report_${amcSheetName}.xlsx`);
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
          <div className="p-3 bg-blue-500/10 rounded-lg">
            <ArrowRightLeft className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-zinc-100">
              ARN Transfer Auditor
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Verify that 100% of your old master folios successfully migrated
              to the new Transferee ARN.
            </p>
          </div>
        </div>
        {(camsFile || weFiles.length > 0 || stats) && (
          <button
            onClick={resetTool}
            className="flex items-center space-x-1 text-slate-500 dark:text-zinc-400 hover:text-rose-500 transition-colors"
          >
            <XCircle className="w-5 h-5" />
            <span className="text-sm font-medium">Reset Auditor</span>
          </button>
        )}
      </div>

      {/* Target AMC Input */}
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-6 shadow-sm border-l-4 border-l-blue-500">
        <label className="block text-sm font-semibold text-slate-900 dark:text-zinc-100 mb-2 items-center space-x-2">
          <KeySquare className="w-4 h-4 text-blue-500" />
          <span>Target AMC Sheet Name (For Transfer Check)</span>
        </label>
        <input
          type="text"
          value={amcSheetName}
          onChange={(e) => setAmcSheetName(e.target.value)}
          placeholder="e.g. NIPPON, ICICI, HDFC..."
          className="w-full md:w-1/2 p-3 bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      {/* Upload Zone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* OLD ARN (Transferor) Upload */}
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${camsFile ? "border-blue-500 bg-blue-50 dark:border-sky-400/35 dark:bg-sky-400/[0.08]" : "border-slate-300 dark:border-white/[0.11] dark:bg-[#111114] hover:border-blue-400 dark:hover:border-white/[0.22]"}`}
        >
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleCamsFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center space-y-3 pointer-events-none">
            {camsFile ? (
              <CheckCircle2 className="w-10 h-10 text-blue-500" />
            ) : (
              <Upload className="w-10 h-10 text-slate-400 dark:text-zinc-500" />
            )}
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-zinc-100">
                Old ARN Master List (Transferor)
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                {camsFile ? camsFile.name : "Upload Original CAMS/KARVY Master"}
              </p>
            </div>
          </div>
        </div>

        {/* NEW ARN (Transferee) Upload */}
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${weFiles.length > 0 ? "border-purple-500 bg-purple-50 dark:border-purple-400/35 dark:bg-purple-400/[0.08]" : "border-slate-300 dark:border-white/[0.11] dark:bg-[#111114] hover:border-purple-400 dark:hover:border-white/[0.22]"}`}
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
              <Files className="w-10 h-10 text-purple-500" />
            ) : (
              <Upload className="w-10 h-10 text-slate-400 dark:text-zinc-500" />
            )}
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-zinc-100">
                New ARN Transferred Data (Transferee)
              </h3>
              <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                {weFiles.length > 0
                  ? `${weFiles.length} file(s) selected`
                  : "Upload Multiple WE Scheme Files"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Run Button Layout */}
      <div className="bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] rounded-xl p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-zinc-400">
          <Activity className="w-4 h-4 text-blue-500" />
          <span>
            Cross-references Transferred data against the Original Master list.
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
              <span>Verifying Migration...</span>
            </>
          ) : (
            <>
              <ArrowRightLeft className="w-5 h-5" />
              <span>Run Migration Audit</span>
            </>
          )}
        </button>
      </div>

      {/* Core Statistics & Analytical Data Grids */}
      {stats && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-5 flex flex-col justify-between border-t-4 border-t-blue-500">
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-4">
                  Old ARN Data (Source of Truth)
                </h3>
                <div className="bg-slate-50 dark:bg-[#111114] border border-transparent dark:border-white/[0.08] p-3 rounded-lg text-sm flex justify-between items-center">
                  <div>
                    <p className="font-medium text-slate-700 dark:text-zinc-300 truncate max-w-xs">
                      {stats.cams.fileName}
                    </p>
                    <p className="text-xs text-blue-500 font-semibold mt-1">
                      Sheet: {stats.cams.sheetTargeted}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-300 px-2.5 py-1 rounded">
                    → {stats.cams.uniqueFolios} Master Folios
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-xl p-5 border-t-4 border-t-purple-500">
              <h3 className="text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 mb-4">
                New ARN Data (Migrated)
              </h3>
              <div className="space-y-3 max-h-24 overflow-y-auto pr-2">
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
                  Total Migrated Folios Found
                </span>
                <span className="font-bold text-purple-600 dark:text-purple-400">
                  {stats.overall.totalWeUniqueCombined} Folios
                </span>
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
                  <span>Failed Transfers ({missingData.length})</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab("matched");
                    setSearchTerm("");
                  }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md font-medium text-xs transition-all ${activeTab === "matched" ? "bg-white dark:bg-[#16161A] shadow text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-zinc-100"}`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Successful Transfers ({matchedData.length})</span>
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
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.12] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                </div>

                {/* EXPORT BUTTON FOR MISSING TAB */}
                {activeTab === "missing" && missingData.length > 0 && (
                  <button
                    onClick={exportFailedTransfers}
                    className="flex items-center space-x-2 px-4 py-2 bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:opacity-90 rounded-lg text-xs font-semibold shadow-sm transition-all whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Export List</span>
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
                        <td className="px-6 py-3.5 whitespace-nowrap font-bold text-slate-900 dark:text-zinc-100">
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

export default ArnTransferReconciler;
